import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

export interface LavaSlice {
  xFrac: number;
  wFrac: number;
}

/** Renders a synchronized procedural waving lava flame across one or more canvases. */
export function useLavaFlameSync(
  enabled: boolean,
  compact: boolean,
  paused: boolean,
  rootRef: RefObject<HTMLElement | null>,
  canvasRefs: RefObject<(HTMLCanvasElement | null)[]>,
  layerCount: number,
  slices?: ReadonlyArray<LavaSlice>,
) {
  const pausedRef = useRef(paused);
  const wakeSyncRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      wakeSyncRef.current();
    }
  }, [paused]);

  useEffect(() => {
    if (!enabled) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    const useSlices = Boolean(slices && slices.length > 0);
    const useBuffer = !compact || useSlices;
    const buffer = useBuffer ? document.createElement('canvas') : null;
    const bufferCtx = buffer ? buffer.getContext('2d') : null;
    if (useBuffer && !bufferCtx) return undefined;

    const rootStyles = getComputedStyle(document.documentElement);
    const emberRed = rootStyles.getPropertyValue('--color-primary').trim() || '#D8402C';
    const marigold = rootStyles.getPropertyValue('--color-secondary').trim() || '#F2A93C';
    const turmeric = rootStyles.getPropertyValue('--color-accent').trim() || '#F5C84C';
    const warmBone = rootStyles.getPropertyValue('--color-light').trim() || '#F7EFE6';

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let throttleTimer = 0;
    let alive = true;
    let visible = true;
    let tabHidden = typeof document !== 'undefined' ? document.hidden : false;
    const startTime = performance.now();

    const getSize = () => {
      const sample = useSlices ? root : (canvasRefs.current.find(Boolean)?.parentElement ?? root);
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5);
      const w = Math.max(1, Math.round(sample.clientWidth * dpr));
      const h = Math.max(1, Math.round(sample.clientHeight * dpr));
      return { w, h };
    };

    const paintLavaToCtx = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      t: number,
    ) => {
      const drawWaveBand = (
        baseY: number,
        amp1: number,
        freq1: number,
        speed1: number,
        amp2: number,
        freq2: number,
        speed2: number,
        phaseOffset: number,
        fill: CanvasGradient | string,
      ) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        const step = Math.max(2, Math.floor(w / (compact ? 42 : 64)));
        for (let x = 0; x <= w; x += step) {
          const nx = x / w;
          const y =
            baseY +
            Math.sin(nx * freq1 - t * speed1 + phaseOffset) * amp1 +
            Math.cos(nx * freq2 + t * speed2 - phaseOffset * 0.7) * amp2;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };

      // Bright ember bed so letters stay vivid across their entire surface
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, emberRed);
      bgGrad.addColorStop(0.55, marigold);
      bgGrad.addColorStop(1, emberRed);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Wave 1: Deep surging ember-to-marigold lava swell
      const swellGrad = ctx.createLinearGradient(0, h * 0.1, 0, h);
      swellGrad.addColorStop(0, marigold);
      swellGrad.addColorStop(0.65, emberRed);
      swellGrad.addColorStop(1, emberRed);
      drawWaveBand(h * 0.36, h * 0.2, Math.PI * 2.4, 2.3, h * 0.11, Math.PI * 4.5, 1.7, 0, swellGrad);

      // Wave 2: Luminous marigold-to-turmeric waving flame tongues
      const flameGrad = ctx.createLinearGradient(0, 0, 0, h);
      flameGrad.addColorStop(0, turmeric);
      flameGrad.addColorStop(0.55, marigold);
      flameGrad.addColorStop(1, emberRed);
      drawWaveBand(h * 0.48, h * 0.24, Math.PI * 3.1, 3.2, h * 0.13, Math.PI * 5.8, 2.4, 1.4, flameGrad);

      // Wave 3: White-hot warm-bone crest riding the lava flame
      const crestGrad = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.95);
      crestGrad.addColorStop(0, warmBone);
      crestGrad.addColorStop(0.35, turmeric);
      crestGrad.addColorStop(1, marigold);
      drawWaveBand(h * 0.64, h * 0.19, Math.PI * 3.6, 3.9, h * 0.1, Math.PI * 6.8, 3.1, 2.6, crestGrad);

      // Travelling bright lava core pockets sweeping horizontally through the text
      for (let i = 0; i < 3; i += 1) {
        const progress = (t * 0.32 + i / 3) % 1;
        const cx = progress * w * 1.4 - w * 0.2;
        const cy = h * (0.48 + 0.24 * Math.sin(t * 2.6 + i * 2.1));
        const r = Math.max(w * 0.22, h * 0.85);
        const spot = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        spot.addColorStop(0, warmBone);
        spot.addColorStop(0.35, turmeric);
        spot.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    };

    const canAnimate = () =>
      alive && visible && !tabHidden && !pausedRef.current && !motionQuery?.matches;

    const scheduleNext = () => {
      if (!canAnimate() || raf || throttleTimer) return;
      if (compact) {
        // Throttled to ~24fps in compact/navbar mode to keep scrolling locked at 60fps
        throttleTimer = window.setTimeout(() => {
          throttleTimer = 0;
          if (canAnimate()) {
            raf = requestAnimationFrame(render);
          }
        }, 40);
      } else {
        raf = requestAnimationFrame(render);
      }
    };

    const render = (now: number) => {
      raf = 0;
      if (!alive) return;
      const { w, h } = getSize();
      const t = (now - startTime) / 1000;

      if (useSlices && slices && buffer && bufferCtx) {
        if (buffer.width !== w || buffer.height !== h) {
          buffer.width = w;
          buffer.height = h;
        }
        paintLavaToCtx(bufferCtx, w, h, t);
        for (let i = 0; i < slices.length; i += 1) {
          const target = canvasRefs.current[i];
          const slice = slices[i];
          if (!target || !slice) continue;
          const sx = Math.max(0, Math.min(w - 1, Math.floor(slice.xFrac * w)));
          const sw = Math.max(1, Math.min(w - sx, Math.ceil(slice.wFrac * w)));
          if (target.width !== sw || target.height !== h) {
            target.width = sw;
            target.height = h;
          }
          const tCtx = target.getContext('2d');
          if (tCtx) {
            tCtx.clearRect(0, 0, sw, h);
            tCtx.drawImage(buffer, sx, 0, sw, h, 0, 0, sw, h);
          }
        }
      } else if (compact) {
        const target = canvasRefs.current[0];
        if (target) {
          if (target.width !== w || target.height !== h) {
            target.width = w;
            target.height = h;
          }
          const tCtx = target.getContext('2d');
          if (tCtx) {
            paintLavaToCtx(tCtx, w, h, t);
          }
        }
      } else if (buffer && bufferCtx) {
        if (buffer.width !== w || buffer.height !== h) {
          buffer.width = w;
          buffer.height = h;
        }
        paintLavaToCtx(bufferCtx, w, h, t);
        for (const target of canvasRefs.current) {
          if (!target) continue;
          if (target.width !== w || target.height !== h) {
            target.width = w;
            target.height = h;
          }
          const tCtx = target.getContext('2d');
          if (tCtx) {
            tCtx.clearRect(0, 0, w, h);
            tCtx.drawImage(buffer, 0, 0);
          }
        }
      }

      scheduleNext();
    };

    const wake = () => {
      if (!canAnimate()) return;
      scheduleNext();
    };
    wakeSyncRef.current = wake;

    const handleVisibility = () => {
      tabHidden = document.hidden;
      if (tabHidden) {
        cancelAnimationFrame(raf);
        window.clearTimeout(throttleTimer);
        raf = 0;
        throttleTimer = 0;
      } else {
        wake();
      }
    };

    const ro = new ResizeObserver(() => {
      if (!canAnimate()) {
        render(performance.now());
      } else {
        wake();
      }
    });
    ro.observe(root);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        wake();
      } else {
        cancelAnimationFrame(raf);
        window.clearTimeout(throttleTimer);
        raf = 0;
        throttleTimer = 0;
      }
    });
    io.observe(root);
    document.addEventListener('visibilitychange', handleVisibility);

    // Draw initial frame once so lava fill is crisp immediately even if paused at mount
    render(startTime);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(throttleTimer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      wakeSyncRef.current = () => {};
    };
  }, [enabled, compact, rootRef, canvasRefs, layerCount, slices]);
}
