#pragma header
vec2 uv = openfl_TextureCoordv.xy;
vec2 fragCoord = openfl_TextureCoordv * openfl_TextureSize;
vec2 iResolution = openfl_TextureSize;
uniform float iTime;
#define iChannel0 bitmap
#define texture flixel_texture2D
#define fragColor gl_FragColor
#define mainImage main

uniform float size; // Твоя пикселизация (0.0 = выключено)
uniform float curvature; // Изгиб CRT экрана (например, 4.0; 0.0 = плоский)
uniform float scanlineIntensity; // Яркость полос ЭЛТ (например, 0.25)
uniform float vhsStrength; // Сила помех и сдвига цветов (например, 1.0)

// Функция изгиба экрана под старый телевизор
vec2 curveUV(vec2 coord) {
    if (curvature <= 0.0) return coord;
    coord = coord * 2.0 - 1.0;
    vec2 offset = abs(coord.yx) / vec2(curvature, curvature);
    coord = coord + coord * offset * offset;
    coord = coord * 0.5 + 0.5;
    return coord;
}

// Генератор шума для VHS
float rand(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

void mainImage()
{
    vec2 baseUV = fragCoord.xy / iResolution.xy;
    
    // 1. Применяем изгиб CRT
    vec2 warpedUV = curveUV(baseUV);
    
    // Черные рамки за пределами изогнутого экрана
    if (warpedUV.x < 0.0 || warpedUV.x > 1.0 || warpedUV.y < 0.0 || warpedUV.y > 1.0) {
        fragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    // 2. Твоя оригинальная пикселизация (исправлен тип float для совместимости со старыми GPU)
    if (size != 0.0) {
        float plx = iResolution.x * size / 500.0;
        float ply = iResolution.y * size / 275.0;
        
        float dx = plx * (1.0 / iResolution.x);
        float dy = ply * (1.0 / iResolution.y);
        
        warpedUV.x = dx * floor(warpedUV.x / dx);
        warpedUV.y = dy * floor(warpedUV.y / dy);
    }

    // 3. Бегущая VHS-волна искажения и мелкая дрожь
    float vhsWave = sin(warpedUV.y * 12.0 + iTime * 4.0) * sin(warpedUV.y * 45.0 - iTime * 11.0);
    float jitter = (rand(vec2(iTime, floor(warpedUV.y * 200.0))) - 0.5) * 0.003 * vhsStrength;
    warpedUV.x += (vhsWave * 0.002 * vhsStrength) + jitter;

    // 4. Хроматическая аберрация (разделение красного, зеленого и синего каналов)
    float shift = (0.0025 + abs(vhsWave) * 0.002) * vhsStrength;
    float r = texture(iChannel0, vec2(clamp(warpedUV.x + shift, 0.0, 1.0), warpedUV.y)).r;
    float g = texture(iChannel0, warpedUV).g;
    float b = texture(iChannel0, vec2(clamp(warpedUV.x - shift, 0.0, 1.0), warpedUV.y)).b;
    float a = texture(iChannel0, warpedUV).a;
    vec3 col = vec3(r, g, b);

    // 5. Белый VHS-шум (снег)
    float noise = (rand(warpedUV * iTime) - 0.5) * 0.08 * vhsStrength;
    col += noise;

    // 6. Горизонтальные полосы ЭЛТ (Scanlines)
    float scanline = sin(warpedUV.y * iResolution.y * 1.5) * scanlineIntensity;
    col -= scanline;

    // 7. Легкое затемнение по углам (виньетка CRT)
    vec2 vigUV = baseUV * (1.0 - baseUV.yx);
    float vig = pow(vigUV.x * vigUV.y * 15.0, 0.15);
    col *= vig;

    fragColor = vec4(col, a);
}
