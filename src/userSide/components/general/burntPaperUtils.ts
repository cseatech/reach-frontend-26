export interface TextBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ParchmentParagraphSpec {
  brandPrefix?: string;
  text: string;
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
  cssWidth: number;
  cssHeight: number;
  texWidth: number;
  texHeight: number;
  scale: number;
  fontFamily: string;
  safeClearPx: number;
  textBoundsTex: TextBounds;
  textBoundsUv: [number, number, number, number];
  lines: BurnLine[];
  allGlyphs: BurnGlyph[];
  paraTotals: number[];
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

export interface LeftLogoPaperSet {
  width: number;
  height: number;
  aspect: number;
  parchmentCanvas: HTMLCanvasElement;
  logoInkCanvas: HTMLCanvasElement;
  safeBoundsUv: [number, number, number, number];
  safeClearUv: number;
  fallbackUrl: string;
}

export interface SparkProjectorResult {
  x: number;
  y: number;
  zScale: number;
}

export interface CornerFlameGeometry {
  anchorUvs: Float32Array;
  flameUvs: Float32Array;
  edgeOuts: Float32Array;
  seeds: Float32Array;
  indices: Uint16Array;
  triangleCount: number;
}

export interface CornerFlameDrawParams {
  projMatrix: Float32Array;
  camZ: number;
  sheetAspect: number;
  scramble: number;
  rotationRad: number;
  flagTime: number;
  flagStrength: number;
  emberTime: number;
  flameHeight: number;
  flameIntensity: number;
}

export interface CornerFlamePass {
  draw: (params: CornerFlameDrawParams) => void;
  dispose: () => void;
}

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
  paraIndex: number;
  isWhitespace: boolean;
}

export const PARCHMENT_BACK_RGB: [number, number, number] = [0.769, 0.561, 0.349];

export const GLSL_NOISE_FNS = `
float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float a = vnoise(p);
  float b = vnoise(p * 2.07 + vec2(17.1, 31.7));
  return a * 0.65 + b * 0.35;
}
`;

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

export const GLSL_FAST_IGNITION_LIP_FN = `
vec3 applyFastIgnitionLip(
  vec3 color,
  vec2 uv,
  float aspect,
  float parchAlpha,
  vec4 safeBounds,
  float safeClearUv,
  float emberTime,
  float windStrength
) {
  vec2 safeDelta = max(max(safeBounds.xy - uv, uv - safeBounds.zw), 0.0);
  safeDelta.y *= aspect;
  float safeDist = length(safeDelta);
  if (safeDist <= safeClearUv) return color;

  float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y * aspect, (1.0 - uv.y) * aspect));
  float cTL = length(vec2(uv.x, (1.0 - uv.y) * aspect));
  float cTR = length(vec2(1.0 - uv.x, (1.0 - uv.y) * aspect));
  float cBL = length(vec2(uv.x, uv.y * aspect));
  float cBR = length(vec2(1.0 - uv.x, uv.y * aspect));
  float minCorner = min(min(cTL, cTR), min(cBL, cBR));

  vec2 dH1 = vec2(uv.x - 0.036, (uv.y - (1.0 - 0.038)) * aspect);
  vec2 dH2 = vec2(uv.x - (1.0 - 0.038), (uv.y - 0.036) * aspect);
  float pinBand = 1.0 - smoothstep(0.011, 0.022, min(length(dH1), length(dH2)));

  float cornerArm = smoothstep(0.28, 0.035, minCorner);
  float edgeLip = 1.0 - smoothstep(0.002, mix(0.010, 0.024, cornerArm), edgeDist);
  float lipGate = max(max(edgeLip, pinBand), smoothstep(0.95, 0.30, parchAlpha));
  if (lipGate <= 0.001) return color;

  vec2 aspectUv = vec2(uv.x, uv.y * aspect);
  float wave = 0.5 + 0.5 * sin(aspectUv.x * 38.0 - aspectUv.y * 29.0 + emberTime * 3.4);
  float flicker = vnoise(aspectUv * 32.0 + vec2(-emberTime * 0.85 + wave * 0.35, -emberTime * 1.25));
  float combust = smoothstep(0.30, 0.90, flicker * 0.72 + wave * 0.28) * max(mix(0.22, 1.0, cornerArm), pinBand);

  float rimEdge = smoothstep(0.96, 0.26, parchAlpha);
  float razorLip = 1.0 - smoothstep(0.0004, mix(0.0028, 0.0085, cornerArm), edgeDist);
  float lipStrength = clamp(
    max(rimEdge, max(razorLip, pinBand * 0.85)) *
      (0.42 + 0.86 * combust) *
      (0.92 + 0.34 * windStrength),
    0.0,
    1.0
  );

  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 emberRed = vec3(0.847, 0.251, 0.173);
  vec3 marigold = vec3(0.949, 0.663, 0.235);
  vec3 turmeric = vec3(0.961, 0.784, 0.298);

  vec3 lipColor = mix(emberRed, marigold, smoothstep(0.25, 0.62, combust));
  lipColor = mix(lipColor, turmeric, smoothstep(0.62, 0.84, combust));
  lipColor = mix(lipColor, warmBone, smoothstep(0.84, 0.98, combust));

  return mix(color, lipColor, lipStrength);
}
`;

export function createCornerFlameVertSrc(
  aspectUniformName: 'uAspect' | 'uSheetAspect' = 'uAspect',
): string {
  return `
precision highp float;

attribute vec2 aAnchorUv;
attribute vec2 aFlameUv;
attribute vec2 aEdgeOut;
attribute float aSeed;

uniform mat4 uProj;
uniform float uCamZ;
uniform float ${aspectUniformName};
uniform float uScramble;
uniform float uRotation;
uniform float uFlagTime;
uniform float uFlagStrength;
uniform float uEmberTime;
uniform float uFlameHeight;

varying vec2 vFlameUv;
varying float vSeed;

${buildFlatFlagEvalGlsl(aspectUniformName)}

void main() {
  vFlameUv = aFlameUv;
  vSeed = aSeed;

  vec3 unusedN;
  vec3 pos = evaluateFlatSheet(aAnchorUv, unusedN).xyz;
  float endFade = smoothstep(0.0, 0.13, aFlameUv.x) * smoothstep(1.0, 0.87, aFlameUv.x);
  float cornerBoost = 0.55 + 0.45 * sin(3.14159265 * aFlameUv.x);
  float y = aFlameUv.y;

  float isSide = smoothstep(0.60, 0.80, abs(aEdgeOut.x));
  float isBotHoriz = step(aAnchorUv.y, 0.08) * (1.0 - isSide);

  float safeBotHeight = min(uFlameHeight, 0.052 * ${aspectUniformName});
  float targetRise = mix(uFlameHeight, safeBotHeight, isBotHoriz);
  targetRise *= mix(1.0, 0.72, isSide);

  float rise = targetRise * y * endFade * cornerBoost;
  float outAmp = mix(0.022, 0.052, isSide);
  vec2 outDisp = aEdgeOut * (outAmp * y * (1.28 - 0.28 * y) * endFade * cornerBoost);

  float swayWave = sin(uEmberTime * 6.2 + aFlameUv.x * 11.0 + aSeed * 5.0);
  float windLean = (y * y) * endFade * (0.016 + uFlagStrength * 0.062 + swayWave * 0.007);

  pos.x += outDisp.x + windLean;
  pos.y += rise + outDisp.y * 0.52;
  pos.z += 0.008 + 0.010 * y;

  gl_Position = uProj * vec4(pos.x, pos.y, pos.z - uCamZ, 1.0);
}
`;
}

