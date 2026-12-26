export interface TextBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ParchmentParagraphSpec {
  brandPrefix?: string;
  text: string;
  align?: 'left' | 'center';
  role?: 'heading' | 'subheading' | 'body';
}

export interface BurnGlyph {
  char: string;
  x: number;
  baselineY: number;
  width: number;
  fontSize: number;
  isBrand: boolean;
  paraIndex: number;
  srcIndex: number;
  globalIndex: number;
  lineIndex: number;
}

export interface BurnLine {
  index: number;
  top: number;
  bottom: number;
  baselineY: number;
  maxFontSize: number;
  glyphs: BurnGlyph[];
}

export interface ParchmentLayout {
  variant?: 'card' | 'banner';
  cssWidth: number;
  cssHeight: number;
  texWidth: number;
  texHeight: number;
  scale: number;
  parchTexWidth: number;
  parchTexHeight: number;
  parchScale: number;
  fontFamily: string;
  safeClearPx: number;
  textBoundsTex: TextBounds;
  textBoundsUv: [number, number, number, number];
  lines: BurnLine[];
  allGlyphs: BurnGlyph[];
  paraTotals: number[];
}

export interface ParchmentLayoutOptions {
  variant?: 'card' | 'banner';
  heading?: string;
  subheading?: string;
  headingScale?: number;
  /** Optional minimum width/height aspect ratio so wide cards maintain landscape proportions. */
  minAspectRatio?: number;
  /** Optional maximum width/height aspect ratio so text cards remain balanced vertically. */
  maxAspectRatio?: number;
}

export interface PyrographyCanvasSet {
  layout: ParchmentLayout;
  parchmentCanvas: HTMLCanvasElement;
  settledCanvas: HTMLCanvasElement;
  textCanvas: HTMLCanvasElement;
  stripCanvas: HTMLCanvasElement;
  stripHeight: number;
  abacusGlowCanvas: HTMLCanvasElement;
  lineScratchCanvas: HTMLCanvasElement;
  lineScratchOffsetY: number;
  fallbackUrl: string;
}

export interface TowerSignalMetrics {
  centerUv: [number, number];
  logoScale: number;
  logoDrawHNorm: number;
}

export type PaperLogoMode = 'full-color' | 'parchment-brand';

export interface VolcanoMetrics {
  /** Crater rim center in paper UV space (0..1, 0..1) */
  craterUv: [number, number];
  /** Normalized logo width relative to paper canvas */
  logoScale: number;
}

export interface LeftLogoPaperSet {
  width: number;
  height: number;
  aspect: number;
  parchmentCanvas: HTMLCanvasElement;
  logoInkCanvas: HTMLCanvasElement;
  safeBoundsUv: [number, number, number, number];
  safeClearUv: number;
  towerMetrics: TowerSignalMetrics;
  volcanoMetrics: VolcanoMetrics;
  fallbackUrl: string;
}

export interface SparkProjectorResult {
  x: number;
  y: number;
  zScale: number;
}

export const yieldFrame = (): Promise<void> =>
  new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });

export interface SparkPool {
  totalVertices: number;
  vertexData: Float32Array;
  injectStylusSpark: (u: number, v: number) => void;
  getDrawCount: (activeSparkLimit: number) => number;
  update: (
    dt: number,
    elapsedTime: number,
    windStrength: number,
    visibleIntensity: number,
    activeSparkLimit: number,
    project: (u: number, v: number) => SparkProjectorResult,
  ) => void;
}

interface TextToken {
  text: string;
  isBrand: boolean;
  isSubheading: boolean;
  paraIndex: number;
  isWhitespace: boolean;
}

export const PARCHMENT_BACK_RGB: [number, number, number] = [0.769, 0.561, 0.349];

export function buildFlatFlagEvalGlsl(
  aspectUniformName: 'uAspect' | 'uSheetAspect' = 'uAspect',
): string {
  return `
vec4 evaluateFlatSheet(vec2 uv, out vec3 outNormal) {
  float x0 = uv.x - 0.5;
  float y0 = (uv.y - 0.5) * ${aspectUniformName};

  float sdx = 0.0;
  float sdy = 0.0;
  float sz = 0.0;
  if (uScramble > 0.0001) {
    vec2 d1 = vec2(0.84, 0.54);
    vec2 d2 = vec2(-0.68, 0.73);
    vec2 d3 = vec2(0.39, -0.92);
    float a1 = (x0 * d1.x + y0 * d1.y) * 14.5 + 0.6;
    float a2 = (x0 * d2.x + y0 * d2.y) * 17.2 + 2.1;
    float a3 = (x0 * d3.x + y0 * d3.y) * 20.8 + 3.7;
    sz = (cos(a1) * 0.44 + cos(a2) * 0.34 + cos(a3) * 0.22) * uScramble;
    float g1 = -sin(a1) * 14.5 * 0.44;
    float g2 = -sin(a2) * 17.2 * 0.34;
    float g3 = -sin(a3) * 20.8 * 0.22;
    sdx = (g1 * d1.x + g2 * d2.x + g3 * d3.x) * uScramble;
    sdy = (g1 * d1.y + g2 * d2.y + g3 * d3.y) * uScramble;
  }

  float wx = 0.0;
  float wy = 0.0;
  float wz = 0.0;
  float fdx = 0.0;
  float fdy = 0.0;
  if (uFlagStrength > 0.0001) {
    float pinT = clamp(uv.x / 0.72, 0.0, 1.0);
    float pin = pinT * pinT * (3.0 - 2.0 * pinT);
    float dpinDu = (uv.x > 0.0 && uv.x < 0.72) ? (6.0 * pinT * (1.0 - pinT)) / 0.72 : 0.0;

    float ph1 = uv.x * 5.8 - uFlagTime * 3.8 + uv.y * 1.15;
    float ph2 = uv.x * 10.6 - uFlagTime * 6.4 - uv.y * 1.9;
    float wave = sin(ph1) * 0.78 + sin(ph2) * 0.22;
    float dwaveDx = cos(ph1) * (0.78 * 5.8) + cos(ph2) * (0.22 * 10.6);
    float dwaveDy = (cos(ph1) * (0.78 * 1.15) - cos(ph2) * (0.22 * 1.9)) / max(0.25, ${aspectUniformName});

    float amp = uFlagStrength * 0.044;
    wz = wave * pin * amp;
    wx = -(wz * wz) * 0.95 * pin;
    wy = sin(ph1 * 0.55) * pin * uFlagStrength * 0.008;

    fdx = (dpinDu * wave + pin * dwaveDx) * amp;
    fdy = (pin * dwaveDy) * amp;
  }

  vec3 pos = vec3(x0 + wx, y0 + wy, sz + wz);
  vec3 n = normalize(vec3(-(sdx + fdx), -(sdy + fdy), 1.0));

  float cr = cos(uRotation);
  float sr = sin(uRotation);
  pos.xy = vec2(pos.x * cr - pos.y * sr, pos.x * sr + pos.y * cr);
  outNormal = normalize(vec3(n.x * cr - n.y * sr, n.x * sr + n.y * cr, n.z));

  return vec4(pos, 1.0);
}
`;
}

/** Shared CPU mirror of evaluateFlatSheet for aligning rising sparks & active typing sparks. */
export function projectFlatSheetPoint(
  u: number,
  v: number,
  sheetAspect: number,
  rotRad: number,
  flagTime: number,
  flagStrength: number,
  camZ: number,
): SparkProjectorResult {
  let px = u - 0.5;
  let py = (v - 0.5) * sheetAspect;
  let pz = 0;

  if (flagStrength > 0.0001) {
    const pin = smoothstep(0.0, 0.72, u);
    const phase1 = u * 5.8 - flagTime * 3.8 + v * 1.15;
    const phase2 = u * 10.6 - flagTime * 6.4 - v * 1.9;
    const wave = Math.sin(phase1) * 0.78 + Math.sin(phase2) * 0.22;
    const waveZ = wave * flagStrength * pin * 0.044;
    pz += waveZ;
    px -= waveZ * waveZ * 0.95 * pin;
    py += Math.sin(phase1 * 0.55) * pin * flagStrength * 0.008;
  }

  const cr = Math.cos(rotRad);
  const sr = Math.sin(rotRad);
  const rx = px * cr - py * sr;
  const ry = px * sr + py * cr;

  const zScale = Math.max(0.2, camZ - 0.025) / Math.max(0.2, camZ - pz);
  return { x: rx * zScale, y: ry * zScale, zScale };
}

export const GLSL_SCROLL_SPARK_VERT = `
precision highp float;

attribute vec4 aSparkData;

uniform mat4 uProj;
uniform float uCamZ;
uniform float uDpr;

varying float vHeat;

void main() {
  vHeat = aSparkData.z;
  gl_Position = uProj * vec4(aSparkData.x, aSparkData.y, 0.025 - uCamZ, 1.0);
  gl_PointSize = abs(aSparkData.w) * uDpr;
}
`;

