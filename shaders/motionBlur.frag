#pragma header

uniform float x; // direction x
uniform float y; // direction y
uniform float strength; // blur strength

const int nsamples = 30;

void main() {
    vec2 uv = openfl_TextureCoordv;
    vec2 velocity = vec2(x, y) * strength;
    vec4 color = vec4(0.0);

    for(int i = 0; i < nsamples; i++) {
        float t = float(i) / float(nsamples - 1) - 0.5;
        color += texture2D(bitmap, uv + velocity * t);
    }
    
    gl_FragColor = color / float(nsamples);
}
