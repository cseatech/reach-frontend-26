import { useEffect, useRef, useState } from 'react';
import './AboutBurnTransition.css';

export interface AboutBurnTransitionProps {
  /** Total transition duration in milliseconds (~1000ms). */
  duration?: number;
  /** Fires when the burn clears 100% of the page so the parent can reveal content & unmount. */
  onComplete?: () => void;
  className?: string;
}

const FIELD_W = 256;
const FIELD_H = 144;
const THRESHOLD_BINS = 32;
const MAX_SPARKS = 72;

interface BurnFieldAsset {
  bytes: Uint8Array;
  edgeBins: Float32Array[];
}

let cachedBurnAsset: BurnFieldAsset | null = null;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hash2(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/** 3-octave domain-rotated FBM computed once per session into the cached heightfield texture. */
function fbm3(x: number, y: number): number {
  let px = x;
  let py = y;
  let sum = 0;
  let amp = 0.5;
  for (let i = 0; i < 3; i += 1) {
    sum += amp * noise2(px, py);
    const nx = 0.8 * px - 0.6 * py;
    const ny = 0.6 * px + 0.8 * py;
    px = nx * 2.03 + 17.1;
    py = ny * 2.03 + 31.7;
    amp *= 0.5;
  }
  return sum;
}

function smin(a: number, b: number, k: number): number {
  const h = clamp01(0.5 + (0.5 * (b - a)) / k);
  return b + (a - b) * h - k * h * (1 - h);
}

function smoothstepJS(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Generates and caches the 256x144 burn heightfield texture plus 32 O(1) frontier coordinate bins. */
function getBurnFieldAsset(): BurnFieldAsset {
  if (cachedBurnAsset) return cachedBurnAsset;

  const total = FIELD_W * FIELD_H;
  const rawField = new Float32Array(total);
  const detailG = new Float32Array(total);
  const veilB = new Float32Array(total);

  const aspect = FIELD_W / FIELD_H;
  const maxR = Math.hypot(aspect * 0.5, 0.5);

  let minField = Infinity;
  let maxField = -Infinity;

  for (let y = 0; y < FIELD_H; y += 1) {
    const v = (y + 0.5) / FIELD_H;
    const py = v - 0.5;
    for (let x = 0; x < FIELD_W; x += 1) {
      const u = (x + 0.5) / FIELD_W;
      const px = (u - 0.5) * aspect;
      const idx = y * FIELD_W + x;

      const dCenter = Math.hypot(px * 0.86, py * 1.04);
      const dLowerLeft = Math.hypot(px + 0.27 * aspect, py + 0.14) * 1.15 + 0.07;
      const dUpperRight = Math.hypot(px - 0.24 * aspect, py - 0.14) * 1.18 + 0.1;
      const d = smin(dCenter, smin(dLowerLeft, dUpperRight, 0.22), 0.22) / maxR;

      const warpX = fbm3(px * 3.1 + 1.7, py * 3.1 + 9.2) - 0.5;
      const warpY = fbm3(px * 3.1 + 8.3, py * 3.1 + 2.8) - 0.5;
      const n = fbm3(px * 4.5 + warpX * 1.12, py * 4.5 + warpY * 1.12);
      const torn = noise2(px * 18.5 + warpX * 2.2, py * 18.5 + warpY * 2.2);
      const fine = noise2(px * 36.0 + 4.1, py * 36.0 + 7.3);

      const fVal = d * 0.72 + n * 0.28;
      rawField[idx] = fVal;
      detailG[idx] = clamp01(torn * 0.58 + fine * 0.42);
      veilB[idx] = clamp01(n * 0.76 + fine * 0.24);

      if (fVal < minField) minField = fVal;
      if (fVal > maxField) maxField = fVal;
    }
  }

  const span = Math.max(0.0001, maxField - minField);
  const bytes = new Uint8Array(total * 4);
  const binBuckets: number[][] = Array.from({ length: THRESHOLD_BINS }, () => []);

  for (let y = 0; y < FIELD_H; y += 1) {
    const v = (y + 0.5) / FIELD_H;
    for (let x = 0; x < FIELD_W; x += 1) {
      const i = y * FIELD_W + x;
      const out = i * 4;
      const rByte = Math.round(clamp01((rawField[i] - minField) / span) * 255);
      const gByte = Math.round(detailG[i] * 255);
      bytes[out] = rByte;
      bytes[out + 1] = gByte;
      bytes[out + 2] = Math.round(veilB[i] * 255);
      bytes[out + 3] = 255;

      const edgeVal = (rByte / 255) * 0.88 + (gByte / 255) * 0.12;
      const binIdx = Math.min(THRESHOLD_BINS - 1, Math.max(0, Math.floor(edgeVal * THRESHOLD_BINS)));
      const u = (x + 0.5) / FIELD_W;
      binBuckets[binIdx].push(u, v);
    }
  }

  const edgeBins = binBuckets.map((coords) => new Float32Array(coords));
  cachedBurnAsset = { bytes, edgeBins };
  return cachedBurnAsset;
}

const VERT_SRC = `
precision highp float;

attribute vec2 aPos;
varying vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform sampler2D uFieldTex;
uniform float uProgress;
uniform float uTime;

varying vec2 vUv;

void main() {
  vec3 map = texture2D(uFieldTex, vUv).rgb;
  float thresh = mix(-0.04, 1.12, uProgress);
  float dist = (map.r * 0.88 + map.g * 0.12) - thresh;
  float clearFade = 1.0 - smoothstep(0.93, 1.0, uProgress);

  if (dist < -0.055 || clearFade <= 0.002) discard;

  vec3 veilBase = mix(
    vec3(0.098, 0.051, 0.035),
    vec3(0.165, 0.102, 0.075),
    map.b
  );
  if (dist > 0.14) {
    gl_FragColor = vec4(veilBase * clearFade, clearFade);
    return;
  }

  float ignite = smoothstep(0.0, 0.07, uProgress);
  float veilAlpha = smoothstep(-0.004, 0.011, dist);

  float scorch = smoothstep(0.135, 0.030, dist) * smoothstep(0.004, 0.028, dist) * ignite;
  float charCrust = smoothstep(0.054, 0.012, dist) * smoothstep(-0.002, 0.010, dist) * ignite;
  vec3 scorchBrown = vec3(0.369, 0.141, 0.043);
  vec3 charDark = vec3(0.071, 0.024, 0.008);

  vec3 veilCol = mix(veilBase, scorchBrown, scorch * 0.62);
  veilCol = mix(veilCol, charDark, charCrust * 0.90);

  float flicker =
    0.82 + 0.18 * sin(vUv.x * 48.0 + uTime * 9.0) * cos(vUv.y * 42.0 - uTime * 11.0);
  float hotCore = exp(-pow((dist - 0.0035) / 0.008, 2.0)) * flicker * ignite;
  float midFlame = exp(-pow((dist - 0.009) / 0.019, 2.0)) * flicker * ignite;
  float outerGlow = exp(-pow((dist + 0.002) / 0.040, 2.0)) * 0.56 * flicker * ignite;

  vec3 emberRed = vec3(0.847, 0.251, 0.173);
  vec3 marigold = vec3(0.949, 0.663, 0.235);
  vec3 turmeric = vec3(0.961, 0.784, 0.298);
  vec3 warmBone = vec3(0.969, 0.937, 0.902);

  vec3 fireCol =
    emberRed * outerGlow +
    marigold * midFlame * 1.15 +
    mix(turmeric, warmBone, smoothstep(0.42, 0.92, hotCore)) * hotCore * 1.35;

  float glowAlpha = clamp(outerGlow * 0.72 + midFlame * 0.95 + hotCore, 0.0, 1.0);
  float finalAlpha = clamp(max(veilAlpha, glowAlpha), 0.0, 1.0) * clearFade;
  vec3 finalCol = clamp(mix(fireCol, veilCol + fireCol * 0.85, veilAlpha), 0.0, 1.0);

  gl_FragColor = vec4(finalCol * finalAlpha, finalAlpha);
}
`;

const SPARK_VERT_SRC = `
precision highp float;

attribute vec4 aSpark;
varying float vLife;

void main() {
  vLife = aSpark.z;
  gl_Position = vec4(aSpark.xy, 0.0, 1.0);
  gl_PointSize = aSpark.w;
}
`;

const SPARK_FRAG_SRC = `
precision highp float;

uniform float uEndFade;
varying float vLife;

void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;

  float glow = exp(-r * r * 4.2);
  float core = exp(-r * r * 14.0);

  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 turmeric = vec3(0.961, 0.784, 0.298);
  vec3 marigold = vec3(0.949, 0.663, 0.235);
  vec3 emberRed = vec3(0.847, 0.251, 0.173);

  vec3 col = mix(warmBone, turmeric, smoothstep(0.0, 0.25, vLife));
  col = mix(col, marigold, smoothstep(0.25, 0.48, vLife));
  col = mix(col, emberRed, smoothstep(0.45, 0.75, vLife));
  col = mix(col, warmBone, core * (1.0 - vLife) * 0.65);

  float birthIn = smoothstep(0.0, 0.08, vLife);
  float fadeOut = 1.0 - smoothstep(0.65, 1.0, vLife);
  float alpha = clamp((glow * 0.8 + core * 0.6) * birthIn * fadeOut * uEndFade, 0.0, 1.0);

  gl_FragColor = vec4(col, alpha);
}
`;

function compileShader(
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

function linkProgram(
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

function findNonEmptyBin(edgeBins: Float32Array[], targetBin: number): Float32Array | null {
  if (edgeBins[targetBin] && edgeBins[targetBin].length >= 2) {
    return edgeBins[targetBin];
  }
  for (let offset = 1; offset < THRESHOLD_BINS; offset += 1) {
    const hi = targetBin + offset;
    if (hi < THRESHOLD_BINS && edgeBins[hi] && edgeBins[hi].length >= 2) return edgeBins[hi];
    const lo = targetBin - offset;
    if (lo >= 0 && edgeBins[lo] && edgeBins[lo].length >= 2) return edgeBins[lo];
  }
  return null;
}

/** Page-bounded WebGL burn-through entrance veil with O(1) frontier gl.POINTS sparks. */
const AboutBurnTransition = ({
  duration = 1000,
  onComplete,
  className = '',
}: AboutBurnTransitionProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const [fallbackState, setFallbackState] = useState<'none' | 'start' | 'fade'>('none');

  useEffect(() => {
    let disposed = false;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      queueMicrotask(() => {
        if (!disposed) onCompleteRef.current?.();
      });
      return () => {
        disposed = true;
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let fallbackRaf = 0;
    let fallbackTimer = 0;
    const triggerFallback = () => {
      if (disposed) return;
      queueMicrotask(() => {
        if (disposed) return;
        setFallbackState('start');
        fallbackRaf = window.requestAnimationFrame(() => {
          if (disposed) return;
          setFallbackState('fade');
        });
        fallbackTimer = window.setTimeout(() => {
          if (!disposed) onCompleteRef.current?.();
        }, 320);
      });
    };

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });

    if (!gl || gl.isContextLost()) {
      triggerFallback();
      return () => {
        disposed = true;
        if (fallbackRaf) window.cancelAnimationFrame(fallbackRaf);
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
      };
    }

    const veilProgram = linkProgram(gl, VERT_SRC, FRAG_SRC);
    const sparkProgram = linkProgram(gl, SPARK_VERT_SRC, SPARK_FRAG_SRC);
    if (!veilProgram || !sparkProgram) {
      if (veilProgram) gl.deleteProgram(veilProgram);
      if (sparkProgram) gl.deleteProgram(sparkProgram);
      triggerFallback();
      return () => {
        disposed = true;
        if (fallbackRaf) window.cancelAnimationFrame(fallbackRaf);
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
      };
    }

    const veilBuffer = gl.createBuffer();
    const sparkBuffer = gl.createBuffer();
    const fieldTex = gl.createTexture();
    if (!veilBuffer || !sparkBuffer || !fieldTex) {
      if (veilBuffer) gl.deleteBuffer(veilBuffer);
      if (sparkBuffer) gl.deleteBuffer(sparkBuffer);
      if (fieldTex) gl.deleteTexture(fieldTex);
      gl.deleteProgram(veilProgram);
      gl.deleteProgram(sparkProgram);
      triggerFallback();
      return () => {
        disposed = true;
        if (fallbackRaf) window.cancelAnimationFrame(fallbackRaf);
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
      };
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, veilBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    // Pre-allocate zero-GC 72-spark typed arrays + 1.15KB dynamic vertex buffer
    const sx = new Float32Array(MAX_SPARKS);
    const sy = new Float32Array(MAX_SPARKS);
    const svx = new Float32Array(MAX_SPARKS);
    const svy = new Float32Array(MAX_SPARKS);
    const sage = new Float32Array(MAX_SPARKS);
    const slife = new Float32Array(MAX_SPARKS);
    const ssize = new Float32Array(MAX_SPARKS);
    const sseed = new Float32Array(MAX_SPARKS);
    const sparkVertData = new Float32Array(MAX_SPARKS * 4);

    gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, sparkVertData.byteLength, gl.DYNAMIC_DRAW);

    const { bytes, edgeBins } = getBurnFieldAsset();
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FIELD_W, FIELD_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);

    const aPosLoc = gl.getAttribLocation(veilProgram, 'aPos');
    const uFieldTexLoc = gl.getUniformLocation(veilProgram, 'uFieldTex');
    const uProgressLoc = gl.getUniformLocation(veilProgram, 'uProgress');
    const uTimeLoc = gl.getUniformLocation(veilProgram, 'uTime');

    const aSparkLoc = gl.getAttribLocation(sparkProgram, 'aSpark');
    const uEndFadeLoc = gl.getUniformLocation(sparkProgram, 'uEndFade');

    let rafId = 0;
    let elapsedMs = 0;
    let lastTime = 0;
    let dpr = 1;
    let sparkCursor = 0;
    let randState = 202709;

    const nextRand = () => {
      randState = (randState * 1664525 + 1013904223) >>> 0;
      return randState / 4294967296;
    };

    // Nearest pocket centers in NDC match multi-pocket ignition (center, lower-left, upper-right)
    const spawnFrontierSparks = (thresh: number, count: number) => {
      const targetBin = Math.min(THRESHOLD_BINS - 1, Math.max(0, Math.floor(thresh * THRESHOLD_BINS)));
      const binCoords = findNonEmptyBin(edgeBins, targetBin);
      if (!binCoords) return;

      const pairCount = binCoords.length >>> 1;
      for (let c = 0; c < count; c += 1) {
        const pairIdx = Math.floor(nextRand() * pairCount) * 2;
        const px = binCoords[pairIdx] * 2 - 1;
        const py = binCoords[pairIdx + 1] * 2 - 1;

        // Pick closest ignition pocket in NDC for authentic outward burst vector
        const d0 = px * px + py * py;
        const d1 = (px + 0.54) * (px + 0.54) + (py + 0.28) * (py + 0.28);
        const d2 = (px - 0.48) * (px - 0.48) + (py - 0.28) * (py - 0.28);
        let cx = 0;
        let cy = 0;
        if (d1 < d0 && d1 <= d2) {
          cx = -0.54;
          cy = -0.28;
        } else if (d2 < d0 && d2 < d1) {
          cx = 0.48;
          cy = 0.28;
        }

        const ox = px - cx;
        const oy = py - cy;
        const len = Math.hypot(ox, oy) || 1;
        const speed = 0.16 + nextRand() * 0.34;
        const jitterAngle = (nextRand() - 0.5) * 0.8;
        const cosA = Math.cos(jitterAngle);
        const sinA = Math.sin(jitterAngle);
        const nx = (ox / len) * cosA - (oy / len) * sinA;
        const ny = (ox / len) * sinA + (oy / len) * cosA;

        const idx = sparkCursor;
        sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
        sx[idx] = px;
        sy[idx] = py;
        svx[idx] = nx * speed;
        svy[idx] = ny * speed + 0.08 + nextRand() * 0.14;
        sage[idx] = 0;
        slife[idx] = 0.28 + nextRand() * 0.3;
        ssize[idx] = 2.5 + nextRand() * 5.0;
        sseed[idx] = nextRand() * Math.PI * 2;
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.0);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = (progress: number, timeSec: number, activeCount: number, endFade: number) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.disable(gl.BLEND);
      gl.useProgram(veilProgram);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.uniform1i(uFieldTexLoc, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, veilBuffer);
      gl.enableVertexAttribArray(aPosLoc);
      gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(uProgressLoc, progress);
      gl.uniform1f(uTimeLoc, timeSec);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(aPosLoc);

      if (activeCount > 0 && endFade > 0.002) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.useProgram(sparkProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkVertData.subarray(0, activeCount * 4));
        gl.enableVertexAttribArray(aSparkLoc);
        gl.vertexAttribPointer(aSparkLoc, 4, gl.FLOAT, false, 0, 0);
        gl.uniform1f(uEndFadeLoc, endFade);
        gl.drawArrays(gl.POINTS, 0, activeCount);
        gl.disableVertexAttribArray(aSparkLoc);
        gl.disable(gl.BLEND);
      }
    };

    resize();
    draw(0, 0, 0, 1);

    const handleResize = () => {
      if (!disposed) {
        resize();
        draw(Math.min(1, elapsedMs / Math.max(400, duration)), elapsedMs / 1000, 0, 1);
      }
    };
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      triggerFallback();
    };
    window.addEventListener('resize', handleResize, { passive: true });
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const totalMs = Math.max(400, duration);

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dtMs = Math.min(25, Math.max(0, now - lastTime));
      const dtSec = dtMs / 1000;
      lastTime = now;
      elapsedMs += dtMs;

      const rawT = Math.min(1, elapsedMs / totalMs);
      const eased = rawT * 0.35 + rawT * rawT * (3.0 - 2.0 * rawT) * 0.65;
      const thresh = -0.04 + 1.16 * eased;

      if (rawT >= 0.04 && rawT <= 0.8) {
        spawnFrontierSparks(thresh, rawT < 0.68 ? 4 : 2);
      }

      let activeCount = 0;
      for (let i = 0; i < MAX_SPARKS; i += 1) {
        const life = slife[i];
        if (life <= 0) continue;
        const age = sage[i] + dtSec;
        if (age >= life) {
          slife[i] = 0;
          continue;
        }
        sage[i] = age;
        svy[i] += 0.55 * dtSec;
        const curl = Math.sin(age * 11.0 + sseed[i]) * 0.45 * dtSec;
        sx[i] += svx[i] * dtSec + curl;
        sy[i] += svy[i] * dtSec;

        const out = activeCount * 4;
        sparkVertData[out] = sx[i];
        sparkVertData[out + 1] = sy[i];
        sparkVertData[out + 2] = age / life;
        sparkVertData[out + 3] = ssize[i] * dpr;
        activeCount += 1;
      }

      const endFade = 1 - smoothstepJS(0.84, 1.0, rawT);
      draw(eased, elapsedMs / 1000, activeCount, endFade);

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onCompleteRef.current?.();
      }
    };

    // Frame 0 already painted opaque; start the 1000ms timer cleanly on the next animation frame
    rafId = window.requestAnimationFrame((startNow: number) => {
      if (disposed) return;
      lastTime = startNow;
      rafId = window.requestAnimationFrame(tick);
    });

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (fallbackRaf) window.cancelAnimationFrame(fallbackRaf);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      gl.deleteTexture(fieldTex);
      gl.deleteBuffer(veilBuffer);
      gl.deleteBuffer(sparkBuffer);
      gl.deleteProgram(veilProgram);
      gl.deleteProgram(sparkProgram);
      queueMicrotask(() => {
        if (!canvas.isConnected) {
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
      });
    };
  }, [duration]);

  const fallbackClasses =
    fallbackState === 'none'
      ? ''
      : `bg-[#1B0F0A] transition-opacity duration-300 ease-out motion-reduce:duration-150 ${
          fallbackState === 'fade' ? 'opacity-0' : 'opacity-100'
        }`;

  return (
    <div
      className={`about-burn-transition ${fallbackClasses} ${className}`.trim()}
      aria-hidden="true"
    >
      {fallbackState === 'none' && (
        <canvas ref={canvasRef} className="about-burn-transition__canvas" />
      )}
    </div>
  );
};

export default AboutBurnTransition;