export const GLSL_SCROLL_SPARK_FRAG = `
precision highp float;

varying float vHeat;

void main() {
  vec2 centered = gl_PointCoord - 0.5;
  float dist = length(centered) * 2.0;
  if (dist > 1.0 || vHeat <= 0.004) discard;

  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 turmeric = vec3(0.961, 0.784, 0.298);
  vec3 marigold = vec3(0.949, 0.663, 0.235);
  vec3 emberRed = vec3(0.847, 0.251, 0.173);
  vec3 deepEmber = vec3(0.62, 0.16, 0.09);

  float halo = exp(-dist * dist * 4.5) * (1.0 - smoothstep(0.62, 1.0, dist));
  float core = 1.0 - smoothstep(0.0, 0.42, dist);
  vec3 col = mix(deepEmber, emberRed, smoothstep(0.04, 0.28, vHeat));
  col = mix(col, marigold, smoothstep(0.26, 0.58, vHeat));
  col = mix(col, turmeric, smoothstep(0.56, 0.82, vHeat));
  col = mix(col, warmBone, smoothstep(0.78, 1.0, vHeat) * core);
  float alpha = clamp((halo * 0.78 + core * 0.62) * min(1.0, vHeat * 1.2), 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

export function createRng(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function smoothValueNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2D(x: number, y: number, seed: number): number {
  let value = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < 3; i++) {
    value += amp * smoothValueNoise2D(x * freq, y * freq, seed + i * 31);
    freq *= 2.04;
    amp *= 0.48;
  }
  return value;
}

export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/** Traces crisp sharp-cornered parchment silhouette with subtle 0-5.5px edge serration away from 90deg corners. */
function traceSharpParchmentSilhouette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scale: number,
) {
  const inset = Math.round(2.5 * scale);
  const left = inset;
  const top = inset;
  const right = width - inset;
  const bottom = height - inset;
  const step = Math.max(3, Math.round(4 * scale));

  ctx.beginPath();
  ctx.moveTo(left, top);

  const drawEdge = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    nx: number,
    ny: number,
    seed: number,
  ) => {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const segs = Math.max(8, Math.round(dist / step));
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const edgeMidEnv = Math.sin(t * Math.PI);
      const cornerKeep = smoothstep(0.012, 0.042, Math.min(t, 1 - t));
      const nibbleRaw =
        smoothValueNoise2D((px * 0.035) / scale, (py * 0.035) / scale, seed) * 0.65 +
        smoothValueNoise2D((px * 0.1) / scale, (py * 0.1) / scale, seed + 17) * 0.35;
      const nibbleDepth = nibbleRaw * 5.0 * scale * cornerKeep * (0.45 + 0.55 * edgeMidEnv);
      ctx.lineTo(px - nx * nibbleDepth, py - ny * nibbleDepth);
    }
  };

  drawEdge(left, top, right, top, 0, -1, 101);
  drawEdge(right, top, right, bottom, 1, 0, 203);
  drawEdge(right, bottom, left, bottom, 0, 1, 307);
  drawEdge(left, bottom, left, top, -1, 0, 409);
  ctx.closePath();
}

let cachedGrainTile: HTMLCanvasElement | null = null;
const PARCHMENT_CACHE = new Map<string, HTMLCanvasElement>();

function getTileableGrainCanvas(): HTMLCanvasElement {
  if (cachedGrainTile) return cachedGrainTile;
  const size = 64;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (tctx) {
    const rng = createRng(7129);
    // Seamless 64x64 organic stipple (zero getImageData/putImageData, zero grid lines)
    for (let i = 0; i < 240; i++) {
      const x = Math.floor(rng() * size);
      const y = Math.floor(rng() * size);
      const dotW = rng() < 0.35 ? 2 : 1;
      const dotH = rng() < 0.35 ? 2 : 1;
      const alpha = (0.02 + rng() * 0.045).toFixed(3);
      tctx.fillStyle =
        rng() < 0.48
          ? `rgba(248, 232, 206, ${alpha})`
          : `rgba(72, 34, 14, ${alpha})`;
      tctx.fillRect(x, y, dotW, dotH);
      if (x + dotW > size) tctx.fillRect(x - size, y, dotW, dotH);
      if (y + dotH > size) tctx.fillRect(x, y - size, dotW, dotH);
    }
  }
  cachedGrainTile = tile;
  return tile;
}

function appendSafeCornerPinhole(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusPx: number,
  seed: number,
) {
  const steps = 10;
  for (let i = steps; i >= 0; i--) {
    const a = (i / steps) * Math.PI * 2;
    const jitter = 0.78 + 0.36 * hash2D(i, seed, 93);
    const px = cx + Math.cos(a) * radiusPx * jitter;
    const py = cy + Math.sin(a) * radiusPx * jitter;
    if (i === steps) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** Synthesizes clean line-free vintage parchment with vector ragged silhouette, tileable grain & dark charred rim (< 2ms). */
export function createBurntParchmentCanvas(
  width: number,
  height: number,
  scale: number,
  safeBoundsTex: TextBounds,
  safeClearPx: number,
  sheetKey: string,
  seed: number,
): HTMLCanvasElement {
  const qW = Math.round(width / 8) * 8;
  const qH = Math.round(height / 8) * 8;
  const cacheKey = `${sheetKey}:${qW}x${qH}`;
  const cached = PARCHMENT_CACHE.get(cacheKey);
  if (cached && cached.width === width && cached.height === height) {
    return cached;
  }

  const rng = createRng(seed);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const pinholes: [number, number, number][] = [];
  const candidateHoles: [number, number, number][] = [
    [width * 0.036, height * 0.038, 3.8 * scale],
    [width * 0.962, height * 0.964, 3.4 * scale],
  ];
  for (const [hx, hy, hr] of candidateHoles) {
    const dxSafe =
      hx < safeBoundsTex.left ? safeBoundsTex.left - hx : hx > safeBoundsTex.right ? hx - safeBoundsTex.right : 0;
    const dySafe =
      hy < safeBoundsTex.top ? safeBoundsTex.top - hy : hy > safeBoundsTex.bottom ? hy - safeBoundsTex.bottom : 0;
    if (Math.hypot(dxSafe, dySafe) >= safeClearPx + 18 * scale) {
      pinholes.push([hx, hy, hr]);
    }
  }

  const buildClipPath = () => {
    traceSharpParchmentSilhouette(ctx, width, height, scale);
    for (let i = 0; i < pinholes.length; i++) {
      const [hx, hy, hr] = pinholes[i];
      appendSafeCornerPinhole(ctx, hx, hy, hr, seed + i * 29);
    }
  };

  ctx.save();
  buildClipPath();
  ctx.clip('evenodd');

  // Warm cream-to-amber base gradient (#F4DEC0 center -> #E6C396 mid -> #C99056 perimeter)
  const radialGrad = ctx.createRadialGradient(
    width * 0.48,
    height * 0.46,
    width * 0.08,
    width * 0.5,
    height * 0.5,
    Math.hypot(width * 0.52, height * 0.52),
  );
  radialGrad.addColorStop(0, '#F4DEC0');
  radialGrad.addColorStop(0.48, '#E6C396');
  radialGrad.addColorStop(0.84, '#D6A46D');
  radialGrad.addColorStop(1, '#C99056');
  ctx.fillStyle = radialGrad;
  ctx.fillRect(0, 0, width, height);

  const sheenGrad = ctx.createLinearGradient(0, 0, width, height);
  sheenGrad.addColorStop(0, 'rgba(248, 232, 206, 0.14)');
  sheenGrad.addColorStop(0.55, 'rgba(248, 232, 206, 0)');
  sheenGrad.addColorStop(1, 'rgba(155, 92, 42, 0.08)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft low-opacity radial mottled tea-stain washes (zero intersecting lines or grid marks)
  const clouds: [number, number, number, string][] = [
    [0.24 * width, 0.25 * height, 155 * scale, 'rgba(155, 92, 42, 0.06)'],
    [0.74 * width, 0.28 * height, 165 * scale, 'rgba(155, 92, 42, 0.055)'],
    [0.26 * width, 0.76 * height, 160 * scale, 'rgba(155, 92, 42, 0.065)'],
    [0.72 * width, 0.74 * height, 150 * scale, 'rgba(155, 92, 42, 0.055)'],
    [0.48 * width, 0.48 * height, 205 * scale, 'rgba(248, 232, 206, 0.11)'],
  ];
  for (const [cx, cy, radius, color] of clouds) {
    const grad = ctx.createRadialGradient(cx, cy, 10 * scale, cx, cy, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(155, 92, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle tileable 64x64 organic stipple grain (< 0.5ms, zero getImageData/putImageData)
  const grainPattern = ctx.createPattern(getTileableGrainCanvas(), 'repeat');
  if (grainPattern) {
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, width, height);
  }

  // Scattered tiny dark micro-specks strictly inside the outer scorched perimeter (clean interior)
  for (let i = 0; i < 85; i++) {
    const sx = rng() * width;
    const sy = rng() * height;
    const inSafeInterior =
      sx >= safeBoundsTex.left - safeClearPx &&
      sx <= safeBoundsTex.right + safeClearPx &&
      sy >= safeBoundsTex.top - safeClearPx &&
      sy <= safeBoundsTex.bottom + safeClearPx;
    if (inSafeInterior) continue;

    const r = (0.55 + rng() * 1.15) * scale;
    const alpha = 0.2 + rng() * 0.25;
    ctx.fillStyle =
      rng() < 0.5
        ? `rgba(62, 26, 12, ${alpha.toFixed(2)})`
        : `rgba(140, 74, 47, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Baked Layer C: Slim outer smoky rim & 4 sharp dark corner scorches strictly clear of text/logo
  const leftScorchW = Math.max(8 * scale, Math.min(26 * scale, safeBoundsTex.left - safeClearPx * 0.45));
  const rightScorchW = Math.max(8 * scale, Math.min(26 * scale, width - safeBoundsTex.right - safeClearPx * 0.45));
  const topScorchH = Math.max(8 * scale, Math.min(26 * scale, safeBoundsTex.top - safeClearPx * 0.45));
  const botScorchH = Math.max(8 * scale, Math.min(26 * scale, height - safeBoundsTex.bottom - safeClearPx * 0.45));

  const drawSideScorch = (x0: number, y0: number, x1: number, y1: number) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(46, 16, 5, 0.72)');
    g.addColorStop(0.28, 'rgba(110, 46, 15, 0.42)');
    g.addColorStop(0.68, 'rgba(140, 74, 47, 0.16)');
    g.addColorStop(1, 'rgba(140, 74, 47, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  };
  drawSideScorch(0, 0, leftScorchW, 0);
  drawSideScorch(width, 0, width - rightScorchW, 0);
  drawSideScorch(0, 0, 0, topScorchH);
  drawSideScorch(0, height, 0, height - botScorchH);

  const cornerDefs: [number, number, number][] = [
    [
      0,
      0,
      Math.max(
        22 * scale,
        Math.min(78 * scale, Math.hypot(Math.max(0, safeBoundsTex.left - safeClearPx * 0.45), Math.max(0, safeBoundsTex.top - safeClearPx * 0.45)) * 0.94),
      ),
    ],
    [
      width,
      0,
      Math.max(
        22 * scale,
        Math.min(78 * scale, Math.hypot(Math.max(0, width - safeBoundsTex.right - safeClearPx * 0.45), Math.max(0, safeBoundsTex.top - safeClearPx * 0.45)) * 0.94),
      ),
    ],
    [
      0,
      height,
      Math.max(
        22 * scale,
        Math.min(78 * scale, Math.hypot(Math.max(0, safeBoundsTex.left - safeClearPx * 0.45), Math.max(0, height - safeBoundsTex.bottom - safeClearPx * 0.45)) * 0.94),
      ),
    ],
    [
      width,
      height,
      Math.max(
        22 * scale,
        Math.min(78 * scale, Math.hypot(Math.max(0, width - safeBoundsTex.right - safeClearPx * 0.45), Math.max(0, height - safeBoundsTex.bottom - safeClearPx * 0.45)) * 0.94),
      ),
    ],
  ];
  for (const [cx, cy, rMax] of cornerDefs) {
    const cg = ctx.createRadialGradient(cx, cy, 2 * scale, cx, cy, rMax);
    cg.addColorStop(0, 'rgba(19, 7, 3, 0.94)');
    cg.addColorStop(0.24, 'rgba(46, 16, 5, 0.80)');
    cg.addColorStop(0.56, 'rgba(110, 46, 15, 0.42)');
    cg.addColorStop(0.82, 'rgba(140, 74, 47, 0.14)');
    cg.addColorStop(1, 'rgba(140, 74, 47, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, width, height);
  }

  // Baked Layer B: Crisp dark carbonized perimeter rim clipped inside the silhouette (zero flames, zero bright flare)
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(46, 16, 5, 0.78)';
  ctx.lineWidth = 8.4 * scale;
  traceSharpParchmentSilhouette(ctx, width, height, scale);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(19, 7, 3, 0.94)';
  ctx.lineWidth = 4.4 * scale;
  traceSharpParchmentSilhouette(ctx, width, height, scale);
  ctx.stroke();

  for (let i = 0; i < pinholes.length; i++) {
    const [hx, hy, hr] = pinholes[i];
    const hg = ctx.createRadialGradient(hx, hy, hr * 0.75, hx, hy, hr * 2.8);
    hg.addColorStop(0, 'rgba(19, 7, 3, 0.92)');
    hg.addColorStop(0.42, 'rgba(110, 46, 15, 0.56)');
    hg.addColorStop(1, 'rgba(140, 74, 47, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hx, hy, hr * 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (PARCHMENT_CACHE.size >= 8) {
    const oldestKey = PARCHMENT_CACHE.keys().next().value;
    if (oldestKey) PARCHMENT_CACHE.delete(oldestKey);
  }
  PARCHMENT_CACHE.set(cacheKey, canvas);

  return canvas;
}

const LEFT_LOGO_CACHE = new Map<string, LeftLogoPaperSet>();

/** Locates exact crimson antenna tower-head UV coordinates on ab.png canvas via a tiny centroid lock. */
export function computeAbacusTowerMetrics(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  drawX: number,
  drawY: number,
  drawW: number,
  drawH: number,
  flipY: boolean,
): TowerSignalMetrics {
  const safeCanvasW = Math.max(1, canvasW);
  const safeCanvasH = Math.max(1, canvasH);
  const estX = drawX + drawW * 0.252;
  const estY = drawY + drawH * 0.102;
  let cx = estX;
  let cy = estY;

  const halfW = Math.max(7, Math.round(drawW * 0.033));
  const halfH = Math.max(7, Math.round(drawH * 0.032));
  const sx = Math.max(0, Math.floor(estX - halfW));
  const sy = Math.max(0, Math.floor(estY - halfH));
  const ex = Math.min(safeCanvasW, Math.ceil(estX + halfW));
  const ey = Math.min(safeCanvasH, Math.ceil(estY + halfH));
  const sw = ex - sx;
  const sh = ey - sy;

  if (sw > 0 && sh > 0) {
    try {
      const { data } = ctx.getImageData(sx, sy, sw, sh);
      const stepX = Math.max(1, Math.ceil(sw / 24));
      const stepY = Math.max(1, Math.ceil(sh / 24));
      const rows: Array<{ count: number; sumX: number; sumY: number; weight: number }> = [];
      let maxRowCount = 0;

      for (let py = 0; py < sh; py += stepY) {
        let count = 0;
        let rowSumX = 0;
        let rowSumY = 0;
        let rowWeight = 0;

        for (let px = 0; px < sw; px += stepX) {
          const idx = (py * sw + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const a = data[idx + 3];
          // Solid crimson tower orb pixels (excludes 24% drop shadow and anti-aliased fringe)
          if (a >= 190 && r > 95 && r > g * 1.35) {
            const w = a / 255;
            count += 1;
            rowSumX += (sx + px + 0.5) * w;
            rowSumY += (sy + py + 0.5) * w;
            rowWeight += w;
          }
        }

        if (count > 0) {
          rows.push({ count, sumX: rowSumX, sumY: rowSumY, weight: rowWeight });
          if (count > maxRowCount) maxRowCount = count;
        }
      }

      if (maxRowCount >= 3) {
        const rowThreshold = Math.max(2, Math.floor(maxRowCount * 0.45));
        let sumX = 0;
        let sumY = 0;
        let totalW = 0;
        let matched = 0;
        for (const row of rows) {
          if (row.count >= rowThreshold) {
            sumX += row.sumX;
            sumY += row.sumY;
            totalW += row.weight;
            matched += row.count;
          }
        }
        if (matched >= 6 && totalW > 0) {
          cx = sumX / totalW;
          cy = sumY / totalW;
        }
      }
    } catch {
      // Fall back cleanly to proportional tower anchor if readback is unavailable
    }
  }

  const u = Math.max(0, Math.min(1, cx / safeCanvasW));
  const rawV = Math.max(0, Math.min(1, cy / safeCanvasH));
  return {
    centerUv: [u, flipY ? 1 - rawV : rawV],
    logoScale: drawW / safeCanvasW,
    logoDrawHNorm: drawH / safeCanvasH,
  };
}

/**
 * Calibrated crater coordinates for the CSEA volcano logo inside (drawX, drawY, drawW, drawH).
 * Set `flipY = true` when WebGL vUv.y = 1.0 is at the top of the sheet.
 */
export function computeCseaVolcanoMetrics(
  canvasW: number,
  canvasH: number,
  drawX: number,
  drawY: number,
  drawW: number,
  drawH: number,
  flipY: boolean,
): VolcanoMetrics {
  // Exact crater apex above the three-bar 'E' inside the cloud arch
  const craterX = drawX + drawW * 0.582;
  const craterY = drawY + drawH * 0.422;

  const u = craterX / Math.max(1, canvasW);
  const vTopDown = craterY / Math.max(1, canvasH);

  return {
    craterUv: [u, flipY ? 1.0 - vTopDown : vTopDown],
    logoScale: drawW / Math.max(1, canvasW),
  };
}

/** Converts white/light CSEA artwork to #1C0C06 espresso ink and replaces green triangle with charred volcano cone if present. */
function recolorBrandLogoToParchmentInk(
  canvas: HTMLCanvasElement,
  convertGreenToVolcano = false,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const imgData = ctx.getImageData(0, 0, w, h);
  const { data } = imgData;

  const hasOpaqueWhiteBg = data[3] > 240 && data[0] > 235 && data[1] > 235 && data[2] > 235;
  let minGx = w;
  let maxGx = -1;
  let minGy = h;
  let maxGy = -1;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a <= 24) {
      data[i + 3] = 0;
      continue;
    }

    // Green upward triangle detection
    if (g > r + 18 && g > b + 12) {
      if (convertGreenToVolcano) {
        const pIdx = i / 4;
        const px = pIdx % w;
        const py = (pIdx - px) / w;
        if (px < minGx) minGx = px;
        if (px > maxGx) maxGx = px;
        if (py < minGy) minGy = py;
        if (py > maxGy) maxGy = py;
        data[i + 3] = 0;
      } else {
        data[i] = 21;
        data[i + 1] = 122;
        data[i + 2] = 50;
        data[i + 3] = a;
      }
      continue;
    }

    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (hasOpaqueWhiteBg) {
      if (r > 175 && g > 175 && b > 175 && spread < 42) {
        data[i + 3] = 0;
      } else {
        const lum = (r + g + b) / 3;
        data[i] = 28;
        data[i + 1] = 12;
        data[i + 2] = 6;
        data[i + 3] = spread < 42 ? Math.round((1 - lum / 255) * a) : a;
      }
      continue;
    }

    // Convert bright white/near-white strokes to deep charred espresso-ink (#1C0C06), keeping AA alpha
    if (r > 175 && g > 175 && b > 175 && spread < 42) {
      data[i] = 28;
      data[i + 1] = 12;
      data[i + 2] = 6;
      data[i + 3] = a;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Draw crisp charred volcano cone (#2B1B14 with #1C0C06 rim and crater notch) in old triangle footprint
  if (convertGreenToVolcano && maxGx > minGx && maxGy > minGy) {
    const cx = (minGx + maxGx) * 0.5;
    const coneW = maxGx - minGx;
    const coneH = maxGy - minGy;
    const craterHalfW = Math.max(3, coneW * 0.16);
    const craterTopY = minGy + coneH * 0.04;
    const notchDepth = Math.max(2, coneH * 0.09);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - craterHalfW, craterTopY);
    ctx.quadraticCurveTo(cx, craterTopY + notchDepth, cx + craterHalfW, craterTopY);
    ctx.lineTo(maxGx, maxGy);
    ctx.lineTo(minGx, maxGy);
    ctx.closePath();
    ctx.fillStyle = '#2B1B14';
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.5, coneW * 0.032);
    ctx.strokeStyle = '#1C0C06';
    ctx.stroke();
    ctx.restore();
  }
}

/** Strips any bottom-right generator watermark outside the CSEA cloud emblem on the isolated logo canvas. */
function clearCseaWatermarkCorner(
  ctx: CanvasRenderingContext2D,
  drawX: number,
  drawY: number,
  drawW: number,
  drawH: number,
): void {
  ctx.clearRect(
    Math.floor(drawX + drawW * 0.82),
    Math.floor(drawY + drawH * 0.82),
    Math.ceil(drawW * 0.19),
    Math.ceil(drawH * 0.19),
  );
}

/** Composites full-color or parchment-inked brand logos onto a cached power-of-two texture + burnt parchment. */
export function createLeftLogoPaperSet(
  image: HTMLImageElement,
  cssWidth = 320,
  cssHeight = 320,
  renderFallback = false,
  logoMode: PaperLogoMode = 'full-color',
  enableVolcano = false,
): LeftLogoPaperSet {
  const isCompactScreen = typeof window !== 'undefined' && window.innerWidth < 640;
  const logoRes = isCompactScreen ? 512 : 1024;
  const srcKey = image.currentSrc || image.src || 'ab-logo';
  const cacheKey = `${srcKey}:${logoMode}:${enableVolcano ? 1 : 0}:${logoRes}:${cssWidth}x${cssHeight}:v3`;
  const cached = LEFT_LOGO_CACHE.get(cacheKey);
  if (cached && (!renderFallback || cached.fallbackUrl)) {
    return cached;
  }

  const dpr =
    typeof window !== 'undefined' ? Math.min(1.2, Math.max(1.0, window.devicePixelRatio || 1)) : 1.2;
  const texW = Math.min(440, Math.round(cssWidth * dpr * 1.1));
  const scale = texW / Math.max(1, cssWidth);
  const texH = Math.round(cssHeight * scale);

  // Preserve safe inner margins tailored for Abacus ab.png (~8-9% downward shift -> clear headroom) and CSEA volcano
  const isParchmentBrand = logoMode === 'parchment-brand';
  const isAbacusTowerSheet = !isParchmentBrand && !enableVolcano;
  const safeInsetFrac = isParchmentBrand ? 0.15 : enableVolcano ? 0.115 : 0.138;
  const marginX = Math.round(texW * safeInsetFrac);
  const marginTop = isAbacusTowerSheet ? Math.round(texH * 0.048) : Math.round(texH * safeInsetFrac);
  const marginBottom = isAbacusTowerSheet ? Math.round(texH * 0.092) : Math.round(texH * safeInsetFrac);
  const safeBoundsTex: TextBounds = {
    left: marginX,
    top: marginTop,
    right: texW - marginX,
    bottom: texH - marginBottom,
  };
  const safeClearPx = 12 * scale;

  const parchmentCanvas = cached
    ? cached.parchmentCanvas
    : (() => {
        const baseParch = createBurntParchmentCanvas(
          texW,
          texH,
          scale,
          safeBoundsTex,
          safeClearPx,
          isParchmentBrand || enableVolcano ? 'csea-logo' : 'left-logo',
          isParchmentBrand || enableVolcano ? 202729 : 202711,
        );
        const clone = document.createElement('canvas');
        clone.width = texW;
        clone.height = texH;
        const pctx = clone.getContext('2d');
        if (pctx) {
          pctx.drawImage(baseParch, 0, 0);
          // One-time baked radial warm ember aura matching the paper theme
          const cx = texW * 0.5;
          const cy = texH * 0.5;
          const auraR = Math.min(texW, texH) * 0.44;
          const aura = pctx.createRadialGradient(cx, cy, auraR * 0.08, cx, cy, auraR);
          aura.addColorStop(0, 'rgba(242, 169, 60, 0.14)');
          aura.addColorStop(0.55, 'rgba(216, 64, 44, 0.09)');
          aura.addColorStop(1, 'rgba(140, 74, 47, 0)');
          pctx.fillStyle = aura;
          pctx.beginPath();
          pctx.arc(cx, cy, auraR, 0, Math.PI * 2);
          pctx.fill();
        }
        return clone;
      })();

  let logoInkCanvas = cached?.logoInkCanvas;
  let towerMetrics = cached?.towerMetrics;
  let volcanoMetrics = cached?.volcanoMetrics;
  const screenBoxW = cssWidth * (1 - safeInsetFrac * 2);
  const screenBoxH = isAbacusTowerSheet
    ? cssHeight * 0.705
    : cssHeight * (1 - safeInsetFrac * 2);
  const natW = image.naturalWidth || screenBoxW;
  const natH = image.naturalHeight || screenBoxH;
  const screenFit = Math.min(screenBoxW / natW, screenBoxH / natH);
  const drawW = ((natW * screenFit) / Math.max(1, cssWidth)) * logoRes;
  const drawH = ((natH * screenFit) / Math.max(1, cssHeight)) * logoRes;
  const drawX = (logoRes - drawW) * 0.5;
  const logoDrawHNorm = drawH / logoRes;
  // Shift ab.png ~8-9% downward ONLY on Abacus sheet to open clean headroom above antenna arcs
  const baseDrawY = (logoRes - drawH) * 0.5;
  const drawY = isAbacusTowerSheet
    ? Math.min(baseDrawY + logoRes * 0.095, logoRes * (1 - 0.051) - drawH)
    : baseDrawY;

  if (!logoInkCanvas) {
    logoInkCanvas = document.createElement('canvas');
    logoInkCanvas.width = logoRes;
    logoInkCanvas.height = logoRes;
    const ictx = logoInkCanvas.getContext('2d');

    if (ictx) {
      ictx.imageSmoothingEnabled = true;
      ictx.imageSmoothingQuality = 'high';

      if (isParchmentBrand) {
        const preparedCanvas = document.createElement('canvas');
        preparedCanvas.width = logoRes;
        preparedCanvas.height = logoRes;
        const prepCtx = preparedCanvas.getContext('2d');
        if (prepCtx) {
          prepCtx.imageSmoothingEnabled = true;
          prepCtx.imageSmoothingQuality = 'high';
          prepCtx.drawImage(image, drawX, drawY, drawW, drawH);
          if (enableVolcano) {
            clearCseaWatermarkCorner(prepCtx, drawX, drawY, drawW, drawH);
          }
          recolorBrandLogoToParchmentInk(preparedCanvas, enableVolcano);

          const shadowCanvas = document.createElement('canvas');
          shadowCanvas.width = logoRes;
          shadowCanvas.height = logoRes;
          const sctx = shadowCanvas.getContext('2d');
          if (sctx) {
            sctx.imageSmoothingEnabled = true;
            sctx.imageSmoothingQuality = 'high';
            sctx.drawImage(preparedCanvas, 0, 0);
            sctx.globalCompositeOperation = 'source-in';
            sctx.fillStyle = 'rgba(34, 11, 5, 0.22)';
            sctx.fillRect(0, 0, logoRes, logoRes);

            const cssToLogo = logoRes / Math.max(1, cssWidth);
            ictx.drawImage(shadowCanvas, 2 * cssToLogo, 3 * cssToLogo);
          }

          ictx.drawImage(preparedCanvas, 0, 0);
        }
        towerMetrics = {
          centerUv: [0.5, 0.5],
          logoScale: drawW / logoRes,
          logoDrawHNorm,
        };
      } else {
        // Crisp grounded silhouette shadow (+2px, +3px in CSS display space, zero shadowBlur)
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = logoRes;
        shadowCanvas.height = logoRes;
        const sctx = shadowCanvas.getContext('2d');
        if (sctx) {
          sctx.imageSmoothingEnabled = true;
          sctx.imageSmoothingQuality = 'high';
          sctx.drawImage(image, drawX, drawY, drawW, drawH);
          if (enableVolcano) {
            clearCseaWatermarkCorner(sctx, drawX, drawY, drawW, drawH);
          }
          sctx.globalCompositeOperation = 'source-in';
          sctx.fillStyle = 'rgba(34, 11, 5, 0.24)';
          sctx.fillRect(0, 0, logoRes, logoRes);

          const cssToLogo = logoRes / Math.max(1, cssWidth);
          ictx.drawImage(shadowCanvas, 2 * cssToLogo, 3 * cssToLogo);
        }

        // Draw full-color logo artwork cleanly without any monochrome tinting or white-keying
        ictx.drawImage(image, drawX, drawY, drawW, drawH);
        if (enableVolcano) {
          clearCseaWatermarkCorner(ictx, drawX, drawY, drawW, drawH);
        }
        towerMetrics = enableVolcano
          ? { centerUv: [0.5, 0.5], logoScale: drawW / logoRes, logoDrawHNorm }
          : computeAbacusTowerMetrics(ictx, logoRes, logoRes, drawX, drawY, drawW, drawH, true);
      }
    }
  }

  if (!volcanoMetrics) {
    volcanoMetrics = computeCseaVolcanoMetrics(
      logoRes,
      logoRes,
      drawX,
      drawY,
      drawW,
      drawH,
      true,
    );
  }

  if (!towerMetrics) {
    if (isParchmentBrand || enableVolcano) {
      towerMetrics = {
        centerUv: [0.5, 0.5],
        logoScale: drawW / logoRes,
        logoDrawHNorm,
      };
    } else {
      const existingCtx = logoInkCanvas.getContext('2d');
      towerMetrics = existingCtx
        ? computeAbacusTowerMetrics(existingCtx, logoRes, logoRes, drawX, drawY, drawW, drawH, true)
        : {
            centerUv: [
              (drawX + drawW * 0.252) / logoRes,
              1 - (drawY + drawH * 0.102) / logoRes,
            ],
            logoScale: drawW / logoRes,
            logoDrawHNorm,
          };
    }
  }

  let fallbackUrl = cached?.fallbackUrl ?? '';
  if (renderFallback && !fallbackUrl) {
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = logoRes;
    fallbackCanvas.height = logoRes;
    const fctx = fallbackCanvas.getContext('2d');
    if (fctx) {
      fctx.imageSmoothingEnabled = true;
      fctx.imageSmoothingQuality = 'high';
      fctx.drawImage(parchmentCanvas, 0, 0, logoRes, logoRes);
      fctx.drawImage(logoInkCanvas, 0, 0);

      // Subtle static matching crimson -> marigold -> gold sheen for reduced-motion fallback
      const tintCanvas = document.createElement('canvas');
      tintCanvas.width = logoRes;
      tintCanvas.height = logoRes;
      const tctx = tintCanvas.getContext('2d');
      if (tctx) {
        tctx.drawImage(logoInkCanvas, 0, 0);
        tctx.globalCompositeOperation = 'source-in';
        const grad = tctx.createLinearGradient(drawX, drawY, drawX + drawW, drawY + drawH);
        grad.addColorStop(0, 'rgba(216, 64, 44, 0.06)');
        grad.addColorStop(0.5, 'rgba(242, 169, 60, 0.06)');
        grad.addColorStop(1, 'rgba(245, 200, 76, 0.06)');
        tctx.fillStyle = grad;
        tctx.fillRect(0, 0, logoRes, logoRes);
        fctx.drawImage(tintCanvas, 0, 0);
      }
    }
    fallbackUrl =
      typeof fallbackCanvas.toDataURL === 'function' ? fallbackCanvas.toDataURL('image/png') : '';
  }

  const result: LeftLogoPaperSet = {
    width: cssWidth,
    height: cssHeight,
    aspect: texH / Math.max(1, texW),
    parchmentCanvas,
    logoInkCanvas,
    safeBoundsUv: [
      safeBoundsTex.left / texW,
      1 - safeBoundsTex.bottom / texH,
      safeBoundsTex.right / texW,
      1 - safeBoundsTex.top / texH,
    ],
    safeClearUv: safeClearPx / texW,
    towerMetrics,
    volcanoMetrics,
    fallbackUrl,
  };

  if (LEFT_LOGO_CACHE.size >= 8) {
    const oldestKey = LEFT_LOGO_CACHE.keys().next().value;
    if (oldestKey) LEFT_LOGO_CACHE.delete(oldestKey);
  }
  LEFT_LOGO_CACHE.set(cacheKey, result);

  return result;
}

/** Allocates zero-GC corner-flame-synced spark + active typing stylus particle system shared by both sheets. */
export function createSparkPool(sparkCount: number, seedBase: number): SparkPool {
  const stylusCount = 6;
  const totalVertices = stylusCount + sparkCount;
  const vertexData = new Float32Array(totalVertices * 4);

  const sparkU = new Float32Array(sparkCount);
  const sparkV = new Float32Array(sparkCount);
  const sparkDx = new Float32Array(sparkCount);
  const sparkDy = new Float32Array(sparkCount);
  const sparkVx = new Float32Array(sparkCount);
  const sparkVy = new Float32Array(sparkCount);
  const sparkAge = new Float32Array(sparkCount);
  const sparkLife = new Float32Array(sparkCount);
  const sparkSize = new Float32Array(sparkCount);
  const sparkFreq = new Float32Array(sparkCount);
  const sparkSeed = new Float32Array(sparkCount);
  const sparkCurlAmp = new Float32Array(sparkCount);

  // Subtle sparks emitted directly from the burning typing stylus coordinates
  const stylusU = new Float32Array(stylusCount);
  const stylusV = new Float32Array(stylusCount);
  const stylusDx = new Float32Array(stylusCount);
  const stylusDy = new Float32Array(stylusCount);
  const stylusVx = new Float32Array(stylusCount);
  const stylusVy = new Float32Array(stylusCount);
  const stylusAge = new Float32Array(stylusCount).fill(99);
  const stylusLife = new Float32Array(stylusCount).fill(0.8);
  const stylusSize = new Float32Array(stylusCount);
  const stylusSeed = new Float32Array(stylusCount);
  let stylusCursor = 0;

  const rng = createRng(seedBase);

  const spawnSpark = (i: number, initialRandomPhase = false) => {
    // Spawn subtly near the 4 charred perimeter corners (stays compact within 32px bleed)
    const corner = Math.floor(rng() * 4);
    const armRatio = Math.pow(rng(), 1.45);
    const armLen = 0.008 + armRatio * 0.15;
    const isHorizArm = rng() < 0.5;
    const apexFactor = 1.0 - armRatio;

    let u = 0.01;
    let v = 0.99;
    let initDx = 0;
    let initDy = 0;

    if (corner === 0) {
      if (isHorizArm) {
        u = 0.008 + armLen;
        v = 0.992;
        initDx = (rng() - 0.55) * 0.012;
        initDy = 0.012 + apexFactor * (0.014 + rng() * 0.028);
      } else {
        u = 0.008;
        v = 0.992 - armLen;
        initDx = -(0.008 + rng() * 0.022);
        initDy = 0.01 + apexFactor * (0.014 + rng() * 0.026);
      }
    } else if (corner === 1) {
      if (isHorizArm) {
        u = 0.992 - armLen;
        v = 0.992;
        initDx = (rng() - 0.35) * 0.012;
        initDy = 0.012 + apexFactor * (0.014 + rng() * 0.028);
      } else {
        u = 0.992;
        v = 0.992 - armLen;
        initDx = 0.008 + rng() * 0.022;
        initDy = 0.01 + apexFactor * (0.014 + rng() * 0.026);
      }
    } else if (corner === 2) {
      if (isHorizArm) {
        u = 0.008 + armLen;
        v = 0.008;
        initDx = (rng() - 0.6) * 0.01;
        initDy = 0.01 + apexFactor * (0.012 + rng() * 0.02);
      } else {
        u = 0.008;
        v = 0.008 + armLen;
        initDx = -(0.008 + rng() * 0.022);
        initDy = 0.008 + apexFactor * (0.012 + rng() * 0.022);
      }
    } else {
      if (isHorizArm) {
        u = 0.992 - armLen;
        v = 0.008;
        initDx = (rng() - 0.4) * 0.01;
        initDy = 0.01 + apexFactor * (0.012 + rng() * 0.02);
      } else {
        u = 0.992;
        v = 0.008 + armLen;
        initDx = 0.008 + rng() * 0.022;
        initDy = 0.008 + apexFactor * (0.012 + rng() * 0.022);
      }
    }

    const isLargeFloatingEmber = rng() < 0.36;
    sparkU[i] = u;
    sparkV[i] = v;
    sparkDx[i] = initDx;
    sparkDy[i] = initDy;

    if (isLargeFloatingEmber) {
      sparkVx[i] = 0.032 + rng() * 0.055;
      sparkVy[i] = 0.068 + rng() * 0.095;
      sparkLife[i] = 1.9 + rng() * 1.9;
      sparkSize[i] = 5.0 + rng() * 3.8;
      sparkFreq[i] = 5.0 + rng() * 4.5;
      sparkCurlAmp[i] = 0.038 + rng() * 0.025;
    } else {
      sparkVx[i] = 0.045 + rng() * 0.085;
      sparkVy[i] = 0.115 + rng() * 0.14;
      sparkLife[i] = 1.2 + rng() * 1.4;
      sparkSize[i] = 2.5 + rng() * 2.1;
      sparkFreq[i] = 12.0 + rng() * 11.0;
      sparkCurlAmp[i] = 0.05 + rng() * 0.035;
    }

    sparkAge[i] = initialRandomPhase ? rng() * sparkLife[i] : 0;
    sparkSeed[i] = rng() * Math.PI * 2;
  };

  for (let i = 0; i < sparkCount; i++) {
    spawnSpark(i, true);
  }

  return {
    totalVertices,
    vertexData,
    getDrawCount: (activeSparkLimit) => {
      const clamped = Math.max(0, Math.min(sparkCount, Math.round(activeSparkLimit)));
      return stylusCount + clamped;
    },
    injectStylusSpark: (u, v) => {
      const idx = stylusCursor;
      stylusCursor = (stylusCursor + 1) % stylusCount;
      stylusU[idx] = u;
      stylusV[idx] = v;
      stylusDx[idx] = 0;
      stylusDy[idx] = 0;
      stylusVx[idx] = (rng() - 0.3) * 0.035;
      stylusVy[idx] = 0.075 + rng() * 0.065;
      stylusAge[idx] = 0;
      stylusLife[idx] = 0.65 + rng() * 0.45;
      stylusSize[idx] = 2.3 + rng() * 1.4;
      stylusSeed[idx] = rng() * Math.PI * 2;
    },
    update: (dt, elapsedTime, windStrength, visibleIntensity, activeSparkLimit, project) => {
      // [0..5]: Stylus sparks emitted cleanly at typing coordinates
      for (let s = 0; s < stylusCount; s++) {
        const base = s * 4;
        stylusAge[s] += dt;
        if (stylusAge[s] >= stylusLife[s]) {
          vertexData[base + 2] = 0;
          vertexData[base + 3] = 0;
          continue;
        }
        const lifeT = stylusAge[s] / stylusLife[s];
        const curlX = Math.sin(elapsedTime * 4.5 + stylusSeed[s] + lifeT * 5.0) * 0.018;
        stylusDx[s] += (stylusVx[s] + curlX) * dt;
        stylusDy[s] += stylusVy[s] * dt;

        const proj = project(stylusU[s], stylusV[s]);
        const env = Math.sin(lifeT * Math.PI);
        vertexData[base] = proj.x + stylusDx[s] * proj.zScale;
        vertexData[base + 1] = proj.y + stylusDy[s] * proj.zScale;
        vertexData[base + 2] = Math.max(0, (1 - lifeT * 0.75) * env * visibleIntensity);
        vertexData[base + 3] = stylusSize[s] * (1.0 - lifeT * 0.35) * proj.zScale;
      }

      // [6..]: Sparks detaching upward directly out of the 4 burning corner flame strips
      const activeCount = Math.max(0, Math.min(sparkCount, Math.round(activeSparkLimit)));
      const gustAccel = 1.0 + windStrength * 0.95;
      const windPushX = 0.32 + windStrength * 1.15;

      for (let i = 0; i < activeCount; i++) {
        sparkAge[i] += dt * gustAccel;
        if (sparkAge[i] >= sparkLife[i]) {
          spawnSpark(i, false);
        }

        const lifeT = sparkAge[i] / sparkLife[i];
        const curlX =
          Math.sin(elapsedTime * 3.1 + sparkSeed[i] + lifeT * 6.0) * sparkCurlAmp[i];
        const curlY =
          Math.cos(elapsedTime * 2.5 + sparkSeed[i] * 1.3 + lifeT * 4.2) *
          (sparkCurlAmp[i] * 0.45);

        sparkDx[i] += (sparkVx[i] * windPushX + curlX) * dt;
        sparkDy[i] += (sparkVy[i] * (0.85 + 0.3 * windStrength) + curlY) * dt;

        const proj = project(sparkU[i], sparkV[i]);
        const envelope = Math.sin(Math.min(1, lifeT) * Math.PI);
        const flicker = 0.62 + 0.38 * Math.sin(sparkAge[i] * sparkFreq[i] + sparkSeed[i]);
        const heat = Math.max(
          0,
          (1 - lifeT * 0.8) * Math.pow(envelope, 0.72) * flicker * visibleIntensity,
        );

        const base = (stylusCount + i) * 4;
        vertexData[base] = proj.x + sparkDx[i] * proj.zScale;
        vertexData[base + 1] = proj.y + sparkDy[i] * proj.zScale;
        vertexData[base + 2] = heat;
        vertexData[base + 3] = sparkSize[i] * (0.78 + 0.42 * (1 - lifeT)) * proj.zScale;
      }
    },
  };
}

function tokenizeParagraphs(paragraphs: ParchmentParagraphSpec[]): TextToken[][] {
  return paragraphs.map((para, paraIndex) => {
    const isSubheading = para.role === 'subheading';
    const tokens: TextToken[] = [];
    const pushSegment = (segmentText: string, isBrand: boolean, subheadingFlag: boolean) => {
      if (!segmentText) return;
      const parts = segmentText.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        tokens.push({
          text: part,
          isBrand,
          isSubheading: subheadingFlag,
          paraIndex,
          isWhitespace: /^\s+$/.test(part),
        });
      }
    };

    if (para.brandPrefix) {
      pushSegment(para.brandPrefix, true, false);
    }
    pushSegment(para.text, false, isSubheading);
    return tokens;
  });
}

function measureWordAdvances(
  ctx: CanvasRenderingContext2D,
  word: string,
  fontPx: number,
  fontFamily: string,
  trackingPx: number,
): { graphemes: string[]; advances: number[]; totalWidth: number } {
  ctx.font = `400 ${fontPx.toFixed(2)}px ${fontFamily}`;
  const graphemes = splitGraphemes(word);
  const advances: number[] = [];
  let prevPrefixWidth = 0;
  let totalWidth = 0;

  for (let i = 0; i < graphemes.length; i++) {
    const prefix = graphemes.slice(0, i + 1).join('');
    const prefixWidth = ctx.measureText(prefix).width;
    const rawAdv = Math.max(0, prefixWidth - prevPrefixWidth);
    prevPrefixWidth = prefixWidth;
    const isLast = i === graphemes.length - 1;
    const adv = rawAdv + (isLast ? 0 : trackingPx);
    advances.push(adv);
    totalWidth += adv;
  }

  return { graphemes, advances, totalWidth };
}

/** Returns unified readable CSS body size across REACH '27, ABACUS'27, and CSEA sheets. */
function getUnifiedBodyCssSize(): number {
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  if (viewportW >= 1200) return 16.8;
  if (viewportW >= 1024) return 16.5;
  if (viewportW >= 768) return 15.8;
  if (viewportW >= 480) return 15.4;
  return 15.0;
}

/** Measures paragraphs with unified typography, generous Rye line spacing & zero-overflow safe-zone auto-fit. */
export function measureParchmentLayout(
  cssWidth: number,
  paragraphs: ParchmentParagraphSpec[],
  fontFamily: string,
  options?: ParchmentLayoutOptions,
): ParchmentLayout {
  const variant = options?.variant ?? 'card';
  const isBanner = variant === 'banner';
  const safeCssW = Math.max(280, Math.round(cssWidth));

  // Crisp 7.5%-8.5% H and 8.5%-9.5% V safe-zone insets (maximizes line width while clearing corner burns)
  const marginXFrac = isBanner ? 0.078 : safeCssW >= 600 ? 0.076 : 0.082;
  const marginYFrac = 0.088;
  const marginXCss = Math.round(safeCssW * marginXFrac);
  const resolvedHeadingScale = options?.headingScale ?? (isBanner ? 2.05 : 1.8);

  // Decoupled high-DPI text canvas (up to 1.85x DPR) vs lean cached parchment canvas (up to 768px)
  const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1.5;
  const textDpr = Math.min(rawDpr, 1.85);
  const texWidth = Math.min(1800, Math.max(768, Math.round(safeCssW * textDpr)));
  const scale = texWidth / safeCssW;

  const parchTexWidth = Math.min(768, safeCssW);
  const parchScale = parchTexWidth / safeCssW;

  const marginXPx = Math.round(marginXCss * scale);
  const safeLeftPx = marginXPx;
  const safeRightPx = texWidth - marginXPx;
  const availableLineWidth = Math.max(120, safeRightPx - safeLeftPx);

  const measureCanvas = document.createElement('canvas');
  measureCanvas.width = 16;
  measureCanvas.height = 16;
  const mctx = measureCanvas.getContext('2d');

  if (!mctx) {
    const cssHeight = isBanner && safeCssW >= 768
      ? Math.round(safeCssW / (safeCssW >= 1024 ? 3.15 : 2.4))
      : options?.minAspectRatio
        ? Math.round(safeCssW / options.minAspectRatio)
        : Math.max(360, Math.round(safeCssW * 0.62));
    const texHeight = Math.round(cssHeight * scale);
    const parchTexHeight = Math.round(cssHeight * parchScale);
    const fallbackMarginYPx = Math.round(texHeight * marginYFrac);
    return {
      variant,
      cssWidth: safeCssW,
      cssHeight,
      texWidth,
      texHeight,
      scale,
      parchTexWidth,
      parchTexHeight,
      parchScale,
      fontFamily,
      safeClearPx: (isBanner ? 11.5 : 12.5) * scale,
      textBoundsTex: {
        left: safeLeftPx,
        top: fallbackMarginYPx,
        right: safeRightPx,
        bottom: texHeight - fallbackMarginYPx,
      },
      textBoundsUv: [
        safeLeftPx / texWidth,
        fallbackMarginYPx / texHeight,
        1 - safeLeftPx / texWidth,
        1 - fallbackMarginYPx / texHeight,
      ],
      lines: [],
      allGlyphs: [],
      paraTotals: paragraphs.map(() => 0),
    };
  }

  const tokenizedParas = tokenizeParagraphs(paragraphs);
  const initialBodyCss = getUnifiedBodyCssSize();
  const minBodyCss = Math.max(12.5, initialBodyCss - 2.8);

  const runLayoutPass = (bodyCssSize: number) => {
    const brandCssSize = bodyCssSize * resolvedHeadingScale;
    const subheadingCssSize = isBanner
      ? bodyCssSize * (safeCssW >= 640 ? 1.12 : 1.08)
      : bodyCssSize;

    const bodyPx = bodyCssSize * scale;
    const brandPx = brandCssSize * scale;
    const subheadingPx = subheadingCssSize * scale;
    // Generous 1.54x line-height for effortless Rye legibility + crisp +0.40px tracking
    const lineHeightPx = bodyPx * 1.54;
    const trackingBodyPx = 0.4 * scale;
    const trackingBrandPx = isBanner
      ? Math.max(bodyCssSize * 0.075, 1.2) * scale
      : Math.max(bodyCssSize * 0.068, 1.05) * scale;
    const trackingSubPx = Math.max(0.45, bodyCssSize * 0.028) * scale;
    // Extra advance beyond lineHeightPx yields ~0.88x body line height visual gap between paragraphs
    const extraParaGapPx = lineHeightPx * 0.44;

    mctx.font = `400 ${bodyPx.toFixed(2)}px ${fontFamily}`;
    const spaceAdvBody = mctx.measureText(' ').width + trackingBodyPx * 0.85;
    mctx.font = `400 ${brandPx.toFixed(2)}px ${fontFamily}`;
    const spaceAdvBrand = mctx.measureText(' ').width + trackingBrandPx * 0.85;
    mctx.font = `400 ${subheadingPx.toFixed(2)}px ${fontFamily}`;
    const spaceAdvSub = mctx.measureText(' ').width + trackingSubPx * 0.85;

    const lines: BurnLine[] = [];
    const allGlyphs: BurnGlyph[] = [];
    const paraTotals: number[] = paragraphs.map(() => 0);

    const firstRole = paragraphs[0]?.role ?? 'body';
    const firstHasBrand = Boolean(paragraphs[0]?.brandPrefix);
    let cursorY =
      firstHasBrand || firstRole === 'heading'
        ? brandPx * 0.92
        : firstRole === 'subheading'
          ? subheadingPx * 0.92
          : bodyPx * 0.94;
    let globalIndex = 0;
    let lineIndex = 0;

    let minLeft = texWidth;
    let minTop = Number.POSITIVE_INFINITY;
    let maxRight = 0;
    let maxBottom = 0;

    for (let pIdx = 0; pIdx < tokenizedParas.length; pIdx++) {
      const tokens = tokenizedParas[pIdx];
      const spec = paragraphs[pIdx];
      const paraRole = spec?.role ?? 'body';
      const isCentered =
        spec?.align === 'center' || paraRole === 'heading' || paraRole === 'subheading';
      const paraStartX = safeLeftPx;
      const nextPara = paragraphs[pIdx + 1];
      const nextRole = nextPara?.role ?? 'body';
      const nextBaseFontPx =
        nextRole === 'subheading' ? subheadingPx : nextRole === 'heading' ? brandPx : bodyPx;

      let penX = paraStartX;
      let currentLineGlyphs: BurnGlyph[] = [];
      let currentMaxFont =
        spec?.brandPrefix || paraRole === 'heading'
          ? brandPx
          : paraRole === 'subheading'
            ? subheadingPx
            : bodyPx;
      let pendingSpaceWidth = 0;
      let pendingSpaceToken: TextToken | null = null;
      let pendingSpaceSrcIndex = 0;
      let paraSrcCursor = 0;

      const flushLine = () => {
        if (currentLineGlyphs.length === 0) return;

        if (isCentered) {
          let firstVisible = 0;
          while (
            firstVisible < currentLineGlyphs.length &&
            currentLineGlyphs[firstVisible].char === ' '
          ) {
            firstVisible += 1;
          }
          let lastVisible = currentLineGlyphs.length - 1;
          while (lastVisible >= firstVisible && currentLineGlyphs[lastVisible].char === ' ') {
            lastVisible -= 1;
          }
          if (lastVisible >= firstVisible) {
            const startX = currentLineGlyphs[firstVisible].x;
            const endX = currentLineGlyphs[lastVisible].x + currentLineGlyphs[lastVisible].width;
            const rawShift = (texWidth - (endX - startX)) * 0.5 - startX;
            const minShift = safeLeftPx - startX;
            const maxShift = safeRightPx - endX;
            const clampedShift = Math.max(minShift, Math.min(maxShift, rawShift));
            if (Math.abs(clampedShift) > 0.01) {
              for (const g of currentLineGlyphs) {
                g.x += clampedShift;
              }
            }
          }
        }

        const snappedBaseline = Math.round(cursorY);
        for (const g of currentLineGlyphs) {
          g.x = Math.round(g.x);
          g.baselineY = snappedBaseline;
          if (g.char === ' ') continue;
          minLeft = Math.min(minLeft, g.x - 1.5 * scale);
          minTop = Math.min(minTop, snappedBaseline - g.fontSize * 0.86);
          maxRight = Math.max(maxRight, g.x + g.width + 1.5 * scale);
          maxBottom = Math.max(maxBottom, snappedBaseline + g.fontSize * 0.24);
        }

        const top = snappedBaseline - currentMaxFont * 0.94;
        const bottom = snappedBaseline + currentMaxFont * 0.34;
        const hadBrand = currentLineGlyphs.some((g) => g.isBrand);
        lines.push({
          index: lineIndex,
          top,
          bottom,
          baselineY: snappedBaseline,
          maxFontSize: currentMaxFont,
          glyphs: currentLineGlyphs,
        });
        lineIndex += 1;

        if (paraRole === 'heading') {
          // ~0.68x heading visual gap below card titles, slightly tighter above banner subheadings
          const visualGapFactor = nextRole === 'subheading' ? 0.54 : 0.68;
          cursorY = snappedBaseline + currentMaxFont * (0.14 + visualGapFactor) + nextBaseFontPx * 0.72;
        } else if (paraRole === 'subheading') {
          cursorY = snappedBaseline + currentMaxFont * (0.2 + 0.62) + nextBaseFontPx * 0.72;
        } else {
          cursorY += lineHeightPx + (hadBrand ? bodyPx * 0.14 : 0);
        }

        currentLineGlyphs = [];
        currentMaxFont = paraRole === 'subheading' ? subheadingPx : bodyPx;
        penX = paraStartX;
        pendingSpaceWidth = 0;
        pendingSpaceToken = null;
      };

      const pushBrokenChar = (
        ch: string,
        w: number,
        fontPx: number,
        isBrand: boolean,
        srcIdx: number,
      ) => {
        if (currentLineGlyphs.length > 0 && penX + w > safeRightPx) {
          flushLine();
        }
        const glyph: BurnGlyph = {
          char: ch,
          x: penX,
          baselineY: Math.round(cursorY),
          width: w,
          fontSize: fontPx,
          isBrand,
          paraIndex: pIdx,
          srcIndex: srcIdx,
          globalIndex,
          lineIndex,
        };
        currentLineGlyphs.push(glyph);
        allGlyphs.push(glyph);
        globalIndex += 1;
        penX += w;
      };

      for (const token of tokens) {
        if (token.isWhitespace) {
          const wsCount = splitGraphemes(token.text).length;
          if (currentLineGlyphs.length > 0) {
            pendingSpaceWidth = token.isBrand
              ? spaceAdvBrand
              : token.isSubheading
                ? spaceAdvSub
                : spaceAdvBody;
            pendingSpaceToken = token;
            pendingSpaceSrcIndex = paraSrcCursor;
          }
          paraSrcCursor += wsCount;
          continue;
        }

        const fontPx = token.isBrand ? brandPx : token.isSubheading ? subheadingPx : bodyPx;
        const trackingPx = token.isBrand
          ? trackingBrandPx
          : token.isSubheading
            ? trackingSubPx
            : trackingBodyPx;
        const measured = measureWordAdvances(mctx, token.text, fontPx, fontFamily, trackingPx);

        const spaceBefore = currentLineGlyphs.length > 0 ? pendingSpaceWidth : 0;
        if (
          currentLineGlyphs.length > 0 &&
          penX + spaceBefore + measured.totalWidth > safeRightPx
        ) {
          flushLine();
        } else if (pendingSpaceToken && currentLineGlyphs.length > 0) {
          const spaceGlyph: BurnGlyph = {
            char: ' ',
            x: penX,
            baselineY: Math.round(cursorY),
            width: pendingSpaceWidth,
            fontSize: pendingSpaceToken.isBrand
              ? brandPx
              : pendingSpaceToken.isSubheading
                ? subheadingPx
                : bodyPx,
            isBrand: pendingSpaceToken.isBrand,
            paraIndex: pIdx,
            srcIndex: pendingSpaceSrcIndex,
            globalIndex,
            lineIndex,
          };
          currentLineGlyphs.push(spaceGlyph);
          allGlyphs.push(spaceGlyph);
          globalIndex += 1;
          penX += pendingSpaceWidth;
        }

        pendingSpaceWidth = 0;
        pendingSpaceToken = null;
        currentMaxFont = Math.max(currentMaxFont, fontPx);

        if (measured.totalWidth > availableLineWidth) {
          for (let c = 0; c < measured.graphemes.length; c++) {
            pushBrokenChar(
              measured.graphemes[c],
              measured.advances[c],
              fontPx,
              token.isBrand,
              paraSrcCursor,
            );
            paraSrcCursor += 1;
          }
        } else {
          for (let c = 0; c < measured.graphemes.length; c++) {
            const ch = measured.graphemes[c];
            const w = measured.advances[c];
            const glyph: BurnGlyph = {
              char: ch,
              x: penX,
              baselineY: Math.round(cursorY),
              width: w,
              fontSize: fontPx,
              isBrand: token.isBrand,
              paraIndex: pIdx,
              srcIndex: paraSrcCursor,
              globalIndex,
              lineIndex,
            };
            currentLineGlyphs.push(glyph);
            allGlyphs.push(glyph);
            globalIndex += 1;
            paraSrcCursor += 1;
            penX += w;
          }
        }
      }

      flushLine();
      paraTotals[pIdx] = paraSrcCursor;

      if (pIdx < tokenizedParas.length - 1 && paraRole === 'body') {
        cursorY += extraParaGapPx;
      }
    }

    if (lines.length === 0) {
      minLeft = safeLeftPx;
      minTop = 0;
      maxRight = safeRightPx;
      maxBottom = 220 * scale;
    }

    return {
      lines,
      allGlyphs,
      paraTotals,
      minLeft,
      minTop,
      maxRight,
      maxBottom,
      totalHeightPx: Math.max(1, maxBottom - minTop),
    };
  };

  let activeBodyCss = initialBodyCss;
  let pass = runLayoutPass(activeBodyCss);

  // When an aspect target is provided (wide desktop Abacus card), fit deterministically inside availH without over-shrinking
  const maxHeightTargetCss =
    !isBanner && options?.minAspectRatio ? Math.round(safeCssW / options.minAspectRatio) : 0;
  if (maxHeightTargetCss > 0) {
    const availCssH = maxHeightTargetCss * (1 - 2 * marginYFrac);
    while (pass.totalHeightPx / scale > availCssH - 6 && activeBodyCss > minBodyCss) {
      activeBodyCss = Math.max(minBodyCss, activeBodyCss - 0.5);
      pass = runLayoutPass(activeBodyCss);
    }
  }

  let cssHeight: number;
  const textBlockCssH = Math.max(60, pass.totalHeightPx / scale);
  if (isBanner) {
    const tightVertMarginCss = Math.max(28, Math.min(46, Math.round(textBlockCssH * 0.145)));
    const contentCssH = Math.ceil(textBlockCssH + tightVertMarginCss * 2);
    const minLandscapeCssH =
      safeCssW >= 1024
        ? Math.round(safeCssW / 3.22)
        : safeCssW >= 768
          ? Math.round(safeCssW / 2.48)
          : 0;
    cssHeight = Math.max(minLandscapeCssH, contentCssH);
  } else {
    const contentWithMarginsCss = Math.ceil(textBlockCssH / (1 - 2 * marginYFrac));
    const minAspectHeightCss = options?.maxAspectRatio
      ? Math.round(safeCssW / options.maxAspectRatio)
      : 0;
    cssHeight = Math.max(230, minAspectHeightCss, contentWithMarginsCss);
  }

  const texHeight = Math.round(cssHeight * scale);
  const parchTexHeight = Math.round(cssHeight * parchScale);
  const marginYPx = Math.round(texHeight * marginYFrac);

  const actualTextH = pass.maxBottom - pass.minTop;
  const shiftY = (texHeight - actualTextH) * 0.5 - pass.minTop;
  for (const line of pass.lines) {
    const nextBase = Math.round(line.baselineY + shiftY);
    const delta = nextBase - line.baselineY;
    line.top += delta;
    line.bottom += delta;
    line.baselineY = nextBase;
    for (const g of line.glyphs) {
      g.baselineY = nextBase;
    }
  }
  const finalMinTop = Math.round(pass.minTop + shiftY);
  const finalMaxBottom = Math.round(pass.maxBottom + shiftY);

  const textBoundsTex: TextBounds = {
    left: Math.max(safeLeftPx * 0.88, pass.minLeft),
    top: Math.max(marginYPx * (isBanner ? 0.72 : 0.82), Math.min(marginYPx, finalMinTop)),
    right: Math.min(texWidth - safeLeftPx * 0.88, pass.maxRight),
    bottom: Math.min(
      texHeight - marginYPx * (isBanner ? 0.72 : 0.82),
      Math.max(texHeight - marginYPx * 1.04, finalMaxBottom),
    ),
  };

  const textBoundsUv: [number, number, number, number] = [
    textBoundsTex.left / texWidth,
    Math.max(0, 1 - textBoundsTex.bottom / texHeight),
    textBoundsTex.right / texWidth,
    Math.min(1, 1 - textBoundsTex.top / texHeight),
  ];

  return {
    variant,
    cssWidth: safeCssW,
    cssHeight,
    texWidth,
    texHeight,
    scale,
    parchTexWidth,
    parchTexHeight,
    parchScale,
    fontFamily,
    safeClearPx: (isBanner ? 11.5 : 12.5) * scale,
    textBoundsTex,
    textBoundsUv,
    lines: pass.lines,
    allGlyphs: pass.allGlyphs,
    paraTotals: pass.paraTotals,
  };
}

let cachedNibSprite: HTMLCanvasElement | null = null;

function getEmberNibSprite(): HTMLCanvasElement {
  if (cachedNibSprite) return cachedNibSprite;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(16, 16, 1.5, 16, 16, 15);
    g.addColorStop(0, '#F7EFE6');
    g.addColorStop(0.24, '#F5C84C');
    g.addColorStop(0.58, 'rgba(216, 64, 44, 0.85)');
    g.addColorStop(1, 'rgba(140, 74, 47, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
  }
  cachedNibSprite = c;
  return c;
}

function drawBurnProgressionGlyphs(
  targetCtx: CanvasRenderingContext2D,
  scratchCanvas: HTMLCanvasElement,
  scratchOffsetY: number,
  glyphs: BurnGlyph[],
  agesSec: number[],
  layout: ParchmentLayout,
  offsetY: number,
) {
  if (glyphs.length === 0) return;

  const { scale, fontFamily } = layout;
  const sctx = scratchCanvas.getContext('2d');

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    if (g.char === ' ') continue;
    const age = agesSec[i];
    const drawX = Math.round(g.x);
    const drawY = Math.round(g.baselineY - offsetY);
    targetCtx.font = `400 ${g.fontSize.toFixed(2)}px ${fontFamily}`;

    // Fast path for all settled glyphs (zero halo shadows or offset double-strokes on crisp Rye ink)
    if (age >= 0.16) {
      if (g.isBrand) {
        // Subtle warm dark-amber outer sear strictly registered behind extra-dark pitch-soot fill
        targetCtx.save();
        targetCtx.lineJoin = 'round';
        targetCtx.strokeStyle = 'rgba(110, 42, 10, 0.28)';
        targetCtx.lineWidth = Math.max(1, 1.05 * scale);
        targetCtx.strokeText(g.char, drawX, drawY);
        const pitchGrad = targetCtx.createLinearGradient(
          0,
          drawY - g.fontSize * 0.85,
          0,
          drawY + g.fontSize * 0.15,
        );
        pitchGrad.addColorStop(0, '#090201');
        pitchGrad.addColorStop(1, '#140502');
        targetCtx.fillStyle = pitchGrad;
        targetCtx.fillText(g.char, drawX, drawY);
        targetCtx.restore();
      } else {
        targetCtx.fillStyle = '#150702';
        targetCtx.fillText(g.char, drawX, drawY);
      }
      continue;
    }

    // Transient burn-in stages (0 -> 0.16s): Flash -> Molten Sear -> Crisp Ink
    if (age < 0.038) {
      targetCtx.fillStyle = 'rgba(245, 200, 76, 0.24)';
      const r = 0.65 * scale;
      targetCtx.fillText(g.char, drawX - r, drawY);
      targetCtx.fillText(g.char, drawX + r, drawY);
    } else if (age < 0.095) {
      targetCtx.fillStyle = 'rgba(216, 64, 44, 0.2)';
      const r = 0.55 * scale;
      targetCtx.fillText(g.char, drawX - r, drawY);
      targetCtx.fillText(g.char, drawX + r, drawY);
    } else if (g.isBrand) {
      targetCtx.save();
      targetCtx.lineJoin = 'round';
      targetCtx.strokeStyle = 'rgba(110, 42, 10, 0.24)';
      targetCtx.lineWidth = Math.max(1, 1.0 * scale);
      targetCtx.strokeText(g.char, drawX, drawY);
      targetCtx.restore();
    }

    if (sctx) {
      const gx = Math.max(0, Math.floor(drawX - 6 * scale));
      const gw = Math.min(
        scratchCanvas.width - gx,
        Math.ceil(g.width + g.fontSize * 0.45 + 14 * scale),
      );
      if (gw <= 0) continue;

      const baselineOffset = Math.round(g.fontSize * 1.15) + scratchOffsetY;
      sctx.clearRect(gx, 0, gw, scratchCanvas.height);
      sctx.save();
      sctx.font = `400 ${g.fontSize.toFixed(2)}px ${fontFamily}`;
      sctx.lineJoin = 'round';
      sctx.globalCompositeOperation = 'source-over';
      sctx.fillStyle = '#090201';
      sctx.fillText(g.char, drawX, baselineOffset);

      sctx.globalCompositeOperation = 'source-atop';
      const grad = sctx.createLinearGradient(
        0,
        baselineOffset - g.fontSize * 0.95,
        0,
        baselineOffset + g.fontSize * 0.2,
      );
      if (age < 0.038) {
        const flashMix = age / 0.038;
        grad.addColorStop(0, '#F7EFE6');
        grad.addColorStop(Math.max(0.15, 0.85 - flashMix * 0.45), '#F5C84C');
        grad.addColorStop(1, '#F2A93C');
      } else if (age < 0.095) {
        const searT = (age - 0.038) / 0.057;
        grad.addColorStop(0, searT < 0.5 ? '#F2A93C' : '#D8402C');
        grad.addColorStop(0.55, '#D8402C');
        grad.addColorStop(1, '#7A220B');
      } else {
        const coolT = Math.min(1, (age - 0.095) / 0.065);
        if (g.isBrand) {
          grad.addColorStop(0, coolT < 0.55 ? '#541507' : '#090201');
          grad.addColorStop(1, coolT < 0.55 ? '#260903' : '#140502');
        } else {
          grad.addColorStop(0, coolT < 0.55 ? '#6B210B' : '#150702');
          grad.addColorStop(1, coolT < 0.55 ? '#361107' : '#140602');
        }
      }

      sctx.fillStyle = grad;
      sctx.fillText(g.char, drawX, baselineOffset);
      sctx.restore();

      const drawTop = drawY - baselineOffset;
      const srcY = drawTop < 0 ? -drawTop : 0;
      const destY = Math.max(0, drawTop);
      const copyH = Math.min(scratchCanvas.height - srcY, targetCtx.canvas.height - destY);
      if (copyH > 0) {
        targetCtx.drawImage(scratchCanvas, gx, srcY, gw, copyH, gx, destY, gw, copyH);
      }
    }
  }
}

/** Stamps a single settled pyrography glyph once onto `settledCanvas` (never redrawn again). */
export function stampSingleSettledGlyph(
  settledCanvas: HTMLCanvasElement,
  scratchCanvas: HTMLCanvasElement,
  scratchOffsetY: number,
  glyph: BurnGlyph,
  layout: ParchmentLayout,
) {
  const ctx = settledCanvas.getContext('2d');
  if (!ctx || glyph.char === ' ') return;
  drawBurnProgressionGlyphs(ctx, scratchCanvas, scratchOffsetY, [glyph], [1.0], layout, 0);
}

/** Stamps extra-dark pyrography ABACUS'27 & warm espresso-char body ink for one complete line. */
function drawPyrographyLineCore(
  targetCtx: CanvasRenderingContext2D,
  scratchCanvas: HTMLCanvasElement,
  scratchOffsetY: number,
  line: BurnLine,
  glyphsToDraw: BurnGlyph[],
  layout: ParchmentLayout,
  heatAmounts?: number[],
) {
  if (glyphsToDraw.length === 0) return;

  const ages = glyphsToDraw.map((_, idx) => {
    const heat = heatAmounts ? heatAmounts[idx] : 0;
    return (1 - heat) * 0.34;
  });
  drawBurnProgressionGlyphs(
    targetCtx,
    scratchCanvas,
    scratchOffsetY,
    glyphsToDraw,
    ages,
    layout,
    0,
  );
  // Keep `line` bounds check referenced cleanly
  if (line.index < 0) return;
}

export function stampSettledLine(
  settledCanvas: HTMLCanvasElement,
  scratchCanvas: HTMLCanvasElement,
  scratchOffsetY: number,
  line: BurnLine,
  layout: ParchmentLayout,
) {
  const ctx = settledCanvas.getContext('2d');
  if (!ctx) return;
  drawPyrographyLineCore(ctx, scratchCanvas, scratchOffsetY, line, line.glyphs, layout);
}

/** Paints crisp mask of ABACUS'27 glyphs for subtle molten outline shimmer without reducing dark readability. */
export function paintAbacusGlowMask(
  abacusGlowCanvas: HTMLCanvasElement,
  layout: ParchmentLayout,
  revealedPara0Count: number,
) {
  const ctx = abacusGlowCanvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, abacusGlowCanvas.width, abacusGlowCanvas.height);
  ctx.fillStyle = '#F7EFE6';
  for (const g of layout.allGlyphs) {
    if (!g.isBrand || g.char === ' ') continue;
    if (g.paraIndex === 0 && g.srcIndex >= revealedPara0Count) continue;
    ctx.font = `400 ${g.fontSize.toFixed(2)}px ${layout.fontFamily}`;
    ctx.fillText(g.char, Math.round(g.x), Math.round(g.baselineY));
  }
}

