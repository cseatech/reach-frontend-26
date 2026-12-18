import type { CSSProperties, HTMLAttributes, RefObject } from 'react';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import './MaskedHeading.css';

export type MaskedHeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
export type MaskedHeadingMediaType = 'image' | 'video' | 'lava';
export type MaskedHeadingReveal = 'rise' | 'scale' | 'blur' | 'wipe' | 'fade' | 'none';
export type MaskedHeadingTrigger = 'view' | 'mount' | 'hover';
export type MaskedHeadingAlign = 'left' | 'center' | 'right';

export interface MaskedHeadingProps extends Omit<HTMLAttributes<HTMLElement>, 'style'> {
  text?: string;
  tag?: MaskedHeadingTag;
  mediaType?: MaskedHeadingMediaType;
  src?: string;
  poster?: string;
  fillScale?: number;
  parallax?: number;
  drift?: number;
  hoverZoom?: number;
  brightness?: number;
  saturation?: number;
  grayscale?: boolean;
  tint?: string;
  spotlight?: boolean;
  spotlightRadius?: number;
  outline?: boolean;
  outlineColor?: string;
  outlineWidth?: number;
  overlapShadow?: boolean;
  compact?: boolean;
  paused?: boolean;
  reveal?: MaskedHeadingReveal;
  duration?: number;
  stagger?: number;
  trigger?: MaskedHeadingTrigger;
  align?: MaskedHeadingAlign;
  weight?: number;
  tracking?: number;
  lineHeight?: number;
  textScale?: number;
  onBoundsChange?: (bounds: { left: number; width: number; right: number }) => void;
  className?: string;
  style?: CSSProperties;
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

const SPOT_MASK = `radial-gradient(circle var(--mh-spot-r, 160px) at var(--mh-spot-x, 50%) var(--mh-spot-y, 50%), ${Array.from(
  { length: 9 },
  (_, i) => {
    const t = i / 8;
    const u = clamp((t - 0.1) / 0.9, 0, 1);
    return `rgba(0, 0, 0, ${(u * u * u * (u * (u * 6 - 15) + 10)).toFixed(3)}) ${(t * 100).toFixed(1)}%`;
  },
).join(', ')})`;

/** Renders a synchronized procedural waving lava flame across one or more canvases. */
function useLavaFlameSync(
  enabled: boolean,
  compact: boolean,
  paused: boolean,
  rootRef: RefObject<HTMLElement | null>,
  canvasRefs: RefObject<(HTMLCanvasElement | null)[]>,
  layerCount: number,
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

    const buffer = compact ? null : document.createElement('canvas');
    const bufferCtx = buffer ? buffer.getContext('2d') : null;
    if (!compact && !bufferCtx) return undefined;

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
      const sample = canvasRefs.current.find(Boolean)?.parentElement ?? root;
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

      if (compact) {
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
  }, [enabled, compact, rootRef, canvasRefs, layerCount]);
}

