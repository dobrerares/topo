// Freestanding wasm32. Render in strips so a 5K export needs only one full RGBA buffer.
#include <wasm_simd128.h>
#define N 320
#define MAX_WIDTH 5120
#define STRIP 64
typedef float Float4 __attribute__((ext_vector_type(4)));
typedef unsigned UInt4 __attribute__((ext_vector_type(4)));
float terrain[N*N], palette[1024][3], ink[3];
unsigned pixels[STRIP * MAX_WIDTH];
static float row[N], rows[2][MAX_WIDTH+5];
static int columns[MAX_WIDTH+2];
static float fraction[MAX_WIDTH+2];

static inline float cubic(float a, float b, float c, float d, float t) {
    return b + .5f*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
}
static inline Float4 unit(Float4 x) {
    return (Float4)wasm_f32x4_pmin(wasm_f32x4_pmax((v128_t)x, wasm_f32x4_splat(0)), wasm_f32x4_splat(1));
}
static inline UInt4 roundPositive(Float4 x) {
    return (UInt4)wasm_i32x4_trunc_sat_f32x4((v128_t)(x+.5f));
}
static inline Float4 floats(UInt4 x) { return (Float4)wasm_f32x4_convert_i32x4((v128_t)x); }
static inline Float4 load(const float *p) { return (Float4)wasm_v128_load(p); }

// Jump the same grain sequence ahead four samples, without changing its phase
// at row boundaries on canvases whose width isn't divisible by four.
static inline UInt4 advance(UInt4 x, int count) {
    unsigned mul=1, add=0;
    for(int i=0; i<count; i++) {
        mul*=1664525u;
        add=add*1664525u+1013904223u;
    }
    return x*mul+add;
}

// Store the palette index (10 bits), contour coverage (10) and brightness (12)
// in one word per preview pixel. Changing a color never resamples the DEM.
void render(int w, int start, int height, float x0, float y0, float step,
            int density, float width, float bevel, float shade, float opacity,
            int bands, float grain, unsigned *cache, int reuse) {
    unsigned first = 4311u + 2654435761u * start;
    UInt4 seed = {advance(first,1)[0], advance(first,2)[0], advance(first,3)[0], advance(first,4)[0]};
    if(!reuse) for(int x=-1; x<=w; x++) {
        float fx = x0 + x*step;
        columns[x+1] = (int)fx;
        fraction[x+1] = fx-(int)fx;
    }
    for (int y=start-1; y<start+height; ++y) {
        float *values = rows[(y+1)&1], *prev = rows[y&1];
        if (!reuse) {
            float fy = y0 + y*step;
            int j = (int)fy;
            for(int x=0; x<N; ++x){
                float *p = terrain+j*N+x;
                row[x] = cubic(p[-N],p[0],p[N],p[2*N],fy-j);
            }
            for(int x=0; x<w+2; ++x){
                int i = columns[x];
                values[x] = cubic(row[i-1],row[i],row[i+1],row[i+2],fraction[x]);
            }
        }
        if(y<start) continue;
        for(int x=1; x<=w; x+=4){
            int offset = y*w+x-1;
            UInt4 index;
            Float4 line, light;
            if(reuse){
                UInt4 sample = (UInt4)wasm_v128_load(cache+offset);
                index = sample & 1023;
                line = floats((sample>>10)&1023) * (1.f/1023);
                light = floats(sample>>20) * (1.f/2048);
            }else{
                Float4 v=load(values+x), dx=.5f*(load(values+x+1)-load(values+x-1)), dy=v-load(prev+x);
                Float4 slope2=dx*dx+dy*dy, elevation=v*(float)density;
                Float4 level=floats(roundPositive(elevation));
                Float4 fifth=level*.2f;
                __auto_type major = fifth == (Float4)wasm_f32x4_floor((v128_t)fifth);
                Float4 dist=(Float4)wasm_f32x4_abs((v128_t)(elevation-level))/
                    ((float)density*(Float4)wasm_f32x4_sqrt((v128_t)slope2)+.000001f);
                Float4 half=major ? (Float4)(width*.82f) : (Float4)(width*.45f);
                line=level!=0 ? unit(half+.5f-dist)*unit(half*2.f)*opacity : (Float4)0.f;
                if(bands<0) line*=major ? (Float4).9f : (Float4).64f;
                Float4 relief=shade*(dx+dy*.8f)/(Float4)wasm_f32x4_sqrt((v128_t)(.000055f*step*step+slope2));
                Float4 tint=unit((v-.14f)*1.16f+.045f*relief);
                if(bands>0) tint=floats(roundPositive(tint*(float)bands))/(float)bands;
                index=bands==0 ? (UInt4)0u : roundPositive(1023.f*tint);
                light=(1+.48f*relief+bevel*(elevation-level))*(1-line);
                if(cache){
                    UInt4 a=roundPositive(line*1023.f), b=roundPositive(light*2048.f);
                    wasm_v128_store(cache+offset, (v128_t)(index | (a<<10) | (b<<20)));
                    line=floats(a)*(1.f/1023); light=floats(b)*(1.f/2048);
                }
            }
            Float4 noise=floats(seed)*grain;
            seed=x+3<=w ? advance(seed,4) : advance(seed,w-x+1);
            UInt4 rgba=(UInt4)0xff000000u;
            for(int c=0; c<3; ++c) {
                Float4 base={palette[index[0]][c],palette[index[1]][c],palette[index[2]][c],palette[index[3]][c]};
                Float4 color=base*light+ink[c]*line+noise+.5f;
                v128_t channel=wasm_u32x4_trunc_sat_f32x4((v128_t)color);
                rgba|=(UInt4)wasm_u32x4_min(channel,wasm_i32x4_splat(255))<<(8*c);
            }
            // The next row overwrites any unused lanes. The JS cache includes
            // three padding words so the last partial store is also in bounds.
            wasm_v128_store(pixels+offset-start*w,(v128_t)rgba);
        }
    }
}

