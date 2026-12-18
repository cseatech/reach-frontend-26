import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import './PaperCrumple.css';

export interface PaperCrumpleProps {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  sceneHeight?: number;
  rotation?: number;
  initialCrumple?: number;
  unfoldOnView?: boolean;
  unfoldDuration?: number;
  unfoldDelay?: number;
  flagWave?: boolean;
  flagGustDuration?: number;
  flagPauseDuration?: number;
  paperColor?: [number, number, number];
  onUnfoldComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

const GRID = 36;
const DEFAULT_PAPER_COLOR: [number, number, number] = [0.227, 0.145, 0.106];

const VERT_SRC = `
precision highp float;

attribute vec2 aUv;

uniform mat4 uProj;
uniform float uCamZ;
uniform float uAspect;
uniform float uCrumple;
uniform float uRotation;
uniform float uFlagTime;
uniform float uFlagStrength;

varying vec2 vUv;
varying vec3 vNormal;

float crease(vec2 q, vec2 dir, float freq, float phase) {
  return abs(sin(dot(q, dir) * freq + phase)) - 0.5;
}

vec3 evaluatePaper(vec2 uv) {
  vec3 p = vec3(uv.x - 0.5, (uv.y - 0.5) * uAspect, 0.0);
  float c = clamp(uCrumple, 0.0, 1.0);
  float c2 = c * c;

  if (c > 0.0001) {
    vec2 q = p.xy;
    float f1 = crease(q, normalize(vec2(0.86, 0.51)), 7.2, 0.4);
    float f2 = crease(q, normalize(vec2(-0.62, 0.78)), 8.6, 1.9);
    float f3 = crease(q, normalize(vec2(0.32, -0.95)), 10.4, 3.1);
    float f4 = crease(q, normalize(vec2(-0.92, -0.39)), 6.1, 4.7);
    float f5 = crease(q, normalize(vec2(0.71, -0.70)), 13.0, 2.3);
    float f6 = crease(q, normalize(vec2(-0.24, 0.97)), 11.2, 5.4);

    float ridge = (f1 * 0.28 + f2 * 0.24 + f3 * 0.18 + f4 * 0.14 + f5 * 0.09 + f6 * 0.07);
    float pinch = (f2 * 0.45 - f4 * 0.35 + f6 * 0.20);

    float r = length(p.xy);
    float squeeze = mix(1.0, 0.34 + 0.20 * (ridge + 0.5), c2);
    p.xy *= squeeze;
    p.xy += vec2(pinch, ridge) * 0.085 * c;
    p.z += ridge * 0.36 * c + (0.14 - r * r * 0.42) * c2;

    float rotY = c2 * 0.52;
    float rotX = -c2 * 0.32;
    float cy = cos(rotY), sy = sin(rotY);
    p.xz = vec2(p.x * cy + p.z * sy, -p.x * sy + p.z * cy);
    float cx = cos(rotX), sx = sin(rotX);
    p.yz = vec2(p.y * cx - p.z * sx, p.y * sx + p.z * cx);
  }

  if (uFlagStrength > 0.0001) {
    float pin = smoothstep(0.0, 0.85, uv.x);
    float phase1 = uv.x * 7.2 - uFlagTime * 5.2 + uv.y * 1.4;
    float phase2 = uv.x * 12.5 - uFlagTime * 7.8 - uv.y * 2.1;
    float amp = uFlagStrength * pin * 0.055;
    p.z += (sin(phase1) * 0.78 + sin(phase2) * 0.22) * amp;
    p.y += sin(phase1 * 0.5) * amp * 0.12;
  }

  float cr = cos(uRotation);
  float sr = sin(uRotation);
  p.xy = vec2(p.x * cr - p.y * sr, p.x * sr + p.y * cr);

  return p;
}

void main() {
  vUv = aUv;
  vec3 pos = evaluatePaper(aUv);
  float eps = 0.012;
  vec3 posR = evaluatePaper(vec2(min(1.0, aUv.x + eps), aUv.y));
  vec3 posU = evaluatePaper(vec2(aUv.x, min(1.0, aUv.y + eps)));
  vec3 tangentX = posR - pos;
  vec3 tangentY = posU - pos;
  vec3 n = cross(tangentX, tangentY);
  vNormal = length(n) > 0.00001 ? normalize(n) : vec3(0.0, 0.0, 1.0);

  gl_Position = uProj * vec4(pos.x, pos.y, pos.z - uCamZ, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform sampler2D uTexture;
uniform vec3 uPaperColor;
uniform float uCrumple;
uniform float uFlagStrength;

varying vec2 vUv;
varying vec3 vNormal;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec4 tex = texture2D(uTexture, vUv);
  if (tex.a < 0.04) discard;

  vec3 base = gl_FrontFacing ? tex.rgb : uPaperColor;
  float grain = (hash21(floor(vUv * 220.0)) - 0.5) * 0.035;
  base = clamp(base + vec3(grain * 1.1, grain * 0.9, grain * 0.65), 0.0, 1.0);

  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;

  vec3 lightDir = normalize(vec3(-0.42, 0.58, 0.85));
  float diff = max(dot(n, lightDir), 0.0);
  vec3 refl = reflect(-lightDir, n);
  float spec = pow(max(refl.z, 0.0), 18.0) * 0.12;

  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 lit = base * (0.48 + 0.70 * diff) + warmBone * spec;

  float activity = smoothstep(0.0, 0.35, uCrumple + uFlagStrength * 0.95);
  vec3 color = mix(base, lit, mix(0.16, 1.0, activity));

  gl_FragColor = vec4(color, tex.a);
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

function buildGrid() {
  const vertCount = (GRID + 1) * (GRID + 1);
  const uvs = new Float32Array(vertCount * 2);
  const indices = new Uint16Array(GRID * GRID * 6);

  let vi = 0;
  for (let r = 0; r <= GRID; r++) {
    const v = r / GRID;
    for (let c = 0; c <= GRID; c++) {
      uvs[vi++] = c / GRID;
      uvs[vi++] = v;
    }
  }

  let ii = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const a = r * (GRID + 1) + c;
      const b = a + 1;
      const d = a + GRID + 2;
      const e = a + GRID + 1;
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
  initialCrumple = 0.95,
  unfoldOnView = true,
  unfoldDuration = 1.3,
  unfoldDelay = 120,
  flagWave = true,
  flagGustDuration = 2.6,
  flagPauseDuration = 2.4,
  paperColor = DEFAULT_PAPER_COLOR,
  onUnfoldComplete,
  className = '',
  style,
}: PaperCrumpleProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onUnfoldCompleteRef = useRef(onUnfoldComplete);
  const [fallbackState, setFallbackState] = useState<{ src: string; active: boolean }>(() => ({
    src,
    active: false,
  }));
  const fallback = fallbackState.src === src ? fallbackState.active : false;

  useEffect(() => {
    onUnfoldCompleteRef.current = onUnfoldComplete;
  }, [onUnfoldComplete]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || !src) return undefined;

    let disposed = false;
    const triggerFallback = () => {
      queueMicrotask(() => {
        if (disposed) return;
        setFallbackState({ src, active: true });
        onUnfoldCompleteRef.current?.();
      });
    };

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduceMotion = media.matches;

    if (reduceMotion) {
      triggerFallback();
      return () => {
        disposed = true;
      };
    }

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    });

    if (!gl) {
      triggerFallback();
      return () => {
        disposed = true;
      };
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fShaderExists(fs)) gl.deleteShader(fs);
      if (program) gl.deleteProgram(program);
      triggerFallback();
      return () => {
        disposed = true;
      };
    }

    function fShaderExists(shader: WebGLShader | null): shader is WebGLShader {
      return shader !== null;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      triggerFallback();
      return () => {
        disposed = true;
      };
    }

    const { uvs, indices } = buildGrid();
    const uvBuffer = gl.createBuffer();
    const idxBuffer = gl.createBuffer();
    const texture = gl.createTexture();
    if (!uvBuffer || !idxBuffer || !texture) {
      if (uvBuffer) gl.deleteBuffer(uvBuffer);
      if (idxBuffer) gl.deleteBuffer(idxBuffer);
      if (texture) gl.deleteTexture(texture);
      gl.deleteProgram(program);
      triggerFallback();
      return () => {
        disposed = true;
      };
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const aUvLoc = gl.getAttribLocation(program, 'aUv');
    const uProjLoc = gl.getUniformLocation(program, 'uProj');
    const uCamZLoc = gl.getUniformLocation(program, 'uCamZ');
    const uAspectLoc = gl.getUniformLocation(program, 'uAspect');
    const uCrumpleLoc = gl.getUniformLocation(program, 'uCrumple');
    const uRotationLoc = gl.getUniformLocation(program, 'uRotation');
    const uFlagTimeLoc = gl.getUniformLocation(program, 'uFlagTime');
    const uFlagStrengthLoc = gl.getUniformLocation(program, 'uFlagStrength');
    const uTextureLoc = gl.getUniformLocation(program, 'uTexture');
    const uPaperColorLoc = gl.getUniformLocation(program, 'uPaperColor');

    const sheetAspect = height / Math.max(1, width);
    const rotRad = (rotation * Math.PI) / 180;
    const fovRad = (34 * Math.PI) / 180;
    const fovFactor = 1.0 / Math.tan(fovRad / 2);

    let textureReady = false;
    let inView = false;
    let contextLost = false;
    let rafId = 0;
    let delayTimer: number | null = null;
    let gustTimer: number | null = null;

    let phase: 'waiting' | 'unfolding' | 'idle' | 'gusting' = unfoldOnView ? 'waiting' : 'idle';
    let crumpleValue = unfoldOnView ? Math.min(1, Math.max(0, initialCrumple)) : 0;
    let unfoldStartTime = 0;
    let gustStartTime = 0;
    let flagTime = 0;
    let flagStrength = 0;
    let lastFrameTime = 0;

    let projMatrix = buildPerspective(fovRad, 1, 0.1, 20);
    let camZ = 2.4;

    const clearTimers = () => {
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (gustTimer !== null) {
        window.clearTimeout(gustTimer);
        gustTimer = null;
      }
    };

    const drawFrame = () => {
      if (disposed || !textureReady || contextLost) return;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);

      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.enableVertexAttribArray(aUvLoc);
      gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);

      gl.uniform1i(uTextureLoc, 0);
      gl.uniformMatrix4fv(uProjLoc, false, projMatrix);
      gl.uniform1f(uCamZLoc, camZ);
      gl.uniform1f(uAspectLoc, sheetAspect);
      gl.uniform1f(uCrumpleLoc, crumpleValue);
      gl.uniform1f(uRotationLoc, rotRad);
      gl.uniform1f(uFlagTimeLoc, flagTime);
      gl.uniform1f(uFlagStrengthLoc, flagStrength);
      gl.uniform3f(uPaperColorLoc, paperColor[0], paperColor[1], paperColor[2]);

      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };

    const scheduleNextGust = () => {
      if (disposed || !flagWave || reduceMotion || !inView || document.hidden || phase !== 'idle') {
        return;
      }
      if (gustTimer !== null) window.clearTimeout(gustTimer);
      gustTimer = window.setTimeout(() => {
        gustTimer = null;
        if (disposed || !inView || document.hidden || reduceMotion || phase !== 'idle') return;
        phase = 'gusting';
        gustStartTime = 0;
        lastFrameTime = 0;
        wake();
      }, Math.max(200, flagPauseDuration * 1000));
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || !textureReady || contextLost || !inView || document.hidden) return;

      const dt = lastFrameTime ? Math.min(0.04, (now - lastTimeSafe(lastFrameTime)) / 1000) : 1 / 60;
      lastFrameTime = now;

      if (phase === 'unfolding') {
        if (!unfoldStartTime) unfoldStartTime = now;
        const elapsed = (now - unfoldStartTime) / 1000;
        const t = Math.min(1, elapsed / Math.max(0.15, unfoldDuration));
        const eased = 1 - Math.pow(1 - t, 3.2);
        crumpleValue = initialCrumple * (1 - eased);
        drawFrame();

        if (t < 1) {
          wake();
        } else {
          crumpleValue = 0;
          phase = 'idle';
          drawFrame();
          onUnfoldCompleteRef.current?.();
          scheduleNextGust();
        }
        return;
      }

      if (phase === 'gusting') {
        if (!gustStartTime) gustStartTime = now;
        const elapsed = (now - gustStartTime) / 1000;
        const t = Math.min(1, elapsed / Math.max(0.4, flagGustDuration));
        flagTime += dt;
        flagStrength = Math.pow(Math.sin(Math.PI * t), 1.6);
        drawFrame();

        if (t < 1) {
          wake();
        } else {
          flagStrength = 0;
          phase = 'idle';
          drawFrame();
          scheduleNextGust();
        }
        return;
      }

      drawFrame();
    };

    function lastTimeSafe(t: number): number {
      return t;
    }

    const wake = () => {
      if (!rafId && !disposed && textureReady && inView && !document.hidden && !contextLost) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const maybeStartUnfold = () => {
      if (disposed || !textureReady || !inView || document.hidden || phase !== 'waiting') return;
      if (delayTimer !== null) return;
      drawFrame();
      delayTimer = window.setTimeout(() => {
        delayTimer = null;
        if (disposed || phase !== 'waiting') return;
        phase = 'unfolding';
        unfoldStartTime = 0;
        lastFrameTime = 0;
        wake();
      }, Math.max(0, unfoldDelay));
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const cw = Math.max(1, rect.width);
      const ch = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const displayW = Math.min(
        width,
        Math.max(1, cw - 48),
        Math.max(1, ch - 48) / sheetAspect,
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
        if (phase === 'waiting') maybeStartUnfold();
        else if (phase === 'idle') scheduleNextGust();
        else wake();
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
          if (gustTimer !== null) {
            window.clearTimeout(gustTimer);
            gustTimer = null;
          }
          if (phase === 'gusting') {
            flagStrength = 0;
            phase = 'idle';
          }
        } else {
          if (phase === 'waiting') maybeStartUnfold();
          else if (phase === 'idle') {
            drawFrame();
            scheduleNextGust();
          } else {
            wake();
          }
        }
      },
      { threshold: 0.1 },
    );
    io.observe(root);

    const handleVisibility = () => {
      lastFrameTime = 0;
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        clearTimers();
      } else if (inView) {
        if (phase === 'waiting') maybeStartUnfold();
        else if (phase === 'idle') scheduleNextGust();
        else wake();
      }
    };

    const handleMotionChange = () => {
      reduceMotion = media.matches;
      if (reduceMotion) {
        clearTimers();
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        crumpleValue = 0;
        flagStrength = 0;
        phase = 'idle';
        drawFrame();
        onUnfoldCompleteRef.current?.();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearTimers();
      setFallbackState({ src, active: true });
    };

    document.addEventListener('visibilitychange', handleVisibility);
    media.addEventListener('change', handleMotionChange);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed || contextLost) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

      textureReady = true;
      resize();
      checkInitialView();

      if (!unfoldOnView) {
        drawFrame();
        onUnfoldCompleteRef.current?.();
        scheduleNextGust();
      } else if (inView) {
        maybeStartUnfold();
      }
    };
    img.onerror = () => {
      if (!disposed) {
        setFallbackState({ src, active: true });
        onUnfoldCompleteRef.current?.();
      }
    };
    img.src = src;

    return () => {
      disposed = true;
      clearTimers();
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      media.removeEventListener('change', handleMotionChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      gl.deleteBuffer(uvBuffer);
      gl.deleteBuffer(idxBuffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    };
  }, [
    src,
    width,
    height,
    rotation,
    initialCrumple,
    unfoldOnView,
    unfoldDuration,
    unfoldDelay,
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
          src={src}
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