const MaskedHeading = ({
  text = 'Designed in the details',
  tag = 'h2',
  mediaType = 'image',
  src = '',
  poster = '',
  fillScale = 1.25,
  parallax = 26,
  drift = 18,
  hoverZoom = 0,
  brightness = 1,
  saturation = 1,
  grayscale = false,
  tint = '',
  spotlight = false,
  spotlightRadius = 160,
  outline = false,
  outlineColor = '',
  outlineWidth = 1,
  overlapShadow = false,
  compact = false,
  paused = false,
  reveal = 'rise',
  duration = 1.1,
  stagger = 0.09,
  trigger = 'view',
  align = 'center',
  weight = 700,
  tracking = -0.03,
  lineHeight = 1.06,
  textScale = 0.115,
  onBoundsChange,
  className = '',
  style,
  ...rest
}: MaskedHeadingProps) => {
  const rootRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const revealRef = useRef<HTMLSpanElement>(null);
  const clipRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lavaCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const baseRefs = useRef<(HTMLElement | null)[]>([]);
  const glyphRefs = useRef<(SVGTextElement | null)[]>([]);
  const lineRefs = useRef<(SVGTextElement | null)[]>([]);
  const boxesRef = useRef<
    Array<{ x: number; y: number; w: number; cx: number; cy: number; lc: number }>
  >([]);
  const boundsCallbackRef = useRef(onBoundsChange);
  const statesRef = useRef<Array<{ x: number; y: number; s: number }>>([]);
  const tweenRef = useRef<gsap.core.Tween | gsap.core.Timeline | null>(null);
  const offsetRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    zoom: 0,
    px: 0,
    py: 0,
    sx: 0,
    sy: 0,
    lit: false,
  });
  const paintRef = useRef({ transform: '', filter: '', spot: '' });
  const wakeRef = useRef(() => {});

  const clipId = `mh-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const words = useMemo(() => String(text).split(/\s+/).filter(Boolean), [text]);
  const glyphs = useMemo(
    () => words.flatMap((word, w) => Array.from(word).map((char) => ({ char, w }))),
    [words],
  );

  const effectiveOverlap = overlapShadow && !compact;
  const layerIndices = useMemo(
    () => (effectiveOverlap ? glyphs.map((_, i) => glyphs.length - 1 - i) : [0]),
    [effectiveOverlap, glyphs],
  );

  useLavaFlameSync(mediaType === 'lava', compact, paused, rootRef, lavaCanvasRefs, layerIndices.length);

  const nextSettings = {
    fillScale,
    parallax,
    drift,
    hoverZoom,
    brightness,
    saturation,
    grayscale,
    textScale,
    spotlight,
  };
  const settingsRef = useRef(nextSettings);

  const place = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const s = settingsRef.current;
    const off = offsetRef.current;
    const scale = s.fillScale * (1 + Math.max(0, off.zoom));
    const maxX = Math.max(0, ((scale - 1) / 2) * root.clientWidth);
    const maxY = Math.max(0, ((scale - 1) / 2) * root.clientHeight);

    const transform = `translate3d(${clamp(off.x, -maxX, maxX).toFixed(2)}px, ${clamp(off.y, -maxY, maxY).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    const filter = `brightness(${s.brightness}) saturate(${s.saturation})${s.grayscale ? ' grayscale(1)' : ''}`;
    const paint = paintRef.current;

    if (paint.transform !== transform || paint.filter !== filter) {
      paint.transform = transform;
      paint.filter = filter;
      for (const media of mediaRefs.current) {
        if (!media) continue;
        media.style.transform = transform;
        media.style.filter = filter;
      }
    }

    if (s.spotlight) {
      const spot = `${off.sx.toFixed(1)}px ${off.sy.toFixed(1)}px`;
      if (paint.spot !== spot) {
        paint.spot = spot;
        for (const clip of clipRefs.current) {
          if (!clip) continue;
          clip.style.setProperty('--mh-spot-x', `${off.sx.toFixed(1)}px`);
          clip.style.setProperty('--mh-spot-y', `${off.sy.toFixed(1)}px`);
        }
      }
    }
  }, []);

  const renderGlyphs = useCallback(() => {
    const boxes = boxesRef.current;
    const states = statesRef.current;
    for (let i = 0; i < glyphRefs.current.length; i += 1) {
      const box = boxes[i];
      const st = states[i];
      for (const el of [glyphRefs.current[i], lineRefs.current[i]]) {
        if (!el) continue;
        if (!box || !st || (st.x === 0 && st.y === 0 && st.s === 1)) {
          if (el.hasAttribute('transform')) el.removeAttribute('transform');
          continue;
        }
        const s = Math.max(st.s, 0.0001);
        const tx = box.cx * (1 - s) + st.x * (box.cx - box.lc);
        const ty = box.cy * (1 - s) + st.y;
        el.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`,
        );
      }
    }
  }, []);

  const sync = useCallback(() => {
    const root = rootRef.current;
    const measure = measureRef.current;
    if (!root || !measure) return;
    const s = settingsRef.current;

    root.style.fontSize = `${clamp(root.clientWidth * s.textScale, 20, 200).toFixed(1)}px`;

    const cs = window.getComputedStyle(measure);
    const fontPx = parseFloat(cs.fontSize) || 48;
    const rootRect = root.getBoundingClientRect();
    const ratio = root.offsetWidth ? rootRect.width / root.offsetWidth || 1 : 1;
    const range = document.createRange();
    const boxes: Array<{ x: number; y: number; w: number; cx: number; cy: number; lc: number }> =
      [];
    let index = 0;

    for (let w = 0; w < wordRefs.current.length; w += 1) {
      const box = wordRefs.current[w];
      const base = baseRefs.current[w];
      const node = box?.firstChild;
      if (!box || !base || !node || node.nodeType !== 3) {
        index += Array.from(box?.textContent ?? '').length;
        continue;
      }
      const textNode = node as Text;
      const boxRect = box.getBoundingClientRect();
      const baseline = base.offsetTop;
      let offset = 0;
      for (const char of Array.from(textNode.data)) {
        range.setStart(textNode, offset);
        range.setEnd(textNode, offset + char.length);
        offset += char.length;
        const r = range.getBoundingClientRect();
        const x = box.offsetLeft + (r.left - boxRect.left) / ratio;
        const width = r.width / ratio;
        boxes[index] = {
          x,
          y: baseline,
          w: width,
          cx: x + width / 2,
          cy: baseline - fontPx * 0.36,
          lc: 0,
        };
        index += 1;
      }
    }
    const lines = new Map<number, { left: number; right: number }>();
    for (const box of boxes) {
      if (!box) continue;
      const line = lines.get(box.y) ?? { left: Infinity, right: -Infinity };
      line.left = Math.min(line.left, box.x);
      line.right = Math.max(line.right, box.x + box.w);
      lines.set(box.y, line);
    }
    for (const box of boxes) {
      if (!box) continue;
      const line = lines.get(box.y);
      if (line) box.lc = (line.left + line.right) / 2;
    }
    boxesRef.current = boxes;

    const write = (el: SVGTextElement | null) => {
      if (!el) return;
      el.style.fontFamily = cs.fontFamily;
      el.style.fontSize = cs.fontSize;
      el.style.fontWeight = cs.fontWeight;
      el.style.fontStyle = cs.fontStyle;
      el.style.fontVariationSettings = cs.fontVariationSettings;
      el.style.letterSpacing = cs.letterSpacing;
    };
    for (let i = 0; i < boxes.length; i += 1) {
      const box = boxes[i];
      for (const el of [glyphRefs.current[i], lineRefs.current[i]]) {
        if (!el || !box) continue;
        el.setAttribute('x', box.x.toFixed(2));
        el.setAttribute('y', `${box.y}`);
        write(el);
      }
    }
    const validBoxes = boxes.filter(Boolean);
    if (validBoxes.length > 0 && boundsCallbackRef.current) {
      const first = validBoxes[0];
      const last = validBoxes[validBoxes.length - 1];
      boundsCallbackRef.current({
        left: first.x * ratio,
        width: (last.x + last.w - first.x) * ratio,
        right: (last.x + last.w) * ratio,
      });
    }
    renderGlyphs();
    place();
  }, [place, renderGlyphs]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let alive = true;
    let needsSync = false;

    if (compact) {
      const ro = new ResizeObserver(() => {
        sync();
      });
      ro.observe(root);
      if (document.fonts?.ready) {
        void document.fonts.ready.then(() => {
          sync();
        });
      }
      place();
      return () => {
        ro.disconnect();
        wakeRef.current = () => {};
      };
    }

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const off = offsetRef.current;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let visible = true;
    let hovering = false;

    const frame = (now: number) => {
      raf = 0;
      if (needsSync) {
        needsSync = false;
        sync();
      }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const s = settingsRef.current;
      const still = Boolean(motionQuery?.matches);

      if (still) {
        off.x = 0;
        off.y = 0;
        off.zoom = 0;
      } else {
        clock += dt;
        const dx = Math.sin(clock * 0.21) * s.drift;
        const dy = Math.cos(clock * 0.17) * s.drift * 0.6;
        const ease = 1 - Math.exp(-dt / 0.18);
        off.x += (off.tx + dx - off.x) * ease;
        off.y += (off.ty + dy - off.y) * ease;
        off.zoom += ((hovering ? s.hoverZoom : 0) - off.zoom) * (1 - Math.exp(-dt / 0.35));
      }

      if (s.spotlight) {
        const w = root.clientWidth;
        const h = root.clientHeight;
        let gx = w / 2;
        let gy = h / 2;
        if (hovering) {
          gx = off.px;
          gy = off.py;
        } else if (!still) {
          gx = w * (0.5 + 0.36 * Math.sin(clock * 0.37));
          gy = h * (0.5 + 0.22 * Math.sin(clock * 0.61 + 0.9));
        }
        if (!off.lit || still) {
          off.sx = gx;
          off.sy = gy;
          off.lit = true;
        } else {
          const follow = 1 - Math.exp(-dt / (hovering ? 0.12 : 0.6));
          off.sx += (gx - off.sx) * follow;
          off.sy += (gy - off.sy) * follow;
        }
      } else {
        off.lit = false;
      }

      place();
      if (visible && !still && alive) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !alive) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const ro = new ResizeObserver(() => {
      needsSync = true;
      wake();
    });
    ro.observe(root);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (alive) sync();
      });
    }

    const onMove = (e: PointerEvent) => {
      const s = settingsRef.current;
      const r = root.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / (r.width || 1)) * 2 - 1;
      const ny = ((e.clientY - r.top) / (r.height || 1)) * 2 - 1;
      off.tx = clamp(nx, -1, 1) * -Math.max(0, s.parallax);
      off.ty = clamp(ny, -1, 1) * -Math.max(0, s.parallax);
      off.px = ((e.clientX - r.left) / (r.width || 1)) * root.clientWidth;
      off.py = ((e.clientY - r.top) / (r.height || 1)) * root.clientHeight;
      if (s.spotlight) wake();
    };

    const onEnter = (e: PointerEvent) => {
      hovering = e.pointerType !== 'touch';
      onMove(e);
      wake();
    };

    const onLeave = () => {
      hovering = false;
      off.tx = 0;
      off.ty = 0;
      wake();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(root);

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      raf = 0;
      wakeRef.current = () => {};
      ro.disconnect();
      io.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [place, sync, compact]);

  useEffect(() => {
    settingsRef.current = nextSettings;
    boundsCallbackRef.current = onBoundsChange;
    paintRef.current = { transform: '', filter: '', spot: '' };
    place();
    wakeRef.current();
  });

  useEffect(() => {
    if (mediaType !== 'video') return;
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    for (const media of mediaRefs.current) {
      const video = media?.querySelector('video');
      if (video) video.pause();
    }
  }, [mediaType, src, layerIndices.length]);

  useIsomorphicLayoutEffect(() => {
    sync();
  }, [sync, words, tag, align, weight, tracking, lineHeight, textScale, outline, effectiveOverlap]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const layer = revealRef.current;
    if (!root || !layer) return undefined;
    const states = glyphs.map(() => ({ x: 0, y: 0, s: 1 }));
    statesRef.current = states;
    if (!states.length) return undefined;

    const em = () => parseFloat(window.getComputedStyle(root).fontSize) || 48;
    const wordDelay = (i: number) => glyphs[i].w * stagger;
    const letterDelay = (i: number) => i * stagger * 0.35;

    const clearLayer = () => {
      gsap.set(layer, { opacity: 1, scale: 1 });
      layer.style.clipPath = '';
      layer.style.filter = '';
    };

    const settle = () => {
      states.forEach((st) => {
        st.x = 0;
        st.y = 0;
        st.s = 1;
      });
      renderGlyphs();
      clearLayer();
    };

    const rest = () => {
      const size = em();
      if (reveal === 'rise') {
        states.forEach((st) => {
          st.y = size * 1.15;
        });
      } else if (reveal === 'scale') {
        states.forEach((st) => {
          st.y = size * 0.1;
          st.s = 0;
        });
      } else if (reveal === 'blur') {
        states.forEach((st) => {
          st.x = 0.22;
        });
        gsap.set(layer, { opacity: 0 });
        layer.style.filter = `blur(${(size * 0.3).toFixed(2)}px)`;
      } else if (reveal === 'wipe') {
        layer.style.clipPath = 'inset(0% 100% 0% 0%)';
      } else if (reveal === 'fade') {
        gsap.set(layer, { opacity: 0, scale: 1.08 });
      }
      renderGlyphs();
    };

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reveal === 'none' || reduce) {
      settle();
      return undefined;
    }

    const play = () => {
      tweenRef.current?.kill();
      const size = em();
      if (reveal === 'rise') {
        clearLayer();
        tweenRef.current = gsap.fromTo(
          states,
          { x: 0, y: size * 1.15, s: 1 },
          {
            y: 0,
            duration,
            stagger: wordDelay,
            ease: 'power4.out',
            overwrite: 'auto',
            onUpdate: renderGlyphs,
          },
        );
        renderGlyphs();
      } else if (reveal === 'scale') {
        clearLayer();
        tweenRef.current = gsap.fromTo(
          states,
          { x: 0, y: size * 0.1, s: 0 },
          {
            y: 0,
            s: 1,
            duration,
            stagger: letterDelay,
            ease: 'expo.out',
            overwrite: 'auto',
            onUpdate: renderGlyphs,
          },
        );
        renderGlyphs();
      } else if (reveal === 'blur') {
        const focus = { blur: size * 0.3, opacity: 0 };
        gsap.set(layer, { scale: 1, opacity: 0 });
        layer.style.clipPath = '';
        layer.style.filter = `blur(${focus.blur.toFixed(2)}px)`;
        const timeline = gsap.timeline({ onUpdate: renderGlyphs });
        timeline.fromTo(
          states,
          { x: 0.22, y: 0, s: 1 },
          { x: 0, duration: duration * 1.2, ease: 'expo.out' },
          0,
        );
        timeline.to(
          focus,
          {
            blur: 0,
            opacity: 1,
            duration: duration * 1.2,
            ease: 'power2.out',
            onUpdate: () => {
              layer.style.filter = focus.blur > 0.05 ? `blur(${focus.blur.toFixed(2)}px)` : '';
              layer.style.opacity = focus.opacity.toFixed(3);
            },
          },
          0,
        );
        tweenRef.current = timeline;
        renderGlyphs();
      } else if (reveal === 'wipe') {
        settle();
        layer.style.clipPath = 'inset(0% 100% 0% 0%)';
        const wipeState = { p: 100 };
        tweenRef.current = gsap.to(wipeState, {
          p: 0,
          duration,
          ease: 'power3.inOut',
          overwrite: 'auto',
          onUpdate: () => {
            layer.style.clipPath = `inset(0% ${wipeState.p}% 0% 0%)`;
          },
        });
      } else {
        settle();
        tweenRef.current = gsap.fromTo(
          layer,
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1, duration, ease: 'power3.out', overwrite: 'auto' },
        );
      }
    };

    if (trigger === 'hover') {
      settle();
      root.addEventListener('pointerenter', play);
      return () => {
        root.removeEventListener('pointerenter', play);
        tweenRef.current?.kill();
      };
    }

    if (trigger === 'view') {
      settle();
      rest();
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            play();
            io.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      io.observe(root);
      return () => {
        io.disconnect();
        tweenRef.current?.kill();
      };
    }

    play();
    return () => {
      tweenRef.current?.kill();
    };
  }, [reveal, trigger, duration, stagger, glyphs, renderGlyphs]);

  const renderMediaSource = (slotIndex: number) => {
    if (mediaType === 'lava') {
      return (
        <canvas
          ref={(el) => {
            lavaCanvasRefs.current[slotIndex] = el;
          }}
          className="masked-heading__source"
          aria-hidden="true"
        />
      );
    }
    if (mediaType === 'video') {
      return (
        <video
          className="masked-heading__source"
          src={src || undefined}
          poster={poster || undefined}
          autoPlay
          muted
          loop
          playsInline
        />
      );
    }
    return (
      <img
        className="masked-heading__source"
        src={src || undefined}
        alt=""
        draggable={false}
      />
    );
  };

  const renderClipBlock = (slotIndex: number, clipTargetId: string) => (
    <span
      ref={(el) => {
        clipRefs.current[slotIndex] = el;
      }}
      className="masked-heading__clip"
      style={
        {
          clipPath: `url(#${clipTargetId})`,
          '--mh-spot-r': `${Math.max(1, spotlightRadius)}px`,
        } as CSSProperties
      }
    >
      <span
        ref={(el) => {
          mediaRefs.current[slotIndex] = el;
        }}
        className="masked-heading__media"
      >
        {renderMediaSource(slotIndex)}
      </span>
      {tint ? <span className="masked-heading__tint" style={{ background: tint }} /> : null}
      {spotlight ? (
        <>
          <span
            className="masked-heading__spot masked-heading__spot--tone"
            style={{ maskImage: SPOT_MASK, WebkitMaskImage: SPOT_MASK }}
          />
          <span
            className="masked-heading__spot masked-heading__spot--shade"
            style={{ maskImage: SPOT_MASK, WebkitMaskImage: SPOT_MASK }}
          />
        </>
      ) : null}
    </span>
  );

  const Tag = tag;

  return (
    <Tag
      ref={rootRef as React.RefObject<never>}
      className={`masked-heading ${className}`.trim()}
      style={{
        textAlign: align,
        fontWeight: weight,
        letterSpacing: `${tracking}em`,
        lineHeight,
        ...style,
      }}
      {...rest}
    >
      <span ref={measureRef} className="masked-heading__measure">
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            ref={(el) => {
              wordRefs.current[i] = el;
            }}
            className="masked-heading__word"
          >
            {word}
            <i
              ref={(el) => {
                baseRefs.current[i] = el;
              }}
              className="masked-heading__baseline"
            />
          </span>
        ))}
      </span>

      <svg className="masked-heading__defs" aria-hidden="true" focusable="false">
        <defs>
          {effectiveOverlap ? (
            glyphs.map((glyph, i) => (
              <clipPath key={i} id={`${clipId}-${i}`} clipPathUnits="userSpaceOnUse">
                <text
                  ref={(el) => {
                    glyphRefs.current[i] = el;
                  }}
                >
                  {glyph.char}
                </text>
              </clipPath>
            ))
          ) : (
            <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
              {glyphs.map((glyph, i) => (
                <text
                  key={i}
                  ref={(el) => {
                    glyphRefs.current[i] = el;
                  }}
                >
                  {glyph.char}
                </text>
              ))}
            </clipPath>
          )}
        </defs>
      </svg>

      <span ref={revealRef} className="masked-heading__reveal">
        {effectiveOverlap ? (
          layerIndices.map((glyphIdx, slotIndex) => (
            <span
              key={glyphIdx}
              className="masked-heading__layer masked-heading__layer--shadow"
            >
              {outline ? (
                <svg
                  className="masked-heading__outline"
                  aria-hidden="true"
                  focusable="false"
                  style={{
                    stroke: outlineColor || 'currentColor',
                    strokeWidth: Math.max(0, outlineWidth),
                  }}
                >
                  <text
                    ref={(el) => {
                      lineRefs.current[glyphIdx] = el;
                    }}
                  >
                    {glyphs[glyphIdx].char}
                  </text>
                </svg>
              ) : null}
              {renderClipBlock(slotIndex, `${clipId}-${glyphIdx}`)}
            </span>
          ))
        ) : (
          <>
            {outline ? (
              <svg
                className="masked-heading__outline"
                aria-hidden="true"
                focusable="false"
                style={{
                  stroke: outlineColor || 'currentColor',
                  strokeWidth: Math.max(0, outlineWidth),
                }}
              >
                {glyphs.map((glyph, i) => (
                  <text
                    key={i}
                    ref={(el) => {
                      lineRefs.current[i] = el;
                    }}
                  >
                    {glyph.char}
                  </text>
                ))}
              </svg>
            ) : null}
            {renderClipBlock(0, clipId)}
          </>
        )}
      </span>
    </Tag>
  );
};

export default MaskedHeading;
