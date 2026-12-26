import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import abacus27LogoDefault from '../../../assets/ab.png';
import {
  buildFlatFlagEvalGlsl,
  compute37thRollFrame,
  createLeftLogoPaperSet,
  createSparkPool,
  ensureRyeEditionFont,
  GLSL_SCROLL_SPARK_FRAG,
  GLSL_SCROLL_SPARK_VERT,
  PARCHMENT_BACK_RGB,
  projectFlatSheetPoint,
  upload37thOdometerTexture,
  yieldFrame,
} from './burntPaperUtils';
import type { LeftLogoPaperSet, PaperLogoMode } from './burntPaperUtils';
import './PaperCrumple.css';

export interface PaperCrumpleProps {
  src?: string;
  logoSrc?: string;
  logoMode?: PaperLogoMode;
  enableTowerSignals?: boolean;
  enableVolcano?: boolean;
  restingTiltDeg?: number;
  alt?: string;
  width?: number;
  height?: number;
  sceneHeight?: number;
  rotation?: number;
  flagWave?: boolean;
  flagGustDuration?: number;
  flagPauseDuration?: number;
  paperColor?: [number, number, number];
  canInit?: boolean;
  active?: boolean;
  onReady?: () => void;
  className?: string;
  style?: CSSProperties;
}

const GRID_X = 18;
const GRID_Y = 14;
const SPARK_COUNT = 20;
const BLEED_PX = 32;

