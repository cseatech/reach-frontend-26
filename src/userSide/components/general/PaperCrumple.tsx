import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  buildFlatFlagEvalGlsl,
  createLeftLogoPaperSet,
  createSparkPool,
  GLSL_SCROLL_SPARK_FRAG,
  GLSL_SCROLL_SPARK_VERT,
  PARCHMENT_BACK_RGB,
  projectFlatSheetPoint,
  yieldFrame,
} from './burntPaperUtils';
import type { LeftLogoPaperSet } from './burntPaperUtils';
import './PaperCrumple.css';

export interface PaperCrumpleProps {
  src: string;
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
uniform vec3 uPaperColor;
uniform float uFlagStrength;
uniform float uTime;
uniform vec2 uTowerCenter;
uniform float uTowerScale;
uniform float uPaperAspect;
uniform float uSignalActive;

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
  float waveR = mix(0.104, 0.184, easePh);
  float sigma = mix(0.0044, 0.0068, ph);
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
  if (rNorm > 0.215) return surfaceCol;

  vec2 dir = d / max(dist, 0.0001);
  float logoA = logoSample.a;
  vec3 col = surfaceCol;

  // Symmetric horizontal antenna broadcast lobes matching ab.png (( )) arcs
  float sideCone = smoothstep(0.56, 0.88, abs(dir.x));
  float upperTrim = smoothstep(-0.56, -0.14, dir.y);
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
    src,
    active: false,
    url: '',
  });
  const fallback = fallbackState.src === src && fallbackState.active;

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
    if (!root || !canvas || !src) return undefined;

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
        builtSet = createLeftLogoPaperSet(loadedImg, width, height, true);
        resolvedUrl = builtSet.fallbackUrl;
      }
      queueMicrotask(() => {
        if (disposed) return;
        setFallbackState({ src, active: true, url: resolvedUrl || src });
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
        builtSet = createLeftLogoPaperSet(reducedImg, width, height, true);
        triggerFallback(builtSet.fallbackUrl);
      };
      reducedImg.onerror = () => triggerFallback(src);
      reducedImg.src = src;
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
          builtSet = createLeftLogoPaperSet(fbImg, width, height, true);
          triggerFallback(builtSet.fallbackUrl);
        }
      };
      fbImg.onerror = () => triggerFallback(src);
      fbImg.src = src;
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
    let uPaperColorLoc: WebGLUniformLocation | null = null;
    let uTowerCenterLoc: WebGLUniformLocation | null = null;
    let uTowerScaleLoc: WebGLUniformLocation | null = null;
    let uPaperAspectLoc: WebGLUniformLocation | null = null;
    let uSignalActiveLoc: WebGLUniformLocation | null = null;

    let aSparkDataLoc = -1;
    let uSparkProjLoc: WebGLUniformLocation | null = null;
    let uSparkCamZLoc: WebGLUniformLocation | null = null;
    let uSparkDprLoc: WebGLUniformLocation | null = null;

    const { indices } = buildGrid(GRID_X, GRID_Y);
    const sparkPool = createSparkPool(SPARK_COUNT, 202744);

    const sheetAspect = height / Math.max(1, width);
    const rotRad = (rotation * Math.PI) / 180;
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
        !logoInkTex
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

      gl.uniformMatrix4fv(uProjLoc, false, projMatrix);
      gl.uniform1f(uCamZLoc, camZ);
      gl.uniform1f(uAspectLoc, sheetAspect);
      gl.uniform1f(uScrambleLoc, 0.008);
      gl.uniform1f(uRotationLoc, rotRad);
      const towerMetrics = builtSet.towerMetrics;
      gl.uniform1f(uFlagTimeLoc, flagTime);
      gl.uniform1f(uFlagStrengthLoc, flagStrength);
      gl.uniform1f(uTimeLoc, emberTime);
      gl.uniform3f(uPaperColorLoc, paperColor[0], paperColor[1], paperColor[2]);
      gl.uniform2f(uTowerCenterLoc, towerMetrics.centerUv[0], towerMetrics.centerUv[1]);
      gl.uniform1f(uTowerScaleLoc, towerMetrics.logoScale);
      gl.uniform1f(uPaperAspectLoc, 1 / Math.max(0.25, sheetAspect));
      gl.uniform1f(uSignalActiveLoc, signalActive);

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

      const targetSignal = activeRef.current && !reduceMotion ? 1 : 0;
      if (signalActive < targetSignal) {
        signalActive = Math.min(targetSignal, signalActive + dt / 0.4);
      } else if (signalActive > targetSignal) {
        signalActive = Math.max(targetSignal, signalActive - dt / 0.25);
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
      currentDpr = Math.min(window.devicePixelRatio || 1, 1.35);

      canvas.width = Math.round(cw * currentDpr);
      canvas.height = Math.round(ch * currentDpr);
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
        // Frame 1: Yield past initial mount paint before synthesizing parchment & full-color logo
        await yieldFrame();
        if (disposed || contextLost) return;
        builtSet = createLeftLogoPaperSet(img, width, height, false);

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

        if (
          !paperProgram ||
          !sparkProgram ||
          !uvBuffer ||
          !idxBuffer ||
          !sparkBuffer ||
          !parchmentTex ||
          !logoInkTex
        ) {
          builtSet = createLeftLogoPaperSet(img, width, height, true);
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
        uPaperColorLoc = gl.getUniformLocation(paperProgram, 'uPaperColor');
        uTowerCenterLoc = gl.getUniformLocation(paperProgram, 'uTowerCenter');
        uTowerScaleLoc = gl.getUniformLocation(paperProgram, 'uTowerScale');
        uPaperAspectLoc = gl.getUniformLocation(paperProgram, 'uPaperAspect');
        uSignalActiveLoc = gl.getUniformLocation(paperProgram, 'uSignalActive');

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
      if (!disposed) triggerFallback(src);
    };
    img.src = src;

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
      if (paperProgram) gl.deleteProgram(paperProgram);
      if (sparkProgram) gl.deleteProgram(sparkProgram);
    };
  }, [
    canInit,
    src,
    width,
    height,
    rotation,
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
          src={fallbackState.url || src}
          alt={alt}
          draggable={false}
          className="paper-crumple-fallback"
          style={{
            width,
            height,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          }}
        />
      )}
    </div>
  );
};

export default PaperCrumple;