/** Draws only the dirty horizontal strip (`bandTop`..`bandTop+stripHeight`) for `texSubImage2D`. */
export function renderTypingStrip(
  set: PyrographyCanvasSet,
  bandTop: number,
  hotGlyphs: BurnGlyph[],
  hotAgesSec: number[],
  activeNibGlyph: BurnGlyph | null,
) {
  const { stripCanvas, stripHeight, settledCanvas, lineScratchCanvas, lineScratchOffsetY, layout } =
    set;
  const ctx = stripCanvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, stripCanvas.width, stripHeight);
  ctx.drawImage(
    settledCanvas,
    0,
    bandTop,
    stripCanvas.width,
    stripHeight,
    0,
    0,
    stripCanvas.width,
    stripHeight,
  );

  if (hotGlyphs.length > 0) {
    drawBurnProgressionGlyphs(
      ctx,
      lineScratchCanvas,
      lineScratchOffsetY,
      hotGlyphs,
      hotAgesSec,
      layout,
      bandTop,
    );
  }

  // Stamp pre-rendered 32x32 burning ember nib sprite (zero per-frame gradient allocations)
  if (activeNibGlyph) {
    const { scale } = layout;
    const nx = activeNibGlyph.x + activeNibGlyph.width + 2.5 * scale;
    const ny = activeNibGlyph.baselineY - bandTop - activeNibGlyph.fontSize * 0.28;
    const size = 11.5 * scale;
    ctx.drawImage(getEmberNibSprite(), nx - size * 0.5, ny - size * 0.5, size, size);
  }
}

