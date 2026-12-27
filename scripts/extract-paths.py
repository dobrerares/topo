# /// script
# requires-python = ">=3.11"
# dependencies = ["mapbox-vector-tile==2.3.0", "requests==2.34.2", "shapely==2.2.0"]
# ///
"""Run `uv run scripts/extract-paths.py` to regenerate assets/paths.gz.

OpenFreeMap (https://openfreemap.org), © OpenMapTiles (https://openmaptiles.org),
data © OpenStreetMap contributors (https://www.openstreetmap.org/copyright).
Extracted data: ODbL 1.0. Set TOPO_TILE_CACHE to a directory to retain tiles
and Overpass responses for repeat runs. If the snapshot expires, update VERSION
from the `tiles` URL at https://tiles.openfreemap.org/planet. The final three
presets use the 2026-12-26T21:21:21Z Oceania and North America OSM extracts
from ovp.dresel.systems; replay those timestamps on an archive-enabled server
(override the default interpreter endpoint with OVERPASS_URL if needed).
"""

import gzip
import json
import math
import os
import zlib
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import mapbox_vector_tile
import requests
import shapely
from requests.adapters import HTTPAdapter
from shapely.affinity import translate
from shapely.geometry import shape
from urllib3.util import Retry

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
VERSION = '20261220_080001_pt'
OVERPASS = os.getenv('OVERPASS_URL', 'https://overpass-api.de/api/interpreter')
ZOOM = 12  # Includes minor roads and residential areas.
EXTENT = 4096
WORLD = EXTENT * 2**ZOOM


def project(lat, lon):
    x = WORLD * (0.5 + lon / 360)
    y = WORLD * (0.5 - math.asinh(math.tan(math.radians(lat))) / (2 * math.pi))
    return x, y


def bounds(region):
    x, y = project(region['lat'], region['lon'])
    d = WORLD * region['span'] / 2
    return shapely.box(x - d, y - d, x + d, y + d)


def latlon(x, y):
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / WORLD))))
    return round(lat, 5), round(360 * x / WORLD - 180, 5)


def tiles(area):
    left, top, right, bottom = area.bounds
    for x in range(math.floor(left / EXTENT), math.ceil(right / EXTENT)):
        for y in range(math.floor(top / EXTENT), math.ceil(bottom / EXTENT)):
            yield x, y


def fetch(url, key, params=None):
    cache = os.getenv('TOPO_TILE_CACHE')
    if cache:
        path = Path(cache) / key
        if path.exists():
            return path.read_bytes()
    response = session.get(url, params=params, timeout=(6, 60))
    response.raise_for_status()
    if url == OVERPASS and (error := response.json().get('remark')):
        raise ValueError(error)  # Never cache partial results or query errors.
    if cache:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(response.content)
    return response.content


def download(coords):
    x, y = coords
    key = f'{VERSION}/{ZOOM}/{x}/{y}.pbf'
    return fetch(f'https://tiles.openfreemap.org/planet/{key}', key)


def ways(area, region):
    # The tiles omit many hiking paths and represent most POIs as points.
    # Fetch full OSM ways for these categories only, one preset at a time.
    left, top, right, bottom = area.bounds
    bbox = ','.join(map(str, latlon(left, bottom) + latlon(right, top)))
    date = f'{VERSION[:4]}-{VERSION[4:6]}-{VERSION[6:8]}T00:00:00Z'
    if region in {'Aoraki', 'Mount Rainier', 'Haleakalā'}:
        date = '2026-12-26T21:21:21Z'
    query = f'''[out:json][date:"{date}"][timeout:45][bbox:{bbox}];(
        way[highway~"^(track|path)$"][!"piste:type"];
        way[highway=footway][name][!"piste:type"];
        way[tourism~"^(attraction|viewpoint|museum|alpine_hut|camp_site)$"][name];
        way[historic~"^(castle|monument|ruins)$"][name];
    );out geom;'''
    key = f'ways-{zlib.crc32(query.encode())}.json'
    data = json.loads(fetch(OVERPASS, key, {'data': query}))
    for way in data['elements']:
        tags = way['tags']
        if 'piste:type' in tags:
            continue
        if tags.get('highway') in {'track', 'path', 'footway'}:
            kind = 'trail'
        elif way['nodes'][0] == way['nodes'][-1]:
            kind = 'landmark'
        else:
            continue
        line = shapely.LineString([project(p['lat'], p['lon']) for p in way['geometry']])
        yield kind, tags.get('name', ''), line.intersection(area)


