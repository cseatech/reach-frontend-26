import type { FC, ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildFlatFlagEvalGlsl,
  createPyrographyCanvasSet,
  createSparkPool,
  GLSL_SCROLL_SPARK_FRAG,
  GLSL_SCROLL_SPARK_VERT,
  measureParchmentLayout,
  PARCHMENT_BACK_RGB,
  projectFlatSheetPoint,
  renderTypingStrip,
  stampSingleSettledGlyph,
  yieldFrame,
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

// Eager module-level font preload capped at 180ms so initial typing never stalls waiting on mount
const RYE_FONT_PRELOAD: Promise<void> =
  typeof document !== 'undefined' && 'fonts' in document
    ? Promise.race([
        Promise.allSettled([
          document.fonts.load('400 24px "Rye"'),
          document.fonts.load('400 16px "Rye"'),
        ]).then(() => undefined),
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, 180);
        }),
      ]).then(() => {
        ryePreloaded = true;
      })
    : Promise.resolve().then(() => {
        ryePreloaded = true;
      });

export interface BurntScrollProps {
  children?: ReactNode;
  variant?: 'card' | 'banner';
  heading?: string;
  headingId?: string;
  subheading?: string;
  paragraphs?: Array<ParchmentParagraphSpec | string>;
  headingScale?: number;
  /** Minimum width/height aspect ratio for wide desktop landscape cards. */
  minAspectRatio?: number;
  /** Maximum width/height aspect ratio floor for balanced card proportions. */
  maxAspectRatio?: number;
  typingDurationSec?: number;
  canInit?: boolean;
  revealed?: boolean;
  active?: boolean;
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

const CARD_GRID_X = 22;
const BANNER_GRID_X = 28;
const GRID_Y = 14;
const CARD_BLEED_PX = 32;
const BANNER_BLEED_PX = 44;
const COOL_DURATION_SEC = 0.16;
const CARD_SPARK_COUNT = 26;
const BANNER_SPARK_COUNT = 22;
const TYPING_DELAY_AFTER_REVEAL_SEC = 0;
const ZOOM_SETTLE_MS = 500;
const BRAND_TYPE_SEC = 0.25;
const BODY_TYPE_SEC = 2.4;

const DEFAULT_PARAGRAPHS: ParchmentParagraphSpec[] = [
  {
    text: "Abacus'27 is the conglomeration of the brightest minds enhancing the participant's knowledge and creative potentials. The 3-day annual symposium showcases 15+ events and flagship contests of crystal gazing technology. Abacus's coverage and deliberations of earlier symposia have been a grand success with insatiable thirst for technological development rejuvenating the technology with innovation. This year, Abacus is back offline on a grander scale with an innovative edge to all the events.",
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
uniform float uEmberTime;
uniform float uFlagStrength;
uniform float uAbacusReveal;

varying vec2 vUv;
varying vec3 vNormal;

void main() {
  vec4 parch = texture2D(uParchmentTex, vUv);
  if (parch.a <= 0.025) discard;

  vec3 emberRed = vec3(0.847, 0.251, 0.173);
  vec3 marigold = vec3(0.949, 0.663, 0.235);
  vec3 turmeric = vec3(0.961, 0.784, 0.298);

  vec3 surface = uBackColor;
  if (gl_FrontFacing) {
    vec4 inkSample = texture2D(uTextTex, vUv);
    float grain = dot(parch.rgb, vec3(0.3, 0.59, 0.11));
    float inkGrain = mix(0.975, 1.025, smoothstep(0.45, 0.9, grain));
    surface = mix(parch.rgb, inkSample.rgb * inkGrain, inkSample.a);

    if (uAbacusReveal > 0.01 && inkSample.a > 0.14) {
      float titleMask = texture2D(uAbacusGlowTex, vUv).a;
      if (titleMask > 0.24) {
        float pulse = smoothstep(0.25, 0.92, 0.5 + 0.5 * sin(uEmberTime * 2.5 - vUv.x * 11.0));
        vec3 emberSheen = mix(emberRed * 0.72, marigold * 0.68, pulse * 0.65);
        // Inner ember shimmer confined strictly inside solid soot strokes (zero yellow outer border)
        float sheenMask = smoothstep(0.38, 0.95, titleMask) * smoothstep(0.38, 0.92, inkSample.a);
        surface = mix(
          surface,
          min(surface + emberSheen * (0.24 + 0.14 * pulse), turmeric),
          sheenMask * 0.32 * uAbacusReveal
        );
      }
    }
  }

  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;

  vec3 lightDir = normalize(vec3(-0.34, 0.58, 0.84));
  float diff = max(dot(n, lightDir), 0.0);
  vec3 refl = reflect(-lightDir, n);
  float spec = pow(max(refl.z, 0.0), 14.0) * 0.025 * (0.35 + 0.65 * uFlagStrength);
  vec3 warmBone = vec3(0.969, 0.937, 0.902);
  vec3 lit = surface * (0.58 + 0.50 * diff) + warmBone * spec;
  float litMix = mix(0.54, 1.0, smoothstep(0.0, 0.4, uFlagStrength * 0.9));
  vec3 color = mix(surface, lit, litMix);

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

/** Optional semantic fallback paragraph helper preserved for API compatibility. */
export const BurntInkParagraph: FC<BurntInkParagraphProps> = ({ text, brandPrefix = '' }) => (
  <p className="burnt-scroll-sr">{`${brandPrefix}${text}`}</p>
);

/** Burnt parchment sheet (card or horizontal banner) with synced zoom-in entrance & locked-60fps burn typing. */
export const BurntScroll: FC<BurntScrollProps> = ({
  children,
  variant = 'card',
  heading,
  headingId,
  subheading,
  paragraphs: paragraphsProp,
  headingScale,
  minAspectRatio,
  maxAspectRatio,
  typingDurationSec,
  canInit = true,
  revealed,
  active = true,
  startTyping = true,
  rotation = 0.6,
  reduceMotion = false,
  onReady,
  onTypingComplete,
  className = '',
}) => {
  const isBanner = variant === 'banner';
  const gridX = isBanner ? BANNER_GRID_X : CARD_GRID_X;
  const gridY = GRID_Y;
  const canvasBleedPx = isBanner ? BANNER_BLEED_PX : CARD_BLEED_PX;
  const sparkCount = isBanner ? BANNER_SPARK_COUNT : CARD_SPARK_COUNT;
  const sparkSeedBase = isBanner ? 202768 : 202756;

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

  const activeRef = useRef(Boolean(active));
  const startTypingRef = useRef(Boolean(startTyping));
  const wakeLoopRef = useRef<() => void>(() => {});
  const [isFloating, setIsFloating] = useState(Boolean(reduceMotion));

  useEffect(() => {
    activeRef.current = Boolean(active);
    startTypingRef.current = Boolean(startTyping);
    if (active || startTyping) {
      wakeLoopRef.current();
    }
  }, [active, startTyping]);

  useEffect(() => {
    if (reduceMotion) return undefined;
    if (revealed !== undefined) {
      if (active && revealed) {
        const t = window.setTimeout(() => setIsFloating(true), 0);
        return () => window.clearTimeout(t);
      }
      return undefined;
    }
    if (!startTyping) return undefined;
    const timer = window.setTimeout(() => {
      setIsFloating(true);
    }, ZOOM_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [active, revealed, startTyping, reduceMotion]);

  const [extractedParagraphs, setExtractedParagraphs] =
    useState<ParchmentParagraphSpec[]>(DEFAULT_PARAGRAPHS);
  const [sheetWidth, setSheetWidth] = useState(isBanner ? 960 : 600);
  const [inView, setInView] = useState(true);
  const [fallbackActive, setFallbackActive] = useState(false);

  const bodySpecs = useMemo<ParchmentParagraphSpec[]>(
    () =>
      paragraphsProp && paragraphsProp.length > 0
        ? paragraphsProp.map((item) =>
            typeof item === 'string'
              ? { text: item, align: 'left', role: 'body' }
              : { align: 'left', role: 'body', ...item },
          )
        : isBanner
          ? []
          : extractedParagraphs.map((item) => ({ align: 'left', role: 'body', ...item })),
    [paragraphsProp, isBanner, extractedParagraphs],
  );

  const paragraphs = useMemo<ParchmentParagraphSpec[]>(() => {
    const specs: ParchmentParagraphSpec[] = [];
    if (heading) {
      specs.push({
        brandPrefix: heading,
        text: '',
        align: 'center',
        role: 'heading',
      });
    }
    if (subheading) {
      specs.push({
        text: subheading,
        align: 'center',
        role: 'subheading',
      });
    }
    specs.push(...bodySpecs);
    return specs;
  }, [heading, subheading, bodySpecs]);

  const layoutKey = `${variant}:${headingScale ?? ''}:${minAspectRatio ?? ''}:${maxAspectRatio ?? ''}:${paragraphs
    .map((para) => `${para.role ?? ''}:${para.align ?? ''}:${para.brandPrefix ?? ''}\u0000${para.text}`)
    .join('\u0001')}`;
  const paragraphsRef = useRef(paragraphs);
  useEffect(() => {
    paragraphsRef.current = paragraphs;
  }, [paragraphs]);

  const effectiveFallback = Boolean(reduceMotion) || fallbackActive;

  const typingDoneRef = useRef(Boolean(reduceMotion));
  const typingElapsedRef = useRef(0);
  const revealedCountRef = useRef(reduceMotion ? Number.MAX_SAFE_INTEGER : 0);

  // Extract verbatim copy if passed via children ghosts
  useEffect(() => {
    if ((paragraphsProp && paragraphsProp.length > 0) || isBanner) return;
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
  }, [children, paragraphsProp, isBanner]);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    if (!wrapEl) return undefined;

    const updateWidth = () => {
      const w = wrapEl.offsetWidth;
      if (w > 120) {
        setSheetWidth((prev) => (Math.abs(prev - w) > 2 ? w : prev));
      }
    };

    queueMicrotask(updateWidth);
    const ro = new ResizeObserver(updateWidth);
    ro.observe(wrapEl);
    return () => ro.disconnect();
  }, []);

  const [fallbackUrl, setFallbackUrl] = useState('');
  const [measuredCssHeight, setMeasuredCssHeight] = useState<number>(
    isBanner
      ? 320
      : minAspectRatio
        ? 416
        : bodySpecs.length <= 1
          ? 280
          : 440,
  );

  // Build static fallback only after staggered initialization turns on & font preload settles
  useEffect(() => {
    if (!canInit || !effectiveFallback) {
      return undefined;
    }
    let cancelled = false;
    void RYE_FONT_PRELOAD.then(() => {
      if (cancelled) return;
      const liveW = wrapRef.current?.offsetWidth;
      const targetW = liveW && liveW > 120 ? liveW : sheetWidth;
      const layout = measureParchmentLayout(targetW, paragraphsRef.current, BRANDED_FONT_FAMILY, {
        variant,
        headingScale,
        minAspectRatio,
        maxAspectRatio,
      });
      const set = createPyrographyCanvasSet(layout, true);
      setMeasuredCssHeight(layout.cssHeight);
      if (set.fallbackUrl) setFallbackUrl(set.fallbackUrl);
      onReadyRef.current?.();
    });
    return () => {
      cancelled = true;
    };
  }, [canInit, effectiveFallback, sheetWidth, layoutKey, variant, headingScale, minAspectRatio, maxAspectRatio]);

  const initialCssHeight = measuredCssHeight;

  // Frame-staggered WebGL setup (zero Frame-0 synchronous canvas/shader work) & <=3s time-based typing
  useEffect(() => {
    if (!canInit || reduceMotion) return undefined;
    const wrapEl = wrapRef.current;
    const sheetEl = sheetRef.current;
    const canvas = glCanvasRef.current;
    if (!wrapEl || !sheetEl || !canvas) return undefined;

    let disposed = false;
    let readyReported = false;
    let glInitialized = false;
    let contextLost = false;
    let visible = true;
    let rafId = 0;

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

    let scrollProgram: WebGLProgram | null = null;
    let sparkProgram: WebGLProgram | null = null;
    let uvBuffer: WebGLBuffer | null = null;
    let idxBuffer: WebGLBuffer | null = null;
    let sparkBuffer: WebGLBuffer | null = null;
    let parchmentTex: WebGLTexture | null = null;
    let textTex: WebGLTexture | null = null;
    let abacusGlowTex: WebGLTexture | null = null;
    let activeSet: PyrographyCanvasSet | null = null;

    let aUvLoc = -1;
    let uProjLoc: WebGLUniformLocation | null = null;
    let uCamZLoc: WebGLUniformLocation | null = null;
    let uSheetAspectLoc: WebGLUniformLocation | null = null;
    let uScrambleLoc: WebGLUniformLocation | null = null;
    let uRotationLoc: WebGLUniformLocation | null = null;
    let uFlagTimeLoc: WebGLUniformLocation | null = null;
    let uFlagStrengthLoc: WebGLUniformLocation | null = null;
    let uParchmentTexLoc: WebGLUniformLocation | null = null;
    let uTextTexLoc: WebGLUniformLocation | null = null;
    let uAbacusGlowTexLoc: WebGLUniformLocation | null = null;
    let uBackColorLoc: WebGLUniformLocation | null = null;
    let uEmberTimeLoc: WebGLUniformLocation | null = null;
    let uAbacusRevealLoc: WebGLUniformLocation | null = null;

    let aSparkDataLoc = -1;
    let uSparkProjLoc: WebGLUniformLocation | null = null;
    let uSparkCamZLoc: WebGLUniformLocation | null = null;
    let uSparkDprLoc: WebGLUniformLocation | null = null;

    const { indices } = buildMeshGrid(gridX, gridY);
    const sparkPool = createSparkPool(sparkCount, sparkSeedBase);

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

    // Mutable typing state tied to activeSet
    let glyphState = new Uint8Array(0);
    let glyphBornSec = new Float64Array(0);
    let revealedCount = 0;
    let coolingHead = 0;
    let nonSpaceCounter = 0;
    let typingClockSec = typingElapsedRef.current;
    let prevBandTop = -1;
    let typingDelayRemaining = typingClockSec > 0 ? 0 : TYPING_DELAY_AFTER_REVEAL_SEC;
    let typingArmed = false;
    let typingComplete = typingDoneRef.current;
    let brandEndGlyphIndex = 0;
    let abacusReveal = typingComplete ? 1 : 0;
    let ryeFontReady = ryePreloaded;

    const rotRad = (rotation * Math.PI) / 180;
    const fovRad = (34 * Math.PI) / 180;
    const fovFactor = 1.0 / Math.tan(fovRad / 2);

    let projMatrix = buildPerspective(fovRad, 1, 0.1, 20);
    let sheetAspect = 0.72;
    let camZ = 2.0;
    let currentDpr = 1;
    let lastResizedW = 0;
    let lastResizedH = 0;

    let breezeClock = 0;
    let flagTime = 0;
    let flagStrength = activeRef.current ? 0.22 : 0;
    let emberTime = 0;
    let lastTime = 0;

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

      if (typingComplete && textTex) {
        glyphState.fill(2);
        revealedCount = total;
        coolingHead = total;
        abacusReveal = 1;
        gl.bindTexture(gl.TEXTURE_2D, textTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nextSet.settledCanvas);
      } else if (revealedCount > 0 && textTex) {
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
      setMeasuredCssHeight(cssHeight);
      sheetAspect = texHeight / Math.max(1, texWidth);
    };

    const uploadStripBand = (
      bandTop: number,
      hotGlyphs: BurnGlyph[],
      hotAges: number[],
      nibGlyph: BurnGlyph | null,
    ) => {
      if (!activeSet || !textTex) return;
      const { stripCanvas, layout } = activeSet;
      const texH = layout.texHeight;
      const activeStripH = Math.max(1, Math.min(texH, activeSet.stripHeight));
      const clampedTop = Math.max(0, Math.min(texH - activeStripH, bandTop));
      renderTypingStrip(activeSet, clampedTop, hotGlyphs, hotAges, nibGlyph);
      const glY = Math.max(0, texH - (clampedTop + activeStripH));
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, glY, gl.RGBA, gl.UNSIGNED_BYTE, stripCanvas);
    };

    const advanceBurnTyping = (dt: number) => {
      if (typingComplete || !typingArmed || !ryeFontReady || !activeSet || !textTex) return;

      const {
        layout,
        settledCanvas,
        lineScratchCanvas,
        lineScratchOffsetY,
      } = activeSet;
      const { allGlyphs, texWidth: texW, texHeight: texH, scale } = layout;
      const totalGlyphs = allGlyphs.length;

      if (totalGlyphs === 0) {
        abacusReveal = 1;
        typingComplete = true;
        typingDoneRef.current = true;
        onTypingCompleteRef.current?.();
        return;
      }

      typingClockSec += dt;
      typingElapsedRef.current = typingClockSec;

      // Strictly monotonic linear elapsed timer (configurable ceiling, <= 2.6s for CSEA, <= 3.0s default)
      const totalTypingBudget = typingDurationSec ?? BRAND_TYPE_SEC + BODY_TYPE_SEC;
      const brandBudgetSec =
        brandEndGlyphIndex > 0 ? Math.min(BRAND_TYPE_SEC, totalTypingBudget * 0.14) : 0;
      const bodyBudgetSec = Math.max(0.25, totalTypingBudget - brandBudgetSec);

      let targetRevealed = revealedCount;
      if (brandEndGlyphIndex > 0 && typingClockSec <= brandBudgetSec) {
        targetRevealed = Math.min(
          brandEndGlyphIndex,
          Math.max(1, Math.floor((typingClockSec / brandBudgetSec) * brandEndGlyphIndex)),
        );
      } else {
        const bodyStartSec = brandEndGlyphIndex > 0 ? brandBudgetSec : 0;
        const bodyProgress = Math.min(1, Math.max(0, typingClockSec - bodyStartSec) / bodyBudgetSec);
        const bodyTotal = Math.max(0, totalGlyphs - brandEndGlyphIndex);
        targetRevealed =
          bodyProgress >= 1
            ? totalGlyphs
            : brandEndGlyphIndex + Math.floor(bodyProgress * bodyTotal);
      }

      targetRevealed = Math.min(totalGlyphs, Math.max(revealedCount, targetRevealed));
      const newlyRevealed = targetRevealed - revealedCount;
      for (let k = 0; k < newlyRevealed; k++) {
        const idx = revealedCount;
        const g = allGlyphs[idx];
        const frac = newlyRevealed > 1 ? k / newlyRevealed : 1;
        revealedCount += 1;
        revealedCountRef.current = revealedCount;
        glyphState[idx] = 1;
        glyphBornSec[idx] = Math.max(0, typingClockSec - (1 - frac) * dt);

        if (g.char !== ' ') {
          nonSpaceCounter += 1;
          if (nonSpaceCounter % 8 === 0) {
            const su = (g.x + g.width) / Math.max(1, texW);
            const sv = Math.max(
              0.02,
              Math.min(0.98, 1 - (g.baselineY - g.fontSize * 0.28) / Math.max(1, texH)),
            );
            sparkPool.injectStylusSpark(su, sv);
          }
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
        const clampedMinTop = Math.max(0, Math.floor(minTop - 6 * scale));
        const clampedMaxBot = Math.min(texH, Math.ceil(maxBottom + 6 * scale));
        const neededHeight = Math.max(76, Math.min(texH, clampedMaxBot - clampedMinTop));

        if (neededHeight > activeSet.stripHeight) {
          activeSet.stripCanvas.height = neededHeight;
          activeSet.stripHeight = neededHeight;
        }

        const activeStripH = Math.max(1, Math.min(texH, activeSet.stripHeight));
        const rawCenter = (clampedMinTop + clampedMaxBot) * 0.5;
        const padTop = Math.round(rawCenter - activeStripH * 0.5);
        const bandTop = Math.max(0, Math.min(texH - activeStripH, padTop));

        if (prevBandTop >= 0 && Math.abs(prevBandTop - bandTop) > 10) {
          const flushTop = Math.max(0, Math.min(texH - activeStripH, prevBandTop));
          uploadStripBand(flushTop, [], [], null);
        }

        uploadStripBand(bandTop, hotGlyphs, hotAges, nibGlyph);
        prevBandTop = bandTop;
      }
    };

    const drawFrame = () => {
      if (
        disposed ||
        contextLost ||
        !glInitialized ||
        !scrollProgram ||
        !sparkProgram ||
        !uvBuffer ||
        !idxBuffer ||
        !sparkBuffer ||
        !parchmentTex ||
        !textTex ||
        !abacusGlowTex ||
        !activeSet
      ) {
        return;
      }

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
      gl.uniform1f(uEmberTimeLoc, emberTime);
      gl.uniform1f(uAbacusRevealLoc, abacusReveal);

      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(aUvLoc);

      if (activeRef.current) {
        // Pass 2: Subtle additive sparks near charred corners & active typing nib (zero corner flames)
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

        gl.drawArrays(gl.POINTS, 0, sparkPool.getDrawCount(sparkCount));
        gl.disableVertexAttribArray(aSparkDataLoc);
        gl.depthMask(true);
      }
    };

    const shouldAnimate = () => activeRef.current || (startTypingRef.current && !typingComplete);

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || !glInitialized || !shouldAnimate() || document.hidden || contextLost) {
        return;
      }

      const dt = lastTime ? Math.min(0.033, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      emberTime += dt;

      if (activeRef.current) {
        breezeClock += dt;
        flagTime += dt;
        const cycle = breezeClock % 5.6;
        const swell = cycle < 3.2 ? Math.pow(Math.sin((cycle / 3.2) * Math.PI), 1.45) : 0;
        const flutter = 0.03 * Math.sin(breezeClock * 1.35);
        const flagTarget = Math.max(0.18, Math.min(1, 0.22 + 0.78 * swell + flutter));
        flagStrength += (flagTarget - flagStrength) * Math.min(1, dt * 6);
      }

      if (!typingArmed && startTypingRef.current && ryeFontReady) {
        typingDelayRemaining -= dt;
        if (typingDelayRemaining <= 0) {
          typingArmed = true;
        }
      }

      const wasTypingComplete = typingComplete;
      if (typingArmed && !typingComplete) {
        advanceBurnTyping(dt);
      }

      if (visible) {
        if (activeRef.current && sparkBuffer) {
          sparkPool.update(dt, emberTime, flagStrength, 1.0, sparkCount, (u, v) =>
            projectFlatSheetPoint(u, v, sheetAspect, rotRad, flagTime, flagStrength, camZ),
          );
          gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkPool.vertexData);
        }
        drawFrame();
      } else if (!wasTypingComplete && typingComplete) {
        drawFrame();
      }

      if ((startTypingRef.current && !typingComplete) || (activeRef.current && visible)) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (
        !rafId &&
        !disposed &&
        glInitialized &&
        shouldAnimate() &&
        !document.hidden &&
        !contextLost &&
        (!typingComplete || visible)
      ) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };
    wakeLoopRef.current = wake;

    const resize = () => {
      if (!activeSet || !glInitialized) return;
      const sheetW = Math.max(1, sheetEl.offsetWidth || activeSet.layout.cssWidth);
      const sheetH = Math.max(1, sheetEl.offsetHeight || activeSet.layout.cssHeight);
      if (
        lastResizedW > 0 &&
        Math.abs(sheetW - lastResizedW) <= 2 &&
        Math.abs(sheetH - lastResizedH) <= 2
      ) {
        return;
      }
      lastResizedW = sheetW;
      lastResizedH = sheetH;

      const cw = sheetW + canvasBleedPx * 2;
      const ch = sheetH + canvasBleedPx * 2;
      currentDpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(cw * currentDpr);
      canvas.height = Math.round(ch * currentDpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      sheetAspect = sheetH / sheetW;
      camZ = (fovFactor * ch * 0.5) / sheetW;
      projMatrix = buildPerspective(fovRad, cw / ch, 0.1, 20);
      drawFrame();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(sheetEl);

    const checkInitialView = () => {
      const rect = wrapEl.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      visible = rect.width > 0 && rect.height > 0 && rect.bottom > -140 && rect.top < vh + 140;
      setInView(visible);
    };
    checkInitialView();

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        setInView(entry.isIntersecting);
        lastTime = 0;
        if (!visible) {
          // Never interrupt typing while off-screen; only pause idle flag/spark loop after typing completes
          if (typingComplete && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        } else if (glInitialized && shouldAnimate()) {
          drawFrame();
          wake();
        }
      },
      { threshold: 0, rootMargin: '140px 0px' },
    );
    io.observe(wrapEl);

    const handleVisibility = () => {
      lastTime = 0;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (glInitialized && shouldAnimate() && (!typingComplete || visible)) {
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

    void (async () => {
      // Frame 3: Yield cleanly behind left sheet setup & ensure preloaded Rye (max 180ms)
      await yieldFrame();
      if (disposed || contextLost) return;
      if (!ryePreloaded) {
        await RYE_FONT_PRELOAD;
        if (disposed || contextLost) return;
      }
      ryeFontReady = true;

      const liveW = wrapEl.offsetWidth > 120 ? wrapEl.offsetWidth : sheetWidth;
      const layout = measureParchmentLayout(liveW, paragraphsRef.current, BRANDED_FONT_FAMILY, {
        variant,
        headingScale,
        minAspectRatio,
        maxAspectRatio,
      });
      const pyroSet = createPyrographyCanvasSet(layout, false);
      sheetEl.style.height = `${layout.cssHeight}px`;
      setMeasuredCssHeight(layout.cssHeight);

      // Frame 4: Yield before GLSL shader compile, texture uploads & hidden pre-warm draw
      await yieldFrame();
      if (disposed || contextLost) return;

      scrollProgram = createProgram(gl, SCROLL_VERT_SRC, SCROLL_FRAG_SRC);
      sparkProgram = createProgram(gl, GLSL_SCROLL_SPARK_VERT, GLSL_SCROLL_SPARK_FRAG);
      uvBuffer = gl.createBuffer();
      idxBuffer = gl.createBuffer();
      sparkBuffer = gl.createBuffer();
      parchmentTex = gl.createTexture();
      textTex = gl.createTexture();
      abacusGlowTex = gl.createTexture();

      if (
        !scrollProgram ||
        !sparkProgram ||
        !uvBuffer ||
        !idxBuffer ||
        !sparkBuffer ||
        !parchmentTex ||
        !textTex ||
        !abacusGlowTex
      ) {
        failToFallback();
        return;
      }

      const gridData = buildMeshGrid(gridX, gridY);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, gridData.uvs, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridData.indices, gl.STATIC_DRAW);

      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, sparkPool.vertexData.byteLength, gl.DYNAMIC_DRAW);

      aUvLoc = gl.getAttribLocation(scrollProgram, 'aUv');
      uProjLoc = gl.getUniformLocation(scrollProgram, 'uProj');
      uCamZLoc = gl.getUniformLocation(scrollProgram, 'uCamZ');
      uSheetAspectLoc = gl.getUniformLocation(scrollProgram, 'uSheetAspect');
      uScrambleLoc = gl.getUniformLocation(scrollProgram, 'uScramble');
      uRotationLoc = gl.getUniformLocation(scrollProgram, 'uRotation');
      uFlagTimeLoc = gl.getUniformLocation(scrollProgram, 'uFlagTime');
      uFlagStrengthLoc = gl.getUniformLocation(scrollProgram, 'uFlagStrength');
      uParchmentTexLoc = gl.getUniformLocation(scrollProgram, 'uParchmentTex');
      uTextTexLoc = gl.getUniformLocation(scrollProgram, 'uTextTex');
      uAbacusGlowTexLoc = gl.getUniformLocation(scrollProgram, 'uAbacusGlowTex');
      uBackColorLoc = gl.getUniformLocation(scrollProgram, 'uBackColor');
      uEmberTimeLoc = gl.getUniformLocation(scrollProgram, 'uEmberTime');
      uAbacusRevealLoc = gl.getUniformLocation(scrollProgram, 'uAbacusReveal');

      aSparkDataLoc = gl.getAttribLocation(sparkProgram, 'aSparkData');
      uSparkProjLoc = gl.getUniformLocation(sparkProgram, 'uProj');
      uSparkCamZLoc = gl.getUniformLocation(sparkProgram, 'uCamZ');
      uSparkDprLoc = gl.getUniformLocation(sparkProgram, 'uDpr');

      initTextureParams(parchmentTex, pyroSet.parchmentCanvas);
      initTextureParams(textTex, pyroSet.textCanvas);
      initTextureParams(abacusGlowTex, pyroSet.abacusGlowCanvas);

      glInitialized = true;
      bindTypingSet(pyroSet);
      resize();
      checkInitialView();
      drawFrame();
      reportReady();
      wake();
    })();

    return () => {
      disposed = true;
      wakeLoopRef.current = () => {};
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (uvBuffer) gl.deleteBuffer(uvBuffer);
      if (idxBuffer) gl.deleteBuffer(idxBuffer);
      if (sparkBuffer) gl.deleteBuffer(sparkBuffer);
      if (parchmentTex) gl.deleteTexture(parchmentTex);
      if (textTex) gl.deleteTexture(textTex);
      if (abacusGlowTex) gl.deleteTexture(abacusGlowTex);
      if (scrollProgram) gl.deleteProgram(scrollProgram);
      if (sparkProgram) gl.deleteProgram(sparkProgram);
    };
  }, [
    canInit,
    reduceMotion,
    rotation,
    sheetWidth,
    layoutKey,
    variant,
    headingScale,
    minAspectRatio,
    maxAspectRatio,
    typingDurationSec,
    gridX,
    gridY,
    canvasBleedPx,
    sparkCount,
    sparkSeedBase,
  ]);

  return (
    <div
      ref={wrapRef}
      className={`burnt-scroll-wrap ${isBanner ? 'burnt-scroll-wrap--banner' : minAspectRatio || maxAspectRatio ? 'burnt-scroll-wrap--wide' : ''} ${className}`.trim()}
    >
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
              fallbackUrl && (
                <img
                  src={fallbackUrl}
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
        {heading ? <h2 id={headingId}>{heading}</h2> : null}
        {subheading ? <p>{subheading}</p> : null}
        {bodySpecs.map((para, idx) => (
          <p key={idx}>
            {para.brandPrefix ?? ''}
            {para.text}
          </p>
        ))}
      </div>

      <div
        className={[
          'burnt-scroll-shadow',
          'transition-opacity duration-500 ease-out motion-reduce:duration-150',
          (revealed ?? (active || startTyping)) || reduceMotion ? 'opacity-80' : 'opacity-0',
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
