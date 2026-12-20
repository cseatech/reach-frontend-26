/**
 * GLSL shaders for the opposing fire stream collision & GPU ember system.
 * Pure WebGL 1.0 compatible for broad desktop/mobile GPU support.
 */

export const FLAME_VERTEX_SHADER = /* glsl */ `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const FLAME_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform float uIntensity;
uniform float uBrightness;
uniform float uGlow;
uniform float uQuality; // 0.0 = low, 0.5 = medium, 1.0 = high
uniform float uTransparent; // 1.0 = alpha premultiplied for transparent canvas

// --- Hash & 2D Gradient/Value Noise ---
vec2 hash22(vec2 p) {
  p = vec2(
    dot(p, vec2(127.1, 311.7)),
    dot(p, vec2(269.5, 183.3))
  );
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth value noise
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Simplex-style gradient noise for organic swirling eddies
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  return mix(
    mix(dot(hash22(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  ) * 0.5 + 0.5;
}

const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

float fbm(vec2 p, int octaves) {
  float val = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    val += amp * gnoise(p);
    p = ROT * p * 2.03 + vec2(11.3, 7.1);
    amp *= 0.5;
  }
  return val;
}

// Ridged multifractal for razor-sharp swirling flame filaments
float ridgedFbm(vec2 p, int octaves) {
  float val = 0.0;
  float amp = 0.55;
  float weight = 1.0;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    float n = gnoise(p) * 2.0 - 1.0;
    n = 1.0 - abs(n);
    n = n * n * weight;
    weight = clamp(n * 1.85, 0.15, 1.0);
    val += n * amp;
    p = ROT * p * 2.07 + vec2(5.7, 9.2);
    amp *= 0.52;
  }
  return val;
}

// Rotates a 2D point around a center by angle theta
vec2 rotate2D(vec2 p, float theta) {
  float s = sin(theta);
  float c = cos(theta);
  return mat2(c, -s, s, c) * p;
}

// Local swirling vortex eddy (used for Kelvin-Helmholtz curls at collision)
vec2 vortexSwirl(vec2 p, vec2 center, float radius, float strength) {
  vec2 d = p - center;
  float r2 = dot(d, d);
  float falloff = exp(-r2 / (radius * radius));
  float angle = strength * falloff;
  return rotate2D(d, angle) + center - p;
}

// Physically inspired fire blackbody ramp matching deep obsidian -> ember -> orange -> gold -> white-hot
vec3 firePalette(float t) {
  t = clamp(t, 0.0, 1.65);

  vec3 c0 = vec3(0.059, 0.055, 0.051); // --color-support   #0F0E0D
  vec3 c1 = vec3(0.298, 0.137, 0.145); // --color-base      #4C2325
  vec3 c2 = vec3(0.686, 0.149, 0.063); // --color-primary   #AF2610
  vec3 c3 = vec3(0.953, 0.404, 0.102); // --color-secondary #F3671A
  vec3 c4 = vec3(0.961, 0.784, 0.298); // --color-accent    #F5C84C
  vec3 c5 = vec3(0.985, 0.890, 0.560); // bright accent gold highlight
  vec3 c6 = vec3(1.000, 0.965, 0.820); // white-gold collision core

  vec3 col = mix(c0, c1, smoothstep(0.00, 0.18, t));
  col = mix(col, c2, smoothstep(0.16, 0.38, t));
  col = mix(col, c3, smoothstep(0.34, 0.60, t));
  col = mix(col, c4, smoothstep(0.56, 0.84, t));
  col = mix(col, c5, smoothstep(0.80, 1.12, t));
  col = mix(col, c6, smoothstep(1.08, 1.48, t));
  return col;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  // Normalized coords centered at (0,0), y in [-0.5, 0.5]
  vec2 uv = (vUv - 0.5) * aspect;

  // Dynamic octave budget based on quality tier
  int warpOct = uQuality > 0.75 ? 4 : (uQuality > 0.25 ? 3 : 2);
  int detailOct = uQuality > 0.75 ? 5 : (uQuality > 0.25 ? 4 : 3);

  float t = uTime;

  // Subtle diagonal tilt (rising left-to-right like the reference composition)
  vec2 p = rotate2D(uv, -0.175);

  // Subtle organic vertical meander across the horizontal span
  float meander = 0.032 * sin(p.x * 3.1 + t * 0.42) + 0.016 * cos(p.x * 6.2 - t * 0.55);
  p.y -= meander;

  // --- Central Collision Region (Asymmetric, organically wandering) ---
  vec2 collisionCenter = vec2(
    0.018 * sin(t * 0.31) + 0.01 * cos(t * 0.57),
    0.014 * cos(t * 0.38)
  );
  float colDist = length((p - collisionCenter) * vec2(0.95, 1.38));
  float colZone = exp(-colDist * colDist * 6.0);
  float colWide = exp(-colDist * colDist * 2.4);

  // --- Asymmetric Vortex Eddies (Kelvin-Helmholtz curls where streams collide) ---
  vec2 eddyOffset = vec2(0.0);
  float pulseA = 1.0 + 0.18 * sin(t * 0.9);
  float pulseB = 1.0 + 0.22 * cos(t * 0.73 + 1.4);

  // Upper-left curl
  eddyOffset += vortexSwirl(p, vec2(-0.18, 0.13) + collisionCenter, 0.24,  2.15 * pulseA * uIntensity);
  // Lower-left curl
  eddyOffset += vortexSwirl(p, vec2(-0.13, -0.15) + collisionCenter, 0.22, -2.35 * pulseB * uIntensity);
  // Upper-right dominant curl (intentional asymmetry)
  eddyOffset += vortexSwirl(p, vec2(0.22, 0.10) + collisionCenter, 0.27, -2.25 * pulseB * uIntensity);
  // Lower-right secondary curl
  eddyOffset += vortexSwirl(p, vec2(0.14, -0.13) + collisionCenter, 0.20,  2.05 * pulseA * uIntensity);
  // Tight core shear vortices
  eddyOffset += vortexSwirl(p, vec2(-0.04, 0.03) + collisionCenter, 0.14,  1.65 * sin(t * 0.65) * uIntensity);
  eddyOffset += vortexSwirl(p, vec2(0.05, -0.02) + collisionCenter, 0.15, -1.75 * cos(t * 0.58) * uIntensity);

  vec2 pSwirl = p + eddyOffset * 0.52;

  // --- Opposing Stream Coordinates ---
  // Left stream travels RIGHT (+x -> center)
  float flowSpeed = 1.15;
  vec2 leftBase = pSwirl * vec2(2.35, 3.65) + vec2(-t * flowSpeed, sin(t * 0.37) * 0.22);
  // Right stream travels LEFT (-x -> center) with distinct phase/scale for non-symmetry
  vec2 rightBase = pSwirl * vec2(2.50, 3.45) + vec2(t * (flowSpeed * 1.08) + 4.3, cos(t * 0.41) * 0.25);

  // Domain warp Pass 1 (large billowing turbulence)
  vec2 wL1 = vec2(
    fbm(leftBase + vec2(0.0, 2.3), warpOct),
    fbm(leftBase + vec2(5.2, 1.3) - vec2(t * 0.25, 0.0), warpOct)
  ) - 0.5;

  vec2 wR1 = vec2(
    fbm(rightBase + vec2(1.7, 3.1), warpOct),
    fbm(rightBase + vec2(4.6, 0.7) + vec2(t * 0.28, 0.0), warpOct)
  ) - 0.5;

  // Domain warp Pass 2 (tighter curling combustion ribbons)
  float curlBoost = 1.0 + colZone * 0.85;
  vec2 qL = leftBase + wL1 * 2.15 * curlBoost;
  vec2 qR = rightBase + wR1 * 2.05 * curlBoost;

  vec2 wL2 = vec2(
    fbm(qL * 1.45 + vec2(t * 0.32, 1.9), warpOct),
    fbm(qL * 1.45 + vec2(-t * 0.29, 6.4), warpOct)
  ) - 0.5;

  vec2 wR2 = vec2(
    fbm(qR * 1.50 + vec2(-t * 0.36, 3.2), warpOct),
    fbm(qR * 1.50 + vec2(t * 0.24, 5.1), warpOct)
  ) - 0.5;

  // Sharp ridged filaments for intricate golden lacy veins
  float ridgeL = ridgedFbm(qL * 1.35 + wL2 * 1.9, detailOct);
  float ridgeR = ridgedFbm(qR * 1.38 + wR2 * 1.85, detailOct);

  // Softer billowing fire body for volumetric depth
  float bodyL = fbm(qL * 0.92 + wL2 * 1.25, warpOct);
  float bodyR = fbm(qR * 0.95 + wR2 * 1.20, warpOct);

  // --- Stream Masks (horizontal opposing jets with flared central collision) ---
  float edgeX = p.x;
  float yWarpL = pSwirl.y + wL1.y * 0.14 + wL2.y * 0.06;
  float yWarpR = pSwirl.y + wR1.y * 0.15 + wR2.y * 0.065;

  // Stream thickness expands dramatically near the collision center
  float halfWidthL = mix(0.185, 0.205, colWide) + 0.025 * sin(p.x * 5.0 - t * 0.8);
  float halfWidthR = mix(0.195, 0.215, colWide) + 0.028 * cos(p.x * 4.6 + t * 0.72);

  // Soft vertical envelopes
  float envYL = exp(-(yWarpL * yWarpL) / max(halfWidthL * halfWidthL, 0.001));
  float envYR = exp(-(yWarpR * yWarpR) / max(halfWidthR * halfWidthR, 0.001));

  // Asymmetric horizontal presence (left stream dominant on left & penetrates past 0; right stream inverse)
  float maskL = smoothstep(0.32, -0.34, edgeX) * envYL;
  float maskR = smoothstep(-0.30, 0.36, edgeX) * envYR;

  // Subtle ribbon core lines that wind through each stream
  float coreOffsetL = -0.025 * sin(p.x * 3.8 - t * 0.7);
  float coreOffsetR =  0.030 * sin(p.x * 3.3 + t * 0.65);
  float coreL = exp(-pow((yWarpL - coreOffsetL) / (0.072 + colWide * 0.028), 2.0)) * smoothstep(0.24, -0.32, edgeX);
  float coreR = exp(-pow((yWarpR - coreOffsetR) / (0.076 + colWide * 0.030), 2.0)) * smoothstep(-0.22, 0.34, edgeX);

  // --- Combine Streams ---
  float flameL = (pow(ridgeL, 1.45) * 0.78 + pow(bodyL, 1.25) * 0.48) * maskL + coreL * (0.28 + pow(ridgeL, 0.85) * 0.68);
  float flameR = (pow(ridgeR, 1.42) * 0.78 + pow(bodyR, 1.25) * 0.48) * maskR + coreR * (0.28 + pow(ridgeR, 0.85) * 0.68);

  // --- Central Collision Interaction & White-Hot Core ---
  // Where both streams meet, turbulence multiplies nonlinearly
  vec2 colCoord = (pSwirl - collisionCenter) * vec2(2.8, 2.9);
  float colSwirlN = ridgedFbm(colCoord + (wL2 - wR2) * 1.45 + vec2(0.0, t * 0.18), detailOct);
  float colSwirlB = ridgedFbm(colCoord * 1.65 - (wL1 + wR1) * 1.65 - vec2(t * 0.16, 0.0), detailOct);

  // Dual asymmetric hot crests inside the collision zone (evoking the left & right bright arcs in bg.jpg)
  vec2 crestPos1 = collisionCenter + vec2(-0.11, -0.025) + 0.025 * wL1;
  vec2 crestPos2 = collisionCenter + vec2(0.095, 0.015) + 0.028 * wR1;
  float crest1 = exp(-dot(pSwirl - crestPos1, pSwirl - crestPos1) * 26.0);
  float crest2 = exp(-dot(pSwirl - crestPos2, pSwirl - crestPos2) * 22.0);

  // Outer curling smoky-fire wisps framing the collision
  float haloMask = exp(-colDist * colDist * 3.1);
  float outerWisps = pow(colSwirlB, 1.8) * haloMask * 0.72;

  float collisionEnergy = (
    pow(colSwirlN, 1.15) * colZone * 1.18 +
    (crest1 + crest2 * 1.12) * (0.45 + colSwirlN * 0.95) +
    flameL * flameR * 1.65
  );

  // Total heat field
  float heat = (flameL + flameR) * 0.90 + collisionEnergy * (0.70 * uIntensity) + outerWisps * 0.82;

  // Subtle smoky ember haze along the tilted flame corridor
  float corridorHaze = exp(-(p.y * p.y) / (0.048 + colWide * 0.12)) * (0.42 + 0.58 * bodyL);
  float hazeGlow = corridorHaze * 0.14 * uGlow + colWide * 0.22 * uGlow;

  // Apply intensity and brightness scaling
  heat *= (0.82 + 0.25 * uIntensity) * uBrightness;

  // Soft contrast curve to preserve dark inner pockets & fiery filigree
  float contrastHeat = heat * (0.78 + 0.52 * smoothstep(0.2, 1.0, heat));

  // Color mapping
  vec3 color = firePalette(contrastHeat);

  // Add subtle warm volumetric bloom halo without washing out filament edges
  vec3 glowColor = mix(vec3(0.090, 0.088, 0.092), vec3(0.200, 0.184, 0.176), colZone); // dark greyish smoke
  color += glowColor * hazeGlow * (0.55 + 0.45 * smoothstep(0.0, 0.85, contrastHeat));

  // Extra crisp white-hot punch inside the very hottest collision veins
  float hotCore = smoothstep(0.95, 1.55, contrastHeat);
  color += vec3(0.32, 0.25, 0.12) * hotCore * uBrightness;

  // Soft vignette fade at far top/bottom so the canvas blends cleanly
  float vigY = 1.0 - smoothstep(0.40, 0.52, abs(vUv.y - 0.5));
  float alpha = clamp(smoothstep(0.03, 0.55, contrastHeat) + hazeGlow * 0.55, 0.0, 1.0);
  alpha *= mix(0.92, 1.0, vigY);

  // Micro film grain to kill gradient banding on dark obsidian tones
  float grain = (hash21(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.018;
  color = max(color + grain, vec3(0.0));

  if (uTransparent > 0.5) {
    // Premultiplied alpha for seamless blending over website backgrounds
    vec3 outRgb = color * vigY;
    gl_FragColor = vec4(outRgb, alpha);
  } else {
    // Deep warm obsidian backdrop matching the reference image
    vec3 bg = mix(vec3(0.059, 0.055, 0.051), vec3(0.105, 0.096, 0.092), colWide * 0.75 + corridorHaze * 0.35); // #0F0E0D support
    vec3 outRgb = mix(bg, color, clamp(alpha * 1.15, 0.0, 1.0)) + glowColor * hazeGlow * 0.28;
    // Slight ACES-like soft rolloff so highlights stay creamy golden instead of clipped
    outRgb = outRgb / (1.0 + outRgb * 0.18);
    gl_FragColor = vec4(outRgb * vigY, 1.0);
  }
}
`;

