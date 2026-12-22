import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Reach27Logo } from './Reach27Logo';

/** Exact vector paths of the CSEA logo artwork (from Logos.tsx, viewBox="76 74 1086 650"). */
const CSEA_CLOUD_PATH =
  'M6185 8365 c-270 -36 -416 -69 -580 -129 -38 -15 -104 -38 -145 -52 -71 -25 -164 -64 -203 -85 -10 -5 -62 -33 -115 -61 -93 -49 -294 -178 -377 -242 -138 -105 -343 -295 -448 -414 -100 -113 -258 -337 -320 -452 -4 -8 -34 -60 -65 -115 l-58 -100 -204 0 c-182 0 -214 -3 -290 -23 -165 -45 -211 -66 -340 -157 -162 -115 -275 -255 -375 -470 -101 -214 -134 -344 -141 -550 -3 -85 -1 -146 5 -155 8 -11 47 -15 196 -17 226 -3 219 -6 230 118 10 127 65 327 113 413 34 62 124 176 174 221 139 125 433 208 623 176 136 -23 153 -24 232 -5 81 18 133 55 133 93 0 22 54 129 161 321 13 24 70 108 145 215 86 123 326 379 424 454 19 14 44 34 55 45 28 26 164 125 221 161 26 17 64 40 83 53 36 22 124 66 283 141 125 58 280 107 419 131 26 5 64 14 85 20 53 15 381 49 478 50 198 0 568 -67 756 -137 219 -82 539 -270 735 -432 198 -163 472 -466 579 -639 16 -26 44 -69 61 -97 56 -86 124 -233 166 -359 33 -99 41 -139 46 -226 7 -115 21 -152 83 -203 42 -36 81 -44 240 -51 80 -4 168 -14 215 -26 44 -11 88 -20 97 -20 10 0 32 -6 50 -14 18 -8 71 -26 118 -41 143 -45 209 -74 346 -154 196 -115 378 -282 497 -456 22 -33 54 -80 70 -104 30 -43 132 -260 168 -356 51 -135 99 -383 99 -510 0 -165 -50 -481 -92 -582 -42 -103 -117 -247 -153 -299 -60 -84 -187 -195 -276 -242 -83 -45 -185 -77 -274 -87 -33 -4 -63 -12 -67 -19 -12 -17 -9 -375 2 -396 9 -16 18 -18 63 -14 295 31 590 172 795 383 80 83 180 225 235 336 45 90 118 306 132 390 4 22 14 63 22 90 7 28 19 132 25 232 19 301 -4 548 -70 754 -7 19 -23 70 -37 114 -29 91 -30 93 -80 195 -135 279 -321 517 -571 733 -214 185 -528 358 -789 436 -90 27 -269 68 -368 85 -43 7 -80 16 -83 18 -3 3 -17 41 -33 85 -30 84 -45 118 -160 353 -67 137 -86 171 -183 330 -41 67 -45 73 -137 200 -236 326 -574 633 -900 818 -160 91 -191 106 -336 162 -60 23 -123 48 -140 56 -74 35 -314 86 -530 114 -217 28 -490 26 -720 -5z M7325 5090 c-385 -4 -1259 -10 -1943 -14 -1011 -6 -1249 -9 -1275 -20 -195 -83 -247 -110 -319 -171 -117 -99 -198 -221 -239 -360 -21 -70 -24 -101 -24 -245 0 -145 3 -174 23 -236 30 -93 48 -128 105 -201 93 -118 209 -194 385 -253 l90 -30 502 0 502 0 64 -30 c129 -59 197 -163 197 -299 0 -125 -67 -234 -181 -292 l-47 -24 -1470 3 -1470 4 -92 28 c-144 44 -236 96 -375 213 -105 87 -209 261 -246 407 -23 94 -23 331 1 429 63 260 250 455 552 579 123 51 134 52 610 52 288 0 453 4 466 10 18 10 19 23 19 203 0 137 -3 196 -12 205 -9 9 -127 12 -468 12 -413 0 -465 -2 -546 -19 -417 -90 -730 -314 -923 -662 -102 -184 -157 -507 -133 -785 11 -133 33 -234 77 -355 32 -90 44 -112 118 -222 140 -207 315 -337 632 -466 28 -11 88 -30 135 -43 l85 -23 1560 0 1560 0 62 22 c337 122 523 387 523 749 0 273 -118 483 -340 608 -104 58 -141 73 -250 98 -77 17 -131 19 -560 21 l-475 3 -50 24 c-65 31 -145 107 -176 167 -35 70 -33 186 4 260 33 64 118 150 173 173 45 20 25 19 2524 41 1376 11 1379 12 1391 30 5 8 9 98 9 201 0 156 -3 189 -16 202 -8 9 -21 15 -27 14 -7 -1 -327 -5 -712 -8z M8478 5054 c-15 -8 -32 -23 -38 -34 -7 -13 -7 -384 0 -1207 l10 -1187 22 -23 c24 -26 42 -28 75 -10 12 7 130 119 263 250 143 143 246 237 254 234 7 -3 41 -70 76 -149 34 -78 89 -198 121 -265 32 -67 59 -126 59 -131 0 -5 9 -17 20 -27 19 -17 21 -17 72 5 29 12 103 46 165 76 62 30 117 54 123 54 17 0 130 60 130 69 0 11 -37 97 -105 246 -50 109 -135 326 -135 346 0 11 6 22 13 24 18 6 520 35 612 35 91 0 125 15 125 56 0 40 -22 64 -228 251 -108 98 -226 205 -262 238 -36 33 -155 141 -265 240 -109 99 -235 214 -279 255 -45 41 -121 111 -170 155 -49 44 -123 112 -165 150 -129 118 -344 311 -377 339 -36 29 -75 33 -116 10z M6240 4328 c-10 -4 -20 -15 -23 -25 -3 -10 -5 -249 -5 -530 0 -395 3 -515 13 -523 8 -7 314 -9 931 -8 l919 3 3 175 c1 96 0 185 -3 198 l-5 22 -704 0 c-633 0 -706 2 -721 16 -13 13 -15 37 -13 143 l3 126 710 3 c653 2 711 3 723 19 14 19 17 349 4 371 -7 9 -199 13 -911 15 -496 1 -911 -1 -921 -5z M6231 2931 c-11 -7 -13 -49 -13 -204 0 -108 3 -201 7 -207 4 -7 302 -10 925 -10 828 0 918 2 924 16 12 31 7 389 -6 402 -14 14 -1814 17 -1837 3z';

const CSEA_TRIANGLE_PATH =
  'M7063 6428 c-38 -46 -84 -103 -103 -128 -19 -25 -68 -85 -110 -135 -42 -49 -83 -100 -91 -112 -8 -12 -38 -48 -68 -81 -29 -33 -71 -85 -94 -115 -67 -87 -270 -338 -316 -391 -27 -31 -41 -56 -39 -70 l3 -21 870 -2 c479 -2 876 1 884 6 21 14 6 44 -82 155 -45 57 -101 130 -124 163 -23 32 -55 72 -71 89 -15 17 -57 69 -92 115 -90 119 -129 169 -223 289 -45 58 -93 121 -107 140 -13 19 -42 56 -64 81 -23 26 -51 58 -63 73 -12 14 -26 26 -31 26 -5 0 -41 -37 -79 -82z';

