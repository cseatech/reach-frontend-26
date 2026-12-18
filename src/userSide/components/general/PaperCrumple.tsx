import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  buildFlatFlagEvalGlsl,
  createCornerFlamePass,
  createLeftLogoPaperSet,
  createSparkPool,
  GLSL_FAST_IGNITION_LIP_FN,
  GLSL_NOISE_FNS,
  GLSL_SCROLL_SPARK_FRAG,
  GLSL_SCROLL_SPARK_VERT,
  PARCHMENT_BACK_RGB,
  projectFlatSheetPoint,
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
  onReady?: () => void;
  className?: string;
  style?: CSSProperties;
}

const GRID_X = 20;
const GRID_Y = 16;
const SPARK_COUNT = 32;
const BLEED_PX = 52;
const FLAME_HEIGHT = 0.112;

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
uniform vec4 uSafeBounds;
uniform float uSafeClearUv;
uniform float uAspect;
uniform float uFlagStrength;
uniform float uEmberTime;

varying vec2 vUv;
varying vec3 vNormal;

${GLSL_NOISE_FNS}
${GLSL_FAST_IGNITION_LIP_FN}

void main() {
  vec4 parch = texture2D(uParchmentTex, vUv);
  if (parch.a <= 0.025) discard;

  vec3 surface = uPaperColor;
  if (gl_FrontFacing) {
    vec4 logoInk = texture2D(uLogoInkTex, vUv);
    float grain = dot(parch.rgb, vec3(0.3, 0.59, 0.11));
    float inkGrain = mix(0.84, 1.24, smoothstep(0.45, 0.9, grain));
    surface = mix(parch.rgb, logoInk.rgb * inkGrain, logoInk.a);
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

  color = applyFastIgnitionLip(
    color,
    vUv,
    uAspect,
    parch.a,
    uSafeBounds,
    uSafeClearUv,
    uEmberTime,
    uFlagStrength
  );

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
  onReady,
  className = '',
  style,
}: PaperCrumpleProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);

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
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || !src) return undefined;

    let disposed = false;
    let builtSet: LeftLogoPaperSet | null = null;
    let readyReported = false;

    const reportReady = () => {
      if (!disposed && !readyReported) {
        readyReported = true;
        onReadyRef.current?.();
      }
    };

    const triggerFallback = (fallbackUrl = '') => {
      queueMicrotask(() => {
        if (disposed) return;
        setFallbackState({ src, active: true, url: fallbackUrl || builtSet?.fallbackUrl || src });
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
        builtSet = createLeftLogoPaperSet(reducedImg, width, height);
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
          builtSet = createLeftLogoPaperSet(fbImg, width, height);
          triggerFallback(builtSet.fallbackUrl);
        }
      };
      fbImg.onerror = () => triggerFallback(src);
      fbImg.src = src;
      return () => {
        disposed = true;
      };
    }

    const paperProgram = createProgram(gl, VERT_SRC, FRAG_SRC);
    const sparkProgram = createProgram(gl, GLSL_SCROLL_SPARK_VERT, GLSL_SCROLL_SPARK_FRAG);
    const cornerFlamePass = createCornerFlamePass(gl, 'uAspect');
    if (!paperProgram || !sparkProgram || !cornerFlamePass) {
      if (paperProgram) gl.deleteProgram(paperProgram);
      if (sparkProgram) gl.deleteProgram(sparkProgram);
      cornerFlamePass?.dispose();
      triggerFallback(src);
      return () => {
        disposed = true;
      };
    }

    const { uvs, indices } = buildGrid(GRID_X, GRID_Y);
    const uvBuffer = gl.createBuffer();
    const idxBuffer = gl.createBuffer();
    const sparkBuffer = gl.createBuffer();
    const parchmentTex = gl.createTexture();
    const logoInkTex = gl.createTexture();

    if (
      !uvBuffer ||
      !idxBuffer ||
      !sparkBuffer ||
      !parchmentTex ||
      !logoInkTex
    ) {
      if (uvBuffer) gl.deleteBuffer(uvBuffer);
      if (idxBuffer) gl.deleteBuffer(idxBuffer);
      if (sparkBuffer) gl.deleteBuffer(sparkBuffer);
      if (parchmentTex) gl.deleteTexture(parchmentTex);
      if (logoInkTex) gl.deleteTexture(logoInkTex);
      gl.deleteProgram(paperProgram);
      gl.deleteProgram(sparkProgram);
      cornerFlamePass.dispose();
      triggerFallback(src);
      return () => {
        disposed = true;
      };
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const sparkPool = createSparkPool(SPARK_COUNT, 202744);
    gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, sparkPool.vertexData.byteLength, gl.DYNAMIC_DRAW);

    // Paper uniform & attribute locations
    const aUvLoc = gl.getAttribLocation(paperProgram, 'aUv');
    const uProjLoc = gl.getUniformLocation(paperProgram, 'uProj');
    const uCamZLoc = gl.getUniformLocation(paperProgram, 'uCamZ');
    const uAspectLoc = gl.getUniformLocation(paperProgram, 'uAspect');
    const uScrambleLoc = gl.getUniformLocation(paperProgram, 'uScramble');
    const uRotationLoc = gl.getUniformLocation(paperProgram, 'uRotation');
    const uFlagTimeLoc = gl.getUniformLocation(paperProgram, 'uFlagTime');
    const uFlagStrengthLoc = gl.getUniformLocation(paperProgram, 'uFlagStrength');
    const uEmberTimeLoc = gl.getUniformLocation(paperProgram, 'uEmberTime');
    const uParchmentTexLoc = gl.getUniformLocation(paperProgram, 'uParchmentTex');
    const uLogoInkTexLoc = gl.getUniformLocation(paperProgram, 'uLogoInkTex');
    const uPaperColorLoc = gl.getUniformLocation(paperProgram, 'uPaperColor');
    const uSafeBoundsLoc = gl.getUniformLocation(paperProgram, 'uSafeBounds');
    const uSafeClearUvLoc = gl.getUniformLocation(paperProgram, 'uSafeClearUv');

    // Spark pass uniform & attribute locations
    const aSparkDataLoc = gl.getAttribLocation(sparkProgram, 'aSparkData');
    const uSparkProjLoc = gl.getUniformLocation(sparkProgram, 'uProj');
    const uSparkCamZLoc = gl.getUniformLocation(sparkProgram, 'uCamZ');
    const uSparkDprLoc = gl.getUniformLocation(sparkProgram, 'uDpr');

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
    let flagStrength = 0.22;
    let emberTime = 0;
    let lastFrameTime = 0;
    let currentDpr = 1;

    let projMatrix = buildPerspective(fovRad, 1, 0.1, 20);
    let camZ = 2.4;

    const cycleSec = Math.max(0.4, flagGustDuration) + Math.max(0.2, flagPauseDuration);

    const drawFrame = () => {
      if (disposed || !textureReady || !builtSet || contextLost) return;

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
      gl.uniform1f(uFlagTimeLoc, flagTime);
      gl.uniform1f(uFlagStrengthLoc, flagStrength);
      gl.uniform1f(uEmberTimeLoc, emberTime);
      gl.uniform3f(uPaperColorLoc, paperColor[0], paperColor[1], paperColor[2]);
      gl.uniform4fv(uSafeBoundsLoc, builtSet.safeBoundsUv);
      gl.uniform1f(uSafeClearUvLoc, builtSet.safeClearUv);

      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(aUvLoc);

      // Pass 2: Crisp 48-triangle 3D corner flame tongues
      cornerFlamePass.draw({
        projMatrix,
        camZ,
        sheetAspect,
        scramble: 0.008,
        rotationRad: rotRad,
        flagTime,
        flagStrength,
        emberTime,
        flameHeight: FLAME_HEIGHT,
        flameIntensity: 1.0 + 0.22 * flagStrength,
      });

      // Pass 3: Additive rising sparks detaching from corner flame tips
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
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || !textureReady || contextLost || !inView || document.hidden) return;

      const dt = lastFrameTime ? Math.min(0.033, (now - lastFrameTime) / 1000) : 1 / 60;
      lastFrameTime = now;
      emberTime += dt;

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

      sparkPool.update(dt, emberTime, flagStrength, 1.0, SPARK_COUNT, (u, v) =>
        projectFlatSheetPoint(u, v, sheetAspect, rotRad, flagTime, flagStrength, camZ),
      );
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkPool.vertexData);

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!rafId && !disposed && textureReady && inView && !document.hidden && !contextLost) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const rootW = Math.max(1, rect.width);
      const rootH = Math.max(1, rect.height);
      const cw = rootW + BLEED_PX * 2;
      const ch = rootH + BLEED_PX * 2;
      currentDpr = Math.min(window.devicePixelRatio || 1, 1.2);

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
        } else {
          drawFrame();
          wake();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(root);

    const handleVisibility = () => {
      lastFrameTime = 0;
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (inView) {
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
        triggerFallback(builtSet?.fallbackUrl || src);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      triggerFallback(builtSet?.fallbackUrl || src);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    media.addEventListener('change', handleMotionChange);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const uploadCanvasTex = (tex: WebGLTexture, srcCanvas: HTMLCanvasElement) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed || contextLost) return;
      builtSet = createLeftLogoPaperSet(img, width, height);
      uploadCanvasTex(parchmentTex, builtSet.parchmentCanvas);
      uploadCanvasTex(logoInkTex, builtSet.logoInkCanvas);

      textureReady = true;
      resize();
      checkInitialView();
      drawFrame();
      reportReady();
      wake();
    };
    img.onerror = () => {
      if (!disposed) triggerFallback(src);
    };
    img.src = src;

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      media.removeEventListener('change', handleMotionChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      gl.deleteBuffer(uvBuffer);
      gl.deleteBuffer(idxBuffer);
      gl.deleteBuffer(sparkBuffer);
      gl.deleteTexture(parchmentTex);
      gl.deleteTexture(logoInkTex);
      gl.deleteProgram(paperProgram);
      gl.deleteProgram(sparkProgram);
      cornerFlamePass.dispose();
    };
  }, [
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