export const EMBER_VERTEX_SHADER = /* glsl */ `
precision highp float;

// Per-particle static attributes (zero CPU loop per frame!)
attribute vec2 aCorner;     // quad corner in [-1, 1]
attribute vec2 aOrigin;     // normalized spawn origin around stream / collision
attribute vec2 aVelocity;   // initial drift direction & speed
attribute vec3 aParams;     // x: phase [0..1], y: lifetime [sec], z: base size
attribute vec2 aStyle;      // x: color temp [0..1], y: turbulence seed

uniform vec2 uResolution;
uniform float uTime;
uniform float uIntensity;
uniform float uBrightness;
uniform float uGlow;

varying vec2 vLocal;
varying float vAlpha;
varying float vTemp;
varying float vStretch;

vec2 rotate2D(vec2 p, float theta) {
  float s = sin(theta);
  float c = cos(theta);
  return mat2(c, -s, s, c) * p;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);

  float phase = aParams.x;
  float life = aParams.y;
  float baseSize = aParams.z;
  float seed = aStyle.y;

  // Continuous seamless modulo lifecycle on the GPU
  float age = fract((uTime / life) + phase);
  float tSec = age * life;

  // Slight organic curl-like displacement over lifetime
  float turbX = sin(tSec * 2.7 + seed * 31.4) * 0.032 + cos(tSec * 5.3 + seed * 17.2) * 0.012;
  float turbY = cos(tSec * 3.1 + seed * 23.8) * 0.028 + sin(tSec * 4.9 + seed * 41.1) * 0.014;

  // Subtle upward buoyancy + gentle drag
  float drag = 1.0 - exp(-tSec * 0.45);
  vec2 disp = aVelocity * (drag * 1.15) * (0.75 + 0.35 * uIntensity);
  disp.y += 0.045 * tSec * tSec; // buoyant rise
  disp += vec2(turbX, turbY) * age;

  // Position in tilted flame space, then rotate to match the flame corridor
  vec2 pos = aOrigin + disp;
  pos = rotate2D(pos, 0.175);

  // Instantaneous velocity direction for ember streak elongation
  vec2 instVel = aVelocity * exp(-tSec * 0.45) + vec2(0.0, 0.09 * tSec);
  instVel = rotate2D(instVel, 0.175);
  float speed = length(instVel);
  vec2 dir = speed > 0.0001 ? instVel / speed : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);

  // Smooth fade in & exponential ember cooling fade out
  float fadeIn = smoothstep(0.0, 0.10, age);
  float fadeOut = pow(max(1.0 - age, 0.0), 1.55);
  // Subtle organic flicker as ember tumbles
  float flicker = 0.72 + 0.28 * sin(uTime * (8.0 + seed * 11.0) + seed * 60.0);

  vAlpha = fadeIn * fadeOut * flicker * (0.65 + 0.45 * uBrightness);
  vTemp = clamp(aStyle.x * (1.0 - age * 0.55) + 0.18 * (1.0 - age), 0.0, 1.0);

  // Elongate fast sparks into hot streaks; keep slow cinders compact
  float stretch = clamp(1.0 + speed * 4.2, 1.0, 3.8);
  vStretch = stretch;

  // Convert quad size into aspect-aware NDC
  float pixelScale = max(min(uResolution.x, uResolution.y) / 720.0, 0.65);
  float radius = baseSize * pixelScale * (0.65 + 0.35 * (1.0 - age)) * (0.85 + 0.25 * uGlow);
  vec2 offset = dir * (aCorner.x * radius * stretch) + perp * (aCorner.y * radius);

  vec2 ndc = (pos + offset) / aspect * 2.0;
  vLocal = aCorner;
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

export const EMBER_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vLocal;
varying float vAlpha;
varying float vTemp;
varying float vStretch;

void main() {
  // Distance from center of ember quad (soft hot core + glowing halo)
  float d = length(vLocal);
  if (d > 1.0) discard;

  float core = exp(-d * d * 7.8);
  float halo = exp(-d * d * 2.4) * 0.52;
  float mask = core + halo;

  // Temperature ramp: deep ember orange -> golden -> bright cream-white spark
  vec3 cool = vec3(0.686, 0.149, 0.063); // --color-primary   #AF2610
  vec3 mid  = vec3(0.953, 0.404, 0.102); // --color-secondary #F3671A
  vec3 hot  = vec3(0.961, 0.784, 0.298); // --color-accent    #F5C84C

  vec3 col = mix(cool, mid, smoothstep(0.0, 0.55, vTemp));
  col = mix(col, hot, smoothstep(0.50, 1.0, vTemp) * core);

  float a = mask * vAlpha;
  // Additive blending outputs premultiplied energy
  gl_FragColor = vec4(col * a * 1.45, a);
}
`;