/** Allocates lean cached burnt parchment + high-DPI typography canvases. */
export function createPyrographyCanvasSet(
  layout: ParchmentLayout,
  renderFullImmediately = false,
): PyrographyCanvasSet {
  const {
    texWidth: w,
    texHeight: h,
    scale,
    parchTexWidth,
    parchTexHeight,
    parchScale,
    lines,
    textBoundsTex,
    safeClearPx,
  } = layout;

  const isBanner = layout.variant === 'banner';
  const parchRatio = parchScale / Math.max(0.01, scale);
  const parchBoundsTex: TextBounds = {
    left: textBoundsTex.left * parchRatio,
    top: textBoundsTex.top * parchRatio,
    right: textBoundsTex.right * parchRatio,
    bottom: textBoundsTex.bottom * parchRatio,
  };

  const parchmentCanvas = createBurntParchmentCanvas(
    parchTexWidth,
    parchTexHeight,
    parchScale,
    parchBoundsTex,
    safeClearPx * parchRatio,
    isBanner ? 'reach-banner' : 'right-desc',
    isBanner ? 202709 : 202703,
  );

  const settledCanvas = document.createElement('canvas');
  settledCanvas.width = w;
  settledCanvas.height = h;

  const textCanvas = document.createElement('canvas');
  textCanvas.width = w;
  textCanvas.height = h;

  const maxLineFont = lines.reduce((acc, l) => Math.max(acc, l.maxFontSize), 24 * scale);
  const approxLineH =
    lines.length >= 2 ? Math.abs(lines[1].baselineY - lines[0].baselineY) : maxLineFont * 1.82;
  const stripHeight = Math.min(
    h,
    Math.max(88, Math.ceil(Math.max(approxLineH * 2.5, maxLineFont * 1.85) + 18 * scale)),
  );
  const stripCanvas = document.createElement('canvas');
  stripCanvas.width = w;
  stripCanvas.height = stripHeight;

  // Pre-render hero brand glow mask at crisp text resolution once at setup
  const abacusGlowCanvas = document.createElement('canvas');
  abacusGlowCanvas.width = w;
  abacusGlowCanvas.height = h;
  paintAbacusGlowMask(abacusGlowCanvas, layout, layout.paraTotals[0] ?? 0);

  const scratchOffsetY = Math.ceil(16 * scale);
  const scratchHeight = Math.ceil(maxLineFont * 2.6) + scratchOffsetY;
  const lineScratchCanvas = document.createElement('canvas');
  lineScratchCanvas.width = w;
  lineScratchCanvas.height = scratchHeight;

  if (renderFullImmediately) {
    for (const line of lines) {
      stampSettledLine(settledCanvas, lineScratchCanvas, scratchOffsetY, line, layout);
    }
    const tctx = textCanvas.getContext('2d');
    if (tctx) tctx.drawImage(settledCanvas, 0, 0);
  }

  let fallbackUrl = '';
  if (renderFullImmediately) {
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = w;
    fallbackCanvas.height = h;
    const fctx = fallbackCanvas.getContext('2d');
    if (fctx) {
      fctx.drawImage(parchmentCanvas, 0, 0, w, h);
      fctx.drawImage(textCanvas, 0, 0);
    }
    fallbackUrl =
      typeof fallbackCanvas.toDataURL === 'function' ? fallbackCanvas.toDataURL('image/png') : '';
  }

  return {
    layout,
    parchmentCanvas,
    settledCanvas,
    textCanvas,
    stripCanvas,
    stripHeight,
    abacusGlowCanvas,
    lineScratchCanvas,
    lineScratchOffsetY: scratchOffsetY,
    fallbackUrl,
  };
}

