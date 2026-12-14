import { useEffect, useId, useRef, useState } from 'react';
import MaskedHeading from './MaskedHeading';

/** Exact vector paths of the CSEA logo artwork (from Logos.tsx, viewBox="76 74 1086 650"). */
const CSEA_CLOUD_PATH =
  'M6185 8365 c-270 -36 -416 -69 -580 -129 -38 -15 -104 -38 -145 -52 -71 -25 -164 -64 -203 -85 -10 -5 -62 -33 -115 -61 -93 -49 -294 -178 -377 -242 -138 -105 -343 -295 -448 -414 -100 -113 -258 -337 -320 -452 -4 -8 -34 -60 -65 -115 l-58 -100 -204 0 c-182 0 -214 -3 -290 -23 -165 -45 -211 -66 -340 -157 -162 -115 -275 -255 -375 -470 -101 -214 -134 -344 -141 -550 -3 -85 -1 -146 5 -155 8 -11 47 -15 196 -17 226 -3 219 -6 230 118 10 127 65 327 113 413 34 62 124 176 174 221 139 125 433 208 623 176 136 -23 153 -24 232 -5 81 18 133 55 133 93 0 22 54 129 161 321 13 24 70 108 145 215 86 123 326 379 424 454 19 14 44 34 55 45 28 26 164 125 221 161 26 17 64 40 83 53 36 22 124 66 283 141 125 58 280 107 419 131 26 5 64 14 85 20 53 15 381 49 478 50 198 0 568 -67 756 -137 219 -82 539 -270 735 -432 198 -163 472 -466 579 -639 16 -26 44 -69 61 -97 56 -86 124 -233 166 -359 33 -99 41 -139 46 -226 7 -115 21 -152 83 -203 42 -36 81 -44 240 -51 80 -4 168 -14 215 -26 44 -11 88 -20 97 -20 10 0 32 -6 50 -14 18 -8 71 -26 118 -41 143 -45 209 -74 346 -154 196 -115 378 -282 497 -456 22 -33 54 -80 70 -104 30 -43 132 -260 168 -356 51 -135 99 -383 99 -510 0 -165 -50 -481 -92 -582 -42 -103 -117 -247 -153 -299 -60 -84 -187 -195 -276 -242 -83 -45 -185 -77 -274 -87 -33 -4 -63 -12 -67 -19 -12 -17 -9 -375 2 -396 9 -16 18 -18 63 -14 295 31 590 172 795 383 80 83 180 225 235 336 45 90 118 306 132 390 4 22 14 63 22 90 7 28 19 132 25 232 19 301 -4 548 -70 754 -7 19 -23 70 -37 114 -29 91 -30 93 -80 195 -135 279 -321 517 -571 733 -214 185 -528 358 -789 436 -90 27 -269 68 -368 85 -43 7 -80 16 -83 18 -3 3 -17 41 -33 85 -30 84 -45 118 -160 353 -67 137 -86 171 -183 330 -41 67 -45 73 -137 200 -236 326 -574 633 -900 818 -160 91 -191 106 -336 162 -60 23 -123 48 -140 56 -74 35 -314 86 -530 114 -217 28 -490 26 -720 -5z M7325 5090 c-385 -4 -1259 -10 -1943 -14 -1011 -6 -1249 -9 -1275 -20 -195 -83 -247 -110 -319 -171 -117 -99 -198 -221 -239 -360 -21 -70 -24 -101 -24 -245 0 -145 3 -174 23 -236 30 -93 48 -128 105 -201 93 -118 209 -194 385 -253 l90 -30 502 0 502 0 64 -30 c129 -59 197 -163 197 -299 0 -125 -67 -234 -181 -292 l-47 -24 -1470 3 -1470 4 -92 28 c-144 44 -236 96 -375 213 -105 87 -209 261 -246 407 -23 94 -23 331 1 429 63 260 250 455 552 579 123 51 134 52 610 52 288 0 453 4 466 10 18 10 19 23 19 203 0 137 -3 196 -12 205 -9 9 -127 12 -468 12 -413 0 -465 -2 -546 -19 -417 -90 -730 -314 -923 -662 -102 -184 -157 -507 -133 -785 11 -133 33 -234 77 -355 32 -90 44 -112 118 -222 140 -207 315 -337 632 -466 28 -11 88 -30 135 -43 l85 -23 1560 0 1560 0 62 22 c337 122 523 387 523 749 0 273 -118 483 -340 608 -104 58 -141 73 -250 98 -77 17 -131 19 -560 21 l-475 3 -50 24 c-65 31 -145 107 -176 167 -35 70 -33 186 4 260 33 64 118 150 173 173 45 20 25 19 2524 41 1376 11 1379 12 1391 30 5 8 9 98 9 201 0 156 -3 189 -16 202 -8 9 -21 15 -27 14 -7 -1 -327 -5 -712 -8z M8478 5054 c-15 -8 -32 -23 -38 -34 -7 -13 -7 -384 0 -1207 l10 -1187 22 -23 c24 -26 42 -28 75 -10 12 7 130 119 263 250 143 143 246 237 254 234 7 -3 41 -70 76 -149 34 -78 89 -198 121 -265 32 -67 59 -126 59 -131 0 -5 9 -17 20 -27 19 -17 21 -17 72 5 29 12 103 46 165 76 62 30 117 54 123 54 17 0 130 60 130 69 0 11 -37 97 -105 246 -50 109 -135 326 -135 346 0 11 6 22 13 24 18 6 520 35 612 35 91 0 125 15 125 56 0 40 -22 64 -228 251 -108 98 -226 205 -262 238 -36 33 -155 141 -265 240 -109 99 -235 214 -279 255 -45 41 -121 111 -170 155 -49 44 -123 112 -165 150 -129 118 -344 311 -377 339 -36 29 -75 33 -116 10z M6240 4328 c-10 -4 -20 -15 -23 -25 -3 -10 -5 -249 -5 -530 0 -395 3 -515 13 -523 8 -7 314 -9 931 -8 l919 3 3 175 c1 96 0 185 -3 198 l-5 22 -704 0 c-633 0 -706 2 -721 16 -13 13 -15 37 -13 143 l3 126 710 3 c653 2 711 3 723 19 14 19 17 349 4 371 -7 9 -199 13 -911 15 -496 1 -911 -1 -921 -5z M6231 2931 c-11 -7 -13 -49 -13 -204 0 -108 3 -201 7 -207 4 -7 302 -10 925 -10 828 0 918 2 924 16 12 31 7 389 -6 402 -14 14 -1814 17 -1837 3z';

