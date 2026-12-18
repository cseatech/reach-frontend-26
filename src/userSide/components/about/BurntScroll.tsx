import type { FC, ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildFlatFlagEvalGlsl,
  createCornerFlamePass,
  createPyrographyCanvasSet,
  createSparkPool,
  GLSL_FAST_IGNITION_LIP_FN,
  GLSL_NOISE_FNS,
  GLSL_SCROLL_SPARK_FRAG,
  GLSL_SCROLL_SPARK_VERT,
  measureParchmentLayout,
  PARCHMENT_BACK_RGB,
  projectFlatSheetPoint,
  renderTypingStrip,
  stampSingleSettledGlyph,
} from '../general/burntPaperUtils';
import type {
  BurnGlyph,
  ParchmentParagraphSpec,
  PyrographyCanvasSet,
} from '../general/burntPaperUtils';
import './BurntScroll.css';

// TODO: If a custom .woff2 font matching the "BURN" woodcut reference is added under
// src/assets/fonts/, declare @font-face in CSS and update only this constant.
const BRANDED_FONT_FAMILY = '"Rye", "Georgia", serif';

let ryePreloaded =
  typeof document !== 'undefined' &&
  'fonts' in document &&
  document.fonts.check('400 24px "Rye"');

// Eager module-level font preload capped at 220ms so initial typing never stalls waiting on mount
const RYE_FONT_PRELOAD: Promise<void> =
  typeof document !== 'undefined' && 'fonts' in document
    ? Promise.race([
        Promise.allSettled([
          document.fonts.load('400 24px "Rye"'),
          document.fonts.load('400 16px "Rye"'),
        ]).then(() => undefined),
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, 220);
        }),
      ]).then(() => {
        ryePreloaded = true;
      })
    : Promise.resolve().then(() => {
        ryePreloaded = true;
      });

export interface BurntScrollProps {
  children?: ReactNode;
  paragraphs?: ParchmentParagraphSpec[];
  startTyping?: boolean;
  rotation?: number;
  reduceMotion?: boolean;
  onReady?: () => void;
  onTypingComplete?: () => void;
  className?: string;
}

export interface BurntInkParagraphProps {
  text: string;
  brandPrefix?: string;
  active?: boolean;
  showCursor?: boolean;
  typingSpeed?: number;
  charsPerTick?: number;
  reduceMotion?: boolean;
  onFinish?: () => void;
  className?: string;
}

const GRID_X = 24;
const GRID_Y = 16;
const CANVAS_BLEED_PX = 52;
const COOL_DURATION_SEC = 0.22;
const SPARK_COUNT = 40;
const TYPING_DELAY_AFTER_REVEAL_SEC = 0.26;
const ZOOM_SETTLE_MS = 580;

const DEFAULT_PARAGRAPHS: ParchmentParagraphSpec[] = [
  {
    brandPrefix: "ABACUS'27 ",
    text: "is the conglomeration of the brightest minds enhancing the participant's knowledge and creative potentials. The 3-day annual symposium showcases 15+ events and flagship contests of crystal gazing technology. Abacus's coverage and deliberations of earlier symposia have been a grand success with insatiable thirst for technological development rejuvenating the technology with innovation. This year, Abacus is back offline on a grander scale with an innovative edge to all the events.",
  },
  {
    text: 'Join us for competitions, workshops, and panel discussions that bridge academia and industry. Expect hands-on sessions, live demonstrations, and networking opportunities designed to expand horizons and spark new collaborations.',
  },
];

const SCROLL_VERT_SRC = `
precision highp float;

attribute vec2 aUv;

uniform mat4 uProj;
uniform float uCamZ;
uniform float uSheetAspect;
uniform float uScramble;
uniform float uRotation;
uniform float uFlagTime;
uniform float uFlagStrength;

varying vec2 vUv;
varying vec3 vNormal;

${buildFlatFlagEvalGlsl('uSheetAspect')}

void main() {
  vUv = aUv;
  vec4 pos = evaluateFlatSheet(aUv, vNormal);
  gl_Position = uProj * vec4(pos.x, pos.y, pos.z - uCamZ, 1.0);
}
`;