// Perspective-correct texture sampling for the visible surface. Keep double
// precision and round ties to even, as in the JS Uint8ClampedArray renderer.
static inline unsigned byte(double x) {
    return x >= 255 ? 255 : x <= 0 ? 0 : (unsigned)__builtin_nearbyint(x);
}
static inline double coord(double x, int size) {
    return x < 0 ? 0 : x > size-1.001 ? size-1.001 : x;
}
void shadeRow(int w, unsigned char *out, float *z, float *light, unsigned char *mip,
              unsigned char *texels, int side, double invFocal, double vertical, double shift,
              double cx, double cy, double cr, double sr, double fog, double glow) {
    double mist[3];
    for(int c=0;c<3;c++) mist[c]=palette[1][c]*.65+palette[2][c]*.35;
    const unsigned char *levels[]={texels,texels+4*side*side,texels+5*side*side};
    unsigned char sky[3];
    for(int c=0;c<3;c++) sky[c]=byte(palette[0][c]+(mist[c]-palette[0][c])*glow);
    for(int i=0;i<w;i++,out+=4) {
        out[3]=255;
        if(!z[i]) {
            for(int c=0;c<3;c++) out[c]=sky[c];
        } else if(mip[i]==3) {
            double l=light[i], edge=.22*(l*l*l);
            for(int c=0;c<3;c++) out[c]=byte(palette[0][c]*.75+palette[1][c]*edge);
        } else {
            int level=mip[i], size=side>>level;
            double d=1./z[i], right=(i+.5-w*.5)*invFocal*d, near=vertical*d+shift;
            double u=coord(size*(cx+cr*right+sr*near)-.5,size);
            double v=coord(size*(cy-sr*right+cr*near)-.5,size);
            int a=(int)u,b=(int)v;
            const unsigned char *top=levels[level]+4*(a+b*size), *bottom=top+4*size;
            double tx=u-a, ty=v-b, haze=near*fog;
            haze=haze<0 ? 0 : haze>.65 ? .65 : haze;
            double shade=light[i]*(1-haze);
            double tl=(1-tx)*(1-ty)*shade, tr=tx*(1-ty)*shade;
            double bl=(1-tx)*ty*shade, br=tx*ty*shade;
            for(int c=0;c<3;c++) out[c]=byte(top[c]*tl+top[c+4]*tr+bottom[c]*bl+bottom[c+4]*br+haze*mist[c]);
        }
    }
}