def category(layer, tags):
    kind = tags.get('class')
    if layer == 'transportation':
        if kind in {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service'}:
            return 'road'
    if layer in {'water', 'waterway'} or (layer == 'landcover' and kind == 'ice'):
        return 'water'
    if layer == 'boundary' and 'admin_level' in tags:
        return 'boundary'
    if layer == 'landuse' and kind in {'residential', 'suburb', 'neighbourhood'}:
        return 'town'
    if layer == 'landuse' and kind in {'theme_park', 'stadium', 'zoo', 'dam'}:
        return 'landmark'


def extract(area, data, region):
    groups = defaultdict(list)
    for kind, name, piece in ways(area, region):
        if piece.length:
            groups[kind, name].append(piece)
    for x, y in tiles(area):
        tile = mapbox_vector_tile.decode(data[x, y], default_options={'y_coord_down': True})
        dx, dy = x * EXTENT, y * EXTENT
        clip = shapely.box(dx, dy, dx + EXTENT, dy + EXTENT).intersection(area)
        for layer, content in tile.items():
            assert content['extent'] == EXTENT
            for feature in content['features']:
                tags = feature['properties']
                kind = category(layer, tags)
                geometry = feature['geometry']
                if not kind or geometry['type'].endswith('Point'):
                    continue
                line = shape(geometry)
                # The polygon closes in the tile buffer. Take its outline BEFORE
                # clipping so neither the tile nor the region adds a frame.
                if line.geom_type.endswith('Polygon'):
                    line = line.boundary
                piece = translate(line, dx, dy).intersection(clip)
                if piece.length:
                    groups[kind, tags.get('name', '')].append(piece)

    paths = []
    for (kind, name), pieces in sorted(groups.items()):
        # Snap cuts back to the tile's integer grid. Merge shared endpoints,
        # never concatenate disconnected parts of a clipped line.
        merged = shapely.line_merge(shapely.GeometryCollection(shapely.set_precision(pieces, 1)))
        seen = set()
        for line in shapely.get_parts(merged):
            points = tuple(latlon(x, y) for x, y in line.simplify(5).coords)
            if points in seen or points[::-1] in seen:
                continue
            if points[0] == points[-1] and len(set(points)) < 3:
                continue
            seen.add(points)
            paths.append((kind, name, points))
    return paths


if __name__ == '__main__':
    regions = json.loads((ASSETS / 'regions.json').read_text())
    areas = [bounds(region) for region in regions]
    coords = sorted({xy for area in areas for xy in tiles(area)})
    with requests.Session() as session, ThreadPoolExecutor(max_workers=3) as pool:
        session.headers['User-Agent'] = 'Topo-Lab/1.0 (+https://github.com/dobrerares/topo; preset paths)'
        retries = Retry(total=3, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504])
        session.mount('https://', HTTPAdapter(max_retries=retries))
        data = dict(zip(coords, pool.map(download, coords)))
        print(len(data), 'tiles,', sum(map(len, data.values())), 'bytes decoded')
        result = []
        for region, area in zip(regions, areas):
            paths = extract(area, data, region['name'])
            print(region['name'], dict(Counter(kind for kind, _, _ in paths)))
            result.append(paths)
    raw = json.dumps(result, separators=(',', ':'), ensure_ascii=False).encode()
    print((ASSETS / 'paths.gz').write_bytes(gzip.compress(raw, mtime=0)), 'bytes compressed')