const SCROLL_FRAG_SRC = `
precision highp float;

uniform sampler2D uParchmentTex;
uniform sampler2D uTextTex;
uniform sampler2D uAbacusGlowTex;
uniform vec3 uBackColor;
uniform vec4 uTextBounds;
uniform float uSafeClearUv;
uniform float uSheetAspect;
uniform float uEmberTime;
uniform float uFlagStrength;
uniform float uAbacusReveal;

varying vec2 vUv;
varying vec3 vNormal;

${GLSL_NOISE_FNS}
${GLSL_FAST_IGNITION_LIP_FN}

void main() {
  vec4 parch = texture2D(uParchmentTex, vUv);
  if (parch.a <= 0.025) discard;

  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 emberRed = vec3(0.847, 0.251, 0.173);
  vec3 marigold = vec3(0.949, 0.663, 0.235);
  vec3 turmeric = vec3(0.961, 0.784, 0.298);

  vec3 surface;
  if (gl_FrontFacing) {
    vec4 inkSample = texture2D(uTextTex, vUv);
    float grain = dot(parch.rgb, vec3(0.3, 0.59, 0.11));
    float inkGrain = mix(0.84, 1.24, smoothstep(0.45, 0.9, grain));
    surface = mix(parch.rgb, inkSample.rgb * inkGrain, inkSample.a);

    if (uAbacusReveal > 0.01 && inkSample.a > 0.08) {
      float abacusCenter = texture2D(uAbacusGlowTex, vUv).a;
      if (abacusCenter > 0.02) {
        vec2 stepUv = vec2(0.0014, 0.0018);
        float n1 = texture2D(uAbacusGlowTex, vUv + vec2(stepUv.x, 0.0)).a;
        float n2 = texture2D(uAbacusGlowTex, vUv - vec2(stepUv.x, 0.0)).a;
        float n3 = texture2D(uAbacusGlowTex, vUv + vec2(0.0, stepUv.y)).a;
        float n4 = texture2D(uAbacusGlowTex, vUv - vec2(0.0, stepUv.y)).a;
        float minNbr = min(min(n1, n2), min(n3, n4));
        float outline = clamp(abacusCenter - minNbr * 0.9, 0.0, 1.0);
        float pulse = smoothstep(0.25, 0.92, 0.5 + 0.5 * sin(uEmberTime * 2.8 - vUv.x * 13.0));
        vec3 glint = mix(emberRed, mix(marigold, turmeric, pulse), pulse);
        surface = min(
          surface + glint * (outline * 0.55 + abacusCenter * 0.08 * pulse) * uAbacusReveal,
          turmeric
        );
      }
    }
  } else {
    float backHide = (vnoise(vec2(vUv.x * 18.0, vUv.y * 18.0 * uSheetAspect)) - 0.5) * 0.08;
    surface = clamp(uBackColor + vec3(backHide * 1.1, backHide * 0.88, backHide * 0.6), 0.0, 1.0);
  }

  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;

  vec3 lightDir = normalize(vec3(-0.34, 0.58, 0.84));
  float diff = max(dot(n, lightDir), 0.0);
  vec3 refl = reflect(-lightDir, n);
  float spec = pow(max(refl.z, 0.0), 14.0) * 0.025 * (0.35 + 0.65 * uFlagStrength);
  vec3 lit = surface * (0.58 + 0.50 * diff) + warmBone * spec;
  float litMix = mix(0.54, 1.0, smoothstep(0.0, 0.4, uFlagStrength * 0.9));
  vec3 color = mix(surface, lit, litMix);

  color = applyFastIgnitionLip(
    color,
    vUv,
    uSheetAspect,
    parch.a,
    uTextBounds,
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

function buildMeshGrid(cols: number, rows: number) {
  const uvs = new Float32Array((cols + 1) * (rows + 1) * 2);
  const indices = new Uint16Array(cols * rows * 6);

  let uvPtr = 0;
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      uvs[uvPtr++] = c / cols;
      uvs[uvPtr++] = v;
    }
  }

  let idxPtr = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = a + cols + 2;
      const e = a + cols + 1;
      indices[idxPtr++] = a;
      indices[idxPtr++] = b;
      indices[idxPtr++] = d;
      indices[idxPtr++] = a;
      indices[idxPtr++] = d;
      indices[idxPtr++] = e;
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

function getNextCharDelaySec(prevGlyph: BurnGlyph | null, nextGlyph: BurnGlyph): number {
  if (prevGlyph && nextGlyph.paraIndex !== prevGlyph.paraIndex) {
    return 0.075;
  }
  if (nextGlyph.isBrand) {
    return 0.028;
  }
  if (prevGlyph && prevGlyph.char === '.') {
    return 0.035;
  }
  return 0.015;
}

/** Optional semantic fallback paragraph helper preserved for API compatibility. */
export const BurntInkParagraph: FC<BurntInkParagraphProps> = ({ text, brandPrefix = '' }) => (
  <p className="burnt-scroll-sr">{`${brandPrefix}${text}`}</p>
);

/** Right-side burnt parchment sheet with synced zoom-in entrance & locked-60fps burn typing. */
export const BurntScroll: FC<BurntScrollProps> = ({
  children,
  paragraphs: paragraphsProp,
  startTyping = true,
  rotation = 0.6,
  reduceMotion = false,
  onReady,
  onTypingComplete,
  className = '',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);

  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const onTypingCompleteRef = useRef(onTypingComplete);
  useEffect(() => {
    onTypingCompleteRef.current = onTypingComplete;
  }, [onTypingComplete]);

  const startTypingRef = useRef(Boolean(startTyping));
  const [isFloating, setIsFloating] = useState(Boolean(reduceMotion));

  useEffect(() => {
    startTypingRef.current = Boolean(startTyping);
    if (!startTyping || reduceMotion) return undefined;
    const timer = window.setTimeout(() => {
      setIsFloating(true);
    }, ZOOM_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [startTyping, reduceMotion]);

  const [extractedParagraphs, setExtractedParagraphs] =
    useState<ParchmentParagraphSpec[]>(DEFAULT_PARAGRAPHS);
  const [sheetWidth, setSheetWidth] = useState(600);
  const [inView, setInView] = useState(true);
  const [fallbackActive, setFallbackActive] = useState(false);

  const paragraphs = paragraphsProp && paragraphsProp.length > 0 ? paragraphsProp : extractedParagraphs;
  const effectiveFallback = Boolean(reduceMotion) || fallbackActive;

  const typingDoneRef = useRef(Boolean(reduceMotion));
  const revealedCountRef = useRef(reduceMotion ? Number.MAX_SAFE_INTEGER : 0);

  // Extract verbatim copy if passed via children ghosts
  useEffect(() => {
    if (paragraphsProp && paragraphsProp.length > 0) return;
    const contentEl = contentRef.current;
    if (!contentEl) return;
    const ghosts = contentEl.querySelectorAll('.about-type-ghost');
    if (ghosts.length === 0) return;

    const extracted: ParchmentParagraphSpec[] = [];
    ghosts.forEach((el) => {
      const brandEl = el.querySelector('.burnt-brand');
      const brandText = brandEl?.textContent ?? '';
      const rawText = el.textContent ?? '';
      if (brandText && rawText.startsWith(brandText)) {
        extracted.push({ brandPrefix: brandText, text: rawText.slice(brandText.length) });
      } else if (rawText.trim()) {
        extracted.push({ text: rawText });
      }
    });

    if (extracted.length > 0) {
      queueMicrotask(() => {
        setExtractedParagraphs(extracted);
      });
    }
  }, [children, paragraphsProp]);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    if (!wrapEl) return undefined;

    const updateWidth = () => {
      const w = wrapEl.offsetWidth;
      if (w > 120) {
        setSheetWidth((prev) => (Math.abs(prev - w) >= 2 ? w : prev));
      }
    };

    queueMicrotask(updateWidth);
    const ro = new ResizeObserver(updateWidth);
    ro.observe(wrapEl);
    return () => ro.disconnect();
  }, []);

  const [reducedFallbackUrl, setReducedFallbackUrl] = useState('');

  // Build initial set synchronously for static height & immediate WebGL bootstrap
  const initialCanvasSet = useMemo<PyrographyCanvasSet | null>(() => {
    if (typeof document === 'undefined') return null;
    const layout = measureParchmentLayout(sheetWidth, paragraphs, BRANDED_FONT_FAMILY);
    return createPyrographyCanvasSet(layout, Boolean(reduceMotion));
  }, [sheetWidth, paragraphs, reduceMotion]);

  // Ensure static fallback builds with preloaded Rye and signals readiness
  useEffect(() => {
    if (!effectiveFallback) {
      return undefined;
    }
    let cancelled = false;
    void RYE_FONT_PRELOAD.then(() => {
      if (cancelled) return;
      const layout = measureParchmentLayout(sheetWidth, paragraphs, BRANDED_FONT_FAMILY);
      const set = createPyrographyCanvasSet(layout, true);
      if (set.fallbackUrl) setReducedFallbackUrl(set.fallbackUrl);
      onReadyRef.current?.();
    });
    return () => {
      cancelled = true;
    };
  }, [effectiveFallback, sheetWidth, paragraphs]);

  const initialCssHeight = initialCanvasSet ? initialCanvasSet.layout.cssHeight : 440;

  // Main WebGL context: flat sheet, eager Rye preload -> pre-warm -> reportReady -> 260ms synced typing
  useEffect(() => {
    if (reduceMotion || !initialCanvasSet) return undefined;
    const wrapEl = wrapRef.current;
    const sheetEl = sheetRef.current;
    const canvas = glCanvasRef.current;
    if (!wrapEl || !sheetEl || !canvas) return undefined;

    let disposed = false;
    let readyReported = false;
    const reportReady = () => {
      if (!disposed && !readyReported) {
        readyReported = true;
        onReadyRef.current?.();
      }
    };
    const failToFallback = () => {
      reportReady();
      queueMicrotask(() => {
        if (!disposed) setFallbackActive(true);
      });
    };

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    if (!gl) {
      failToFallback();
      return undefined;
    }

    const scrollProgram = createProgram(gl, SCROLL_VERT_SRC, SCROLL_FRAG_SRC);
    const sparkProgram = createProgram(gl, GLSL_SCROLL_SPARK_VERT, GLSL_SCROLL_SPARK_FRAG);
    const cornerFlamePass = createCornerFlamePass(gl, 'uSheetAspect');
    if (!scrollProgram || !sparkProgram || !cornerFlamePass) {
      if (scrollProgram) gl.deleteProgram(scrollProgram);
      if (sparkProgram) gl.deleteProgram(sparkProgram);
      cornerFlamePass?.dispose();
      failToFallback();
      return undefined;
    }

    const { uvs, indices } = buildMeshGrid(GRID_X, GRID_Y);
    const uvBuffer = gl.createBuffer();
    const idxBuffer = gl.createBuffer();
    const sparkBuffer = gl.createBuffer();
    const parchmentTex = gl.createTexture();
    const textTex = gl.createTexture();
    const abacusGlowTex = gl.createTexture();

    if (
      !uvBuffer ||
      !idxBuffer ||
      !sparkBuffer ||
      !parchmentTex ||
      !textTex ||
      !abacusGlowTex
    ) {
      if (uvBuffer) gl.deleteBuffer(uvBuffer);
      if (idxBuffer) gl.deleteBuffer(idxBuffer);
      if (sparkBuffer) gl.deleteBuffer(sparkBuffer);
      if (parchmentTex) gl.deleteTexture(parchmentTex);
      if (textTex) gl.deleteTexture(textTex);
      if (abacusGlowTex) gl.deleteTexture(abacusGlowTex);
      gl.deleteProgram(scrollProgram);
      gl.deleteProgram(sparkProgram);
      cornerFlamePass.dispose();
      failToFallback();
      return undefined;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const sparkPool = createSparkPool(SPARK_COUNT, 202756);
    gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, sparkPool.vertexData.byteLength, gl.DYNAMIC_DRAW);

    const initTextureParams = (tex: WebGLTexture, srcCanvas: HTMLCanvasElement) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
    };

    let activeSet: PyrographyCanvasSet = initialCanvasSet;
    initTextureParams(parchmentTex, activeSet.parchmentCanvas);
    initTextureParams(textTex, activeSet.textCanvas);
    initTextureParams(abacusGlowTex, activeSet.abacusGlowCanvas);

    // Uniforms & attributes for sheet mesh
    const aUvLoc = gl.getAttribLocation(scrollProgram, 'aUv');
    const uProjLoc = gl.getUniformLocation(scrollProgram, 'uProj');
    const uCamZLoc = gl.getUniformLocation(scrollProgram, 'uCamZ');
    const uSheetAspectLoc = gl.getUniformLocation(scrollProgram, 'uSheetAspect');
    const uScrambleLoc = gl.getUniformLocation(scrollProgram, 'uScramble');
    const uRotationLoc = gl.getUniformLocation(scrollProgram, 'uRotation');
    const uFlagTimeLoc = gl.getUniformLocation(scrollProgram, 'uFlagTime');
    const uFlagStrengthLoc = gl.getUniformLocation(scrollProgram, 'uFlagStrength');
    const uParchmentTexLoc = gl.getUniformLocation(scrollProgram, 'uParchmentTex');
    const uTextTexLoc = gl.getUniformLocation(scrollProgram, 'uTextTex');
    const uAbacusGlowTexLoc = gl.getUniformLocation(scrollProgram, 'uAbacusGlowTex');
    const uBackColorLoc = gl.getUniformLocation(scrollProgram, 'uBackColor');
    const uTextBoundsLoc = gl.getUniformLocation(scrollProgram, 'uTextBounds');
    const uSafeClearUvLoc = gl.getUniformLocation(scrollProgram, 'uSafeClearUv');
    const uEmberTimeLoc = gl.getUniformLocation(scrollProgram, 'uEmberTime');
    const uAbacusRevealLoc = gl.getUniformLocation(scrollProgram, 'uAbacusReveal');

    // Uniforms & attributes for sparks
    const aSparkDataLoc = gl.getAttribLocation(sparkProgram, 'aSparkData');
    const uSparkProjLoc = gl.getUniformLocation(sparkProgram, 'uProj');
    const uSparkCamZLoc = gl.getUniformLocation(sparkProgram, 'uCamZ');
    const uSparkDprLoc = gl.getUniformLocation(sparkProgram, 'uDpr');

    // Mutable typing state tied to activeSet
    let glyphState = new Uint8Array(activeSet.layout.allGlyphs.length);
    let glyphBornSec = new Float64Array(activeSet.layout.allGlyphs.length);
    let revealedCount = Math.min(activeSet.layout.allGlyphs.length, revealedCountRef.current);
    let coolingHead = 0;
    let nonSpaceCounter = 0;
    let typingClockSec = 0;
    let typeAccumulator = 0;
    let nextCharDelay =
      activeSet.layout.allGlyphs.length > 0
        ? getNextCharDelaySec(null, activeSet.layout.allGlyphs[0])
        : 0;
    let prevBandTop = -1;
    let typingDelayRemaining = TYPING_DELAY_AFTER_REVEAL_SEC;
    let typingArmed = false;
    let typingComplete = typingDoneRef.current;
    let brandEndGlyphIndex = 0;
    let abacusReveal = typingComplete ? 1 : 0;

    let ryeFontReady = ryePreloaded;

    const bindTypingSet = (nextSet: PyrographyCanvasSet) => {
      activeSet = nextSet;
      const { allGlyphs, cssHeight, texHeight, texWidth } = nextSet.layout;
      const total = allGlyphs.length;

      glyphState = new Uint8Array(total);
      glyphBornSec = new Float64Array(total);
      revealedCount = Math.min(total, revealedCountRef.current);
      coolingHead = 0;
      prevBandTop = -1;
      brandEndGlyphIndex = 0;
      while (brandEndGlyphIndex < total && allGlyphs[brandEndGlyphIndex].isBrand) {
        brandEndGlyphIndex += 1;
      }

      if (typingComplete) {
        glyphState.fill(2);
        revealedCount = total;
        coolingHead = total;
        abacusReveal = 1;
        gl.bindTexture(gl.TEXTURE_2D, textTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nextSet.settledCanvas);
      } else if (revealedCount > 0) {
        for (let i = 0; i < revealedCount; i++) {
          stampSingleSettledGlyph(
            nextSet.settledCanvas,
            nextSet.lineScratchCanvas,
            nextSet.lineScratchOffsetY,
            allGlyphs[i],
            nextSet.layout,
          );
          glyphState[i] = 2;
        }
        coolingHead = revealedCount;
        abacusReveal = Math.min(1, revealedCount / Math.max(1, brandEndGlyphIndex));
        gl.bindTexture(gl.TEXTURE_2D, textTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nextSet.settledCanvas);
      }

      sheetEl.style.height = `${cssHeight}px`;
      sheetAspect = texHeight / Math.max(1, texWidth);
      nextCharDelay = total > 0 ? getNextCharDelaySec(null, allGlyphs[0]) : 0;
    };

    const rotRad = (rotation * Math.PI) / 180;
    const fovRad = (34 * Math.PI) / 180;
    const fovFactor = 1.0 / Math.tan(fovRad / 2);

    let projMatrix = buildPerspective(fovRad, 1, 0.1, 20);
    let sheetAspect = activeSet.layout.texHeight / Math.max(1, activeSet.layout.texWidth);
    let camZ = 2.0;
    let currentDpr = 1;
    let currentFlameHeight = 0.082;
    let contextLost = false;
    let visible = true;
    let rafId = 0;

    let breezeClock = 0;
    let flagTime = 0;
    let flagStrength = 0.22;
    let emberTime = 0;
    let lastTime = 0;

    bindTypingSet(activeSet);

    const uploadStripBand = (
      bandTop: number,
      hotGlyphs: BurnGlyph[],
      hotAges: number[],
      nibGlyph: BurnGlyph | null,
    ) => {
      const { stripCanvas, stripHeight, layout } = activeSet;
      renderTypingStrip(activeSet, bandTop, hotGlyphs, hotAges, nibGlyph);
      const glY = layout.texHeight - (bandTop + stripHeight);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, glY, gl.RGBA, gl.UNSIGNED_BYTE, stripCanvas);
    };

    const advanceBurnTyping = (dt: number) => {
      if (typingComplete || !typingArmed || !ryeFontReady) return;

      const {
        layout,
        stripHeight,
        settledCanvas,
        lineScratchCanvas,
        lineScratchOffsetY,
      } = activeSet;
      const { allGlyphs, texWidth: texW, texHeight: texH, scale } = layout;
      const totalGlyphs = allGlyphs.length;

      typingClockSec += dt;
      typeAccumulator += dt;

      let spawnedThisFrame = 0;
      const maxCharsThisFrame = dt > 0.025 ? 2 : 1;

      while (
        revealedCount < totalGlyphs &&
        typeAccumulator >= nextCharDelay &&
        spawnedThisFrame < maxCharsThisFrame
      ) {
        typeAccumulator -= nextCharDelay;
        const idx = revealedCount;
        const g = allGlyphs[idx];
        revealedCount += 1;
        revealedCountRef.current = revealedCount;
        glyphState[idx] = 1;
        glyphBornSec[idx] = typingClockSec;
        spawnedThisFrame += 1;

        if (g.char !== ' ') {
          nonSpaceCounter += 1;
          if (nonSpaceCounter % 4 === 0) {
            const su = (g.x + g.width) / Math.max(1, texW);
            const sv = Math.max(
              0.02,
              Math.min(0.98, 1 - (g.baselineY - g.fontSize * 0.28) / Math.max(1, texH)),
            );
            sparkPool.injectStylusSpark(su, sv);
          }
        }

        if (revealedCount < totalGlyphs) {
          nextCharDelay = getNextCharDelaySec(g, allGlyphs[revealedCount]);
        }
      }

      if (brandEndGlyphIndex > 0 && abacusReveal < 1) {
        abacusReveal = Math.min(1, revealedCount / brandEndGlyphIndex);
      }

      const hotGlyphs: BurnGlyph[] = [];
      const hotAges: number[] = [];
      let minTop = texH;
      let maxBottom = 0;
      let anyJustSettled = false;

      for (let i = coolingHead; i < revealedCount; i++) {
        if (glyphState[i] !== 1) {
          if (i === coolingHead) coolingHead += 1;
          continue;
        }
        const g = allGlyphs[i];
        const age = Math.max(0, typingClockSec - glyphBornSec[i]);

        if (age >= COOL_DURATION_SEC) {
          stampSingleSettledGlyph(
            settledCanvas,
            lineScratchCanvas,
            lineScratchOffsetY,
            g,
            layout,
          );
          glyphState[i] = 2;
          if (i === coolingHead) coolingHead += 1;
          minTop = Math.min(minTop, g.baselineY - g.fontSize * 1.15);
          maxBottom = Math.max(maxBottom, g.baselineY + g.fontSize * 0.45);
          anyJustSettled = true;
        } else {
          hotGlyphs.push(g);
          hotAges.push(age);
          minTop = Math.min(minTop, g.baselineY - g.fontSize * 1.15);
          maxBottom = Math.max(maxBottom, g.baselineY + g.fontSize * 0.45);
        }
      }

      const nibGlyph =
        revealedCount > 0 && revealedCount < totalGlyphs ? allGlyphs[revealedCount - 1] : null;
      if (nibGlyph) {
        minTop = Math.min(minTop, nibGlyph.baselineY - nibGlyph.fontSize * 1.15);
        maxBottom = Math.max(maxBottom, nibGlyph.baselineY + nibGlyph.fontSize * 0.45);
      }

      if (revealedCount >= totalGlyphs && hotGlyphs.length === 0) {
        abacusReveal = 1;
        gl.bindTexture(gl.TEXTURE_2D, textTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, settledCanvas);
        typingComplete = true;
        typingDoneRef.current = true;
        onTypingCompleteRef.current?.();
        return;
      }

      if (hotGlyphs.length > 0 || anyJustSettled || nibGlyph) {
        const rawCenter = (minTop + maxBottom) * 0.5;
        const padTop = Math.round(rawCenter - stripHeight * 0.5 - 4 * scale);
        const bandTop = Math.max(0, Math.min(texH - stripHeight, padTop));

        if (prevBandTop >= 0 && Math.abs(prevBandTop - bandTop) > 10) {
          uploadStripBand(prevBandTop, [], [], null);
        }

        uploadStripBand(bandTop, hotGlyphs, hotAges, nibGlyph);
        prevBandTop = bandTop;
      }
    };

    const drawFrame = () => {
      if (disposed || contextLost) return;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);

      gl.useProgram(scrollProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.enableVertexAttribArray(aUvLoc);
      gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, parchmentTex);
      gl.uniform1i(uParchmentTexLoc, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.uniform1i(uTextTexLoc, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, abacusGlowTex);
      gl.uniform1i(uAbacusGlowTexLoc, 2);

      gl.uniformMatrix4fv(uProjLoc, false, projMatrix);
      gl.uniform1f(uCamZLoc, camZ);
      gl.uniform1f(uSheetAspectLoc, sheetAspect);
      gl.uniform1f(uScrambleLoc, 0.018);
      gl.uniform1f(uRotationLoc, rotRad);
      gl.uniform1f(uFlagTimeLoc, flagTime);
      gl.uniform1f(uFlagStrengthLoc, flagStrength);
      gl.uniform3f(
        uBackColorLoc,
        PARCHMENT_BACK_RGB[0],
        PARCHMENT_BACK_RGB[1],
        PARCHMENT_BACK_RGB[2],
      );
      gl.uniform4fv(uTextBoundsLoc, activeSet.layout.textBoundsUv);
      gl.uniform1f(uSafeClearUvLoc, 14.0 / Math.max(1, activeSet.layout.cssWidth));
      gl.uniform1f(uEmberTimeLoc, emberTime);
      gl.uniform1f(uAbacusRevealLoc, abacusReveal);

      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(aUvLoc);

      // Pass 2: Crisp 48-triangle 3D corner flame tongues
      cornerFlamePass.draw({
        projMatrix,
        camZ,
        sheetAspect,
        scramble: 0.018,
        rotationRad: rotRad,
        flagTime,
        flagStrength,
        emberTime,
        flameHeight: currentFlameHeight,
        flameIntensity: 1.0 + 0.22 * flagStrength,
      });

      // Pass 3: Additive sparks detaching from corner flame tips & typing stylus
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
      if (disposed || !visible || document.hidden || contextLost) return;

      const dt = lastTime ? Math.min(0.033, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      emberTime += dt;

      breezeClock += dt;
      flagTime += dt;
      const cycle = breezeClock % 5.6;
      const swell = cycle < 3.2 ? Math.pow(Math.sin((cycle / 3.2) * Math.PI), 1.45) : 0;
      const flutter = 0.03 * Math.sin(breezeClock * 1.35);
      flagStrength = Math.max(0.18, Math.min(1, 0.22 + 0.78 * swell + flutter));

      if (!typingArmed && startTypingRef.current && ryeFontReady) {
        typingDelayRemaining -= dt;
        if (typingDelayRemaining <= 0) {
          typingArmed = true;
        }
      }

      if (typingArmed && !typingComplete) {
        advanceBurnTyping(dt);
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
      if (!rafId && !disposed && visible && !document.hidden && !contextLost) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const sheetW = Math.max(1, sheetEl.offsetWidth || activeSet.layout.cssWidth);
      const sheetH = Math.max(1, sheetEl.offsetHeight || activeSet.layout.cssHeight);
      const cw = sheetW + CANVAS_BLEED_PX * 2;
      const ch = sheetH + CANVAS_BLEED_PX * 2;
      currentDpr = Math.min(window.devicePixelRatio || 1, 1.2);

      canvas.width = Math.round(cw * currentDpr);
      canvas.height = Math.round(ch * currentDpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      sheetAspect = sheetH / sheetW;
      currentFlameHeight = Math.min(0.11, Math.max(0.078, 42 / Math.max(260, sheetW)));
      camZ = (fovFactor * ch * 0.5) / sheetW;
      projMatrix = buildPerspective(fovRad, cw / ch, 0.1, 20);
      drawFrame();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(sheetEl);

    const checkInitialView = () => {
      const rect = wrapEl.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      visible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < vh;
    };
    checkInitialView();

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        setInView(entry.isIntersecting);
        lastTime = 0;
        if (!visible) {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        } else {
          drawFrame();
          wake();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(wrapEl);

    const handleVisibility = () => {
      lastTime = 0;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (visible) {
        wake();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setFallbackActive(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    resize();
    drawFrame();

    // Ensure GlyphSlots + Abacus glow mask use preloaded Rye metrics cleanly before ready signal
    if (ryeFontReady) {
      reportReady();
    } else {
      void RYE_FONT_PRELOAD.then(() => {
        if (disposed || contextLost) return;
        ryeFontReady = true;
        const measuredLayout = measureParchmentLayout(sheetWidth, paragraphs, BRANDED_FONT_FAMILY);
        if (
          measuredLayout.texHeight !== activeSet.layout.texHeight ||
          measuredLayout.allGlyphs.length !== activeSet.layout.allGlyphs.length ||
          !typingArmed
        ) {
          const ryeSet = createPyrographyCanvasSet(measuredLayout, false);
          bindTypingSet(ryeSet);
          initTextureParams(parchmentTex, ryeSet.parchmentCanvas);
          initTextureParams(textTex, ryeSet.textCanvas);
          initTextureParams(abacusGlowTex, ryeSet.abacusGlowCanvas);
          resize();
          drawFrame();
        }
        reportReady();
      });
    }

    wake();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      gl.deleteBuffer(uvBuffer);
      gl.deleteBuffer(idxBuffer);
      gl.deleteBuffer(sparkBuffer);
      gl.deleteTexture(parchmentTex);
      gl.deleteTexture(textTex);
      gl.deleteTexture(abacusGlowTex);
      gl.deleteProgram(scrollProgram);
      gl.deleteProgram(sparkProgram);
      cornerFlamePass.dispose();
    };
  }, [reduceMotion, initialCanvasSet, rotation, sheetWidth, paragraphs]);

  return (
    <div ref={wrapRef} className={`burnt-scroll-wrap ${className}`.trim()}>
      <div
        className={[
          'burnt-scroll-stage',
          isFloating ? 'burnt-scroll-stage--floating' : '',
          !inView ? 'burnt-scroll-stage--paused' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div
          ref={sheetRef}
          style={{ height: `${initialCssHeight}px` }}
          className="burnt-scroll__sheet"
        >
          <div className="burnt-scroll__webgl-wrap" aria-hidden="true">
            {!effectiveFallback ? (
              <canvas ref={glCanvasRef} className="burnt-scroll__canvas" />
            ) : (
              (reducedFallbackUrl || initialCanvasSet?.fallbackUrl) && (
                <img
                  src={reducedFallbackUrl || initialCanvasSet?.fallbackUrl}
                  alt=""
                  draggable={false}
                  className="burnt-scroll__fallback"
                  style={{ transform: `rotate(${rotation}deg)` }}
                />
              )
            )}
          </div>

          {children ? (
            <div ref={contentRef} className="burnt-scroll__content" aria-hidden="true">
              {children}
            </div>
          ) : null}
        </div>
      </div>

      <div className="burnt-scroll-sr">
        {paragraphs.map((para, idx) => (
          <p key={idx}>
            {para.brandPrefix ?? ''}
            {para.text}
          </p>
        ))}
      </div>

      <div
        className={[
          'burnt-scroll-shadow',
          isFloating ? 'burnt-scroll-shadow--floating' : '',
          !inView ? 'burnt-scroll-shadow--paused' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-hidden="true"
      />
    </div>
  );
};
