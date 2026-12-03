#pragma header

uniform float iTime; // Опционально, для легкой дрожи штрихов (эффект «живого» рисунка)

// Генерация шума для текстуры бумаги и неровности штрихов
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Перевод цвета в яркость (оттенки серого)
float getLuma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
}

// Процедурная карандашная штриховка под углом
float hatch(vec2 uv, float angle, float density) {
    float s = sin(angle);
    float c = cos(angle);
    vec2 rotUV = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
    float line = sin(rotUV.y * density + noise(rotUV * 15.0) * 3.0);
    return smoothstep(-0.2, 0.6, line);
}

void main() {
    // Легкое дрожание координат (если передается iTime), как в покадровой анимации
    float jitter = floor(iTime * 12.0); 
    vec2 uv = openfl_TextureCoordv;
    vec2 texel = 1.0 / openfl_TextureSize;

    // 1. Выделение контуров (Оператор Собеля)
    float tl = getLuma(flixel_texture2D(bitmap, uv + texel * vec2(-1.0, -1.0)).rgb);
    float t  = getLuma(flixel_texture2D(bitmap, uv + texel * vec2( 0.0, -1.0)).rgb);
    float tr = getLuma(flixel_texture2D(bitmap, uv + texel * vec2( 1.0, -1.0)).rgb);
    float l  = getLuma(flixel_texture2D(bitmap, uv + texel * vec2(-1.0,  0.0)).rgb);
    float r  = getLuma(flixel_texture2D(bitmap, uv + texel * vec2( 1.0,  0.0)).rgb);
    float bl = getLuma(flixel_texture2D(bitmap, uv + texel * vec2(-1.0,  1.0)).rgb);
    float b  = getLuma(flixel_texture2D(bitmap, uv + texel * vec2( 0.0,  1.0)).rgb);
    float br = getLuma(flixel_texture2D(bitmap, uv + texel * vec2( 1.0,  1.0)).rgb);

    float gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
    float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
    float edge = length(vec2(gx, gy));
    
    // Делаем линии контура похожими на графит
    float outline = 1.0 - smoothstep(0.15, 0.55, edge);

    // 2. Штриховка теней на основе яркости оригинального пикселя
    vec4 origColor = flixel_texture2D(bitmap, uv);
    float luma = getLuma(origColor.rgb);
    
    vec2 screenPos = uv * openfl_TextureSize + jitter * 0.5;
    float shading = 1.0;

    // Чем темнее область, тем больше слоев штриховки накладывается
    if (luma < 0.75) {
        shading *= mix(0.65, 1.0, hatch(screenPos, 0.785, 0.45)); // Штрихи 45°
    }
    if (luma < 0.45) {
        shading *= mix(0.55, 1.0, hatch(screenPos, -0.785, 0.50)); // Перекрестные штрихи -45°
    }
    if (luma < 0.25) {
        shading *= mix(0.45, 1.0, hatch(screenPos, 0.1, 0.60)); // Плотная тень
    }

    // 3. Текстура бумаги (теплый оттенок + зернистость)
    float grain = noise(uv * openfl_TextureSize * 0.6);
    vec3 paperColor = vec3(0.95, 0.93, 0.88) - (1.0 - grain) * 0.06;
    vec3 graphiteColor = vec3(0.18, 0.18, 0.20); // Цвет грифеля

    // Смешиваем контур и штриховку
    float ink = clamp(outline * shading, 0.0, 1.0);
    vec3 finalRGB = mix(graphiteColor, paperColor, ink);

    gl_FragColor = vec4(finalRGB, origColor.a);
}
