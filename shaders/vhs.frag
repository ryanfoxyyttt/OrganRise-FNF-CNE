#pragma header

const float intensity = 1.0;
const float chromaticAberration = 0.005;
const float noiseIntensity = 0.03;
const float scanlineIntensity = 0.6;
const int qualityLevel = 1;

const float a = 0.2627;
const float b = 0.6780;
const float c = 0.0593;
const float d = 1.8814;
const float e = 1.4746;

vec3 RGBtoYBR(vec3 rgb) {
    float cr = rgb.r;
    float cg = rgb.g;
    float cb = rgb.b;

    float y = a * cr + b * cg + c * cb;
    return vec3(
        y,
        (cb - y) / d,
        (cr - y) / e
    );
}

vec3 YBRtoRGB(vec3 rgb) {
    float y = rgb.r;
    float cb = rgb.g;
    float cr = rgb.b;

    return vec3(
        y + e * cr,
        y - (a * e / b) * cr - (c * d / b) * cb,
        y + d * cb
    );
}

uniform float iTime;

vec2 colorBlur(vec2 UV, vec2 off, int samples) {
    vec2 ret = vec2(0.0, 0.0);
    float boxSize = 0.004;
    
    for (int x = -samples; x <= samples; x++) {
        for (int y = -samples; y <= samples; y++) {
            vec2 offset = vec2(float(x) / float(samples), float(y) / float(samples));
            vec2 pos = UV + offset * vec2(boxSize, boxSize) + off;

            ret += RGBtoYBR(texture2D(bitmap, pos).rgb).yz;
        }
    }

    int sampleCount = (2 * samples + 1) * (2 * samples + 1);
    return ret / vec2(float(sampleCount), float(sampleCount));
}

float rand(vec2 co) {
    float dt = dot(co.xy, vec2(12.9898, 78.233));
    float sn = mod(dt, 3.14159265);
    return fract(sin(sn) * 43758.5453);
}

const float imageScale = 3.0;

float randSamp(vec2 pos, float diff, float ins) {
    vec2 randInput = (pos / vec2(150.0, 150.0)) * vec2(iTime * diff, 1.0);
    return mix(1.0 - ins, 1.0 + ins, mod(rand(randInput), 1.0));
}

float randPix(vec2 UV, float diff, float noiseIns) {
    vec2 coord = UV / vec2(imageScale);

    float LX = floor(coord.x);
    float HX = ceil(coord.x);
    float LY = floor(coord.y);
    float HY = ceil(coord.y);

    float TL = randSamp(vec2(LX, HY), diff, noiseIns);
    float BL = randSamp(vec2(LX, LY), diff, noiseIns);
    float TR = randSamp(vec2(HX, HY), diff, noiseIns);
    float BR = randSamp(vec2(HX, LY), diff, noiseIns);

    float valB = mix(BL, BR, fract(coord.x));
    float valT = mix(TL, TR, fract(coord.x));

    return mix(valB, valT, fract(coord.y));
}

void main() {
    vec2 UV = openfl_TextureCoordv;

    vec4 texColor = texture2D(bitmap, UV);

    float originalAlpha = texColor.a;

    vec3 color = texColor.rgb;
    
    int blurSamples;
    if (qualityLevel == 0) {
        blurSamples = 1;
    } else if (qualityLevel == 1) {
        blurSamples = 2;
    } else {
        blurSamples = 3;
    }
    
    float colorOff = chromaticAberration * intensity;
    
    vec3 colYBR = RGBtoYBR(color);

    float CB = colorBlur(UV, vec2(colorOff, 0.0), blurSamples).x;
    float CR = colorBlur(UV, vec2(-colorOff, 0.0), blurSamples).y;

    float effectiveNoiseIns = noiseIntensity * intensity;
    float nY = randPix(UV, 1.0, effectiveNoiseIns);
    float nB = randPix(UV, 2.0, effectiveNoiseIns);
    float nR = randPix(UV, 3.0, effectiveNoiseIns);

    float effectiveLumiance = mix(1.0, scanlineIntensity, intensity);

    vec3 finalColor = YBRtoRGB(vec3(colYBR.x * effectiveLumiance * nY, CB * nB, CR * nR) / effectiveLumiance);
    
    finalColor = mix(color, finalColor, intensity);

    gl_FragColor = vec4(finalColor, originalAlpha);
}