let cachedEditionAtlas: Uint8Array | null = null;
let cachedAtlasHasRye = false;
const ATLAS_W = 1024;
const ATLAS_H = 2048;

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    cachedEditionAtlas = null;
    cachedAtlasHasRye = false;
  });
}

/** Briefly awaits Rye font (max 160ms) so the 37th EDITION odometer atlas renders in Rye. */
export async function ensureRyeEditionFont(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  if (document.fonts.check('400 24px "Rye"')) return;
  await Promise.race([
    document.fonts.load('400 24px "Rye"').catch(() => undefined),
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, 160);
    }),
  ]);
}

/**
 * Builds and module-caches the 1024x2048 packed RGBA pixel buffer for the odometer strip (0..9)
 * + "th" superscript + "EDITION" bars (never caches WebGLTexture across StrictMode mounts).
 */
export function get37thOdometerAtlas(): Uint8Array | null {
  const hasRye =
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.check('400 24px "Rye"');
  if (cachedEditionAtlas && (!hasRye || cachedAtlasHasRye)) {
    return cachedEditionAtlas;
  }

  const makeLayer = () => {
    const c = document.createElement('canvas');
    c.width = ATLAS_W;
    c.height = ATLAS_H;
    return c;
  };

  const drawAtlas = (ctx: CanvasRenderingContext2D, mode: 'fill' | 'stroke' | 'glow') => {
    ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const fontDigit = '400 154px "Rye", Georgia, serif';
    const fontTh = '400 186px "Rye", Georgia, serif';
    const fontEd = '800 54px "Montserrat", "Inter", "Segoe UI", system-ui, sans-serif';
    const maskTone = '#F7EFE6';

    const drawPiece = (text: string, x: number, y: number, strokeW: number) => {
      if (mode === 'fill') {
        ctx.fillStyle = maskTone;
        ctx.fillText(text, x, y);
      } else if (mode === 'stroke') {
        ctx.strokeStyle = maskTone;
        ctx.fillStyle = maskTone;
        ctx.lineWidth = strokeW;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
      } else {
        ctx.shadowColor = maskTone;
        ctx.shadowBlur = 18;
        ctx.fillStyle = maskTone;
        ctx.fillText(text, x, y);
        ctx.fillText(text, x, y);
      }
    };

    // 1. Left half: seamless vertical odometer strip for digits 0..9
    // Cell height = 204.8px, true ink centered strictly at x = 256 (active sample window u in [0.175, 0.325])
    ctx.font = fontDigit;
    const cellH = ATLAS_H / 10;
    for (let d = 0; d < 10; d++) {
      const cy = Math.round((d + 0.5) * cellH);
      const text = String(d);
      const m = ctx.measureText(text);
      const inkOffsetX =
        Number.isFinite(m.actualBoundingBoxLeft) && Number.isFinite(m.actualBoundingBoxRight)
          ? (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * 0.5
          : 0;
      drawPiece(text, Math.round(256 + inkOffsetX), cy, 5.5);
    }

    // 2. Right-upper box: crisp "th" superscript (u in [0.570, 0.922], v in [0.117, 0.302])
    ctx.font = fontTh;
    drawPiece('th', 764, 429, 7.0);

    // 3. Right-lower box: crisp wide-tracked "EDITION" + symmetric flanking bars
    //    (u in [0.520, 0.980], v in [0.620, 0.680], centered strictly at x = 768 = 0.750 * 1024)
    const edChars = 'EDITION'.split('');
    ctx.font = fontEd;
    const edSpacing = 12;
    const widths = edChars.map((ch) => ctx.measureText(ch).width);
    const totalEdW = widths.reduce((a, b) => a + b, 0) + edSpacing * (edChars.length - 1);
    const edCenterX = 768; // Exact midpoint of shader sample range [0.520, 0.980]
    const edCenterY = 1331; // 0.65 * 2048

    let cx = edCenterX - totalEdW * 0.5;
    for (let i = 0; i < edChars.length; i++) {
      drawPiece(edChars[i], Math.round(cx + widths[i] * 0.5), edCenterY, 2.8);
      cx += widths[i] + edSpacing;
    }

    if (mode === 'fill') {
      const barH = 4;
      const halfEdW = totalEdW * 0.5;
      const barGap = 14;
      const barW = Math.max(20, Math.min(44, 210 - halfEdW - barGap));
      ctx.fillStyle = maskTone;
      ctx.fillRect(
        Math.round(edCenterX - halfEdW - barGap - barW),
        Math.round(edCenterY - barH * 0.5),
        Math.round(barW),
        barH,
      );
      ctx.fillRect(
        Math.round(edCenterX + halfEdW + barGap),
        Math.round(edCenterY - barH * 0.5),
        Math.round(barW),
        barH,
      );
    }
  };

  const fillC = makeLayer();
  const strokeC = makeLayer();
  const glowC = makeLayer();
  const fillCtx = fillC.getContext('2d');
  const strokeCtx = strokeC.getContext('2d');
  const glowCtx = glowC.getContext('2d');
  if (!fillCtx || !strokeCtx || !glowCtx) return null;

  drawAtlas(fillCtx, 'fill');
  drawAtlas(strokeCtx, 'stroke');
  drawAtlas(glowCtx, 'glow');

  const fillD = fillCtx.getImageData(0, 0, ATLAS_W, ATLAS_H).data;
  const strokeD = strokeCtx.getImageData(0, 0, ATLAS_W, ATLAS_H).data;
  const glowD = glowCtx.getImageData(0, 0, ATLAS_W, ATLAS_H).data;
  const packed = new Uint8Array(ATLAS_W * ATLAS_H * 4);

  for (let i = 0; i < ATLAS_W * ATLAS_H; i++) {
    const p = i * 4;
    packed[p] = fillD[p + 3];
    packed[p + 1] = strokeD[p + 3];
    packed[p + 2] = glowD[p + 3];
    packed[p + 3] = 255;
  }

  cachedEditionAtlas = packed;
  cachedAtlasHasRye = hasRye;
  return packed;
}

/** Uploads packed 1024x2048 odometer atlas onto the caller's WebGL context (T=REPEAT, S=CLAMP). */
export function upload37thOdometerTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const packed = get37thOdometerAtlas();
  if (!packed) return null;

  const tex = gl.createTexture();
  if (!tex) return null;

  const prevFlipY = Boolean(gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL));
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  // Always top-down (V=0 at canvas top) so digit wrap & localUv match identically on all setups
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ATLAS_W, ATLAS_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, packed);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, prevFlipY ? 1 : 0);

  const aniso =
    gl.getExtension('EXT_texture_filter_anisotropic') ||
    gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  if (aniso) {
    const maxAniso = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1;
    gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, maxAniso));
  }

  return tex;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep01 = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