/** Clear theme-colored CSEA cloud logo with restored contour glow and masked specular sweep. */
function CseaGlowingLogo() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const cseaClipId = `csea-clip-${uid}`;
  const shineGradId = `csea-shine-${uid}`;

  return (
    <>
      <svg
        viewBox="76 74 1086 650"
        className="reach-csea-glow"
        aria-hidden="true"
        focusable="false"
      >
        <g transform="translate(0,944) scale(0.1,-0.1)">
          <path d={CSEA_CLOUD_PATH} fill="#D8402C" fillRule="evenodd" />
          <path d={CSEA_TRIANGLE_PATH} fill="#F2A93C" fillRule="evenodd" />
        </g>
      </svg>

      <svg
        viewBox="76 74 1086 650"
        className="reach-csea-svg"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id={cseaClipId}>
            <g transform="translate(0,944) scale(0.1,-0.1)">
              <path d={CSEA_CLOUD_PATH} fillRule="evenodd" />
              <path d={CSEA_TRIANGLE_PATH} fillRule="evenodd" />
            </g>
          </clipPath>
          <linearGradient id={shineGradId} x1="0%" y1="0%" x2="100%" y2="25%">
            <stop offset="20%" stopColor="#F5C84C" stopOpacity="0" />
            <stop offset="42%" stopColor="#F5C84C" stopOpacity="0.14" />
            <stop offset="50%" stopColor="#F7EFE6" stopOpacity="0.24" />
            <stop offset="58%" stopColor="#F5C84C" stopOpacity="0.14" />
            <stop offset="80%" stopColor="#F5C84C" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g transform="translate(0,944) scale(0.1,-0.1)">
          <path d={CSEA_CLOUD_PATH} fill="#F7EFE6" fillRule="evenodd" />
          <path d={CSEA_TRIANGLE_PATH} fill="#D8402C" fillRule="evenodd" />
        </g>

        <g clipPath={`url(#${cseaClipId})`} pointerEvents="none">
          <rect
            x="0"
            y="-120"
            width="240"
            height="1040"
            fill={`url(#${shineGradId})`}
            className="reach-csea-shine-rect"
          />
        </g>
      </svg>
    </>
  );
}

interface BrandBurnMorphProps {
  mode: 'csea' | 'reach';
  reduceMotion: boolean;
  wordmarkBounds: { left: number; width: number; right: number } | null;
  onBoundsChange: (bounds: { left: number; width: number; right: number }) => void;
  className?: string;
  /** Play a one-shot letter-by-letter masked ignition reveal for REACH'27 on mount (use in hero only). */
  revealLetters?: boolean;
}

/** Upgradeable burn constants (0 per-frame allocations, contained inside navbar bar) */
const CANVAS_PAD_X = 22;
const CANVAS_PAD_Y = 8;
const MAX_CANVAS_DPR = 1.5;
const BURN_DURATION_SEC = 0.94;
const TRAIL_DURATION_SEC = 0.2;
const CRUST_LAG_NORM = 0.18 / BURN_DURATION_SEC;
const CONTOUR_SAMPLES = 72;
const POLY_STRIDE = 3; // 72 / 3 = 24 vertices for low-vertex ragged clip-path
const SPARK_POOL_SIZE = 48;
const ASH_POOL_SIZE = 14;
const SMOKE_POOL_SIZE = 12;

/** Letter-by-letter reveal tuning for "REACH'27" (sum = 1.0, ~0.67s total). */
const REACH_LETTER_WEIGHTS = [0.135, 0.13, 0.145, 0.135, 0.14, 0.055, 0.13, 0.13] as const;
const REVEAL_DELAY_SEC = 0.06;
const REVEAL_CHAR_STAGGER_SEC = 0.05;
const REVEAL_CHAR_DUR_SEC = 0.26;
const REVEAL_FLASH_DUR_SEC = 0.2;
const REVEAL_BOUNDS_WAIT_MS = 80;

/** Staggered burn pockets across the logo: center-left -> right (~80ms) -> far-left (~155ms). */
const BURN_POCKETS = [
  { delayNorm: 0, xFactor: -0.12, yFactor: 0.04, reachScale: 1.05 },
  { delayNorm: 0.085, xFactor: 0.3, yFactor: -0.06, reachScale: 0.78 },
  { delayNorm: 0.165, xFactor: -0.38, yFactor: -0.02, reachScale: 0.72 },
] as const;

interface SparkParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  ttl: number;
  width: number;
  len: number;
  curlPhase: number;
  seed: number;
}

interface AshParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  ttl: number;
  size: number;
  rot: number;
  vRot: number;
  phase: number;
  useCopper: boolean;
}

interface SmokeParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  ttl: number;
  radius: number;
  useCopper: boolean;
}

type MaskedStyle = CSSStyleDeclaration & {
  WebkitMaskImage?: string;
  WebkitMaskSize?: string;
  WebkitMaskPosition?: string;
  WebkitMaskRepeat?: string;
  WebkitMaskComposite?: string;
};

function clearRevealMask(el: HTMLElement) {
  const s = el.style as MaskedStyle;
  s.maskImage = '';
  s.maskSize = '';
  s.maskPosition = '';
  s.maskRepeat = '';
  s.maskComposite = '';
  s.WebkitMaskImage = '';
  s.WebkitMaskSize = '';
  s.WebkitMaskPosition = '';
  s.WebkitMaskRepeat = '';
  s.WebkitMaskComposite = '';
}

function computeLetterEdges(
  bounds: { left: number; width: number; right: number } | null,
  stageW: number,
): number[] {
  const count = REACH_LETTER_WEIGHTS.length;
  const start = bounds ? bounds.left : 0;
  const span = bounds ? Math.max(1, bounds.width) : Math.max(1, stageW);
  const edges = new Array<number>(count + 1);
  edges[0] = 0;
  let accum = 0;
  for (let i = 0; i < count - 1; i += 1) {
    accum += REACH_LETTER_WEIGHTS[i];
    edges[i + 1] = Math.max(edges[i] + 1, Math.round(start + span * accum));
  }
  edges[count] = Math.max(edges[count - 1] + 1, Math.max(Math.ceil(start + span), stageW));
  return edges;
}