const CSEA_TRIANGLE_PATH =
  'M7063 6428 c-38 -46 -84 -103 -103 -128 -19 -25 -68 -85 -110 -135 -42 -49 -83 -100 -91 -112 -8 -12 -38 -48 -68 -81 -29 -33 -71 -85 -94 -115 -67 -87 -270 -338 -316 -391 -27 -31 -41 -56 -39 -70 l3 -21 870 -2 c479 -2 876 1 884 6 21 14 6 44 -82 155 -45 57 -101 130 -124 163 -23 32 -55 72 -71 89 -15 17 -57 69 -92 115 -90 119 -129 169 -223 289 -45 58 -93 121 -107 140 -13 19 -42 56 -64 81 -23 26 -51 58 -63 73 -12 14 -26 26 -31 26 -5 0 -41 -37 -79 -82z';

/** Clear theme-colored CSEA cloud logo with animated molten glow. */
function CseaGlowingLogo() {
  return (
    <svg
      viewBox="76 74 1086 650"
      className="reach-csea-svg"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="translate(0,944) scale(0.1,-0.1)">
        <path d={CSEA_CLOUD_PATH} fill="var(--color-light)" fillRule="evenodd" />
        <path d={CSEA_TRIANGLE_PATH} fill="var(--color-primary)" fillRule="evenodd" />
      </g>
    </svg>
  );
}

interface BrandBurnMorphProps {
  mode: 'csea' | 'reach';
  reduceMotion: boolean;
  wordmarkBounds: { left: number; width: number; right: number } | null;
  onBoundsChange: (bounds: { left: number; width: number; right: number }) => void;
  onBurnStateChange?: (burning: boolean) => void;
}

/**
 * Center-origin fractal fire burn transition contained inside the navbar bounds,
 * with soft elliptical vignette attenuation and zero persistent box clipping.
 */
