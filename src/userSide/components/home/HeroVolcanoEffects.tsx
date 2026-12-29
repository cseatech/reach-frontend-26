import { useEffect, useRef, useState, type ReactNode } from 'react';
import './HeroVolcanoEffects.css';
import volcanoHeroBg from '../../../assets/volcano-hero-bg.png';
import phoenixWings from '../../../assets/phoenix-wings.png';

export interface BlastPoint {
  id: number;
  x: number;
  y: number;
}

interface HeroVolcanoEffectsProps {
  blastPoint: BlastPoint | null;
  isMobile: boolean;
  reduceMotion: boolean;
  galaxyBackground?: ReactNode;
}

// Big comets: head position as a fraction of the hero, matching your mockup
const COMETS = [
  { x: 0.29, y: 0.06, len: 155, r: 4.4, period: 5.2, offset: 0.5 },
  { x: 0.61, y: 0.17, len: 195, r: 4.8, period: 6.0, offset: 0.45 },
  { x: 0.27, y: 0.49, len: 150, r: 3.6, period: 5.6, offset: 0.05 },
  { x: 0.52, y: 0.05, len: 115, r: 2.8, period: 4.4, offset: 0.75 },
  { x: 0.92, y: 0.03, len: 125, r: 3.8, period: 5.0, offset: 0.25 },
];

const ANGLE = 0.62; // meteor fall direction: down and to the left
const DX = -Math.cos(ANGLE);
const DY = Math.sin(ANGLE);

// #9 Wind-swept storm direction: bottom-left -> top-right
const STORM_ANGLE = -0.62;
const SX = Math.cos(STORM_ANGLE);
const SY = Math.sin(STORM_ANGLE);

function glowSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,250,220,1)');
  grad.addColorStop(0.18, 'rgba(255,196,86,0.95)');
  grad.addColorStop(0.45, 'rgba(240,98,24,0.35)');
  grad.addColorStop(1, 'rgba(180,40,10,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function HeroVolcanoEffects({ blastPoint, isMobile, reduceMotion }: HeroVolcanoEffectsProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrollWarp, setScrollWarp] = useState(0);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const onScroll = () =>
      setScrollWarp(Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85))));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reduceMotion]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return undefined;

    const sprite = glowSprite();
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);
    let w = 1;
    let h = 1;
    let raf = 0;
    let last = performance.now();
    let time = 0;

    // Meteor shower background streaks
    const makeStreak = () => ({
      x: rand(0, 1.2),
      y: rand(-0.1, 0.75),
      v: rand(75, 185),
      len: rand(10, 30),
      a: rand(0.28, 0.78),
    });

    // #9 Wind-swept ember spark storm (bottom-left -> top-right gusts)
    const makeStormSpark = (initial: boolean) => {
      const isBokeh = Math.random() < 0.16;
      return {
        x: initial ? rand(0, 1) : rand(-0.08, 0.82),
        y: initial ? rand(0, 1) : rand(0.62, 1.05),
        v: isBokeh ? rand(75, 130) : rand(140, 290),
        len: isBokeh ? 4 : rand(10, 26),
        r: isBokeh ? rand(2.2, 4.4) : rand(0.9, 1.9),
        a: isBokeh ? rand(0.24, 0.48) : rand(0.38, 0.88),
        sway: rand(0, 6.28),
        isBokeh,
      };
    };

    // Rising crater embers
    const makeEmber = (initial: boolean) => ({
      x: Math.random() < 0.5 ? rand(0, 0.4) : rand(0.6, 1),
      y: initial ? rand(0.15, 1) : rand(0.75, 1),
      v: rand(18, 60),
      r: rand(1, Math.random() < 0.08 ? 8 : 3.5),
      phase: rand(0, 6.28),
    });

    const streaks = Array.from({ length: isMobile ? 26 : 64 }, makeStreak);
    const stormSparks = Array.from({ length: isMobile ? 36 : 85 }, () => makeStormSpark(true));
    const embers = Array.from({ length: isMobile ? 32 : 76 }, () => makeEmber(true));

    const line = (
      x: number,
      y: number,
      dirX: number,
      dirY: number,
      len: number,
      width: number,
      a: number
    ) => {
      const tx = x - dirX * len;
      const ty = y - dirY * len;
      const grad = ctx.createLinearGradient(x, y, tx, ty);
      grad.addColorStop(0, `rgba(255,226,150,${a})`);
      grad.addColorStop(0.35, `rgba(248,124,34,${a * 0.6})`);
      grad.addColorStop(1, 'rgba(160,40,10,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    };

    const dot = (x: number, y: number, r: number, a: number) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
    };

    const draw = (dt: number) => {
      time += dt;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      const scale = isMobile ? 0.6 : Math.min(1.3, w / 1344);

      // 1. Meteor shower background streaks
      streaks.forEach((s, i) => {
        s.x += (DX * s.v * dt) / w;
        s.y += (DY * s.v * dt) / h;
        if (s.x < -0.05 || s.y > 0.8) {
          streaks[i] = { ...makeStreak(), y: rand(-0.15, 0) };
          return;
        }
        line(s.x * w, s.y * h, DX, DY, s.len, 1.4, s.a);
      });

      // 2. Upgraded burning asteroid comets (smoky wake + inner core + peeling sparks)
      COMETS.forEach((c) => {
        const p = (time / c.period + c.offset) % 1;
        const travel = (p - 0.5) * 260 * scale;
        const a = Math.min(1, Math.sin(p * Math.PI) * 1.5);
        const x = c.x * w + DX * travel;
        const y = c.y * h + DY * travel;
        const r = c.r * scale;
        const tailLen = c.len * scale;

        // Wide smoky ash wake
        const tx = x - DX * tailLen;
        const ty = y - DY * tailLen;
        const smoke = ctx.createLinearGradient(x, y, tx, ty);
        smoke.addColorStop(0, `rgba(180,72,24,${a * 0.3})`);
        smoke.addColorStop(0.5, `rgba(92,34,14,${a * 0.18})`);
        smoke.addColorStop(1, 'rgba(30,10,4,0)');
        ctx.strokeStyle = smoke;
        ctx.lineWidth = r * 5.4;
        ctx.beginPath();
        ctx.moveTo(x - DX * 8, y - DY * 8);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Fiery outer wake & hot inner core
        line(x, y, DX, DY, tailLen, r * 3, a * 0.38);
        line(x, y, DX, DY, tailLen, r * 1.3, a);
        line(x, y, DX, DY, tailLen * 0.55, r * 0.6, a * 0.95);

        // Ember fragments peeling off the tail
        for (let k = 1; k <= 3; k += 1) {
          const d = tailLen * 0.2 * k + Math.sin(time * 18 + k * 4) * 5;
          const px = x - DX * d + Math.cos(time * 12 + k * 3) * (k * 2.2);
          const py = y - DY * d + Math.sin(time * 14 + k * 5) * (k * 2.2);
          dot(px, py, Math.max(1.5, r * (1.2 - k * 0.22)), a * (0.72 - k * 0.15));
        }

        // Incandescent burning head
        dot(x, y, r * 4.8, a);
      });

      // 3. #9 Wind-Swept Ember Spark Storm (diagonal bottom-left -> top-right)
      stormSparks.forEach((s, i) => {
        const gust = Math.sin(time * 3.2 + s.sway) * 24;
        s.x += ((SX * s.v + gust * 0.4) * dt) / w;
        s.y += ((SY * s.v - gust * 0.2) * dt) / h;
        if (s.x > 1.06 || s.y < -0.08) {
          stormSparks[i] = makeStormSpark(false);
          return;
        }
        const edgeFade = Math.min(1, s.y * 4, (1.05 - s.x) * 4);
        if (s.isBokeh) {
          dot(s.x * w, s.y * h, s.r * 2.6, s.a * edgeFade);
        } else {
          line(s.x * w, s.y * h, SX, SY, s.len, s.r, s.a * edgeFade);
        }
      });

      // 4. Rising crater embers
      embers.forEach((e, i) => {
        e.y -= (e.v * dt) / h;
        e.x += (Math.sin(time * 1.8 + e.phase) * 12 * dt) / w;
        if (e.y < 0.08) {
          embers[i] = makeEmber(false);
          return;
        }
        const fade = Math.min(1, (e.y - 0.08) * 3);
        const big = e.r > 3.5;
        dot(
          e.x * w,
          e.y * h,
          e.r * 2.2,
          fade * (big ? 0.45 : 0.75 + 0.25 * Math.sin(time * 8 + e.phase))
        );
      });
    };

    const resize = () => {
      w = Math.max(1, wrap.clientWidth);
      h = Math.max(1, wrap.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) draw(0);
    };

    const tick = (now: number) => {
      draw(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(tick);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    if (!reduceMotion) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isMobile, reduceMotion]);

  return (
    <div ref={wrapRef} className="hero-fx" aria-hidden="true">
      {/* Volcano (UNCHANGED) */}
      <img
        src={volcanoHeroBg}
        alt=""
        className="hero-fx__bg-img"
        style={{ scale: `${(1 + scrollWarp * 0.08).toFixed(3)}` }}
      />

      {/* #4 Dual-layer backlight halo */}
      <div className="hero-fx__backlight-halo" />
      <div className="hero-fx__backlight-core" />

      {/* Wings (UNCHANGED) */}
      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          className={`hero-fx__wing-slot hero-fx__wing-slot--${side}`}
          style={{ scale: `${(1 + scrollWarp * 0.1).toFixed(3)}` }}
        >
          <div className="hero-fx__wing hero-fx__wing--echo">
            <img src={phoenixWings} alt="" />
          </div>
          <div className="hero-fx__wing">
            <img src={phoenixWings} alt="" />
          </div>
        </div>
      ))}

      {/* #3 3-layer rolling ground fog & crimson smoke */}
      <div className="hero-fx__ground-fog hero-fx__ground-fog--back" />
      <div className="hero-fx__ground-fog hero-fx__ground-fog--mid" />
      <div className="hero-fx__ground-fog hero-fx__ground-fog--front" />

      <canvas ref={canvasRef} className="hero-fx__canvas" />
      <div className="hero-fx__center-scrim" />

      {!reduceMotion && blastPoint && (
        <span
          key={blastPoint.id}
          className="hero-fx__shockwave"
          style={{ left: `${blastPoint.x}px`, top: `${blastPoint.y}px` }}
        />
      )}
    </div>
  );
}