function createRadialSprite(size: number, stops: Array<[number, string]>): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext('2d');
  if (sCtx) {
    const half = size * 0.5;
    const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, size, size);
  }
  return sprite;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(216, 64, 44, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * High-FPS multi-pocket fire, scorched char, ignition flare, sparks, ash & smoke transition
 * rendered in a single unclipped Canvas2D pass paired with a 24-vertex ragged CSS clip-path.
 */
export function BrandBurnMorph({
  mode,
  reduceMotion,
  wordmarkBounds,
  onBoundsChange,
  className,
  revealLetters = false,
}: BrandBurnMorphProps) {
  const stageRef = useRef<HTMLSpanElement>(null);
  const burnCanvasRef = useRef<HTMLCanvasElement>(null);
  const cseaLayerRef = useRef<HTMLSpanElement>(null);
  const reachLayerRef = useRef<HTMLSpanElement>(null);
  const reduceAnimOutRef = useRef<Animation | null>(null);
  const reduceAnimInRef = useRef<Animation | null>(null);
  const boundsRef = useRef(wordmarkBounds);

  useEffect(() => {
    boundsRef.current = wordmarkBounds;
  }, [wordmarkBounds]);

  const [stageSize, setStageSize] = useState({ w: 220, h: 52 });
  const [settledMode, setSettledMode] = useState(mode);

  const transitionRef = useRef<{
    fromMode: 'csea' | 'reach';
    toMode: 'csea' | 'reach';
    burn: number;
    trail: number;
    layersSettled: boolean;
  }>({
    fromMode: mode,
    toMode: mode,
    burn: 1,
    trail: 1,
    layersSettled: true,
  });

  const letterRevealRef = useRef<{
    active: boolean;
    started: boolean;
    done: boolean;
    maskCleared: boolean;
    mountTime: number;
    startTime: number;
    lastSpawnIdx: number;
    flashTimes: Float64Array;
  }>({
    active: revealLetters && mode === 'reach' && !reduceMotion,
    started: false,
    done: !(revealLetters && mode === 'reach' && !reduceMotion),
    maskCleared: !(revealLetters && mode === 'reach' && !reduceMotion),
    mountTime: typeof performance !== 'undefined' ? performance.now() : 0,
    startTime: 0,
    lastSpawnIdx: -1,
    flashTimes: new Float64Array(REACH_LETTER_WEIGHTS.length),
  });

  const wakeRef = useRef<(startNew?: boolean) => void>(() => {});

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const measure = () => {
      const w = Math.max(80, Math.round(stage.clientWidth));
      const h = Math.max(36, Math.round(stage.clientHeight));
      setStageSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Prevent a single-frame flash of the full REACH'27 wordmark before the letter reveal starts.
  useLayoutEffect(() => {
    const lr = letterRevealRef.current;
    const reachLayer = reachLayerRef.current;
    const cseaLayer = cseaLayerRef.current;
    if (lr.active && !lr.started && reachLayer && cseaLayer) {
      reachLayer.style.opacity = '0';
      reachLayer.style.zIndex = '2';
      cseaLayer.style.opacity = '0';
      cseaLayer.style.zIndex = '1';
    }
  }, []);

  useLayoutEffect(() => {
    const st = transitionRef.current;
    if (mode === st.toMode) return;

    // Cancel any active hero letter reveal before switching modes.
    const lr = letterRevealRef.current;
    if (lr.active || !lr.maskCleared) {
      lr.active = false;
      lr.done = true;
      lr.maskCleared = true;
      if (reachLayerRef.current) clearRevealMask(reachLayerRef.current);
    }

    if (st.burn >= 0.999) {
      st.fromMode = st.toMode;
      st.toMode = mode;
      st.burn = 0.015;
    } else if (mode === st.fromMode) {
      st.fromMode = st.toMode;
      st.toMode = mode;
      st.burn = Math.max(0.015, Math.min(1, 1 - st.burn));
    }
    st.trail = 0;
    st.layersSettled = false;
    wakeRef.current(true);
  }, [mode]);

  useEffect(() => {
    const cseaLayer = cseaLayerRef.current;
    const reachLayer = reachLayerRef.current;
    const canvas = burnCanvasRef.current;
    if (!cseaLayer || !reachLayer || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const isMobileCanvas =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 768px)').matches
        : false;

    const rootStyles = getComputedStyle(document.documentElement);
    const charredClay = rootStyles.getPropertyValue('--color-base').trim() || '#2B1B14';
    const emberRed = rootStyles.getPropertyValue('--color-primary').trim() || '#D8402C';
    const marigold = rootStyles.getPropertyValue('--color-secondary').trim() || '#F2A93C';
    const turmeric = rootStyles.getPropertyValue('--color-accent').trim() || '#F5C84C';
    const rustCopper = rootStyles.getPropertyValue('--color-support').trim() || '#8C4A2F';
    const warmBone = rootStyles.getPropertyValue('--color-light').trim() || '#F7EFE6';

    const { w, h } = stageSize;
    const cw = w + CANVAS_PAD_X * 2;
    const ch = h + CANVAS_PAD_Y * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_CANVAS_DPR);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);

    // Pre-allocate trig lookup tables and contour vertex buffers
    const stepAngle = (Math.PI * 2) / CONTOUR_SAMPLES;
    const cosTable = new Float32Array(CONTOUR_SAMPLES);
    const sinTable = new Float32Array(CONTOUR_SAMPLES);
    for (let i = 0; i < CONTOUR_SAMPLES; i += 1) {
      const a = i * stepAngle;
      cosTable[i] = Math.cos(a);
      sinTable[i] = Math.sin(a);
    }

    const hullX = new Float32Array(CONTOUR_SAMPLES);
    const hullY = new Float32Array(CONTOUR_SAMPLES);
    const crustX = new Float32Array(CONTOUR_SAMPLES);
    const crustY = new Float32Array(CONTOUR_SAMPLES);
    const pktX = new Float32Array(CONTOUR_SAMPLES);
    const pktY = new Float32Array(CONTOUR_SAMPLES);

    const numPolyVerts = Math.floor(CONTOUR_SAMPLES / POLY_STRIDE);
    const inPolyVerts = new Array<string>(numPolyVerts);
    const invHoleVerts = new Array<string>(numPolyVerts);

    // Pre-bake offscreen radial sprites once (0 per-frame gradient allocations)
    const smokePuffChar = createRadialSprite(32, [
      [0, hexToRgba(charredClay, 0.55)],
      [0.45, hexToRgba(charredClay, 0.25)],
      [1, hexToRgba(charredClay, 0)],
    ]);
    const smokePuffCopper = createRadialSprite(32, [
      [0, hexToRgba(rustCopper, 0.48)],
      [0.5, hexToRgba(rustCopper, 0.2)],
      [1, hexToRgba(rustCopper, 0)],
    ]);
    const flashSprite = createRadialSprite(64, [
      [0, hexToRgba(warmBone, 0.95)],
      [0.24, hexToRgba(turmeric, 0.88)],
      [0.55, hexToRgba(emberRed, 0.52)],
      [1, hexToRgba(emberRed, 0)],
    ]);

    // Pre-allocated fixed particle pools
    const sparks: SparkParticle[] = Array.from({ length: SPARK_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      ttl: 0.4,
      width: 1.2,
      len: 0.04,
      curlPhase: 0,
      seed: 0,
    }));

    const ashFlakes: AshParticle[] = Array.from({ length: ASH_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      ttl: 0.65,
      size: 2,
      rot: 0,
      vRot: 0,
      phase: 0,
      useCopper: false,
    }));

    const smokePuffs: SmokeParticle[] = Array.from({ length: SMOKE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      ttl: 0.72,
      radius: 10,
      useCopper: false,
    }));

    let raf = 0;
    let alive = true;
    let last = performance.now();

    const cancelReducedWaapi = () => {
      reduceAnimOutRef.current?.cancel();
      reduceAnimInRef.current?.cancel();
      reduceAnimOutRef.current = null;
      reduceAnimInRef.current = null;
    };

    const resetParticlePools = () => {
      for (let i = 0; i < sparks.length; i += 1) sparks[i].active = false;
      for (let i = 0; i < ashFlakes.length; i += 1) ashFlakes[i].active = false;
      for (let i = 0; i < smokePuffs.length; i += 1) smokePuffs[i].active = false;
    };

    const shutdownCanvas = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.opacity = '0';
      canvas.style.visibility = 'hidden';
      resetParticlePools();
    };

    const settleLogoLayers = () => {
      const st = transitionRef.current;
      const activeLayer = st.toMode === 'csea' ? cseaLayer : reachLayer;
      const hiddenLayer = st.toMode === 'csea' ? reachLayer : cseaLayer;

      cancelReducedWaapi();
      clearRevealMask(reachLayer);
      activeLayer.style.zIndex = '2';
      activeLayer.style.opacity = '1';
      activeLayer.style.clipPath = '';
      activeLayer.style.transform = '';

      hiddenLayer.style.zIndex = '1';
      hiddenLayer.style.opacity = '0';
      hiddenLayer.style.clipPath = '';
      hiddenLayer.style.transform = '';

      st.layersSettled = true;
      setSettledMode(st.toMode);
    };

    const drawSparkPool = (timeSec: number, trailFade: number) => {
      ctx.lineCap = 'butt';
      for (let i = 0; i < sparks.length; i += 1) {
        const sp = sparks[i];
        if (!sp.active) continue;
        const life = sp.age / sp.ttl;
        const crackle = 0.55 + 0.45 * Math.sin(timeSec * 58 + sp.seed);
        const alpha = Math.max(0, (1 - Math.pow(life, 1.35)) * crackle * trailFade);
        if (alpha <= 0.01) continue;

        const tailX = sp.x - sp.vx * sp.len;
        const tailY = sp.y - sp.vy * sp.len;
        const midX = (tailX + sp.x) * 0.5;
        const midY = (tailY + sp.y) * 0.5;

        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = life < 0.48 ? turmeric : marigold;
        ctx.lineWidth = Math.max(0.7, sp.width * (1 - life * 0.35));
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(midX, midY);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = warmBone;
        ctx.lineWidth = Math.max(0.65, sp.width * (1 - life * 0.2));
        ctx.beginPath();
        ctx.moveTo(midX, midY);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
      }
    };

    const spawnLetterSparks = (centerX: number, centerY: number, count: number) => {
      let spawned = 0;
      for (let i = 0; i < sparks.length && spawned < count; i += 1) {
        const sp = sparks[i];
        if (sp.active) continue;
        sp.active = true;
        sp.x = CANVAS_PAD_X + centerX + (Math.random() - 0.5) * 14;
        sp.y = Math.max(4, Math.min(ch - 4, CANVAS_PAD_Y + centerY + (Math.random() - 0.5) * 10));
        sp.vx = (Math.random() - 0.5) * 44;
        sp.vy = -24 - Math.random() * 42;
        sp.age = 0;
        sp.ttl = 0.22 + Math.random() * 0.24;
        sp.width = 0.9 + Math.random() * 1.1;
        sp.len = 0.03 + Math.random() * 0.03;
        sp.curlPhase = Math.random() * Math.PI * 2;
        sp.seed = Math.random() * Math.PI * 2;
        spawned += 1;
      }
    };

    const drawLetterReveal = (now: number, dt: number, timeSec: number): boolean => {
      const lr = letterRevealRef.current;

      if (!lr.started) {
        cseaLayer.style.opacity = '0';
        cseaLayer.style.zIndex = '1';
        reachLayer.style.opacity = '0';
        reachLayer.style.zIndex = '2';

        if (!boundsRef.current && now - lr.mountTime < REVEAL_BOUNDS_WAIT_MS) {
          return true;
        }
        lr.started = true;
        lr.startTime = now;
      }

      const elapsed = (now - lr.startTime) / 1000;
      const edges = computeLetterEdges(boundsRef.current, w);
      const count = REACH_LETTER_WEIGHTS.length;
      const totalDur = REVEAL_DELAY_SEC + (count - 1) * REVEAL_CHAR_STAGGER_SEC + REVEAL_CHAR_DUR_SEC;
      const allLettersFinished = elapsed >= totalDur;

      if (!allLettersFinished) {
        const feather = Math.max(12, Math.round(h * 0.16));
        const tileH = h + feather + 24;
        const grad = `linear-gradient(to bottom, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 1) ${feather}px, rgba(0, 0, 0, 1) 100%)`;

        const images: string[] = [];
        const sizes: string[] = [];
        const positions: string[] = [];
        const repeats: string[] = [];

        for (let i = 0; i < count; i += 1) {
          const triggerAt = REVEAL_DELAY_SEC + i * REVEAL_CHAR_STAGGER_SEC;
          const raw = (elapsed - triggerAt) / REVEAL_CHAR_DUR_SEC;
          const lp = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
          if (lp <= 0) continue;

          const eased = 1 - Math.pow(1 - lp, 3);
          const posY = Math.round(h + 4 - eased * (h + feather + 8));
          const sliceW = Math.max(1, edges[i + 1] - edges[i]);

          images.push(grad);
          sizes.push(`${sliceW}px ${tileH}px`);
          positions.push(`${edges[i]}px ${posY}px`);
          repeats.push('no-repeat');
        }

        if (images.length === 0) {
          reachLayer.style.opacity = '0';
        } else {
          const s = reachLayer.style as MaskedStyle;
          const imgVal = images.join(', ');
          const sizeVal = sizes.join(', ');
          const posVal = positions.join(', ');
          const repVal = repeats.join(', ');
          s.maskImage = imgVal;
          s.maskSize = sizeVal;
          s.maskPosition = posVal;
          s.maskRepeat = repVal;
          s.maskComposite = 'add';
          s.WebkitMaskImage = imgVal;
          s.WebkitMaskSize = sizeVal;
          s.WebkitMaskPosition = posVal;
          s.WebkitMaskRepeat = repVal;
          s.WebkitMaskComposite = 'source-over';
          reachLayer.style.opacity = '1';
        }
        reachLayer.style.zIndex = '2';
        reachLayer.style.clipPath = '';
        cseaLayer.style.opacity = '0';
        cseaLayer.style.zIndex = '1';
      } else if (!lr.maskCleared) {
        clearRevealMask(reachLayer);
        lr.maskCleared = true;
        reachLayer.style.opacity = '1';
        reachLayer.style.zIndex = '2';
        cseaLayer.style.opacity = '0';
        cseaLayer.style.zIndex = '1';
      }

      // Subtle per-letter ignition flash and sparks (desktop only)
      let hasActiveFx = false;
      if (!isMobileCanvas) {
        const cy = h * 0.56;
        for (let i = 0; i < count; i += 1) {
          const triggerAt = REVEAL_DELAY_SEC + i * REVEAL_CHAR_STAGGER_SEC;
          if (elapsed >= triggerAt && i > lr.lastSpawnIdx) {
            lr.lastSpawnIdx = i;
            lr.flashTimes[i] = now;
            spawnLetterSparks((edges[i] + edges[i + 1]) * 0.5, cy, 3);
          }
        }

        for (let i = 0; i < sparks.length; i += 1) {
          const sp = sparks[i];
          if (!sp.active) continue;
          sp.age += dt;
          sp.vx = sp.vx * Math.pow(0.45, dt) + Math.sin(timeSec * 14 + sp.curlPhase) * 55 * dt;
          sp.vy = sp.vy * Math.pow(0.55, dt) - 48 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          if (sp.age >= sp.ttl || sp.y < 1 || sp.y > ch - 1) {
            sp.active = false;
            continue;
          }
          hasActiveFx = true;
        }

        for (let i = 0; i < count; i += 1) {
          const ft = lr.flashTimes[i];
          if (ft <= 0) continue;
          const age = (now - ft) / 1000;
          if (age >= 0 && age < REVEAL_FLASH_DUR_SEC) {
            hasActiveFx = true;
          }
        }

        if (hasActiveFx) {
          canvas.style.visibility = 'visible';
          canvas.style.opacity = '1';
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cw, ch);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          const baseFlashR = Math.min(34, Math.max(14, h * 0.34));
          for (let i = 0; i < count; i += 1) {
            const ft = lr.flashTimes[i];
            if (ft <= 0) continue;
            const age = (now - ft) / 1000;
            if (age < 0 || age >= REVEAL_FLASH_DUR_SEC) continue;
            const phase = age / REVEAL_FLASH_DUR_SEC;
            const alpha = Math.sin(phase * Math.PI) * 0.58;
            const rad = baseFlashR * (0.65 + phase * 0.65);
            const fx = CANVAS_PAD_X + (edges[i] + edges[i + 1]) * 0.5;
            const fy = CANVAS_PAD_Y + cy;
            ctx.globalAlpha = alpha;
            ctx.drawImage(flashSprite, fx - rad, fy - rad * 0.72, rad * 2, rad * 1.44);
          }

          drawSparkPool(timeSec, 1);
          ctx.restore();
        } else {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          canvas.style.opacity = '0';
          canvas.style.visibility = 'hidden';
        }
      }

      return !allLettersFinished || hasActiveFx;
    };

    const computeMergedHull = (
      pNorm: number,
      timeSec: number,
      cx: number,
      cy: number,
      visW: number,
      outX: Float32Array,
      outY: Float32Array,
      jitterScale: number,
    ) => {
      const clampedP = Math.max(0, Math.min(1, pNorm));
      const p0u = Math.max(
        0,
        Math.min(1, (clampedP - BURN_POCKETS[0].delayNorm) / (1 - BURN_POCKETS[0].delayNorm)),
      );
      const p1u = Math.max(
        0,
        Math.min(1, (clampedP - BURN_POCKETS[1].delayNorm) / (1 - BURN_POCKETS[1].delayNorm)),
      );
      const p2u = Math.max(
        0,
        Math.min(1, (clampedP - BURN_POCKETS[2].delayNorm) / (1 - BURN_POCKETS[2].delayNorm)),
      );

      const e0 = 1 - Math.pow(1 - p0u, 2.2);
      const e1 = 1 - Math.pow(1 - p1u, 2.2);
      const e2 = 1 - Math.pow(1 - p2u, 2.2);

      const baseReachX = Math.max(cx, w - cx) + 26;
      const baseReachY = Math.max(cy, h - cy) + 8;
      const ox0 = visW * BURN_POCKETS[0].xFactor;
      const oy0 = h * BURN_POCKETS[0].yFactor;
      const ox1 = visW * BURN_POCKETS[1].xFactor;
      const oy1 = h * BURN_POCKETS[1].yFactor;
      const ox2 = visW * BURN_POCKETS[2].xFactor;
      const oy2 = h * BURN_POCKETS[2].yFactor;

      const rx0 = Math.max(2, e0 * (baseReachX * BURN_POCKETS[0].reachScale));
      const ry0 = Math.max(2, e0 * (baseReachY * BURN_POCKETS[0].reachScale));
      const rx1 = Math.max(0, e1 * (baseReachX * BURN_POCKETS[1].reachScale));
      const ry1 = Math.max(0, e1 * (baseReachY * BURN_POCKETS[1].reachScale));
      const rx2 = Math.max(0, e2 * (baseReachX * BURN_POCKETS[2].reachScale));
      const ry2 = Math.max(0, e2 * (baseReachY * BURN_POCKETS[2].reachScale));

      const ampX = (9.5 + 5.5 * (1 - clampedP)) * jitterScale;
      const ampY = (4.5 + 2.5 * (1 - clampedP)) * jitterScale;
      const flameEnv = Math.sin(clampedP * Math.PI);
      const minY = -CANVAS_PAD_Y + 4;
      const maxY = h + CANVAS_PAD_Y - 4;

      for (let i = 0; i < CONTOUR_SAMPLES; i += 1) {
        const theta = i * stepAngle;
        const cs = cosTable[i];
        const sn = sinTable[i];

        const hWave =
          Math.sin(theta * 5 + timeSec * 13.5) * 0.46 +
          Math.cos(theta * 9 - timeSec * 19.5 + 1.4) * 0.34 +
          Math.sin(theta * 15 + timeSec * 27.0 + 0.7) * 0.2;

        const proj0 = ox0 * cs + oy0 * sn;
        const ell0 = (rx0 * ry0) / Math.max(1, Math.hypot(ry0 * cs, rx0 * sn));
        let dist = Math.max(2, proj0 + ell0);

        if (rx1 > 1) {
          const proj1 = ox1 * cs + oy1 * sn;
          const ell1 = (rx1 * ry1) / Math.max(1, Math.hypot(ry1 * cs, rx1 * sn));
          const w1 = Math.min(1, p1u * 2.4);
          const candidate1 = Math.max(0, (proj1 + ell1) * w1);
          if (candidate1 > dist) dist = candidate1;
        }

        if (rx2 > 1) {
          const proj2 = ox2 * cs + oy2 * sn;
          const ell2 = (rx2 * ry2) / Math.max(1, Math.hypot(ry2 * cs, rx2 * sn));
          const w2 = Math.min(1, p2u * 2.4);
          const candidate2 = Math.max(0, (proj2 + ell2) * w2);
          if (candidate2 > dist) dist = candidate2;
        }

        const upWeight = sn < 0 ? -sn : 0;
        const upLick = upWeight * (4.2 + 3.4 * (0.5 + 0.5 * hWave)) * flameEnv * jitterScale;

        const vx = cx + cs * Math.max(2, dist + hWave * ampX);
        const vy = Math.max(
          minY,
          Math.min(maxY, cy + sn * Math.max(2, dist + hWave * ampY) - upLick),
        );
        outX[i] = vx;
        outY[i] = vy;
      }
    };

    const computePocketContour = (
      pocketIdx: number,
      pU: number,
      timeSec: number,
      cx: number,
      cy: number,
      visW: number,
    ) => {
      const cfg = BURN_POCKETS[pocketIdx];
      const e = 1 - Math.pow(1 - pU, 2.2);
      const px = cx + visW * cfg.xFactor;
      const py = cy + h * cfg.yFactor;
      const rx = Math.max(2, e * ((w * 0.34 + 14) * cfg.reachScale));
      const ry = Math.max(2, e * ((h * 0.42 + 6) * cfg.reachScale));
      const ampX = 6.0 + 4.0 * (1 - pU);
      const ampY = 3.5 + 2.5 * (1 - pU);
      const minY = -CANVAS_PAD_Y + 4;
      const maxY = h + CANVAS_PAD_Y - 4;

      for (let i = 0; i < CONTOUR_SAMPLES; i += 1) {
        const theta = i * stepAngle;
        const sn = sinTable[i];
        const wave =
          Math.sin(theta * 5 + timeSec * 14 + pocketIdx * 1.9) * 0.5 +
          Math.cos(theta * 11 - timeSec * 21 + pocketIdx) * 0.32 +
          Math.sin(theta * 17 + timeSec * 29) * 0.18;
        const upBias = sn < 0 ? -sn * (3.0 + 2.5 * (0.5 + 0.5 * wave)) : 0;
        pktX[i] = px + cosTable[i] * Math.max(1, rx + wave * ampX);
        pktY[i] = Math.max(
          minY,
          Math.min(maxY, py + sn * Math.max(1, ry + wave * ampY) - upBias),
        );
      }
    };

    const strokeBufferPath = (
      bufX: Float32Array,
      bufY: Float32Array,
      offsetScale: number,
      centerX: number,
      centerY: number,
      upLift: number,
    ) => {
      ctx.beginPath();
      for (let i = 0; i < CONTOUR_SAMPLES; i += 1) {
        const vx = CANVAS_PAD_X + centerX + (bufX[i] - centerX) * offsetScale;
        const rawVy =
          CANVAS_PAD_Y +
          centerY +
          (bufY[i] - centerY) * offsetScale -
          (sinTable[i] < 0 ? -sinTable[i] * upLift : 0);
        const vy = Math.max(3, Math.min(ch - 3, rawVy));
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.stroke();
    };

    const spawnCrestParticles = (
      dt: number,
      timeSec: number,
      cx: number,
      cy: number,
    ) => {
      let sparkBudget = Math.min(4, Math.ceil(dt * 110));
      for (let i = 0; i < sparks.length && sparkBudget > 0; i += 1) {
        const sp = sparks[i];
        if (sp.active) continue;
        const idx = Math.floor(Math.random() * CONTOUR_SAMPLES);
        const crestWave = Math.sin(idx * stepAngle * 5 + timeSec * 13.5);
        if (crestWave < -0.15 && Math.random() < 0.65) continue;

        const sx = CANVAS_PAD_X + hullX[idx];
        const sy = Math.max(4, Math.min(ch - 4, CANVAS_PAD_Y + hullY[idx]));
        const dx = hullX[idx] - cx;
        const dy = hullY[idx] - cy;
        const norm = Math.max(1, Math.hypot(dx, dy));
        const outVx = (dx / norm) * (24 + Math.random() * 54);
        const outVy = (dy / norm) * (8 + Math.random() * 14);

        sp.active = true;
        sp.x = sx + (Math.random() - 0.5) * 4;
        sp.y = sy + (Math.random() - 0.5) * 3;
        sp.vx = outVx + (Math.random() - 0.5) * 26;
        sp.vy = outVy - 16 - Math.random() * 28;
        sp.age = 0;
        sp.ttl = 0.2 + Math.random() * 0.28;
        sp.width = 0.85 + Math.random() * 1.0;
        sp.len = 0.028 + Math.random() * 0.035;
        sp.curlPhase = Math.random() * Math.PI * 2;
        sp.seed = Math.random() * Math.PI * 2;
        sparkBudget -= 1;
      }

      if (Math.random() < dt * 26) {
        for (let i = 0; i < ashFlakes.length; i += 1) {
          const ash = ashFlakes[i];
          if (ash.active) continue;
          const idx = Math.floor(Math.random() * CONTOUR_SAMPLES);
          ash.active = true;
          ash.x = CANVAS_PAD_X + hullX[idx] + (Math.random() - 0.5) * 6;
          ash.y = Math.max(5, Math.min(ch - 5, CANVAS_PAD_Y + hullY[idx] + (Math.random() - 0.5) * 3));
          ash.vx = (Math.random() - 0.5) * 24;
          ash.vy = -10 - Math.random() * 18;
          ash.age = 0;
          ash.ttl = 0.3 + Math.random() * 0.28;
          ash.size = 1.4 + Math.random() * 1.8;
          ash.rot = Math.random() * Math.PI;
          ash.vRot = (Math.random() - 0.5) * 8;
          ash.phase = Math.random() * Math.PI * 2;
          ash.useCopper = Math.random() < 0.45;
          break;
        }
      }

      if (Math.random() < dt * 22) {
        for (let i = 0; i < smokePuffs.length; i += 1) {
          const sm = smokePuffs[i];
          if (sm.active) continue;
          const idx = Math.floor(Math.random() * CONTOUR_SAMPLES);
          sm.active = true;
          sm.x = CANVAS_PAD_X + hullX[idx] + (Math.random() - 0.5) * 6;
          sm.y = Math.max(6, Math.min(ch - 6, CANVAS_PAD_Y + hullY[idx] - 1));
          sm.vx = (Math.random() - 0.5) * 16;
          sm.vy = -8 - Math.random() * 12;
          sm.age = 0;
          sm.ttl = 0.34 + Math.random() * 0.26;
          sm.radius = 5 + Math.random() * 4.5;
          sm.useCopper = Math.random() < 0.55;
          break;
        }
      }
    };

    const drawFrame = (dt: number, timeSec: number) => {
      const st = transitionRef.current;

      if (reduceMotion) {
        shutdownCanvas();
        return;
      }

      const b = boundsRef.current;
      const cx = b ? (b.left + b.right) / 2 : w / 2;
      const cy = h * 0.5;
      const visW = b ? b.width : w * 0.85;
      const burning = st.burn < 1 && st.fromMode !== st.toMode;
      const trailFade =
        burning ? 1 : Math.max(0, 1 - Math.max(0, st.trail - 0.35) / 0.65);

      if (burning) {
        const p = st.burn;
        computeMergedHull(p, timeSec, cx, cy, visW, hullX, hullY, 1);

        const lagP = Math.max(0, p - CRUST_LAG_NORM);
        if (lagP > 0.01) {
          computeMergedHull(lagP, timeSec - 0.12, cx, cy, visW, crustX, crustY, 0.72);
        }

        const outLayer = st.fromMode === 'csea' ? cseaLayer : reachLayer;
        const inLayer = st.toMode === 'csea' ? cseaLayer : reachLayer;
        outLayer.style.zIndex = '1';
        inLayer.style.zIndex = '2';

        for (let k = 0; k < numPolyVerts; k += 1) {
          const vi = k * POLY_STRIDE;
          inPolyVerts[k] = `${hullX[vi].toFixed(1)}px ${hullY[vi].toFixed(1)}px`;
          const invIdx = (numPolyVerts - 1 - k) * POLY_STRIDE;
          invHoleVerts[k] = `${hullX[invIdx].toFixed(1)}px ${hullY[invIdx].toFixed(1)}px`;
        }

        const inClip = `polygon(${inPolyVerts.join(',')})`;
        const invClip = `polygon(evenodd, -24px -10px, ${(w + 24).toFixed(0)}px -10px, ${(w + 24).toFixed(0)}px ${(h + 10).toFixed(0)}px, -24px ${(h + 10).toFixed(0)}px, -24px -10px, ${invHoleVerts.join(',')})`;

        inLayer.style.clipPath = inClip;
        inLayer.style.opacity = `${Math.min(1, 0.45 + p * 1.4).toFixed(3)}`;

        outLayer.style.clipPath = invClip;
        outLayer.style.opacity = `${Math.max(0, 1 - Math.pow(p, 2.3)).toFixed(3)}`;

        spawnCrestParticles(dt, timeSec, cx, cy);
      }

      let hasActiveParticles = false;
      for (let i = 0; i < sparks.length; i += 1) {
        const sp = sparks[i];
        if (!sp.active) continue;
        sp.age += dt;
        sp.vx = sp.vx * Math.pow(0.45, dt) + Math.sin(timeSec * 14 + sp.curlPhase) * 65 * dt;
        sp.vy = sp.vy * Math.pow(0.55, dt) - 55 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.age >= sp.ttl || sp.y < 1 || sp.y > ch - 1) {
          sp.active = false;
          continue;
        }
        hasActiveParticles = true;
      }

      for (let i = 0; i < ashFlakes.length; i += 1) {
        const ash = ashFlakes[i];
        if (!ash.active) continue;
        ash.age += dt;
        ash.vx = ash.vx * Math.pow(0.6, dt) + Math.cos(timeSec * 6 + ash.phase) * 30 * dt;
        ash.vy = ash.vy * Math.pow(0.75, dt) - 12 * dt;
        ash.x += ash.vx * dt;
        ash.y += ash.vy * dt;
        ash.rot += ash.vRot * dt;
        if (ash.age >= ash.ttl || ash.y < 2 || ash.y > ch - 2) {
          ash.active = false;
          continue;
        }
        hasActiveParticles = true;
      }

      for (let i = 0; i < smokePuffs.length; i += 1) {
        const sm = smokePuffs[i];
        if (!sm.active) continue;
        sm.age += dt;
        sm.x += sm.vx * dt;
        sm.y += sm.vy * dt;
        if (sm.age >= sm.ttl || sm.y < 3 || sm.y > ch - 3) {
          sm.active = false;
          continue;
        }
        hasActiveParticles = true;
      }

      if (!burning && (!hasActiveParticles || st.trail >= 1)) {
        shutdownCanvas();
        return;
      }

      canvas.style.visibility = 'visible';
      canvas.style.opacity = trailFade.toFixed(3);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // PASS 1: source-over (smoke wisps -> thick char/ash front -> charred ash flakes)
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      for (let i = 0; i < smokePuffs.length; i += 1) {
        const sm = smokePuffs[i];
        if (!sm.active) continue;
        const life = sm.age / sm.ttl;
        const rad = sm.radius * (0.75 + life * 0.9);
        ctx.globalAlpha = Math.sin(life * Math.PI) * 0.34 * trailFade;
        ctx.drawImage(
          sm.useCopper ? smokePuffCopper : smokePuffChar,
          sm.x - rad,
          sm.y - rad,
          rad * 2,
          rad * 2,
        );
      }

      if (burning) {
        const p = st.burn;
        const charEnv = Math.sin(p * Math.PI) * (p > 0.84 ? Math.max(0, 1 - (p - 0.84) / 0.16) : 1);

        for (let k = 1; k < BURN_POCKETS.length; k += 1) {
          const u = Math.max(
            0,
            Math.min(1, (p - BURN_POCKETS[k].delayNorm) / (1 - BURN_POCKETS[k].delayNorm)),
          );
          if (u > 0.01 && u < 0.34) {
            const pAlpha = Math.min(1, u * 5) * (1 - u / 0.34);
            computePocketContour(k, u, timeSec, cx, cy, visW);
            const pcx = cx + visW * BURN_POCKETS[k].xFactor;
            const pcy = cy + h * BURN_POCKETS[k].yFactor;
            ctx.globalAlpha = 0.82 * pAlpha;
            ctx.strokeStyle = charredClay;
            ctx.lineWidth = 14;
            strokeBufferPath(pktX, pktY, 1.07, pcx, pcy, 2);
            ctx.globalAlpha = 0.56 * pAlpha;
            ctx.strokeStyle = rustCopper;
            ctx.lineWidth = 9;
            strokeBufferPath(pktX, pktY, 1.04, pcx, pcy, 1);
          }
        }

        ctx.globalAlpha = 0.88 * charEnv;
        ctx.strokeStyle = charredClay;
        ctx.lineWidth = 14;
        strokeBufferPath(hullX, hullY, 1.06, cx, cy, 2);

        ctx.globalAlpha = 0.68 * charEnv;
        ctx.strokeStyle = rustCopper;
        ctx.lineWidth = 9.5;
        strokeBufferPath(hullX, hullY, 1.04, cx, cy, 1.5);
      }

      for (let i = 0; i < ashFlakes.length; i += 1) {
        const ash = ashFlakes[i];
        if (!ash.active) continue;
        const life = ash.age / ash.ttl;
        ctx.globalAlpha = (1 - Math.pow(life, 1.5)) * 0.82 * trailFade;
        ctx.fillStyle = ash.useCopper ? rustCopper : charredClay;
        ctx.save();
        ctx.translate(ash.x, ash.y);
        ctx.rotate(ash.rot);
        const s = ash.size;
        ctx.fillRect(-s * 0.5, -s * 0.35, s, s * 0.7);
        ctx.restore();
      }
      ctx.restore();

      // PASS 2: lighter (ignition flash -> bloom -> upward flames -> cooling crust -> sparks)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (burning) {
        const p = st.burn;
        const flameEnv =
          Math.sin(p * Math.PI) *
          (p > 0.82 ? Math.max(0, 1 - (p - 0.82) / 0.18) : 1);

        if (p >= 0.03 && p <= 0.24) {
          const flashPhase = Math.max(0, Math.min(1, (p - 0.03) / 0.21));
          const flashAlpha = Math.sin(flashPhase * Math.PI);
          const flashRadius = 14 + flashPhase * 22;
          const fx = CANVAS_PAD_X + cx + visW * BURN_POCKETS[0].xFactor;
          const fy = CANVAS_PAD_Y + cy + h * BURN_POCKETS[0].yFactor;
          ctx.globalAlpha = 0.92 * flashAlpha;
          ctx.drawImage(
            flashSprite,
            fx - flashRadius,
            fy - flashRadius * 0.72,
            flashRadius * 2,
            flashRadius * 1.44,
          );
        }

        for (let k = 1; k < BURN_POCKETS.length; k += 1) {
          const u = Math.max(
            0,
            Math.min(1, (p - BURN_POCKETS[k].delayNorm) / (1 - BURN_POCKETS[k].delayNorm)),
          );
          if (u > 0.01 && u < 0.34) {
            const pAlpha = Math.sin((u / 0.34) * Math.PI);
            computePocketContour(k, u, timeSec, cx, cy, visW);
            const pcx = cx + visW * BURN_POCKETS[k].xFactor;
            const pcy = cy + h * BURN_POCKETS[k].yFactor;
            ctx.globalAlpha = 0.32 * pAlpha;
            ctx.strokeStyle = emberRed;
            ctx.lineWidth = 11;
            strokeBufferPath(pktX, pktY, 1.01, pcx, pcy, 2.5);
            ctx.globalAlpha = 0.76 * pAlpha;
            ctx.strokeStyle = marigold;
            ctx.lineWidth = 4.5;
            strokeBufferPath(pktX, pktY, 1, pcx, pcy, 2);
            ctx.globalAlpha = 0.85 * pAlpha;
            ctx.strokeStyle = warmBone;
            ctx.lineWidth = 1.5;
            strokeBufferPath(pktX, pktY, 0.99, pcx, pcy, 1.5);
          }
        }

        ctx.globalAlpha = 0.28 * flameEnv;
        ctx.strokeStyle = emberRed;
        ctx.lineWidth = 16;
        strokeBufferPath(hullX, hullY, 1.02, cx, cy, 3);

        ctx.globalAlpha = 0.38 * flameEnv;
        ctx.strokeStyle = marigold;
        ctx.lineWidth = 10.5;
        strokeBufferPath(hullX, hullY, 1.0, cx, cy, 2.5);

        ctx.globalAlpha = 0.78 * flameEnv;
        ctx.strokeStyle = emberRed;
        ctx.lineWidth = 7.5;
        strokeBufferPath(hullX, hullY, 1.01, cx, cy, 2.2);

        ctx.globalAlpha = 0.9 * flameEnv;
        ctx.strokeStyle = marigold;
        ctx.lineWidth = 4.8;
        strokeBufferPath(hullX, hullY, 1.0, cx, cy, 1.8);

        ctx.globalAlpha = 0.95 * flameEnv;
        ctx.strokeStyle = turmeric;
        ctx.lineWidth = 2.6;
        strokeBufferPath(hullX, hullY, 0.992, cx, cy, 1.4);

        ctx.globalAlpha = 0.96 * flameEnv;
        ctx.strokeStyle = warmBone;
        ctx.lineWidth = 1.4;
        strokeBufferPath(hullX, hullY, 0.986, cx, cy, 1);

        const lagP = Math.max(0, p - CRUST_LAG_NORM);
        if (lagP > 0.01) {
          const crustEnv = Math.sin(lagP * Math.PI) * 0.62;
          ctx.globalAlpha = crustEnv;
          ctx.strokeStyle = emberRed;
          ctx.lineWidth = 5.5;
          strokeBufferPath(crustX, crustY, 0.99, cx, cy, 1);

          ctx.globalAlpha = crustEnv * 0.78;
          ctx.strokeStyle = rustCopper;
          ctx.lineWidth = 3.2;
          strokeBufferPath(crustX, crustY, 0.98, cx, cy, 0.5);
        }
      }

      drawSparkPool(timeSec, trailFade);
      ctx.restore();
    };

    const startReducedCrossfade = () => {
      const st = transitionRef.current;
      const outLayer = st.fromMode === 'csea' ? cseaLayer : reachLayer;
      const inLayer = st.toMode === 'csea' ? cseaLayer : reachLayer;
      const remainingMs = Math.max(80, Math.round((1 - st.burn) * BURN_DURATION_SEC * 1000));

      cancelReducedWaapi();
      outLayer.style.zIndex = '1';
      inLayer.style.zIndex = '2';

      if (typeof outLayer.animate === 'function' && typeof inLayer.animate === 'function') {
        reduceAnimOutRef.current = outLayer.animate(
          [{ opacity: 1 - st.burn }, { opacity: 0 }],
          { duration: remainingMs, easing: 'ease-out', fill: 'forwards' },
        );
        reduceAnimInRef.current = inLayer.animate(
          [{ opacity: st.burn }, { opacity: 1 }],
          { duration: remainingMs, easing: 'ease-out', fill: 'forwards' },
        );
      }
      shutdownCanvas();
    };

    const step = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.033, Math.max(0.004, (now - last) / 1000));
      last = now;
      const timeSec = now / 1000;
      const st = transitionRef.current;
      const lr = letterRevealRef.current;

      if (reduceMotion) {
        lr.active = false;
        lr.done = true;
        lr.maskCleared = true;
        st.burn = 1;
        st.trail = 1;
        settleLogoLayers();
        shutdownCanvas();
        return;
      }

      if (lr.active) {
        const keepGoing = drawLetterReveal(now, dt, timeSec);
        if (keepGoing) {
          raf = requestAnimationFrame(step);
        } else {
          lr.active = false;
          lr.done = true;
          if (!lr.maskCleared) {
            clearRevealMask(reachLayer);
            lr.maskCleared = true;
          }
          settleLogoLayers();
          shutdownCanvas();
        }
        return;
      }

      if (st.burn < 1) {
        st.burn = Math.min(1, st.burn + dt / BURN_DURATION_SEC);
        if (st.burn >= 1 && !st.layersSettled) {
          settleLogoLayers();
        }
        drawFrame(dt, timeSec);
        raf = requestAnimationFrame(step);
      } else if (st.trail < 1) {
        if (!st.layersSettled) {
          settleLogoLayers();
        }
        st.trail = Math.min(1, st.trail + dt / TRAIL_DURATION_SEC);
        drawFrame(dt, timeSec);
        if (st.trail < 1) {
          raf = requestAnimationFrame(step);
        } else {
          shutdownCanvas();
        }
      } else {
        settleLogoLayers();
        shutdownCanvas();
      }
    };

    const wake = (startNew = false) => {
      if (!alive) return;
      const st = transitionRef.current;
      const lr = letterRevealRef.current;

      if (reduceMotion) {
        lr.active = false;
        lr.done = true;
        lr.maskCleared = true;
        clearRevealMask(reachLayer);
        if (startNew || st.burn < 1) startReducedCrossfade();
        if (!raf && st.burn < 1) {
          last = performance.now();
          raf = requestAnimationFrame(step);
        }
        return;
      }

      if (lr.active && !lr.done) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(step);
        }
        return;
      }

      drawFrame(0.016, performance.now() / 1000);
      if (!raf && (st.burn < 1 || st.trail < 1)) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    wakeRef.current = wake;

    const st = transitionRef.current;
    const lr = letterRevealRef.current;

    if (lr.active && !lr.done && !reduceMotion) {
      wake(false);
    } else if (st.burn >= 1 && st.trail >= 1) {
      if (reduceMotion && lr.active) {
        lr.active = false;
        lr.done = true;
        lr.maskCleared = true;
      }
      settleLogoLayers();
      shutdownCanvas();
    } else {
      wake(false);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      raf = 0;
      cancelReducedWaapi();
      shutdownCanvas();
      wakeRef.current = () => {};
    };
  }, [reduceMotion, stageSize, revealLetters]);

  const tightBrandWidth = wordmarkBounds ? `${Math.ceil(wordmarkBounds.right + 1)}px` : undefined;

  const cseaCenterStyle = wordmarkBounds
    ? {
        width: tightBrandWidth,
        paddingLeft: `${Math.max(0, wordmarkBounds.left).toFixed(1)}px`,
      }
    : undefined;

  return (
    <span
      ref={stageRef}
      className={`reach-brand-stage ${className || ''}`}
      style={tightBrandWidth ? { width: tightBrandWidth } : undefined}
      data-target-mode={mode}
    >
      {/* Layer 1: Clear theme-colored CSEA Cloud Logo centered over REACH */}
      <span
        ref={cseaLayerRef}
        className="reach-brand-layer reach-brand-layer--csea"
        style={cseaCenterStyle}
      >
        <span className="reach-csea-box">
          <CseaGlowingLogo />
        </span>
      </span>

      {/* Layer 2: Single-Line REACH'27 Lava Stencil Wordmark */}
      <span ref={reachLayerRef} className="reach-brand-layer reach-brand-layer--reach">
        <span className="reach-wordmark">
          <Reach27Logo
            paused={mode === 'csea' || mode !== settledMode}
            onBoundsChange={onBoundsChange}
          />
        </span>
      </span>

      {/* Layer 3: Hardware-friendly Canvas2D fractal flame ring, hidden when settled */}
      <canvas ref={burnCanvasRef} className="reach-burn-canvas" aria-hidden="true" />
    </span>
  );
}