// Direct port of React Bits CountUp's damped harmonic spring with exact endpoint settle
function makeCountUpSpring(overshoot: number): (t: number) => number {
  const log = Math.log(Math.min(0.5, Math.max(0.001, overshoot)));
  const zeta = -log / Math.sqrt(Math.PI * Math.PI + log * log);
  const damped = Math.PI / 0.52;
  const natural = damped / Math.sqrt(1 - zeta * zeta);
  const raw = (t: number) =>
    1 -
    Math.exp(-zeta * natural * t) *
      (Math.cos(damped * t) + ((zeta * natural) / damped) * Math.sin(damped * t));
  const residual = 1 - raw(1);
  return (t: number) => (t >= 1 ? 1 : raw(t) + residual * t * t * t);
}

const countUpEaseOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const countUpEaseInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const SPRING_TENS = makeCountUpSpring(0.08);
const SPRING_ONES = makeCountUpSpring(0.025);

export interface EditionRollUniforms {
  visible: boolean;
  cycleTime: number;
  center: [number, number];
  scale: number;
  digitAlpha: number;
  metaAlpha: number;
  tens: [number, number];
  ones: [number, number];
  launchFlash: number;
}

/**
 * Exact 4.0s cycle (~3.0s visible, ~1.0s dormant):
 * - 0.00s -> 0.88s: Launch from antenna center + CountUp odometer roll UP (00 -> 37)
 * - 0.88s -> 2.38s: Crisp stationary glossy hold on "37th EDITION"
 * - 2.38s -> 3.06s: Reverse CountUp odometer roll DOWN (37 -> 00) + smooth retract/fade
 * - 3.06s -> 4.00s: ~1.0s dormant pause
 */