export const GLSL_CORNER_FLAME_FRAG = `
precision highp float;

uniform float uEmberTime;
uniform float uFlameIntensity;

varying vec2 vFlameUv;
varying float vSeed;

${GLSL_NOISE_FNS}

void main() {
  float t = uEmberTime * 3.8 + vSeed * 11.0;
  float warpX = (fbm2(vec2(vFlameUv.x * 7.5, vFlameUv.y * 3.4 - t)) - 0.5) * 0.42 * vFlameUv.y;
  float warpY = fbm2(vec2(vFlameUv.x * 9.5 + warpX, vFlameUv.y * 2.6 - t * 1.25));

  float tongues = sin(vFlameUv.x * 22.0 + warpX * 6.0 + vSeed) * 0.5 + 0.5;
  float secondary = sin(vFlameUv.x * 37.0 - warpX * 4.5 + vSeed * 1.9) * 0.5 + 0.5;
  float tongueMix = mix(tongues, tongues * secondary + 0.22 * tongues, 0.35);

  float flame = (1.0 - vFlameUv.y) * 1.15 + (warpY * 0.68 + tongueMix * 0.34 - 0.58) * (0.55 + 0.65 * vFlameUv.y);
  flame *= smoothstep(0.0, 0.14, vFlameUv.x) * smoothstep(1.0, 0.86, vFlameUv.x);
  flame *= smoothstep(1.0, 0.72, vFlameUv.y);
  flame *= uFlameIntensity;

  float alpha = smoothstep(0.20, 0.36, flame);
  if (alpha <= 0.004) discard;

  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 turmeric = vec3(0.961, 0.784, 0.298);
  vec3 marigold = vec3(0.949, 0.663, 0.235);
  vec3 emberRed = vec3(0.847, 0.251, 0.173);

  vec3 col = mix(emberRed, marigold, smoothstep(0.20, 0.46, flame));
  col = mix(col, turmeric, smoothstep(0.44, 0.72, flame));
  col = mix(col, warmBone, smoothstep(0.70, 0.94, flame));

  float outAlpha = clamp(alpha * 0.94, 0.0, 1.0);
  gl_FragColor = vec4(col * outAlpha, outAlpha);
}
`;

export function buildCornerFlameGeometry(): CornerFlameGeometry {
  // 8 edge-hugging strips (2 arms x 4 sharp corners), 3 segments each = 48 triangles total
  const arms: {
    u0: number;
    v0: number;
    u1: number;
    v1: number;
    fx0: number;
    fx1: number;
    ox0: number;
    oy0: number;
    ox1: number;
    oy1: number;
    seed: number;
  }[] = [
    // Corner 0: Top-Left
    { u0: 0.01, v0: 0.79, u1: 0.01, v1: 0.99, fx0: 0.0, fx1: 0.5, ox0: -0.96, oy0: 0.28, ox1: -0.55, oy1: 0.84, seed: 1.3 },
    { u0: 0.01, v0: 0.99, u1: 0.22, v1: 0.99, fx0: 0.5, fx1: 1.0, ox0: -0.55, oy0: 0.84, ox1: 0.0, oy1: 1.0, seed: 1.3 },
    // Corner 1: Top-Right
    { u0: 0.78, v0: 0.99, u1: 0.99, v1: 0.99, fx0: 0.0, fx1: 0.5, ox0: 0.0, oy0: 1.0, ox1: 0.55, oy1: 0.84, seed: 4.1 },
    { u0: 0.99, v0: 0.99, u1: 0.99, v1: 0.79, fx0: 0.5, fx1: 1.0, ox0: 0.55, oy0: 0.84, ox1: 0.96, oy1: 0.28, seed: 4.1 },
    // Corner 2: Bottom-Left
    { u0: 0.01, v0: 0.21, u1: 0.01, v1: 0.01, fx0: 0.0, fx1: 0.5, ox0: -0.96, oy0: 0.28, ox1: -0.84, oy1: 0.54, seed: 7.4 },
    { u0: 0.01, v0: 0.01, u1: 0.21, v1: 0.01, fx0: 0.5, fx1: 1.0, ox0: -0.84, oy0: 0.54, ox1: 0.0, oy1: 1.0, seed: 7.4 },
    // Corner 3: Bottom-Right
    { u0: 0.79, v0: 0.01, u1: 0.99, v1: 0.01, fx0: 0.0, fx1: 0.5, ox0: 0.0, oy0: 1.0, ox1: 0.84, oy1: 0.54, seed: 10.7 },
    { u0: 0.99, v0: 0.01, u1: 0.99, v1: 0.21, fx0: 0.5, fx1: 1.0, ox0: 0.84, oy0: 0.54, ox1: 0.96, oy1: 0.28, seed: 10.7 },
  ];

  const segsPerArm = 3;
  const colsPerArm = segsPerArm + 1;
  const vertsPerArm = colsPerArm * 2;
  const totalVerts = arms.length * vertsPerArm;
  const totalTris = arms.length * segsPerArm * 2;

  const anchorUvs = new Float32Array(totalVerts * 2);
  const flameUvs = new Float32Array(totalVerts * 2);
  const edgeOuts = new Float32Array(totalVerts * 2);
  const seeds = new Float32Array(totalVerts);
  const indices = new Uint16Array(totalTris * 3);

  let vIdx = 0;
  let iIdx = 0;

  for (let a = 0; a < arms.length; a++) {
    const arm = arms[a];
    const baseVertex = a * vertsPerArm;

    for (let c = 0; c <= segsPerArm; c++) {
      const t = c / segsPerArm;
      const au = arm.u0 + (arm.u1 - arm.u0) * t;
      const av = arm.v0 + (arm.v1 - arm.v0) * t;
      const fx = arm.fx0 + (arm.fx1 - arm.fx0) * t;
      const oxRaw = arm.ox0 + (arm.ox1 - arm.ox0) * t;
      const oyRaw = arm.oy0 + (arm.oy1 - arm.oy0) * t;
      const len = Math.hypot(oxRaw, oyRaw) || 1;
      const ox = oxRaw / len;
      const oy = oyRaw / len;

      for (let row = 0; row < 2; row++) {
        const uvOffset = vIdx * 2;
        anchorUvs[uvOffset] = au;
        anchorUvs[uvOffset + 1] = av;
        flameUvs[uvOffset] = fx;
        flameUvs[uvOffset + 1] = row;
        edgeOuts[uvOffset] = ox;
        edgeOuts[uvOffset + 1] = oy;
        seeds[vIdx] = arm.seed;
        vIdx += 1;
      }
    }

    for (let c = 0; c < segsPerArm; c++) {
      const bl = baseVertex + c * 2;
      const tl = bl + 1;
      const br = bl + 2;
      const tr = bl + 3;
      indices[iIdx++] = bl;
      indices[iIdx++] = br;
      indices[iIdx++] = tr;
      indices[iIdx++] = bl;
      indices[iIdx++] = tr;
      indices[iIdx++] = tl;
    }
  }

  return {
    anchorUvs,
    flameUvs,
    edgeOuts,
    seeds,
    indices,
    triangleCount: totalTris,
  };
}

function compileGlShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Allocates and manages the shared 48-triangle 3D corner flame pass for a flat/waving burnt sheet context. */
export function createCornerFlamePass(
  gl: WebGLRenderingContext,
  aspectUniformName: 'uAspect' | 'uSheetAspect' = 'uAspect',
): CornerFlamePass | null {
  const vs = compileGlShader(
    gl,
    gl.VERTEX_SHADER,
    createCornerFlameVertSrc(aspectUniformName),
  );
  const fs = compileGlShader(gl, gl.FRAGMENT_SHADER, GLSL_CORNER_FLAME_FRAG);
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

  const geo = buildCornerFlameGeometry();
  const anchorBuf = gl.createBuffer();
  const uvBuf = gl.createBuffer();
  const outBuf = gl.createBuffer();
  const seedBuf = gl.createBuffer();
  const idxBuf = gl.createBuffer();
  if (!anchorBuf || !uvBuf || !outBuf || !seedBuf || !idxBuf) {
    if (anchorBuf) gl.deleteBuffer(anchorBuf);
    if (uvBuf) gl.deleteBuffer(uvBuf);
    if (outBuf) gl.deleteBuffer(outBuf);
    if (seedBuf) gl.deleteBuffer(seedBuf);
    if (idxBuf) gl.deleteBuffer(idxBuf);
    gl.deleteProgram(program);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, anchorBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.anchorUvs, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.flameUvs, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, outBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.edgeOuts, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.seeds, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

  const aAnchorLoc = gl.getAttribLocation(program, 'aAnchorUv');
  const aUvLoc = gl.getAttribLocation(program, 'aFlameUv');
  const aOutLoc = gl.getAttribLocation(program, 'aEdgeOut');
  const aSeedLoc = gl.getAttribLocation(program, 'aSeed');
  const uProjLoc = gl.getUniformLocation(program, 'uProj');
  const uCamZLoc = gl.getUniformLocation(program, 'uCamZ');
  const uAspectLoc = gl.getUniformLocation(program, aspectUniformName);
  const uScrambleLoc = gl.getUniformLocation(program, 'uScramble');
  const uRotLoc = gl.getUniformLocation(program, 'uRotation');
  const uFlagTimeLoc = gl.getUniformLocation(program, 'uFlagTime');
  const uFlagStrLoc = gl.getUniformLocation(program, 'uFlagStrength');
  const uEmberTimeLoc = gl.getUniformLocation(program, 'uEmberTime');
  const uFlameHeightLoc = gl.getUniformLocation(program, 'uFlameHeight');
  const uFlameIntensityLoc = gl.getUniformLocation(program, 'uFlameIntensity');

  return {
    draw: (p) => {
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(program);
      if (aAnchorLoc >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, anchorBuf);
        gl.enableVertexAttribArray(aAnchorLoc);
        gl.vertexAttribPointer(aAnchorLoc, 2, gl.FLOAT, false, 0, 0);
      }
      if (aUvLoc >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
        gl.enableVertexAttribArray(aUvLoc);
        gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);
      }
      if (aOutLoc >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, outBuf);
        gl.enableVertexAttribArray(aOutLoc);
        gl.vertexAttribPointer(aOutLoc, 2, gl.FLOAT, false, 0, 0);
      }
      if (aSeedLoc >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
        gl.enableVertexAttribArray(aSeedLoc);
        gl.vertexAttribPointer(aSeedLoc, 1, gl.FLOAT, false, 0, 0);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);

      gl.uniformMatrix4fv(uProjLoc, false, p.projMatrix);
      gl.uniform1f(uCamZLoc, p.camZ);
      gl.uniform1f(uAspectLoc, p.sheetAspect);
      gl.uniform1f(uScrambleLoc, p.scramble);
      gl.uniform1f(uRotLoc, p.rotationRad);
      gl.uniform1f(uFlagTimeLoc, p.flagTime);
      gl.uniform1f(uFlagStrLoc, p.flagStrength);
      gl.uniform1f(uEmberTimeLoc, p.emberTime);
      gl.uniform1f(uFlameHeightLoc, p.flameHeight);
      gl.uniform1f(uFlameIntensityLoc, p.flameIntensity);

      gl.drawElements(gl.TRIANGLES, geo.indices.length, gl.UNSIGNED_SHORT, 0);

      if (aAnchorLoc >= 0) gl.disableVertexAttribArray(aAnchorLoc);
      if (aUvLoc >= 0) gl.disableVertexAttribArray(aUvLoc);
      if (aOutLoc >= 0) gl.disableVertexAttribArray(aOutLoc);
      if (aSeedLoc >= 0) gl.disableVertexAttribArray(aSeedLoc);
    },
    dispose: () => {
      gl.deleteBuffer(anchorBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(outBuf);
      gl.deleteBuffer(seedBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(program);
    },
  };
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
  const size = 128;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (tctx) {
    const img = tctx.createImageData(size, size);
    const d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Seamless 128x128 organic stipple (zero lines, zero grids)
        const coarseX = x / 8;
        const coarseY = y / 8;
        const ix0 = Math.floor(coarseX) & 15;
        const iy0 = Math.floor(coarseY) & 15;
        const ix1 = (ix0 + 1) & 15;
        const iy1 = (iy0 + 1) & 15;
        const fx = coarseX - Math.floor(coarseX);
        const fy = coarseY - Math.floor(coarseY);
        const ux = fx * fx * (3 - 2 * fx);
        const uy = fy * fy * (3 - 2 * fy);
        const a = hash2D(ix0, iy0, 29);
        const b = hash2D(ix1, iy0, 29);
        const c = hash2D(ix0, iy1, 29);
        const e = hash2D(ix1, iy1, 29);
        const nCoarse = a + (b - a) * ux + (c - a) * uy + (a - b - c + e) * ux * uy;
        const nFine = hash2D(x, y, 71);
        const delta = (nCoarse - 0.5) * 0.65 + (nFine - 0.5) * 0.35;

        const idx = (y * size + x) * 4;
        if (delta >= 0) {
          d[idx] = 248;
          d[idx + 1] = 232;
          d[idx + 2] = 206;
          d[idx + 3] = Math.round(delta * 18);
        } else {
          d[idx] = 72;
          d[idx + 1] = 34;
          d[idx + 2] = 14;
          d[idx + 3] = Math.round(-delta * 16);
        }
      }
    }
    tctx.putImageData(img, 0, 0);
  }
  cachedGrainTile = tile;
  return tile;
}