export function BrandBurnMorph({
  mode,
  reduceMotion,
  wordmarkBounds,
  onBoundsChange,
  onBurnStateChange,
}: BrandBurnMorphProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const displaceId = `burn-disp-${rawId}`;
  const fireGlowId = `burn-fire-glow-${rawId}`;
  const edgeFadeId = `burn-edge-fade-${rawId}`;
  const edgeMaskId = `burn-edge-mask-${rawId}`;
  const outMaskId = `burn-out-mask-${rawId}`;
  const inMaskId = `burn-in-mask-${rawId}`;
  const rimMaskId = `burn-rim-mask-${rawId}`;
  const coreRimMaskId = `burn-core-mask-${rawId}`;

  const stageRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cseaLayerRef = useRef<HTMLSpanElement>(null);
  const reachLayerRef = useRef<HTMLSpanElement>(null);
  const dispMapRef = useRef<SVGFEDisplacementMapElement>(null);
  const rimGroupRef = useRef<SVGGElement>(null);
  const coreGroupRef = useRef<SVGGElement>(null);
  const flameFlickerRef = useRef<SVGRectElement>(null);

  // 6 hole ellipses (out, in, rim outer/inner, core outer/inner)
  const holeRefs = useRef<Array<SVGEllipseElement | null>>([]);
  const burnCallbackRef = useRef(onBurnStateChange);
  const boundsRef = useRef(wordmarkBounds);
  const lastReportedBurningRef = useRef<boolean | null>(null);

  useEffect(() => {
    burnCallbackRef.current = onBurnStateChange;
    boundsRef.current = wordmarkBounds;
  }, [onBurnStateChange, wordmarkBounds]);

  const [stageSize, setStageSize] = useState({ w: 220, h: 52 });

  const transitionRef = useRef<{
    fromMode: 'csea' | 'reach';
    toMode: 'csea' | 'reach';
    burn: number;
  }>({
    fromMode: mode,
    toMode: mode,
    burn: 1,
  });
  const wakeRef = useRef<() => void>(() => {});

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

  useEffect(() => {
    const st = transitionRef.current;
    if (mode === st.toMode) return;

    if (st.burn >= 0.999) {
      st.fromMode = st.toMode;
      st.toMode = mode;
      st.burn = 0;
    } else if (mode === st.fromMode) {
      st.fromMode = st.toMode;
      st.toMode = mode;
      st.burn = Math.max(0, Math.min(1, 1 - st.burn));
    }
    wakeRef.current();
  }, [mode]);

  useEffect(() => {
    const cseaLayer = cseaLayerRef.current;
    const reachLayer = reachLayerRef.current;
    if (!cseaLayer || !reachLayer) return undefined;

    let raf = 0;
    let alive = true;
    let last = performance.now();
    const burnDuration = 0.78;
    const { w, h } = stageSize;

    const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;

    const maskPadX = 28;
    const maskPadY = 20;

    const notifyBurning = (nextBurning: boolean) => {
      if (lastReportedBurningRef.current !== nextBurning) {
        lastReportedBurningRef.current = nextBurning;
        burnCallbackRef.current?.(nextBurning);
      }
    };

    const applyBurn = (p: number, timeSec: number) => {
      const st = transitionRef.current;
      const outLayer = st.fromMode === 'csea' ? cseaLayer : reachLayer;
      const inLayer = st.toMode === 'csea' ? cseaLayer : reachLayer;

      if (p >= 0.999 || st.fromMode === st.toMode) {
        const activeLayer = st.toMode === 'csea' ? cseaLayer : reachLayer;
        const hiddenLayer = st.toMode === 'csea' ? reachLayer : cseaLayer;

        activeLayer.style.opacity = '1';
        activeLayer.style.maskImage = '';
        activeLayer.style.webkitMaskImage = '';

        hiddenLayer.style.opacity = '0';
        hiddenLayer.style.maskImage = '';
        hiddenLayer.style.webkitMaskImage = '';

        if (dispMapRef.current) dispMapRef.current.setAttribute('scale', '0');
        if (rimGroupRef.current) rimGroupRef.current.style.opacity = '0';
        if (coreGroupRef.current) coreGroupRef.current.style.opacity = '0';
        if (svgRef.current) {
          svgRef.current.style.opacity = '0';
          svgRef.current.style.visibility = 'hidden';
        }
        notifyBurning(false);
        return;
      }

      notifyBurning(true);

      if (reduceMotion) {
        outLayer.style.opacity = `${(1 - p).toFixed(3)}`;
        outLayer.style.maskImage = '';
        outLayer.style.webkitMaskImage = '';
        inLayer.style.opacity = `${p.toFixed(3)}`;
        inLayer.style.maskImage = '';
        inLayer.style.webkitMaskImage = '';
        if (svgRef.current) {
          svgRef.current.style.opacity = '0';
          svgRef.current.style.visibility = 'hidden';
        }
        return;
      }

      if (svgRef.current) {
        const svgFade = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.219) : 1;
        svgRef.current.style.visibility = 'visible';
        svgRef.current.style.opacity = svgFade.toFixed(3);
      }

      outLayer.style.opacity = `${Math.max(0, 1 - Math.pow(p, 2.5)).toFixed(3)}`;
      outLayer.style.maskImage = `url(#${outMaskId})`;
      outLayer.style.webkitMaskImage = `url(#${outMaskId})`;

      inLayer.style.opacity = `${Math.min(1, p * 1.4).toFixed(3)}`;
      inLayer.style.maskImage = `url(#${inMaskId})`;
      inLayer.style.webkitMaskImage = `url(#${inMaskId})`;

      // Ramp displacement smoothly from 0 -> 16
      if (dispMapRef.current) {
        const dispScale = 16 * Math.min(1, p * 3.5);
        dispMapRef.current.setAttribute('scale', dispScale.toFixed(2));
      }

      // Elliptical expansion clearing the padded wordmark bounds + glow halo cleanly
      const b = boundsRef.current;
      const cx = b ? (b.left + b.right) / 2 : w / 2;
      const cy = h * 0.5;
      const reachX = Math.max(cx, w - cx) + maskPadX;
      const reachY = Math.max(cy, h - cy) + maskPadY;
      const rxMax = reachX + 16;
      const ryMax = reachY + 14;
      const rx = p * rxMax;
      const ry = p * ryMax;
      const offsets = [0, 0, 4.5, -3.5, 1.8, -1.2];

      for (let i = 0; i < offsets.length; i += 1) {
        const el = holeRefs.current[i];
        if (!el) continue;
        const off = offsets[i];
        const vx = rx <= 0.1 ? 0 : Math.max(0, rx + off);
        const vy = ry <= 0.1 ? 0 : Math.max(0, ry + off * 0.75);
        el.setAttribute('rx', vx.toFixed(2));
        el.setAttribute('ry', vy.toFixed(2));
      }

      // Smoothly attenuate flame rim well inside the soft vignette perimeter
      const env = Math.sin(p * Math.PI) * Math.pow(1 - p, 1.4);
      const flicker = 0.88 + 0.12 * Math.sin(timeSec * 28);
      if (rimGroupRef.current) {
        rimGroupRef.current.style.opacity = `${(Math.min(1, env * 1.9) * flicker).toFixed(3)}`;
      }
      if (coreGroupRef.current) {
        coreGroupRef.current.style.opacity = `${Math.min(1, env * 1.95).toFixed(3)}`;
      }
      if (flameFlickerRef.current) {
        const shift = Math.sin(timeSec * 14) * 10 - 10;
        flameFlickerRef.current.setAttribute('transform', `translate(0, ${shift.toFixed(1)})`);
      }
    };

    const step = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.04, Math.max(0.004, (now - last) / 1000));
      last = now;
      const timeSec = now / 1000;
      const st = transitionRef.current;

      if (reduceMotion) {
        st.burn = 1;
        applyBurn(1, timeSec);
        return;
      }

      if (st.burn < 1) {
        st.burn = Math.min(1, st.burn + dt / burnDuration);
        const eased = easeInOutSine(st.burn);
        applyBurn(eased, timeSec);
        if (st.burn < 1) {
          raf = requestAnimationFrame(step);
        }
      } else {
        applyBurn(1, timeSec);
      }
    };

    const wake = () => {
      if (!raf && alive) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    wakeRef.current = wake;

    const st = transitionRef.current;
    applyBurn(st.burn >= 1 ? 1 : easeInOutSine(st.burn), last / 1000);
    if (st.burn < 1) {
      wake();
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
    };
  }, [reduceMotion, stageSize, outMaskId, inMaskId]);

  const { w, h } = stageSize;
  const centerX = wordmarkBounds
    ? (wordmarkBounds.left + wordmarkBounds.right) / 2
    : w / 2;
  const centerY = h * 0.5;
  const svgPadX = 18;
  const svgPadY = 6;
  const svgWidth = w + svgPadX * 2;
  const svgHeight = h + svgPadY * 2;
  const maskPadX = 28;
  const maskPadY = 20;
  const fadeRx = Math.max(
    48,
    (wordmarkBounds ? wordmarkBounds.width * 0.5 : w * 0.5) + svgPadX - 1,
  );
  const fadeRy = Math.max(18, h * 0.5 + svgPadY - 1);

  const renderHole = (slotIndex: number, fill: string) => (
    <ellipse
      ref={(el) => {
        holeRefs.current[slotIndex] = el;
      }}
      cx={centerX}
      cy={centerY}
      rx={0}
      ry={0}
      fill={fill}
    />
  );

  const cseaCenterStyle = wordmarkBounds
    ? {
        width: `${Math.ceil(wordmarkBounds.right)}px`,
        paddingLeft: `${Math.max(0, wordmarkBounds.left).toFixed(1)}px`,
      }
    : undefined;

  return (
    <span
      ref={stageRef}
      className={`reach-brand-stage${reduceMotion ? ' reach-wordmark--reduced' : ''}`}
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

      {/* Layer 2: REACH 2027 Stacked Lava Wordmark */}
      <span ref={reachLayerRef} className="reach-brand-layer reach-brand-layer--reach">
        <span
          className="reach-wordmark"
          style={
            wordmarkBounds ? { minWidth: `${Math.ceil(wordmarkBounds.right)}px` } : undefined
          }
        >
          <MaskedHeading
            text="REACH"
            tag="span"
            mediaType="lava"
            reveal={reduceMotion ? 'none' : 'scale'}
            trigger="mount"
            duration={0.9}
            stagger={0.07}
            fillScale={1.28}
            parallax={reduceMotion ? 0 : 22}
            drift={reduceMotion ? 0 : 14}
            hoverZoom={reduceMotion ? 0 : 0.08}
            brightness={1.18}
            saturation={1.25}
            outline
            outlineColor="var(--color-secondary)"
            outlineWidth={1.1}
            overlapShadow
            align="left"
            weight={800}
            tracking={-0.015}
            lineHeight={0.94}
            textScale={0.145}
            onBoundsChange={onBoundsChange}
            className="reach-wordmark__masked"
          />
          <span
            className="reach-wordmark__year"
            aria-label="2027"
            style={
              wordmarkBounds
                ? {
                    marginLeft: `${wordmarkBounds.left.toFixed(1)}px`,
                    width: `${wordmarkBounds.width.toFixed(1)}px`,
                  }
                : undefined
            }
          >
            <span>2</span>
            <span>0</span>
            <span>2</span>
            <span>7</span>
          </span>
        </span>
      </span>

      {/* Layer 3: Soft-feathered SVG fractal burn masks & fire rim, hidden once transition settles */}
      <svg
        ref={svgRef}
        className="reach-burn-svg"
        viewBox={`${-svgPadX} ${-svgPadY} ${svgWidth} ${svgHeight}`}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id={displaceId}
            filterUnits="userSpaceOnUse"
            x={-maskPadX - 8}
            y={-maskPadY - 8}
            width={w + (maskPadX + 8) * 2}
            height={h + (maskPadY + 8) * 2}
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065 0.085"
              numOctaves={2}
              seed={14}
              result="noise"
            />
            <feDisplacementMap
              ref={dispMapRef}
              in="SourceGraphic"
              in2="noise"
              scale={0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter
            id={fireGlowId}
            filterUnits="userSpaceOnUse"
            x={-svgPadX}
            y={-svgPadY}
            width={svgWidth}
            height={svgHeight}
          >
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id={`${fireGlowId}-grad`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="45%" stopColor="var(--color-secondary)" />
            <stop offset="75%" stopColor="var(--color-accent)" />
            <stop offset="100%" stopColor="var(--color-primary)" />
          </linearGradient>

          {/* Ultra-soft centered elliptical vignette preventing any rectangular box edge on the fire ring */}
          <radialGradient
            id={edgeFadeId}
            gradientUnits="userSpaceOnUse"
            cx={0}
            cy={0}
            r={1}
            gradientTransform={`translate(${centerX.toFixed(1)} ${centerY.toFixed(1)}) scale(${fadeRx.toFixed(1)} ${fadeRy.toFixed(1)})`}
          >
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="46%" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="72%" stopColor="#fff" stopOpacity="0.42" />
            <stop offset="88%" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="98%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>

          <mask
            id={edgeMaskId}
            maskUnits="userSpaceOnUse"
            x={-svgPadX}
            y={-svgPadY}
            width={svgWidth}
            height={svgHeight}
          >
            <rect
              x={-svgPadX}
              y={-svgPadY}
              width={svgWidth}
              height={svgHeight}
              fill={`url(#${edgeFadeId})`}
            />
          </mask>

          {/* Outgoing logo fractal burn-away mask (generous bounds so outer glow isn't hard-clipped) */}
          <mask
            id={outMaskId}
            maskUnits="userSpaceOnUse"
            x={-maskPadX}
            y={-maskPadY}
            width={w + maskPadX * 2}
            height={h + maskPadY * 2}
          >
            <rect
              x={-maskPadX}
              y={-maskPadY}
              width={w + maskPadX * 2}
              height={h + maskPadY * 2}
              fill="#fff"
            />
            <g filter={`url(#${displaceId})`}>{renderHole(0, '#000')}</g>
          </mask>

          {/* Incoming logo fractal reveal mask (generous bounds so outer glow stays soft) */}
          <mask
            id={inMaskId}
            maskUnits="userSpaceOnUse"
            x={-maskPadX}
            y={-maskPadY}
            width={w + maskPadX * 2}
            height={h + maskPadY * 2}
          >
            <rect
              x={-maskPadX}
              y={-maskPadY}
              width={w + maskPadX * 2}
              height={h + maskPadY * 2}
              fill="#000"
            />
            <g filter={`url(#${displaceId})`}>{renderHole(1, '#fff')}</g>
          </mask>

          {/* Glowing fire perimeter */}
          <mask
            id={rimMaskId}
            maskUnits="userSpaceOnUse"
            x={-svgPadX}
            y={-svgPadY}
            width={svgWidth}
            height={svgHeight}
          >
            <rect
              x={-svgPadX}
              y={-svgPadY}
              width={svgWidth}
              height={svgHeight}
              fill="#000"
            />
            <g filter={`url(#${displaceId})`}>
              {renderHole(2, '#fff')}
              {renderHole(3, '#000')}
            </g>
          </mask>

          {/* White-hot inner flame core */}
          <mask
            id={coreRimMaskId}
            maskUnits="userSpaceOnUse"
            x={-svgPadX}
            y={-svgPadY}
            width={svgWidth}
            height={svgHeight}
          >
            <rect
              x={-svgPadX}
              y={-svgPadY}
              width={svgWidth}
              height={svgHeight}
              fill="#000"
            />
            <g filter={`url(#${displaceId})`}>
              {renderHole(4, '#fff')}
              {renderHole(5, '#000')}
            </g>
          </mask>
        </defs>

        <g mask={`url(#${edgeMaskId})`}>
          {/* Flickering golden-ember fire perimeter */}
          <g ref={rimGroupRef} filter={`url(#${fireGlowId})`}>
            <g mask={`url(#${rimMaskId})`}>
              <rect
                ref={flameFlickerRef}
                x={-svgPadX}
                y={-svgPadY}
                width={svgWidth}
                height={svgHeight + 24}
                fill={`url(#${fireGlowId}-grad)`}
              />
            </g>
          </g>

          {/* Razor-bright Warm Bone flame core */}
          <g ref={coreGroupRef}>
            <rect
              x={-svgPadX}
              y={-svgPadY}
              width={svgWidth}
              height={svgHeight}
              fill="var(--color-light)"
              mask={`url(#${coreRimMaskId})`}
            />
          </g>
        </g>
      </svg>
    </span>
  );
}