export function compute37thRollFrame(
  timeSec: number,
  activeAmt: number,
  towerCenter: [number, number],
  restCenter: [number, number],
  editionH: number,
  upSign: number,
): EditionRollUniforms {
  // 4.0s repeating cycle: ~3.0s visible (0.00s -> 3.06s), ~1.0s wait (3.06s -> 4.00s)
  const cycle = ((timeSec % 4.0) + 4.0) % 4.0;
  if (activeAmt <= 0.001 || cycle >= 3.08) {
    return {
      visible: false,
      cycleTime: cycle,
      center: restCenter,
      scale: 0.08,
      digitAlpha: 0,
      metaAlpha: 0,
      tens: [0, 0],
      ones: [0, 0],
      launchFlash: 0,
    };
  }

  let tensPos = 3.0;
  let onesPos = 7.0;
  let tensBlur = 0.0;
  let onesBlur = 0.0;

  // --- Phase 1: IN-ANIMATION (0.00s -> 0.88s) — CountUp Roll UP 00 -> 37 ---
  const inStart = 0.04;
  const inStagger = 0.08;
  const inSpan = 0.74;

  // --- Phase 3: OUT-ANIMATION (2.38s -> 3.06s) — Reverse CountUp Roll DOWN 37 -> 00 ---
  const outStart = 2.38;
  const outStagger = 0.07;
  const outSpan = 0.56;

  if (cycle < inStart + inStagger + inSpan) {
    const u0 = clamp01((cycle - inStart) / inSpan);
    tensPos = 3.0 * SPRING_TENS(u0);
    if (u0 > 0 && u0 < 1) {
      const u0a = Math.max(0, u0 - 0.005);
      const u0b = Math.min(1, u0 + 0.005);
      const speed0 = (3.0 * Math.abs(SPRING_TENS(u0b) - SPRING_TENS(u0a))) / (u0b - u0a) / inSpan;
      tensBlur = Math.min(0.010, speed0 * 0.00055);
    }

    const u1 = clamp01((cycle - inStart - inStagger) / inSpan);
    onesPos = 27.0 * SPRING_ONES(u1);
    if (u1 > 0 && u1 < 1) {
      const u1a = Math.max(0, u1 - 0.005);
      const u1b = Math.min(1, u1 + 0.005);
      const speed1 = (27.0 * Math.abs(SPRING_ONES(u1b) - SPRING_ONES(u1a))) / (u1b - u1a) / inSpan;
      onesBlur = Math.min(0.013, speed1 * 0.00032);
    }
  } else if (cycle >= outStart) {
    const u1 = clamp01((cycle - outStart) / outSpan);
    onesPos = 7.0 - 17.0 * countUpEaseInOut(u1);
    if (u1 > 0 && u1 < 1) {
      const u1a = Math.max(0, u1 - 0.005);
      const u1b = Math.min(1, u1 + 0.005);
      const speed1 =
        (17.0 * Math.abs(countUpEaseInOut(u1b) - countUpEaseInOut(u1a))) / (u1b - u1a) / outSpan;
      onesBlur = Math.min(0.013, speed1 * 0.00035);
    }

    const u0 = clamp01((cycle - outStart - outStagger) / outSpan);
    tensPos = 3.0 - 3.0 * countUpEaseInOut(u0);
    if (u0 > 0 && u0 < 1) {
      const u0a = Math.max(0, u0 - 0.005);
      const u0b = Math.min(1, u0 + 0.005);
      const speed0 =
        (3.0 * Math.abs(countUpEaseInOut(u0b) - countUpEaseInOut(u0a))) / (u0b - u0a) / outSpan;
      tensBlur = Math.min(0.010, speed0 * 0.00058);
    }
  }

  const tLaunch = clamp01(cycle / 0.54);
  const posIn = 1 - Math.pow(1 - tLaunch, 3.2);
  const scaleIn = 0.08 + 0.92 * countUpEaseOut(tLaunch);

  const tExit = clamp01((cycle - 2.52) / 0.54);
  const posOut = tExit * tExit * (3 - 2 * tExit);
  const scaleOut = 1.0 - 0.72 * posOut;

  const hoverY =
    cycle > 0.54 && cycle < 2.52
      ? Math.sin((cycle - 0.54) * 2.8) * 0.005 * editionH * upSign
      : 0;

  const travel = posIn * (1.0 - 0.58 * posOut);
  const cx = towerCenter[0] + (restCenter[0] - towerCenter[0]) * travel;
  const cy = towerCenter[1] + (restCenter[1] - towerCenter[1]) * travel + hoverY;

  const digitFadeIn = smoothstep01(0.0, 0.16, cycle);
  const digitFadeOut = 1.0 - smoothstep01(2.68, 3.06, cycle);
  const digitAlpha = digitFadeIn * digitFadeOut * activeAmt;

  const metaIn = smoothstep01(0.30, 0.72, cycle);
  const metaOut = 1.0 - smoothstep01(2.38, 2.74, cycle);
  const metaAlpha = metaIn * metaOut * activeAmt;

  const launchFlash = (1.0 - smoothstep01(0.14, 0.62, cycle)) * 0.38;

  return {
    visible: true,
    cycleTime: cycle,
    center: [cx, cy],
    scale: Math.max(0.06, scaleIn * scaleOut),
    digitAlpha,
    metaAlpha,
    tens: [tensPos, tensBlur],
    ones: [onesPos, onesBlur],
    launchFlash,
  };
}