/** Synthesizes clean line-free vintage parchment with subtle radial mottling, tileable grain & safe-zone rim charring. */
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

  ctx.save();
  traceSharpParchmentSilhouette(ctx, width, height, scale);
  ctx.clip();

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
    [0.24 * width, 0.25 * height, 165 * scale, 'rgba(155, 92, 42, 0.06)'],
    [0.74 * width, 0.28 * height, 175 * scale, 'rgba(155, 92, 42, 0.055)'],
    [0.26 * width, 0.76 * height, 170 * scale, 'rgba(155, 92, 42, 0.065)'],
    [0.72 * width, 0.74 * height, 160 * scale, 'rgba(155, 92, 42, 0.055)'],
    [0.48 * width, 0.48 * height, 215 * scale, 'rgba(248, 232, 206, 0.11)'],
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

  // Subtle tileable 128x128 organic stipple grain (< 1ms, zero stroke/line loops)
  const grainPattern = ctx.createPattern(getTileableGrainCanvas(), 'repeat');
  if (grainPattern) {
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, width, height);
  }

  // Scattered tiny dark micro-specks strictly inside the outer scorched perimeter (clean interior)
  for (let i = 0; i < 95; i++) {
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

  // Bake jagged carbonized corner cutouts, safe micro-pinholes, carbon crust & smoky scorch ONCE
  const img = ctx.getImageData(0, 0, width, height);
  const data = img.data;
  const safeL = Math.max(8, Math.round(safeBoundsTex.left - safeClearPx));
  const safeR = Math.min(width - 8, Math.round(safeBoundsTex.right + safeClearPx));
  const safeT = Math.max(8, Math.round(safeBoundsTex.top - safeClearPx));
  const safeB = Math.min(height - 8, Math.round(safeBoundsTex.bottom + safeClearPx));
  const safeClearUv = safeClearPx / width;
  const aspectH = height / width;

  for (let y = 0; y < height; y++) {
    const insideY = y >= safeT && y <= safeB;
    const ny = y / width;
    const dTop = ny;
    const dBot = aspectH - ny;

    for (let x = 0; x < width; x++) {
      if (insideY && x >= safeL && x <= safeR) continue;
      const idx = (y * width + x) * 4;
      const origAlpha = data[idx + 3];
      if (origAlpha === 0) continue;

      const u = x / width;
      const dLeft = u;
      const dRight = 1 - u;
      const edgeDist = Math.min(dLeft, dRight, dTop, dBot);

      const cTL = Math.hypot(u, dTop);
      const cTR = Math.hypot(1 - u, dTop);
      const cBL = Math.hypot(u, dBot);
      const cBR = Math.hypot(1 - u, dBot);
      const minCorner = Math.min(cTL, cTR, cBL, cBR);

      const cornerArm = smoothstep(0.30, 0.035, minCorner);
      if (edgeDist > 0.030 + 0.075 * cornerArm) continue;

      const dxSafe =
        x < safeBoundsTex.left
          ? (safeBoundsTex.left - x) / width
          : x > safeBoundsTex.right
            ? (x - safeBoundsTex.right) / width
            : 0;
      const dySafe =
        y < safeBoundsTex.top
          ? (safeBoundsTex.top - y) / width
          : y > safeBoundsTex.bottom
            ? (y - safeBoundsTex.bottom) / width
            : 0;
      const safeDist = Math.hypot(dxSafe, dySafe);
      const safeMask = smoothstep(safeClearUv, safeClearUv + 0.022, safeDist);
      if (safeMask <= 0.002) continue;

      const nCut =
        smoothValueNoise2D(u * 24 + 3.7, ny * 24 + 7.1, seed) * 0.65 +
        smoothValueNoise2D(u * 48 + 11.2, ny * 48 + 19.4, seed + 19) * 0.35;
      const nCoarse = smoothValueNoise2D(u * 12.5 + 1.3, ny * 12.5 + 5.7, seed + 41);

      const apexKeep = 1 - smoothstep(0.036, 0, minCorner) * 0.55;
      const eatDepth =
        Math.min(
          0.036,
          (0.002 + 0.026 * cornerArm * apexKeep) * Math.max(0, nCut * 1.12 - 0.22) +
            0.003 * Math.max(0, nCut - 0.35),
        ) * safeMask;
      const dEdge = edgeDist - eatDepth;

      let dHole = 1.0;
      if (safeDist > Math.max(safeClearUv + 0.028, 0.046)) {
        const holeSafe = smoothstep(safeClearUv + 0.028, safeClearUv + 0.046, safeDist);
        const distH1 = Math.hypot(u - 0.036, ny - 0.038 * aspectH) + (nCut - 0.5) * 0.007 - 0.012;
        const distH2 =
          Math.hypot(u - 0.962, ny - (aspectH - 0.036 * aspectH)) + (nCut - 0.48) * 0.0065 - 0.0105;
        const rawHole = Math.min(distH1, distH2);
        dHole = 1.0 + (rawHole - 1.0) * holeSafe;
      }

      const d = Math.min(dEdge, dHole);
      const cutAlpha = smoothstep(-0.0022, 0.0014, d);
      if (cutAlpha <= 0.01) {
        data[idx + 3] = 0;
        continue;
      }
      data[idx + 3] = Math.round(origAlpha * cutAlpha);

      let r = data[idx];
      let g = data[idx + 1];
      let b = data[idx + 2];

      // Baked Layer C: Smoky brown scorch bleed (#6E2E0F -> #8C4A2F -> 0)
      const scorchEnd = 0.018 + 0.066 * cornerArm + (nCoarse - 0.48) * 0.022;
      const scorchT = (1 - smoothstep(0.014, Math.max(0.024, scorchEnd), d)) * safeMask;
      if (scorchT > 0.002) {
        const mixS = smoothstep(0.12, 0.86, scorchT);
        const sr = 140 + (110 - 140) * mixS;
        const sg = 74 + (46 - 74) * mixS;
        const sb = 47 + (15 - 47) * mixS;
        const alphaS = scorchT * 0.72;
        r += (sr - r) * alphaS;
        g += (sg - g) * alphaS;
        b += (sb - b) * alphaS;
      }

      // Baked Layer B: Dark carbonized soot/ash crust (#130703 -> #2E1005)
      const charOuter = 0.0085 + 0.0195 * cornerArm + (nCut - 0.48) * 0.009;
      const charInner = Math.max(0.004, charOuter - 0.0065);
      const charMask =
        (1 - smoothstep(charInner, Math.max(charInner + 0.003, charOuter), d)) * safeMask;
      if (charMask > 0.002) {
        const grainT = smoothstep(0.22, 0.84, nCut) * 0.72;
        const cr = 19 + (46 - 19) * grainT;
        const cg = 7 + (16 - 7) * grainT;
        const cb = 3 + (5 - 3) * grainT;
        const alphaC = charMask * 0.94;
        r += (cr - r) * alphaC;
        g += (cg - g) * alphaC;
        b += (cb - b) * alphaC;
      }

      data[idx] = Math.round(r);
      data[idx + 1] = Math.round(g);
      data[idx + 2] = Math.round(b);
    }
  }
  ctx.putImageData(img, 0, 0);

  if (PARCHMENT_CACHE.size >= 8) {
    const oldestKey = PARCHMENT_CACHE.keys().next().value;
    if (oldestKey) PARCHMENT_CACHE.delete(oldestKey);
  }
  PARCHMENT_CACHE.set(cacheKey, canvas);

  return canvas;
}