const VERT_SRC = `
precision highp float;

attribute vec2 aUv;

uniform mat4 uProj;
uniform float uCamZ;
uniform float uAspect;
uniform float uScramble;
uniform float uRotation;
uniform float uFlagTime;
uniform float uFlagStrength;

varying vec2 vUv;
varying vec3 vNormal;

${buildFlatFlagEvalGlsl('uAspect')}

void main() {
  vUv = aUv;
  vec4 pos = evaluateFlatSheet(aUv, vNormal);
  gl_Position = uProj * vec4(pos.x, pos.y, pos.z - uCamZ, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform sampler2D uParchmentTex;
uniform sampler2D uLogoInkTex;
uniform sampler2D uEditionTex;
uniform vec2 uEditionSize;
uniform float uUpSign;
uniform vec4 uMsgTransform;
uniform vec4 uMsgAlphas;
uniform vec4 uOdometerDigits;
uniform vec3 uPaperColor;
uniform float uFlagStrength;
uniform float uTime;
uniform vec2 uTowerCenter;
uniform float uTowerScale;
uniform float uPaperAspect;
uniform float uSignalActive;
uniform vec2 uVolcanoCrater;
uniform float uVolcanoScale;
uniform float uVolcanoActive;

varying vec2 vUv;
varying vec3 vNormal;

vec3 blendEmittedWave(
  vec3 col,
  float ph,
  float rNorm,
  float lobeMask,
  float onParchment,
  float activeAmt
) {
  float oneMinusPh = max(0.0, 1.0 - ph);
  float easePh = 1.0 - oneMinusPh * sqrt(max(oneMinusPh, 0.0001));
  float waveR = mix(0.042, 0.315, easePh);
  float sigma = mix(0.0095, 0.0058, ph);
  float k = (rNorm - waveR) / sigma;
  float kh = k / 2.55;
  float core = exp(-k * k);
  float halo = exp(-kh * kh);

  float fadeIn = smoothstep(0.0, 0.16, ph);
  float rem = max(0.0, 1.0 - smoothstep(0.42, 1.0, ph));
  float fadeOut = rem * sqrt(max(rem, 0.0001));
  float env = fadeIn * fadeOut * lobeMask * onParchment * activeAmt;
  if (env <= 0.001) return col;

  vec3 emberRed = vec3(0.847, 0.251, 0.173); // #D8402C
  vec3 marigold = vec3(0.949, 0.663, 0.235); // #F2A93C
  vec3 turmeric = vec3(0.961, 0.784, 0.298); // #F5C84C

  vec3 coreTone = mix(
    mix(turmeric, marigold, smoothstep(0.0, 0.38, ph)),
    emberRed,
    smoothstep(0.38, 1.0, ph)
  );
  vec3 deepInk = emberRed * 0.88;
  vec3 richArc = mix(deepInk, coreTone, 0.48 * (1.0 - ph * 0.55));

  float lineBlend = clamp(core * env * 0.78, 0.0, 0.82);
  vec3 outCol = mix(col, richArc, lineBlend);
  outCol += mix(marigold, emberRed, ph) * halo * env * 0.11;
  outCol += turmeric * core * env * (1.0 - ph * 0.65) * 0.10;
  return outCol;
}

vec3 applyTowerSignals(
  vec3 surfaceCol,
  vec4 logoSample,
  vec2 uv,
  float timeSec,
  float activeAmt
) {
  if (activeAmt <= 0.001) return surfaceCol;

  float s = max(uTowerScale, 0.2);
  vec2 d = uv - uTowerCenter;
  d.y /= max(uPaperAspect, 0.25);
  float dist = length(d);
  float rNorm = dist / s;
  if (rNorm > 0.34) return surfaceCol;

  vec2 dir = d / max(dist, 0.0001);
  float logoA = logoSample.a;
  vec3 col = surfaceCol;

  // Symmetric horizontal antenna broadcast lobes matching ab.png (( )) arcs
  float sideCone = smoothstep(0.46, 0.76, abs(dir.x));
  float upperTrim = smoothstep(-0.62, -0.14, dir.y);
  float lobeMask = sideCone * upperTrim;

  float cycleT = timeSec * 0.52;
  float beatDiff = (fract(cycleT) - 0.08) / 0.12;
  float beatPulse = exp(-beatDiff * beatDiff);
  float orbBreath = 0.28 + 0.72 * beatPulse;

  vec3 emberRed = vec3(0.847, 0.251, 0.173); // #D8402C
  vec3 marigold = vec3(0.949, 0.663, 0.235); // #F2A93C
  vec3 turmeric = vec3(0.961, 0.784, 0.298); // #F5C84C
  vec3 warmBone = vec3(0.969, 0.937, 0.902); // #F7EFE6

  // 1. Subtle crimson tower-head heartbeat & delicate warm core pulse
  float rg = rNorm / 0.042;
  float rc = rNorm / 0.019;
  float rr = (rNorm - 0.027) / 0.0065;
  float orbGlow = exp(-rg * rg);
  float orbCore = exp(-rc * rc);
  float onParchment = 1.0 - smoothstep(0.18, 0.72, logoA);
  float orbRing = exp(-rr * rr) * onParchment;
  col += (emberRed * 0.16 + marigold * 0.15) * orbGlow * orbBreath * activeAmt;
  col += mix(turmeric, warmBone, 0.40) * orbCore * (0.10 + 0.24 * beatPulse) * activeAmt;
  col += mix(emberRed, marigold, 0.58) * orbRing * (0.24 + 0.46 * beatPulse) * activeAmt;

  // 2. Energized surge rippling across ab.png's own painted (( )) arcs (rNorm ~0.059 & ~0.095)
  float innerDiff = (fract(cycleT - 0.06) - 0.08) / 0.12;
  float outerDiff = (fract(cycleT - 0.18) - 0.08) / 0.14;
  float innerSurge = exp(-innerDiff * innerDiff);
  float outerSurge = exp(-outerDiff * outerDiff);
  float rIn = (rNorm - 0.059) / 0.010;
  float rOut = (rNorm - 0.095) / 0.011;
  float paintedInner = exp(-rIn * rIn);
  float paintedOuter = exp(-rOut * rOut);
  float paintedInk = smoothstep(0.25, 0.85, logoA) * sideCone;
  vec3 boostTint = mix(marigold, turmeric, beatPulse * 0.65);
  col += boostTint * paintedInner * innerSurge * paintedInk * 0.34 * activeAmt;
  col += mix(boostTint, warmBone, 0.22) * paintedOuter * outerSurge * paintedInk * 0.40 * activeAmt;

  // 3. Three staggered outward airwave arcs across surrounding parchment
  col = blendEmittedWave(col, fract(cycleT - 0.18), rNorm, lobeMask, onParchment, activeAmt);
  col = blendEmittedWave(col, fract(cycleT - 0.18 + 0.3333), rNorm, lobeMask, onParchment, activeAmt);
  col = blendEmittedWave(col, fract(cycleT - 0.18 + 0.6667), rNorm, lobeMask, onParchment, activeAmt);

  return clamp(col, 0.0, 1.0);
}

vec3 sampleOdometerDigit(vec2 slotUv, float pos, float blurAmt) {
  float texU = mix(0.175, 0.325, slotUv.x);
  float baseV = (pos + slotUv.y) * 0.1;

  if (blurAmt <= 0.0004) {
    return texture2D(uEditionTex, vec2(texU, fract(baseV))).rgb;
  }

  // 5-tap vertical motion blur while spinning (matches React Bits CountUp feGaussianBlur)
  vec3 acc = texture2D(uEditionTex, vec2(texU, fract(baseV))).rgb * 0.30;
  acc += texture2D(uEditionTex, vec2(texU, fract(baseV - blurAmt))).rgb * 0.22;
  acc += texture2D(uEditionTex, vec2(texU, fract(baseV + blurAmt))).rgb * 0.22;
  acc += texture2D(uEditionTex, vec2(texU, fract(baseV - blurAmt * 2.0))).rgb * 0.13;
  acc += texture2D(uEditionTex, vec2(texU, fract(baseV + blurAmt * 2.0))).rgb * 0.13;
  return acc;
}

vec3 apply37thEdition(vec3 surfaceCol, vec2 uv, float timeSec) {
  float digitAlpha  = uMsgAlphas.x;
  float metaAlpha   = uMsgAlphas.y;
  float launchFlash = uMsgAlphas.z;
  float activeAmt   = uMsgAlphas.w;
  if (activeAmt <= 0.001 || (digitAlpha <= 0.001 && metaAlpha <= 0.001)) {
    return surfaceCol;
  }

  vec2 currentCenter = uMsgTransform.xy;
  float currentScale = uMsgTransform.z;
  float cycleTime    = uMsgTransform.w;

  vec3 deepInk  = vec3(0.145, 0.020, 0.012); // #250503 crisp dark outline
  vec3 darkRuby = vec3(0.285, 0.035, 0.020); // #490905 deep shadowed crimson
  vec3 richRed  = vec3(0.620, 0.088, 0.044); // #9E160B vivid logo crimson
  vec3 emberRed = vec3(0.847, 0.251, 0.173); // #D8402C Ember Red
  vec3 marigold = vec3(0.949, 0.663, 0.235); // #F2A93C Marigold
  vec3 turmeric = vec3(0.961, 0.784, 0.298); // #F5C84C Turmeric Gold
  vec3 warmBone = vec3(0.969, 0.937, 0.902); // #F7EFE6 Specular Glint

  vec3 col = surfaceCol;

  // 1. Origin ping ring & tapered signal beam from exact antenna center orb
  vec2 fromOrb = uv - uTowerCenter;
  float orbDist = length(vec2(fromOrb.x * uPaperAspect, fromOrb.y));
  float s = max(0.25, uTowerScale);

  if (cycleTime < 0.62 && orbDist < 0.20 * s) {
    float pingT = clamp(cycleTime / 0.60, 0.0, 1.0);
    float remPing = max(0.0, 1.0 - pingT);
    float pingR = mix(0.008 * s, 0.175 * s, 1.0 - pow(max(remPing, 0.0001), 2.2));
    float pingK = (orbDist - pingR) / (0.0072 * s);
    float pingRing = exp(-(pingK * pingK));
    float pingEnv = smoothstep(0.0, 0.10, pingT) * (1.0 - smoothstep(0.45, 1.0, pingT));
    vec3 pingCol = mix(warmBone, mix(turmeric, emberRed, pingT), 0.65);
    col = mix(col, pingCol, pingRing * pingEnv * 0.55 * activeAmt);
    col += mix(turmeric, warmBone, 0.40) * pingRing * pingEnv * 0.25 * activeAmt;
  }

  float alongUp = fromOrb.y * uUpSign;
  float msgDistUp = max(0.015, (currentCenter.y - uTowerCenter.y) * uUpSign);
  if (alongUp > 0.0 && alongUp < msgDistUp * 1.02) {
    float beamT = clamp(alongUp / msgDistUp, 0.0, 1.0);
    float halfBeamW = mix(0.006 * s, uEditionSize.x * 0.34 * currentScale, beamT);
    float beamK = abs(fromOrb.x) / max(halfBeamW, 0.001);
    float beamProfile = exp(-(beamK * beamK));
    float beamVert = smoothstep(0.0, 0.12, beamT) * (1.0 - smoothstep(0.68, 1.0, beamT));
    float upwardPulse = 0.72 + 0.28 * sin(beamT * 20.0 - timeSec * 14.0);
    float beamStrength = mix(0.26, 0.11, smoothstep(0.35, 0.85, cycleTime)) * digitAlpha;
    float beamMask = beamProfile * beamVert * upwardPulse * beamStrength;
    vec3 beamCol = mix(emberRed, turmeric, 1.0 - beamT * 0.55);
    col = mix(col, beamCol, beamMask * 0.75);
    col += mix(marigold, warmBone, 0.30) * beamMask * 0.35;
  }

  // 2. Top-down local UV inside the emblem box (localUv.y = 0 at TOP, 1 at BOTTOM)
  vec2 d = (uv - currentCenter) / max(uEditionSize * currentScale, vec2(0.0001));
  vec2 localUv = vec2(d.x + 0.5, 0.5 - d.y * uUpSign);
  if (localUv.x < 0.0 || localUv.x > 1.0 || localUv.y < 0.0 || localUv.y > 1.0) {
    return clamp(col, 0.0, 1.0);
  }

  vec3 masks = vec3(0.0);
  float pieceAlpha = 0.0;
  float pieceBlur = 0.0;

  const float CENTER_X = 0.500;
  const float DIGIT_HALF_STEP = 0.125; // "3" center = 0.375, "7" center = 0.625 -> midpoint = 0.500
  const float DIGIT_SLOT_W = 0.340;
  const float DIGIT_HALF_W = DIGIT_SLOT_W * 0.5;

  // --- Tens odometer slot ("0" -> "3" -> "0"): keep exact scale, clip cleanly above EDITION ---
  float tensMinX = (CENTER_X - DIGIT_HALF_STEP) - DIGIT_HALF_W;
  float tensMaxX = (CENTER_X - DIGIT_HALF_STEP) + DIGIT_HALF_W;
  if (
    digitAlpha > 0.001 &&
    localUv.x >= tensMinX && localUv.x <= tensMaxX &&
    localUv.y >= 0.14 && localUv.y <= 0.545
  ) {
    vec2 slotUv = vec2((localUv.x - tensMinX) / DIGIT_SLOT_W, (localUv.y - 0.14) / 0.48);
    float winFade = smoothstep(0.0, 0.11, slotUv.y) * smoothstep(0.545, 0.518, localUv.y);
    vec3 m = sampleOdometerDigit(slotUv, uOdometerDigits.x, uOdometerDigits.y) * winFade;
    if (m.g > 0.002 || m.b > 0.002) {
      masks = max(masks, m);
      pieceAlpha = max(pieceAlpha, digitAlpha);
      pieceBlur = max(pieceBlur, uOdometerDigits.y);
    }
  }

  // --- Ones odometer slot ("0" -> "7" -> "0"): keep exact scale, clip cleanly above EDITION ---
  float onesMinX = (CENTER_X + DIGIT_HALF_STEP) - DIGIT_HALF_W;
  float onesMaxX = (CENTER_X + DIGIT_HALF_STEP) + DIGIT_HALF_W;
  if (
    digitAlpha > 0.001 &&
    localUv.x >= onesMinX && localUv.x <= onesMaxX &&
    localUv.y >= 0.14 && localUv.y <= 0.545
  ) {
    vec2 slotUv = vec2((localUv.x - onesMinX) / DIGIT_SLOT_W, (localUv.y - 0.14) / 0.48);
    float winFade = smoothstep(0.0, 0.11, slotUv.y) * smoothstep(0.545, 0.518, localUv.y);
    vec3 m = sampleOdometerDigit(slotUv, uOdometerDigits.z, uOdometerDigits.w) * winFade;
    if (m.g > 0.002 || m.b > 0.002) {
      masks = max(masks, m);
      pieceAlpha = max(pieceAlpha, digitAlpha);
      pieceBlur = max(pieceBlur, uOdometerDigits.w);
    }
  }

  // --- Superscript "th": hung optically beside upper-right of "7" (ignored in alignment, safe < 0.95) ---
  if (
    metaAlpha > 0.001 &&
    localUv.x >= 0.755 && localUv.x <= 0.945 &&
    localUv.y >= 0.15 && localUv.y <= 0.35
  ) {
    vec2 subUv = vec2((localUv.x - 0.755) / 0.19, (localUv.y - 0.15) / 0.20);
    vec2 atlasUv = vec2(mix(0.570, 0.922, subUv.x), mix(0.117, 0.302, subUv.y));
    vec3 m = texture2D(uEditionTex, atlasUv).rgb;
    if (m.g > 0.002 || m.b > 0.002) {
      masks = max(masks, m);
      pieceAlpha = max(pieceAlpha, metaAlpha);
    }
  }

  // --- Wide-tracked "EDITION" + symmetric flanking bars: snug directly under "37" ---
  if (
    metaAlpha > 0.001 &&
    localUv.x >= 0.06 && localUv.x <= 0.94 &&
    localUv.y >= 0.445 && localUv.y <= 0.685
  ) {
    vec2 subUv = vec2((localUv.x - 0.06) / 0.88, (localUv.y - 0.445) / 0.24);
    vec2 atlasUv = vec2(mix(0.520, 0.980, subUv.x), mix(0.620, 0.680, subUv.y));
    vec3 m = texture2D(uEditionTex, atlasUv).rgb;
    if (m.g > 0.002 || m.b > 0.002) {
      masks = max(masks, m);
      pieceAlpha = max(pieceAlpha, metaAlpha);
      if (m.g > 0.05) pieceBlur = 0.0;
    }
  }

  if (pieceAlpha <= 0.001 || (masks.g <= 0.002 && masks.b <= 0.002)) {
    return clamp(col, 0.0, 1.0);
  }

  // Crisp edge shaping when stationary, naturally soft while spinning with motion blur
  float sharpen = 1.0 - clamp(pieceBlur * 75.0, 0.0, 0.85);
  float fillMask   = mix(masks.r, smoothstep(0.26, 0.72, masks.r), sharpen);
  float strokeMask = mix(masks.g, smoothstep(0.22, 0.70, masks.g), sharpen);
  float glowMask   = masks.b;

  // Deep high-contrast dark crimson vertical shading
  float bodyShade = smoothstep(0.15, 0.55, 1.0 - localUv.y) * (1.0 - 0.30 * smoothstep(0.68, 0.90, 1.0 - localUv.y));
  vec3 bodyCol = mix(darkRuby, richRed, bodyShade);
  bodyCol = mix(bodyCol, emberRed, 0.22 * smoothstep(0.28, 0.62, 1.0 - localUv.y));

  // Sweeping diagonal molten-gold metallic shine
  float sheenPhase = fract(max(0.0, cycleTime - 0.45) * 0.58);
  float sheenPos = mix(-0.35, 1.45, sheenPhase);
  float diag = dot(vec2(localUv.x, 1.0 - localUv.y), normalize(vec2(0.82, 0.57)));
  float sheenK = (diag - sheenPos) / 0.070;
  float fineK = (diag - sheenPos) / 0.022;
  float sheenBand = exp(-(sheenK * sheenK));
  float fineGlint = exp(-(fineK * fineK));

  vec3 shinyBody = bodyCol;
  shinyBody = mix(shinyBody, marigold, clamp(sheenBand * 0.52 + launchFlash * 0.45, 0.0, 1.0));
  shinyBody = mix(shinyBody, turmeric, fineGlint * 0.60);
  shinyBody += warmBone * (fineGlint * 0.30 + launchFlash * 0.25);

  float rimOnly = clamp(strokeMask - fillMask, 0.0, 1.0);
  float outerGlow = clamp(glowMask * (1.0 - strokeMask * 0.88), 0.0, 1.0);
  float glowBreath = 0.80 + 0.20 * sin(timeSec * 5.2);

  // Warm glowing ember aura
  vec3 auraColor = mix(emberRed, marigold, 0.48 + 0.22 * sheenBand);
  col = mix(col, auraColor, outerGlow * (0.28 + launchFlash * 0.24) * glowBreath * pieceAlpha);
  col += turmeric * outerGlow * 0.12 * glowBreath * pieceAlpha;

  // Crisp dark crimson outline + glossy subtly transparent lettering (~84% opacity)
  col = mix(col, deepInk, rimOnly * 0.84 * pieceAlpha);
  float letterAlpha = fillMask * (0.82 + 0.08 * sheenBand) * pieceAlpha;
  col = mix(col, shinyBody, letterAlpha);
  col += mix(turmeric, warmBone, 0.55) * fineGlint * fillMask * 0.24 * pieceAlpha;

  return clamp(col, 0.0, 1.0);
}

vec3 applyVolcanoEruption(
  vec3 surfaceCol,
  vec4 logoSample,
  vec2 uv,
  float timeSec,
  float activeAmt
) {
  if (activeAmt <= 0.001) return surfaceCol;

  float s = max(0.25, uVolcanoScale);
  vec2 d = uv - uVolcanoCrater;
  d.y /= max(0.25, uPaperAspect);
  d /= s;

  // Tight spatial early-out: ~93% of parchment pixels skip all math in 1 branch
  if (abs(d.x) > 0.145 || d.y < -0.135 || d.y > 0.165) {
    return surfaceCol;
  }

  vec3 emberRed = vec3(0.847, 0.251, 0.173); // #D8402C
  vec3 marigold = vec3(0.949, 0.663, 0.235); // #F2A93C
  vec3 turmeric = vec3(0.961, 0.784, 0.298); // #F5C84C
  vec3 warmBone = vec3(0.969, 0.937, 0.902); // #F7EFE6
  vec3 ashSmoke = vec3(0.235, 0.135, 0.095); // warm volcanic ash

  // Slow, rhythmic breathing magma surge (~5.2s smooth cycle)
  float swell = 0.5 + 0.5 * sin(timeSec * 1.21);
  float smoothSwell = swell * swell * (3.0 - 2.0 * swell);

  vec3 col = surfaceCol;

  // 1. Crater magma pulse (warm glowing caldera right at the rim)
  float craterR = length(vec2(d.x * 1.15, (d.y - 0.002) * 2.2));
  float crK = craterR / 0.024;
  float craterGlow = exp(-crK * crK) * (0.65 + 0.45 * smoothSwell);
  vec3 craterCol = mix(emberRed, mix(turmeric, warmBone, smoothSwell * 0.45), craterGlow);

  // 2. Slow, smooth viscous lava streams flowing down the volcano slopes
  float down = -d.y;
  float slopeMask = smoothstep(-0.004, 0.006, down) * smoothstep(0.096, 0.082, down);
  float halfConeW = 0.015 + max(0.0, down) * 0.84;
  float insideCone = smoothstep(halfConeW + 0.004, halfConeW - 0.004, abs(d.x));

  float flowT = timeSec * 0.42;

  float pathL = -0.006 - down * 0.44 + sin(down * 68.0 - flowT * 1.1) * 0.0055;
  float distL = abs(d.x - pathL);
  float widthL = mix(0.0075, 0.0105, down / 0.092);
  float streamL = smoothstep(widthL, widthL * 0.22, distL);

  float pathR = 0.007 + down * 0.38 + cos(down * 62.0 - flowT * 0.92 + 1.1) * 0.0048;
  float distR = abs(d.x - pathR);
  float widthR = mix(0.0062, 0.0082, down / 0.092);
  float streamR = smoothstep(widthR, widthR * 0.24, distR) * smoothstep(0.086, 0.068, down);

  float pathC = sin(down * 55.0 - flowT * 0.8 + 2.3) * 0.0042;
  float streamC = smoothstep(0.0052, 0.0012, abs(d.x - pathC)) * smoothstep(0.062, 0.042, down);

  float lavaPulseL = 0.55 + 0.45 * sin(down * 85.0 - flowT * 3.1);
  float lavaPulseR = 0.55 + 0.45 * sin(down * 92.0 - flowT * 2.6 + 1.7);
  float lavaPulseC = 0.55 + 0.45 * sin(down * 78.0 - flowT * 2.2 + 3.1);

  float lavaMask = clamp(max(streamL, max(streamR, streamC)), 0.0, 1.0) * slopeMask * insideCone;
  float heat = clamp(
    (streamL * lavaPulseL + streamR * lavaPulseR + streamC * lavaPulseC) *
      (1.0 - down * 4.2) +
      0.28 * smoothSwell,
    0.0,
    1.0
  );

  vec3 lavaCol = mix(emberRed, marigold, smoothstep(0.15, 0.58, heat));
  lavaCol = mix(lavaCol, turmeric, smoothstep(0.55, 0.88, heat));
  lavaCol = mix(lavaCol, warmBone, smoothstep(0.84, 1.0, heat) * 0.55);

  float basePool =
    smoothstep(0.010, 0.0, abs(down - 0.088)) *
    smoothstep(0.056, 0.014, abs(d.x + 0.012)) *
    (0.55 + 0.45 * sin(d.x * 95.0 - flowT * 1.8));

  float coneAlpha = smoothstep(0.15, 0.75, logoSample.a);
  col = mix(col, lavaCol, clamp(lavaMask * 0.92 * coneAlpha, 0.0, 0.92) * activeAmt);
  col += mix(emberRed, marigold, 0.55) * basePool * 0.36 * activeAmt;

  // 3. Smooth volcanic eruption plume & rising glowing embers above crater
  float up = d.y;
  if (up > -0.005) {
    float plumeT = timeSec * 1.35;

    float curlX1 = sin(up * 52.0 - plumeT * 2.1) * (0.008 + up * 0.14);
    float curlX2 = cos(up * 46.0 - plumeT * 1.7 + 1.4) * (0.007 + up * 0.12) + 0.010;

    float plumeEnv = smoothstep(0.0, 0.018, up) * smoothstep(0.132, 0.032, up);
    float wk1 = (d.x - curlX1) / (0.011 + up * 0.16);
    float wk2 = (d.x - curlX2) / (0.010 + up * 0.14);
    float wisp1 = exp(-wk1 * wk1) * plumeEnv;
    float wisp2 = exp(-wk2 * wk2) * plumeEnv * 0.75;

    float smokeAmt = clamp((wisp1 + wisp2) * 0.42, 0.0, 0.48) * activeAmt;
    float underGlow = smoothstep(0.075, 0.0, up) * (0.65 + 0.35 * smoothSwell);
    vec3 plumeCol = mix(ashSmoke, mix(emberRed, marigold, underGlow), underGlow * 0.72);
    col = mix(col, plumeCol, smokeAmt * (1.0 - logoSample.a * 0.45));

    vec3 emberLight = vec3(0.0);
    float emberWeight = 0.0;

    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float phase = fract(timeSec * 0.46 + fi * 0.213);
      float spread = (mod(fi, 2.0) < 0.5 ? -1.0 : 1.0) * (0.018 + 0.011 * mod(fi * 1.7, 2.5));
      float safePhase = max(0.0, phase);
      float px = spread * pow(safePhase, 0.85) + sin(phase * 6.28 + fi) * 0.004;
      float py = 0.006 + 0.125 * phase - 0.052 * phase * phase;

      float distE = length(vec2(d.x - px, d.y - py));
      float radiusE = mix(0.0072, 0.0038, phase);
      float ke = distE / radiusE;
      float dotE = exp(-ke * ke);

      float envE = smoothstep(0.0, 0.12, phase) * (1.0 - smoothstep(0.58, 1.0, phase));
      vec3 eCol = mix(warmBone, mix(turmeric, emberRed, phase), smoothstep(0.0, 0.65, phase));

      emberLight += eCol * dotE * envE;
      emberWeight += dotE * envE;
    }

    float eMask = clamp(emberWeight * 0.92 * activeAmt, 0.0, 0.95);
    vec3 eTarget = clamp(emberLight / max(emberWeight, 0.001), 0.0, 1.0);
    col = mix(col, eTarget, eMask);
    col += emberLight * 0.28 * activeAmt;
  }

  col += craterCol * craterGlow * 0.42 * activeAmt;

  return clamp(col, 0.0, 1.0);
}

void main() {
  vec4 parch = texture2D(uParchmentTex, vUv);
  if (parch.a <= 0.025) discard;

  vec3 surface = uPaperColor;
  if (gl_FrontFacing) {
    vec4 logoSample = texture2D(uLogoInkTex, vUv);
    float logoA = logoSample.a;
    vec3 logoRgb = logoA > 0.004 ? clamp(logoSample.rgb / logoA, 0.0, 1.0) : vec3(0.0);

    // Preserve vivid full-color ab.png theme with only +/-4% parchment fiber integration
    float grain = dot(parch.rgb, vec3(0.3, 0.59, 0.11));
    float inkGrain = mix(0.96, 1.04, smoothstep(0.45, 0.9, grain));

    // Matching diagonal crimson -> marigold -> gold sheen aligned to circuit streaks
    float cycle = fract(uTime * 0.25);
    float sweepPos = mix(-0.75, 1.75, smoothstep(0.0, 0.52, cycle));
    float diag = dot(vUv - 0.5, normalize(vec2(0.79, 0.61))) + 0.5;
    float band = uTime > 0.001 ? exp(-pow((diag - sweepPos) / 0.11, 2.0)) : 0.0;
    float logoMask = smoothstep(0.45, 0.92, logoA);

    vec3 gradA = vec3(0.847, 0.251, 0.173); // #D8402C Ember Red
    vec3 gradB = vec3(0.949, 0.663, 0.235); // #F2A93C Marigold
    vec3 gradC = vec3(0.961, 0.784, 0.298); // #F5C84C Turmeric Gold
    vec3 gradD = vec3(0.969, 0.937, 0.902); // #F7EFE6 Warm Bone highlight
    vec3 sheenGrad = mix(gradA, gradB, smoothstep(0.15, 0.55, vUv.x + vUv.y * 0.35));
    sheenGrad = mix(sheenGrad, gradC, smoothstep(0.45, 0.88, diag));
    vec3 sheenColor = mix(sheenGrad, gradD, band * 0.35);

    float logoLum = dot(logoRgb, vec3(0.299, 0.587, 0.114));
    vec3 richLogo = logoRgb * inkGrain + sheenGrad * (0.045 + 0.035 * uFlagStrength) * logoMask;
    richLogo += sheenColor * band * (0.14 + 0.16 * logoLum) * logoMask;

    surface = mix(parch.rgb, clamp(richLogo, 0.0, 1.0), logoA);
    surface = applyTowerSignals(surface, logoSample, vUv, uTime, uSignalActive);
    surface = apply37thEdition(surface, vUv, uTime);
    surface = applyVolcanoEruption(surface, logoSample, vUv, uTime, uVolcanoActive);
  }

  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;

  vec3 lightDir = normalize(vec3(-0.36, 0.58, 0.84));
  float diff = max(dot(n, lightDir), 0.0);
  vec3 refl = reflect(-lightDir, n);
  float spec = pow(max(refl.z, 0.0), 14.0) * 0.025;

  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 lit = surface * (0.58 + 0.50 * diff) + warmBone * spec;
  float lightingMix = mix(0.48, 1.0, smoothstep(0.0, 0.4, uFlagStrength * 0.9));
  vec3 color = mix(surface, lit, lightingMix);

  gl_FragColor = vec4(color * parch.a, parch.a);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    if (import.meta.env.DEV) {
      console.warn('PaperCrumple shader compile error:', gl.getShaderInfoLog(shader));
    }
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vsSrc: string,
  fsSrc: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const program = gl.createProgram();
  if (!vs || !fs || !program) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function buildGrid(cols: number, rows: number) {
  const vertCount = (cols + 1) * (rows + 1);
  const uvs = new Float32Array(vertCount * 2);
  const indices = new Uint16Array(cols * rows * 6);

  let vi = 0;
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      uvs[vi++] = c / cols;
      uvs[vi++] = v;
    }
  }

  let ii = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = a + cols + 2;
      const e = a + cols + 1;
      indices[ii++] = a;
      indices[ii++] = b;
      indices[ii++] = d;
      indices[ii++] = a;
      indices[ii++] = d;
      indices[ii++] = e;
    }
  }

  return { uvs, indices };
}

function buildPerspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

const PaperCrumple = ({
  src,
  logoSrc,
  logoMode = 'full-color',
  enableTowerSignals = true,
  enableVolcano = false,
  restingTiltDeg,
  alt = "Abacus'27 Official Logo",
  width = 320,
  height = 320,
  sceneHeight = 420,
  rotation = -2.5,
  flagWave = true,
  flagGustDuration = 2.6,
  flagPauseDuration = 2.4,
  paperColor = PARCHMENT_BACK_RGB,
  canInit = true,
  active = true,
  onReady,
  className = '',
  style,
}: PaperCrumpleProps) => {
  const resolvedSrc = logoSrc ?? src ?? abacus27LogoDefault;
  const resolvedRotation = restingTiltDeg ?? rotation;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);
  const activeRef = useRef(Boolean(active));
  const wakeLoopRef = useRef<() => void>(() => {});

  const [fallbackState, setFallbackState] = useState<{
    src: string;
    active: boolean;
    url: string;
  }>({
    src: resolvedSrc,
    active: false,
    url: '',
  });
  const fallback = fallbackState.src === resolvedSrc && fallbackState.active;

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    activeRef.current = Boolean(active);
    if (active) {
      wakeLoopRef.current();
    }
  }, [active]);

  useEffect(() => {
    if (!canInit) return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || !resolvedSrc) return undefined;

    let disposed = false;
    let builtSet: LeftLogoPaperSet | null = null;
    let loadedImg: HTMLImageElement | null = null;
    let readyReported = false;

    const reportReady = () => {
      if (!disposed && !readyReported) {
        readyReported = true;
        onReadyRef.current?.();
      }
    };

    const triggerFallback = (fallbackUrl = '') => {
      if (disposed) return;
      let resolvedUrl = fallbackUrl || builtSet?.fallbackUrl || '';
      if (!resolvedUrl && loadedImg) {
        builtSet = createLeftLogoPaperSet(loadedImg, width, height, true, logoMode, enableVolcano);
        resolvedUrl = builtSet.fallbackUrl;
      }
      queueMicrotask(() => {
        if (disposed) return;
        setFallbackState({ src: resolvedSrc, active: true, url: resolvedUrl || resolvedSrc });
        reportReady();
      });
    };

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduceMotion = media.matches;

    if (reduceMotion) {
      const reducedImg = new Image();
      reducedImg.crossOrigin = 'anonymous';
      reducedImg.onload = () => {
        if (disposed) return;
        builtSet = createLeftLogoPaperSet(reducedImg, width, height, true, logoMode, enableVolcano);
        triggerFallback(builtSet.fallbackUrl);
      };
      reducedImg.onerror = () => triggerFallback(resolvedSrc);
      reducedImg.src = resolvedSrc;
      return () => {
        disposed = true;
      };
    }

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });

    if (!gl) {
      const fbImg = new Image();
      fbImg.crossOrigin = 'anonymous';
      fbImg.onload = () => {
        if (!disposed) {
          builtSet = createLeftLogoPaperSet(fbImg, width, height, true, logoMode, enableVolcano);
          triggerFallback(builtSet.fallbackUrl);
        }
      };
      fbImg.onerror = () => triggerFallback(resolvedSrc);
      fbImg.src = resolvedSrc;
      return () => {
        disposed = true;
      };
    }

    let paperProgram: WebGLProgram | null = null;
    let sparkProgram: WebGLProgram | null = null;
    let uvBuffer: WebGLBuffer | null = null;
    let idxBuffer: WebGLBuffer | null = null;
    let sparkBuffer: WebGLBuffer | null = null;
    let parchmentTex: WebGLTexture | null = null;
    let logoInkTex: WebGLTexture | null = null;
    let editionTex: WebGLTexture | null = null;

    let aUvLoc = -1;
    let uProjLoc: WebGLUniformLocation | null = null;
    let uCamZLoc: WebGLUniformLocation | null = null;
    let uAspectLoc: WebGLUniformLocation | null = null;
    let uScrambleLoc: WebGLUniformLocation | null = null;
    let uRotationLoc: WebGLUniformLocation | null = null;
    let uFlagTimeLoc: WebGLUniformLocation | null = null;
    let uFlagStrengthLoc: WebGLUniformLocation | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uParchmentTexLoc: WebGLUniformLocation | null = null;
    let uLogoInkTexLoc: WebGLUniformLocation | null = null;
    let uEditionTexLoc: WebGLUniformLocation | null = null;
    let uEditionSizeLoc: WebGLUniformLocation | null = null;
    let uUpSignLoc: WebGLUniformLocation | null = null;
    let uMsgTransformLoc: WebGLUniformLocation | null = null;
    let uMsgAlphasLoc: WebGLUniformLocation | null = null;
    let uOdometerDigitsLoc: WebGLUniformLocation | null = null;
    let uPaperColorLoc: WebGLUniformLocation | null = null;
    let uTowerCenterLoc: WebGLUniformLocation | null = null;
    let uTowerScaleLoc: WebGLUniformLocation | null = null;
    let uPaperAspectLoc: WebGLUniformLocation | null = null;
    let uSignalActiveLoc: WebGLUniformLocation | null = null;
    let uVolcanoCraterLoc: WebGLUniformLocation | null = null;
    let uVolcanoScaleLoc: WebGLUniformLocation | null = null;
    let uVolcanoActiveLoc: WebGLUniformLocation | null = null;

    let aSparkDataLoc = -1;
    let uSparkProjLoc: WebGLUniformLocation | null = null;
    let uSparkCamZLoc: WebGLUniformLocation | null = null;
    let uSparkDprLoc: WebGLUniformLocation | null = null;

    const { indices } = buildGrid(GRID_X, GRID_Y);
    const sparkPool = createSparkPool(SPARK_COUNT, 202744);

    const sheetAspect = height / Math.max(1, width);
    const rotRad = (resolvedRotation * Math.PI) / 180;
    const fovRad = (34 * Math.PI) / 180;
    const fovFactor = 1.0 / Math.tan(fovRad / 2);

    let textureReady = false;
    let inView = false;
    let contextLost = false;
    let rafId = 0;

    let breezeClock = 0;
    let flagTime = 0;
    let flagStrength = activeRef.current ? 0.22 : 0;
    let emberTime = 0;
    let signalActive = 0;
    let editionActive = 0;
    let volcanoActive = 0;
    let lastFrameTime = 0;
    let currentDpr = 1;

    let projMatrix = buildPerspective(fovRad, 1, 0.1, 20);
    let camZ = 2.4;

    const cycleSec = Math.max(0.4, flagGustDuration) + Math.max(0.2, flagPauseDuration);

    const drawFrame = () => {
      if (
        disposed ||
        !textureReady ||
        !builtSet ||
        contextLost ||
        !paperProgram ||
        !sparkProgram ||
        !uvBuffer ||
        !idxBuffer ||
        !sparkBuffer ||
        !parchmentTex ||
        !logoInkTex ||
        !editionTex
      ) {
        return;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // Pass 1: Matte burnt parchment logo sheet with analytical normals & fast ignition lip
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);

      gl.useProgram(paperProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.enableVertexAttribArray(aUvLoc);
      gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, parchmentTex);
      gl.uniform1i(uParchmentTexLoc, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, logoInkTex);
      gl.uniform1i(uLogoInkTexLoc, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, editionTex);
      gl.uniform1i(uEditionTexLoc, 2);

      gl.uniformMatrix4fv(uProjLoc, false, projMatrix);
      gl.uniform1f(uCamZLoc, camZ);
      gl.uniform1f(uAspectLoc, sheetAspect);
      gl.uniform1f(uScrambleLoc, 0.008);
      gl.uniform1f(uRotationLoc, rotRad);
      const towerMetrics = builtSet.towerMetrics;
      const volcanoMetrics = builtSet.volcanoMetrics;
      const paperAspect = 1 / Math.max(0.25, sheetAspect);
      const upSign = 1.0;
      const editionW = 0.53 * towerMetrics.logoScale;
      const editionH = editionW * paperAspect;
      const antennaClearance = 0.105 * towerMetrics.logoDrawHNorm;
      const rawCenterY =
        towerMetrics.centerUv[1] + upSign * (antennaClearance + editionH * 0.34);
      const editionCenterY = Math.min(rawCenterY, 0.942 - editionH * 0.32);
      const restCenter: [number, number] = [towerMetrics.centerUv[0], editionCenterY];
      const activeRollAmt =
        enableTowerSignals && !reduceMotion && activeRef.current ? editionActive : 0;
      const roll = compute37thRollFrame(
        emberTime,
        activeRollAmt,
        towerMetrics.centerUv,
        restCenter,
        editionH,
        upSign,
      );

      gl.uniform1f(uFlagTimeLoc, flagTime);
      gl.uniform1f(uFlagStrengthLoc, flagStrength);
      gl.uniform1f(uTimeLoc, emberTime);
      gl.uniform2f(uEditionSizeLoc, editionW, editionH);
      gl.uniform1f(uUpSignLoc, upSign);
      gl.uniform4f(
        uMsgTransformLoc,
        roll.center[0],
        roll.center[1],
        roll.scale,
        roll.cycleTime,
      );
      gl.uniform4f(
        uMsgAlphasLoc,
        roll.digitAlpha,
        roll.metaAlpha,
        roll.launchFlash,
        activeRollAmt,
      );
      gl.uniform4f(
        uOdometerDigitsLoc,
        roll.tens[0],
        roll.tens[1],
        roll.ones[0],
        roll.ones[1],
      );
      gl.uniform3f(uPaperColorLoc, paperColor[0], paperColor[1], paperColor[2]);
      gl.uniform2f(uTowerCenterLoc, towerMetrics.centerUv[0], towerMetrics.centerUv[1]);
      gl.uniform1f(uTowerScaleLoc, towerMetrics.logoScale);
      gl.uniform1f(uPaperAspectLoc, 1 / Math.max(0.25, sheetAspect));
      gl.uniform1f(uSignalActiveLoc, enableTowerSignals ? signalActive : 0);
      gl.uniform2f(uVolcanoCraterLoc, volcanoMetrics.craterUv[0], volcanoMetrics.craterUv[1]);
      gl.uniform1f(uVolcanoScaleLoc, volcanoMetrics.logoScale);
      gl.uniform1f(uVolcanoActiveLoc, enableVolcano ? volcanoActive : 0);

      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(aUvLoc);

      if (activeRef.current) {
        // Pass 2: Subtle additive rising sparks near charred corners (zero corner flames)
        gl.disable(gl.DEPTH_TEST);
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);

        gl.useProgram(sparkProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
        gl.enableVertexAttribArray(aSparkDataLoc);
        gl.vertexAttribPointer(aSparkDataLoc, 4, gl.FLOAT, false, 0, 0);

        gl.uniformMatrix4fv(uSparkProjLoc, false, projMatrix);
        gl.uniform1f(uSparkCamZLoc, camZ);
        gl.uniform1f(uSparkDprLoc, currentDpr);

        gl.drawArrays(gl.POINTS, 0, sparkPool.getDrawCount(SPARK_COUNT));
        gl.disableVertexAttribArray(aSparkDataLoc);
        gl.depthMask(true);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (
        disposed ||
        !textureReady ||
        contextLost ||
        !inView ||
        document.hidden ||
        !activeRef.current
      ) {
        return;
      }

      const dt = lastFrameTime ? Math.min(0.033, (now - lastFrameTime) / 1000) : 1 / 60;
      lastFrameTime = now;
      emberTime += dt;

      const targetSignal = activeRef.current && !reduceMotion && enableTowerSignals ? 1 : 0;
      if (signalActive < targetSignal) {
        signalActive = Math.min(targetSignal, signalActive + dt / 0.4);
      } else if (signalActive > targetSignal) {
        signalActive = Math.max(targetSignal, signalActive - dt / 0.25);
      }

      if (editionActive < targetSignal) {
        editionActive = Math.min(targetSignal, editionActive + dt / 0.35);
      } else if (editionActive > targetSignal) {
        editionActive = Math.max(targetSignal, editionActive - dt / 0.2);
      }

      const targetVolcano = activeRef.current && !reduceMotion && enableVolcano ? 1 : 0;
      if (volcanoActive < targetVolcano) {
        volcanoActive = Math.min(targetVolcano, volcanoActive + dt / 0.45);
      } else if (volcanoActive > targetVolcano) {
        volcanoActive = Math.max(targetVolcano, volcanoActive - dt / 0.25);
      }

      if (flagWave) {
        breezeClock += dt;
        flagTime += dt;
        const mod = breezeClock % cycleSec;
        const swell =
          mod < flagGustDuration ? Math.pow(Math.sin((mod / flagGustDuration) * Math.PI), 1.45) : 0;
        flagStrength = Math.max(0.18, Math.min(1, 0.2 + 0.8 * swell));
      } else {
        flagStrength = 0;
      }

      if (sparkBuffer && sparkPool) {
        sparkPool.update(dt, emberTime, flagStrength, 1.0, SPARK_COUNT, (u, v) =>
          projectFlatSheetPoint(u, v, sheetAspect, rotRad, flagTime, flagStrength, camZ),
        );
        gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkPool.vertexData);
      }

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (
        !rafId &&
        !disposed &&
        textureReady &&
        inView &&
        !document.hidden &&
        !contextLost &&
        activeRef.current
      ) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };
    wakeLoopRef.current = wake;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const rootW = Math.max(1, rect.width);
      const rootH = Math.max(1, rect.height);
      const cw = rootW + BLEED_PX * 2;
      const ch = rootH + BLEED_PX * 2;
      const rawDpr = Math.min(window.devicePixelRatio || 1, 2.0);
      const maxSide = Math.max(cw, ch);
      currentDpr = Math.min(rawDpr, 760 / Math.max(1, maxSide));

      canvas.width = Math.min(760, Math.round(cw * currentDpr));
      canvas.height = Math.min(760, Math.round(ch * currentDpr));
      gl.viewport(0, 0, canvas.width, canvas.height);

      const displayW = Math.min(
        width,
        Math.max(1, rootW - 44),
        Math.max(1, rootH - 44) / sheetAspect,
      );
      camZ = (fovFactor * ch * 0.5) / Math.max(1, displayW);
      projMatrix = buildPerspective(fovRad, cw / ch, 0.1, 20);
      drawFrame();
    };

    const checkInitialView = () => {
      const rect = root.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight;
      if (visible && !inView) {
        inView = true;
        wake();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(root);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        lastFrameTime = 0;
        if (!inView) {
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        } else if (activeRef.current) {
          drawFrame();
          wake();
        }
      },
      { threshold: 0, rootMargin: '150px 0px' },
    );
    io.observe(root);

    const handleVisibility = () => {
      lastFrameTime = 0;
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (inView && activeRef.current) {
        wake();
      }
    };

    const handleMotionChange = () => {
      reduceMotion = media.matches;
      if (reduceMotion) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        flagStrength = 0;
        triggerFallback();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      triggerFallback();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    media.addEventListener('change', handleMotionChange);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const uploadCanvasTex = (
      tex: WebGLTexture,
      srcCanvas: HTMLCanvasElement,
      mipmapped = false,
    ) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mipmapped ? 1 : 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
      const isPot =
        (srcCanvas.width & (srcCanvas.width - 1)) === 0 &&
        (srcCanvas.height & (srcCanvas.height - 1)) === 0;
      if (mipmapped && isPot) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      void (async () => {
        // Frame 1: Yield past initial mount paint before synthesizing parchment & ink logo
        await yieldFrame();
        if (disposed || contextLost) return;
        if (enableTowerSignals) {
          await ensureRyeEditionFont();
          if (disposed || contextLost) return;
        }
        builtSet = createLeftLogoPaperSet(img, width, height, false, logoMode, enableVolcano);

        // Frame 2: Yield before GLSL shader compilation, mipmap uploads & static pre-warm draw
        await yieldFrame();
        if (disposed || contextLost) return;

        paperProgram = createProgram(gl, VERT_SRC, FRAG_SRC);
        sparkProgram = createProgram(gl, GLSL_SCROLL_SPARK_VERT, GLSL_SCROLL_SPARK_FRAG);
        uvBuffer = gl.createBuffer();
        idxBuffer = gl.createBuffer();
        sparkBuffer = gl.createBuffer();
        parchmentTex = gl.createTexture();
        logoInkTex = gl.createTexture();
        if (enableTowerSignals) {
          editionTex = upload37thOdometerTexture(gl);
        } else {
          editionTex = gl.createTexture();
          if (editionTex) {
            gl.bindTexture(gl.TEXTURE_2D, editionTex);
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              1,
              1,
              0,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              new Uint8Array([0, 0, 0, 255]),
            );
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          }
        }

        if (
          !paperProgram ||
          !sparkProgram ||
          !uvBuffer ||
          !idxBuffer ||
          !sparkBuffer ||
          !parchmentTex ||
          !logoInkTex ||
          !editionTex
        ) {
          builtSet = createLeftLogoPaperSet(img, width, height, true, logoMode, enableVolcano);
          triggerFallback(builtSet.fallbackUrl);
          return;
        }

        const gridData = buildGrid(GRID_X, GRID_Y);
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, gridData.uvs, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridData.indices, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, sparkPool.vertexData.byteLength, gl.DYNAMIC_DRAW);

        aUvLoc = gl.getAttribLocation(paperProgram, 'aUv');
        uProjLoc = gl.getUniformLocation(paperProgram, 'uProj');
        uCamZLoc = gl.getUniformLocation(paperProgram, 'uCamZ');
        uAspectLoc = gl.getUniformLocation(paperProgram, 'uAspect');
        uScrambleLoc = gl.getUniformLocation(paperProgram, 'uScramble');
        uRotationLoc = gl.getUniformLocation(paperProgram, 'uRotation');
        uFlagTimeLoc = gl.getUniformLocation(paperProgram, 'uFlagTime');
        uFlagStrengthLoc = gl.getUniformLocation(paperProgram, 'uFlagStrength');
        uTimeLoc = gl.getUniformLocation(paperProgram, 'uTime');
        uParchmentTexLoc = gl.getUniformLocation(paperProgram, 'uParchmentTex');
        uLogoInkTexLoc = gl.getUniformLocation(paperProgram, 'uLogoInkTex');
        uEditionTexLoc = gl.getUniformLocation(paperProgram, 'uEditionTex');
        uEditionSizeLoc = gl.getUniformLocation(paperProgram, 'uEditionSize');
        uUpSignLoc = gl.getUniformLocation(paperProgram, 'uUpSign');
        uMsgTransformLoc = gl.getUniformLocation(paperProgram, 'uMsgTransform');
        uMsgAlphasLoc = gl.getUniformLocation(paperProgram, 'uMsgAlphas');
        uOdometerDigitsLoc = gl.getUniformLocation(paperProgram, 'uOdometerDigits');
        uPaperColorLoc = gl.getUniformLocation(paperProgram, 'uPaperColor');
        uTowerCenterLoc = gl.getUniformLocation(paperProgram, 'uTowerCenter');
        uTowerScaleLoc = gl.getUniformLocation(paperProgram, 'uTowerScale');
        uPaperAspectLoc = gl.getUniformLocation(paperProgram, 'uPaperAspect');
        uSignalActiveLoc = gl.getUniformLocation(paperProgram, 'uSignalActive');
        uVolcanoCraterLoc = gl.getUniformLocation(paperProgram, 'uVolcanoCrater');
        uVolcanoScaleLoc = gl.getUniformLocation(paperProgram, 'uVolcanoScale');
        uVolcanoActiveLoc = gl.getUniformLocation(paperProgram, 'uVolcanoActive');

        aSparkDataLoc = gl.getAttribLocation(sparkProgram, 'aSparkData');
        uSparkProjLoc = gl.getUniformLocation(sparkProgram, 'uProj');
        uSparkCamZLoc = gl.getUniformLocation(sparkProgram, 'uCamZ');
        uSparkDprLoc = gl.getUniformLocation(sparkProgram, 'uDpr');

        uploadCanvasTex(parchmentTex, builtSet.parchmentCanvas, false);
        uploadCanvasTex(logoInkTex, builtSet.logoInkCanvas, true);

        textureReady = true;
        resize();
        checkInitialView();
        drawFrame();

        // Yield once after left pre-warm before signaling ready for right sheet setup
        await yieldFrame();
        if (disposed || contextLost) return;
        reportReady();
        wake();
      })();
    };
    img.onerror = () => {
      if (!disposed) triggerFallback(resolvedSrc);
    };
    img.src = resolvedSrc;

    return () => {
      disposed = true;
      wakeLoopRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      media.removeEventListener('change', handleMotionChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (uvBuffer) gl.deleteBuffer(uvBuffer);
      if (idxBuffer) gl.deleteBuffer(idxBuffer);
      if (sparkBuffer) gl.deleteBuffer(sparkBuffer);
      if (parchmentTex) gl.deleteTexture(parchmentTex);
      if (logoInkTex) gl.deleteTexture(logoInkTex);
      if (editionTex) gl.deleteTexture(editionTex);
      if (paperProgram) gl.deleteProgram(paperProgram);
      if (sparkProgram) gl.deleteProgram(sparkProgram);
      queueMicrotask(() => {
        if (!canvas.isConnected) {
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
      });
    };
  }, [
    canInit,
    resolvedSrc,
    logoMode,
    enableTowerSignals,
    enableVolcano,
    width,
    height,
    resolvedRotation,
    flagWave,
    flagGustDuration,
    flagPauseDuration,
    paperColor,
  ]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={alt}
      className={`paper-crumple ${className}`.trim()}
      style={{ height: sceneHeight, ...style }}
    >
      {!fallback ? (
        <canvas ref={canvasRef} className="paper-crumple-canvas" aria-hidden="true" />
      ) : (
        <img
          src={fallbackState.url || resolvedSrc}
          alt={alt}
          draggable={false}
          className="paper-crumple-fallback"
          style={{
            width,
            height,
            transform: `translate(-50%, -50%) rotate(${resolvedRotation}deg)`,
          }}
        />
      )}
    </div>
  );
};

export default PaperCrumple;
