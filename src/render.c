// Freestanding wasm32. Render in strips so a 5K export needs only one full RGBA buffer.
#define N 320
#define MAX_WIDTH 5120
#define STRIP 64
float terrain[N*N], palette[1024][3], ink[3];
unsigned char pixels[STRIP * MAX_WIDTH][4];
static float row[N], rows[2][MAX_WIDTH+2];

static inline float cubic(float a, float b, float c, float d, float t) {
    return b + .5f*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
}
static inline float unit(float x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
static inline unsigned char channel(float v) { return v < 0 ? 0 : v > 255 ? 255 : (int)(v+.5f); }

// Store the palette index (10 bits), contour coverage (10) and brightness (12)
// in one word per preview pixel. Changing a color never resamples the DEM.
void render(int w, int start, int height, float x0, float y0, float step,
            int density, float width, float bevel, float shade, float opacity,
            int bands, float grain, unsigned *cache, int reuse) {
    unsigned seed = 4311u + 2654435761u * start;
    for (int y=start-1; y<start+height; ++y) {
        float *values = rows[(y+1)&1], *prev = rows[y&1];
        if (!reuse) {
            float fy = y0 + y*step;
            int j = (int)fy;
            for(int x=0; x<N; ++x){
                float *p = terrain+j*N+x;
                row[x] = cubic(p[-N],p[0],p[N],p[2*N],fy-j);
            }
            for(int x=-1; x<=w; ++x){
                float fx = x0 + x*step;
                int i = (int)fx;
                values[x+1] = cubic(row[i-1],row[i],row[i+1],row[i+2],fx-i);
            }
        }
        if(y<start) continue;
        for(int x=1; x<=w; ++x){
            int offset = y*w+x-1;
            unsigned index;
            float line, light;
            if(reuse){
                unsigned sample = cache[offset];
                index = sample & 1023;
                line = ((sample>>10)&1023) * (1.f/1023);
                light = (sample>>20) * (1.f/2048);
            }else{
                float v=values[x], dx=.5f*(values[x+1]-values[x-1]), dy=v-prev[x];
                float slope2=dx*dx+dy*dy, elevation=v*density;
                int level=(int)(elevation+.5f), major=level%5==0;
                float dist=__builtin_fabsf(elevation-level)/(density*__builtin_sqrtf(slope2)+.000001f);
                float half=width*(major?.82f:.45f);
                line=level ? unit(half+.5f-dist)*unit(half*2)*opacity : 0;
                if(bands<0) line*=major?.9f:.64f;
                float relief=shade*(dx+dy*.8f)/__builtin_sqrtf(.000055f*step*step+slope2);
                float tint=unit((v-.14f)*1.16f+.045f*relief);
                if(bands>0) tint=(int)(tint*bands+.5f)/(float)bands;
                index=bands==0 ? 0 : (int)(1023*tint+.5f);
                light=(1+.48f*relief+bevel*(elevation-level))*(1-line);
                if(cache){
                    unsigned a=(unsigned)(line*1023+.5f), b=(unsigned)(light*2048+.5f);
                    cache[offset]=index | (a<<10) | (b<<20);
                    line=a*(1.f/1023); light=b*(1.f/2048);
                }
            }
            seed=seed*1664525u+1013904223u;
            float noise=(int)seed*grain;
            unsigned char *rgba=pixels[offset-start*w];
            for(int c=0; c<3; ++c) rgba[c]=channel(palette[index][c]*light+ink[c]*line+noise);
            rgba[3]=255;
        }
    }
}