/** Converts white-on-transparent Abacus'27 PNG into deep charred pyrography ink on burnt paper. */
export function createLeftLogoPaperSet(
  image: HTMLImageElement,
  cssWidth = 320,
  cssHeight = 320,
): LeftLogoPaperSet {
  const dpr =
    typeof window !== 'undefined' ? Math.min(1.2, Math.max(1.0, window.devicePixelRatio || 1)) : 1.2;
  const texW = Math.min(540, Math.round(cssWidth * dpr * 1.25));
  const scale = texW / Math.max(1, cssWidth);
  const texH = Math.round(cssHeight * scale);

  // Safe inner logo zone (~14.5% margins -> zero corner/rim charring reaches artwork)
  const marginX = Math.round(texW * 0.145);
  const marginY = Math.round(texH * 0.145);
  const safeBoundsTex: TextBounds = {
    left: marginX,
    top: marginY,
    right: texW - marginX,
    bottom: texH - marginY,
  };
  const safeClearPx = 12 * scale;

  const parchmentCanvas = createBurntParchmentCanvas(
    texW,
    texH,
    scale,
    safeBoundsTex,
    safeClearPx,
    'left-logo',
    202711,
  );

  const logoInkCanvas = document.createElement('canvas');
  logoInkCanvas.width = texW;
  logoInkCanvas.height = texH;
  const ictx = logoInkCanvas.getContext('2d');

  // Compute centered logo draw box inside safe zone
  const boxW = safeBoundsTex.right - safeBoundsTex.left;
  const boxH = safeBoundsTex.bottom - safeBoundsTex.top;
  const natW = image.naturalWidth || boxW;
  const natH = image.naturalHeight || boxH;
  const fit = Math.min(boxW / natW, boxH / natH);
  const drawW = natW * fit;
  const drawH = natH * fit;
  const drawX = (texW - drawW) * 0.5;
  const drawY = (texH - drawH) * 0.5;

  // Build tinted alpha masks from white/transparent PNG using offscreen helper canvases
  const makeTintedMask = (fill: string | CanvasGradient) => {
    const tmp = document.createElement('canvas');
    tmp.width = texW;
    tmp.height = texH;
    const tctx = tmp.getContext('2d');
    if (!tctx) return tmp;
    tctx.drawImage(image, drawX, drawY, drawW, drawH);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = fill;
    tctx.fillRect(0, 0, texW, texH);
    return tmp;
  };

  if (ictx) {
    // Pass 1: Fast offset warm heat-scorch halo (zero shadowBlur overhead)
    const haloMask = makeTintedMask('rgba(110, 48, 12, 0.24)');
    const haloOff = 1.2 * scale;
    ictx.drawImage(haloMask, -haloOff, -haloOff);
    ictx.drawImage(haloMask, haloOff, haloOff);

    // Pass 2: Subtle lower-right pressed-in deboss light rim (+1px, +1px)
    const rimMask = makeTintedMask('rgba(249, 234, 208, 0.38)');
    ictx.drawImage(rimMask, 1.0 * scale, 1.0 * scale);

    // Pass 3 & 4: Deep espresso-soot fill + subtle top-left inner bevel inside logo silhouette
    const coreCanvas = document.createElement('canvas');
    coreCanvas.width = texW;
    coreCanvas.height = texH;
    const cctx = coreCanvas.getContext('2d');
    if (cctx) {
      cctx.drawImage(image, drawX, drawY, drawW, drawH);
      cctx.globalCompositeOperation = 'source-in';
      cctx.fillStyle = '#0A0200';
      cctx.fillRect(0, 0, texW, texH);

      cctx.globalCompositeOperation = 'source-atop';
      const inkGrad = cctx.createLinearGradient(0, drawY, 0, drawY + drawH);
      inkGrad.addColorStop(0, '#180803');
      inkGrad.addColorStop(1, '#0D0301');
      const innerFill = makeTintedMask(inkGrad);
      cctx.drawImage(innerFill, 0.9 * scale, 0.9 * scale);

      ictx.drawImage(coreCanvas, 0, 0);
    }
  }

  // Static fallback composite image (used for reduced motion or WebGL failure)
  const fallbackCanvas = document.createElement('canvas');
  fallbackCanvas.width = texW;
  fallbackCanvas.height = texH;
  const fctx = fallbackCanvas.getContext('2d');
  if (fctx) {
    fctx.drawImage(parchmentCanvas, 0, 0);
    fctx.drawImage(logoInkCanvas, 0, 0);
  }
  const fallbackUrl =
    typeof fallbackCanvas.toDataURL === 'function' ? fallbackCanvas.toDataURL('image/png') : '';

  return {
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
    fallbackUrl,
  };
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
    // Spawn directly along the 4 burning corner flame strips (concentrated toward corner flame tips)
    const corner = Math.floor(rng() * 4);
    const armRatio = Math.pow(rng(), 1.55); // Biased toward corner apex where flames are tallest
    const armLen = armRatio * 0.205;
    const isHorizArm = rng() < 0.5;
    const apexFactor = 1.0 - armRatio;

    let u = 0.008;
    let v = 0.992;
    let initDx = 0;
    let initDy = 0;

    if (corner === 0) {
      // Top-Left corner flame strips
      if (isHorizArm) {
        u = 0.007 + armLen;
        v = 0.993;
        initDx = (rng() - 0.55) * 0.015;
        initDy = 0.016 + apexFactor * (0.02 + rng() * 0.048);
      } else {
        u = 0.007;
        v = 0.993 - armLen;
        initDx = -(0.01 + rng() * 0.036);
        initDy = 0.014 + apexFactor * (0.018 + rng() * 0.042);
      }
    } else if (corner === 1) {
      // Top-Right corner flame strips
      if (isHorizArm) {
        u = 0.993 - armLen;
        v = 0.993;
        initDx = (rng() - 0.35) * 0.016;
        initDy = 0.016 + apexFactor * (0.02 + rng() * 0.048);
      } else {
        u = 0.993;
        v = 0.993 - armLen;
        initDx = 0.01 + rng() * 0.036;
        initDy = 0.014 + apexFactor * (0.018 + rng() * 0.042);
      }
    } else if (corner === 2) {
      // Bottom-Left corner flame strips
      if (isHorizArm) {
        u = 0.007 + armLen;
        v = 0.007;
        initDx = (rng() - 0.6) * 0.014;
        initDy = 0.012 + apexFactor * (0.014 + rng() * 0.026);
      } else {
        u = 0.007;
        v = 0.007 + armLen;
        initDx = -(0.012 + rng() * 0.038);
        initDy = 0.01 + apexFactor * (0.014 + rng() * 0.034);
      }
    } else {
      // Bottom-Right corner flame strips
      if (isHorizArm) {
        u = 0.993 - armLen;
        v = 0.007;
        initDx = (rng() - 0.4) * 0.014;
        initDy = 0.012 + apexFactor * (0.014 + rng() * 0.026);
      } else {
        u = 0.993;
        v = 0.007 + armLen;
        initDx = 0.012 + rng() * 0.038;
        initDy = 0.01 + apexFactor * (0.014 + rng() * 0.034);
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
    const tokens: TextToken[] = [];
    const pushSegment = (segmentText: string, isBrand: boolean) => {
      if (!segmentText) return;
      const parts = segmentText.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        tokens.push({
          text: part,
          isBrand,
          paraIndex,
          isWhitespace: /^\s+$/.test(part),
        });
      }
    };

    if (para.brandPrefix) {
      pushSegment(para.brandPrefix, true);
    }
    pushSegment(para.text, false);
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

/** Measures paragraphs with oversized 1.45x ABACUS'27 first so parchment burns never touch copy. */
export function measureParchmentLayout(
  cssWidth: number,
  paragraphs: ParchmentParagraphSpec[],
  fontFamily: string,
): ParchmentLayout {
  const safeCssW = Math.max(280, Math.round(cssWidth));
  const isCompact = safeCssW < 640;

  const marginXCss = isCompact
    ? Math.min(38, Math.max(32, Math.round(safeCssW * 0.095)))
    : Math.min(64, Math.max(54, Math.round(safeCssW * 0.092)));
  const marginYCss = isCompact
    ? Math.min(38, Math.max(32, Math.round(safeCssW * 0.095)))
    : Math.min(62, Math.max(52, Math.round(safeCssW * 0.088)));

  let bodyCssSize: number;
  if (safeCssW >= 500) {
    bodyCssSize = Math.min(16.6, Math.max(14.8, safeCssW * 0.025));
  } else if (safeCssW >= 420) {
    bodyCssSize = Math.max(13.2, safeCssW * 0.0295);
  } else {
    bodyCssSize = Math.max(11.4, Math.min(13.5, safeCssW * 0.0335));
  }

  // ABACUS'27 noticeably dominates at 1.45x body size
  const brandCssSize = bodyCssSize * 1.45;
  const lineHeightCss = bodyCssSize * 1.82;
  const letterSpacingCss = bodyCssSize * 0.025;
  const paragraphGapCss = bodyCssSize * 1.12;

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1.2;
  const desiredScale = Math.min(1.2, Math.max(1.0, dpr));
  const texWidth = Math.min(768, Math.max(360, Math.round(safeCssW * desiredScale)));
  const scale = texWidth / safeCssW;

  const bodyPx = bodyCssSize * scale;
  const brandPx = brandCssSize * scale;
  const lineHeightPx = lineHeightCss * scale;
  const trackingBodyPx = letterSpacingCss * scale;
  const trackingBrandPx = letterSpacingCss * 1.32 * scale;
  const marginXPx = marginXCss * scale;
  const marginYPx = marginYCss * scale;
  const paragraphGapPx = paragraphGapCss * scale;
  const maxLineWidth = Math.max(120, texWidth - marginXPx * 2);

  const measureCanvas = document.createElement('canvas');
  measureCanvas.width = 16;
  measureCanvas.height = 16;
  const mctx = measureCanvas.getContext('2d');

  const lines: BurnLine[] = [];
  const allGlyphs: BurnGlyph[] = [];
  const paraTotals: number[] = paragraphs.map(() => 0);

  if (!mctx) {
    const cssHeight = Math.max(380, Math.round(safeCssW * 0.78));
    const texHeight = Math.round(cssHeight * scale);
    return {
      cssWidth: safeCssW,
      cssHeight,
      texWidth,
      texHeight,
      scale,
      fontFamily,
      safeClearPx: 14 * scale,
      textBoundsTex: {
        left: marginXPx,
        top: marginYPx,
        right: texWidth - marginXPx,
        bottom: texHeight - marginYPx,
      },
      textBoundsUv: [
        marginXPx / texWidth,
        marginYPx / texHeight,
        1 - marginXPx / texWidth,
        1 - marginYPx / texHeight,
      ],
      lines,
      allGlyphs,
      paraTotals,
    };
  }

  mctx.font = `400 ${bodyPx.toFixed(2)}px ${fontFamily}`;
  const spaceAdvBody = mctx.measureText(' ').width + trackingBodyPx * 0.9;
  mctx.font = `400 ${brandPx.toFixed(2)}px ${fontFamily}`;
  const spaceAdvBrand = mctx.measureText(' ').width + trackingBrandPx * 0.9;

  const tokenizedParas = tokenizeParagraphs(paragraphs);
  let cursorY = marginYPx + brandPx * 0.98;
  let globalIndex = 0;
  let lineIndex = 0;

  let minLeft = texWidth;
  let minTop = Number.POSITIVE_INFINITY;
  let maxRight = 0;
  let maxBottom = 0;

  for (let pIdx = 0; pIdx < tokenizedParas.length; pIdx++) {
    const tokens = tokenizedParas[pIdx];
    let penX = marginXPx;
    let currentLineGlyphs: BurnGlyph[] = [];
    let currentMaxFont = pIdx === 0 ? brandPx : bodyPx;
    let pendingSpaceWidth = 0;
    let pendingSpaceToken: TextToken | null = null;
    let pendingSpaceSrcIndex = 0;
    let paraSrcCursor = 0;

    const flushLine = () => {
      if (currentLineGlyphs.length === 0) return;
      const top = cursorY - currentMaxFont * 0.98;
      const bottom = cursorY + currentMaxFont * 0.36;
      const hadBrand = currentLineGlyphs.some((g) => g.isBrand);
      lines.push({
        index: lineIndex,
        top,
        bottom,
        baselineY: cursorY,
        maxFontSize: currentMaxFont,
        glyphs: currentLineGlyphs,
      });
      lineIndex += 1;
      cursorY += lineHeightPx + (hadBrand ? bodyPx * 0.16 : 0);
      currentLineGlyphs = [];
      currentMaxFont = bodyPx;
      penX = marginXPx;
      pendingSpaceWidth = 0;
      pendingSpaceToken = null;
    };

    for (const token of tokens) {
      if (token.isWhitespace) {
        const wsCount = splitGraphemes(token.text).length;
        if (currentLineGlyphs.length > 0) {
          pendingSpaceWidth = token.isBrand ? spaceAdvBrand : spaceAdvBody;
          pendingSpaceToken = token;
          pendingSpaceSrcIndex = paraSrcCursor;
        }
        paraSrcCursor += wsCount;
        continue;
      }

      const fontPx = token.isBrand ? brandPx : bodyPx;
      const trackingPx = token.isBrand ? trackingBrandPx : trackingBodyPx;
      const measured = measureWordAdvances(mctx, token.text, fontPx, fontFamily, trackingPx);

      const spaceBefore = currentLineGlyphs.length > 0 ? pendingSpaceWidth : 0;
      if (
        currentLineGlyphs.length > 0 &&
        penX + spaceBefore + measured.totalWidth > marginXPx + maxLineWidth
      ) {
        flushLine();
      } else if (pendingSpaceToken && currentLineGlyphs.length > 0) {
        const spaceGlyph: BurnGlyph = {
          char: ' ',
          x: penX,
          baselineY: cursorY,
          width: pendingSpaceWidth,
          fontSize: pendingSpaceToken.isBrand ? brandPx : bodyPx,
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

      for (let c = 0; c < measured.graphemes.length; c++) {
        const ch = measured.graphemes[c];
        const w = measured.advances[c];
        const glyph: BurnGlyph = {
          char: ch,
          x: penX,
          baselineY: cursorY,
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

        minLeft = Math.min(minLeft, penX - 2.5 * scale);
        minTop = Math.min(minTop, cursorY - fontPx * 0.9);
        maxRight = Math.max(maxRight, penX + w + 2.5 * scale);
        maxBottom = Math.max(maxBottom, cursorY + fontPx * 0.3);

        penX += w;
      }
    }

    flushLine();
    paraTotals[pIdx] = paraSrcCursor;

    if (pIdx < tokenizedParas.length - 1) {
      cursorY += paragraphGapPx;
    }
  }

  if (lines.length === 0) {
    minLeft = marginXPx;
    minTop = marginYPx;
    maxRight = texWidth - marginXPx;
    maxBottom = marginYPx + 260 * scale;
  }

  const contentBottom = maxBottom + marginYPx;
  const cssHeight = Math.max(260, Math.ceil(contentBottom / scale));
  const texHeight = Math.round(cssHeight * scale);

  const textBoundsTex: TextBounds = {
    left: Math.max(marginXPx * 0.85, minLeft),
    top: Math.max(marginYPx * 0.85, minTop),
    right: Math.min(texWidth - marginXPx * 0.85, maxRight),
    bottom: Math.min(texHeight - marginYPx * 0.85, maxBottom),
  };

  const textBoundsUv: [number, number, number, number] = [
    textBoundsTex.left / texWidth,
    Math.max(0, 1 - textBoundsTex.bottom / texHeight),
    textBoundsTex.right / texWidth,
    Math.min(1, 1 - textBoundsTex.top / texHeight),
  ];

  return {
    cssWidth: safeCssW,
    cssHeight,
    texWidth,
    texHeight,
    scale,
    fontFamily,
    safeClearPx: 14.5 * scale,
    textBoundsTex,
    textBoundsUv,
    lines,
    allGlyphs,
    paraTotals,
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
  const haloOffset = 0.9 * scale;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    if (g.char === ' ') continue;
    const age = agesSec[i];
    const localY = g.baselineY - offsetY;
    targetCtx.font = `400 ${g.fontSize.toFixed(2)}px ${fontFamily}`;

    // Stage 1 (0.00 -> 0.05s): Ignition Flash (#F7EFE6 / #F5C84C + #F2A93C)
    // Stage 2 (0.05 -> 0.13s): Molten Sear (#D8402C -> #7A220B)
    // Stage 3 (0.13 -> 0.22s): Charred Settle (#7A220B -> pitch-soot / espresso)
    // Zero shadowBlur: 2 crisp fast offset translucent fills eliminate software Gaussian blur stutter
    if (age < 0.05) {
      targetCtx.fillStyle = 'rgba(245, 200, 76, 0.28)';
    } else if (age < 0.13) {
      targetCtx.fillStyle = 'rgba(216, 64, 44, 0.24)';
    } else {
      targetCtx.fillStyle = g.isBrand ? 'rgba(110, 48, 12, 0.26)' : 'rgba(110, 48, 12, 0.20)';
    }
    targetCtx.fillText(g.char, g.x - haloOffset, localY - haloOffset);
    targetCtx.fillText(g.char, g.x + haloOffset, localY + haloOffset);

    if (age >= 0.13) {
      const settleT = Math.min(1, (age - 0.13) / 0.09);
      const rimOffset = (g.isBrand ? 1.0 : 0.8) * scale;
      targetCtx.fillStyle = g.isBrand
        ? `rgba(249, 234, 208, ${(0.34 * settleT).toFixed(2)})`
        : `rgba(249, 234, 208, ${(0.30 * settleT).toFixed(2)})`;
      targetCtx.fillText(g.char, g.x + rimOffset, localY + rimOffset);
    }

    if (sctx) {
      const gx = Math.max(0, Math.floor(g.x - 6 * scale));
      const gw = Math.min(
        scratchCanvas.width - gx,
        Math.ceil(g.width + (g.fontSize * 0.45 + 14 * scale)),
      );
      if (gw <= 0) continue;

      const stripBaseY = g.fontSize * 1.15 + scratchOffsetY;
      sctx.clearRect(gx, 0, gw, scratchCanvas.height);
      sctx.save();
      sctx.font = `400 ${g.fontSize.toFixed(2)}px ${fontFamily}`;
      sctx.lineJoin = 'round';
      sctx.globalCompositeOperation = 'source-over';
      sctx.fillStyle = '#090201';
      sctx.fillText(g.char, g.x, stripBaseY);
      if (g.isBrand) {
        sctx.strokeStyle = '#0B0301';
        sctx.lineWidth = 0.65 * scale;
        sctx.strokeText(g.char, g.x, stripBaseY);
      }

      sctx.globalCompositeOperation = 'source-atop';
      const grad = sctx.createLinearGradient(0, stripBaseY - g.fontSize * 0.95, 0, stripBaseY + g.fontSize * 0.2);
      if (age < 0.05) {
        const flashMix = age / 0.05;
        grad.addColorStop(0, '#F7EFE6');
        grad.addColorStop(Math.max(0.15, 0.85 - flashMix * 0.45), '#F5C84C');
        grad.addColorStop(1, '#F2A93C');
      } else if (age < 0.13) {
        const searT = (age - 0.05) / 0.08;
        grad.addColorStop(0, searT < 0.5 ? '#F2A93C' : '#D8402C');
        grad.addColorStop(0.55, '#D8402C');
        grad.addColorStop(1, '#7A220B');
      } else {
        const coolT = Math.min(1, (age - 0.13) / 0.09);
        if (g.isBrand) {
          grad.addColorStop(0, coolT < 0.55 ? '#541507' : '#0B0301');
          grad.addColorStop(1, coolT < 0.55 ? '#260903' : '#160602');
        } else {
          grad.addColorStop(0, coolT < 0.55 ? '#7A220B' : '#220E06');
          grad.addColorStop(1, coolT < 0.55 ? '#3E1409' : '#150703');
        }
      }

      const bevelShift = age >= 0.13 ? 0.8 * scale : 0.2 * scale;
      sctx.fillStyle = grad;
      sctx.fillText(g.char, g.x + bevelShift, stripBaseY + bevelShift);
      if (g.isBrand) {
        sctx.strokeStyle = grad;
        sctx.lineWidth = 0.6 * scale;
        sctx.strokeText(g.char, g.x + bevelShift, stripBaseY + bevelShift);
      }
      sctx.restore();

      const drawTop = Math.floor(localY - g.fontSize * 1.15 - scratchOffsetY);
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
    ctx.fillText(g.char, g.x, g.baselineY);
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

/** Allocates baked burnt parchment, lean single-line typing strip, and pyrography canvases. */
export function createPyrographyCanvasSet(
  layout: ParchmentLayout,
  renderFullImmediately = false,
): PyrographyCanvasSet {
  const { texWidth: w, texHeight: h, scale, lines, textBoundsTex, safeClearPx } = layout;

  const parchmentCanvas = createBurntParchmentCanvas(
    w,
    h,
    scale,
    textBoundsTex,
    safeClearPx,
    'right-desc',
    202703,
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
  const stripHeight = Math.min(h, Math.max(64, Math.ceil(approxLineH * 2.1 + 14 * scale)));
  const stripCanvas = document.createElement('canvas');
  stripCanvas.width = w;
  stripCanvas.height = stripHeight;

  // Pre-render ABACUS'27 glow mask once at setup so typing never uploads a second full-sheet texture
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

  const fallbackCanvas = document.createElement('canvas');
  fallbackCanvas.width = w;
  fallbackCanvas.height = h;
  const fctx = fallbackCanvas.getContext('2d');
  if (fctx) {
    fctx.drawImage(parchmentCanvas, 0, 0);
    if (!renderFullImmediately) {
      for (const line of lines) {
        stampSettledLine(settledCanvas, lineScratchCanvas, scratchOffsetY, line, layout);
      }
      const tctx = textCanvas.getContext('2d');
      if (tctx) tctx.drawImage(settledCanvas, 0, 0);
    }
    fctx.drawImage(textCanvas, 0, 0);
    if (!renderFullImmediately) {
      settledCanvas.getContext('2d')?.clearRect(0, 0, w, h);
      textCanvas.getContext('2d')?.clearRect(0, 0, w, h);
    }
  }

  const fallbackUrl =
    typeof fallbackCanvas.toDataURL === 'function' ? fallbackCanvas.toDataURL('image/png') : '';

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
