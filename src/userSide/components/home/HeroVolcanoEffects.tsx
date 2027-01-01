import { useEffect, useRef, type ReactNode } from 'react';
import './HeroVolcanoEffects.css';
import { drawVolcano } from './Volcano';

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
  showVolcano?: boolean;
  showAtmosphere?: boolean;
}

const COMETS = [
  { x: 0.29, y: 0.06, len: 130, r: 4.2, period: 5.2, offset: 0.5 },
  { x: 0.61, y: 0.17, len: 170, r: 4.6, period: 6.0, offset: 0.45 },
  { x: 0.27, y: 0.49, len: 140, r: 3.4, period: 5.6, offset: 0.05 },
  { x: 0.52, y: 0.05, len: 100, r: 2.6, period: 4.4, offset: 0.75 },
  { x: 0.92, y: 0.03, len: 110, r: 3.6, period: 5.0, offset: 0.25 },
];

const ANGLE = 0.62;
const DX = -Math.cos(ANGLE);
const DY = Math.sin(ANGLE);

// Eruption timing in seconds (keep in step with the CSS)
const ERUPT_AT = 0.6;
const ERUPT_END = 4.8;

type Kind = 'smoke' | 'flame' | 'spark';
interface Particle {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
  spin: number;
}

// Ragged cloud made of many small blobs, so flames and ash never look like balls
function puffSprite(rgb: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 26; i += 1) {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.random() * 34;
    const x = 64 + Math.cos(ang) * dist;
    const y = 64 + Math.sin(ang) * dist;
    const r = 10 + Math.random() * 20;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${rgb},0.3)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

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

export function HeroVolcanoEffects({
  blastPoint,
  isMobile,
  reduceMotion,
  showVolcano = true,
  showAtmosphere = true,
}: HeroVolcanoEffectsProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introStartRef = useRef(performance.now());
  const volcanoRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (volcanoRef.current) drawVolcano(volcanoRef.current, isMobile);
  }, [isMobile]);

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
    let parts: Particle[] = [];
    let plumes: Particle[] = [];
    let plumeClock = 0;
    const smokeImg = puffSprite('82,60,55');
    const flameImg = puffSprite('255,120,28');
    const coreImg = puffSprite('255,214,120');
    const bg = wrap.querySelector<HTMLElement>('.hero-fx__bg-img');

    // Volcano drawing position -> screen position (same crop as the CSS)
    const place = (vx: number, vy: number) => {
      const W = isMobile ? 600 : 1627;
      const H = isMobile ? 1136 : 909;
      const fit = Math.max(w / W, h / H) * 1.06;
      const x = isMobile ? 300 + (vx - 813) * 0.55 : vx;
      const soft = vy < 750 ? 750 - (750 - vy) * 0.5 : vy;
      const y = isMobile ? H - (909 - soft) * 2.2 : vy;
      return { x: w / 2 + (x - W / 2) * fit, y: h - (H - y) * fit, fit };
    };

    const spawn = (kind: Kind) => {
      const k = Math.min(1.3, h / 850);
      const base = { kind, life: 0, rot: rand(0, 6.28), spin: rand(-0.8, 0.8), y: place(813, 735).y };
      if (kind === 'smoke') {
        parts.push({ ...base, x: w * 0.5 + rand(-50, 50) * k, vx: rand(-55, 55) * k,
          vy: -rand(110, 260) * k, size: rand(50, 90) * k * (isMobile ? 0.55 : 1), maxLife: rand(2.6, 4.2) });
      } else if (kind === 'flame') {
        parts.push({ ...base, x: w * 0.5 + rand(-w * 0.045, w * 0.045), vx: rand(-45, 45) * k,
          vy: -rand(220, 520) * k, size: rand(30, 75) * k, maxLife: rand(0.6, 1.3) });
      } else {
        const angle = rand(-0.6, 0.6);
        const speed = rand(300, 780) * k;
        parts.push({ ...base, x: w * 0.5 + rand(-30, 30), vx: Math.sin(angle) * speed,
          vy: -Math.cos(angle) * speed, size: rand(0.8, 2.6), maxLife: rand(1, 2.4) });
      }
    };

    // Fractional particles carry over, so the flow stays smooth at any frame rate
    const carry: Record<Kind, number> = { smoke: 0, flame: 0, spark: 0 };
    const emit = (kind: Kind, amount: number) => {
      carry[kind] += amount;
      while (carry[kind] >= 1) {
        spawn(kind);
        carry[kind] -= 1;
      }
    };

    const puff = (img: HTMLCanvasElement, p: Particle, size: number, stretch: number, a: number) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.translate(p.x, p.y);
      ctx.scale(1, stretch);
      ctx.rotate(p.rot);
      ctx.drawImage(img, -size, -size, size * 2, size * 2);
      ctx.restore();
    };

    const makeStreak = () => ({
      x: rand(0, 1.2), y: rand(-0.1, 0.75), v: rand(70, 170), len: rand(8, 26), a: rand(0.35, 0.85),
    });
    const makeEmber = (initial: boolean) => ({
      x: Math.random() < 0.5 ? rand(0, 0.4) : rand(0.6, 1),
      y: initial ? rand(0.15, 1) : rand(0.75, 1),
      v: rand(18, 60),
      r: rand(1, Math.random() < 0.08 ? 8 : 3.5),
      phase: rand(0, 6.28),
    });
    const streaks = Array.from({ length: isMobile ? 24 : 60 }, makeStreak);
    const embers = Array.from({ length: isMobile ? 35 : 90 }, () => makeEmber(true));

    const line = (x: number, y: number, len: number, width: number, a: number) => {
      const tx = x - DX * len;
      const ty = y - DY * len;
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

    const resize = () => {
      w = Math.max(1, wrap.clientWidth || window.innerWidth);
      h = Math.max(1, wrap.clientHeight || window.innerHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      time += dt;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      const scale = isMobile ? 0.6 : Math.min(1.3, w / 1344);

      if (bg && !reduceMotion) {
        const warp = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
        bg.style.scale = (1 + warp * 0.08).toFixed(3);
      }

      // Eruption strength: quick build, hold, then die down
      const intro = (now - introStartRef.current) / 1000;
      if (!reduceMotion && intro >= ERUPT_AT && intro < ERUPT_END) {
        const power = Math.min(1, (intro - ERUPT_AT) / 0.3, (ERUPT_END - intro) / 1.8);
        const amount = power * dt * (isMobile ? 0.5 : 1);
        if (showVolcano) emit('smoke', amount * 22);
        emit('flame', amount * 90);
        emit('spark', amount * 170);
      }

      // Constant smoke from the vents, placed to match the volcano drawing
      if (showVolcano && !reduceMotion && intro > ERUPT_AT) {
        plumeClock += dt;
        while (plumeClock > (isMobile ? 0.32 : 0.16)) {
          plumeClock -= isMobile ? 0.32 : 0.16;
          [[395, 740, 0.8], [1224, 744, 0.8], [813, 722, 1.5]].forEach(([vx, vy, strength]) => {
            const at = place(vx, vy);
            const fit = isMobile ? 0.7 : at.fit;
            plumes.push({
              kind: 'smoke', life: 0, rot: rand(0, 6.28), spin: rand(-0.35, 0.35),
              x: at.x + rand(-8, 8), y: at.y,
              vx: (vx - 813) * 0.04 + rand(-8, 8), vy: -rand(38, 62) * fit,
              size: rand(16, 30) * fit * strength, maxLife: rand(5, 8) * strength,
            });
          });
        }
      }
      plumes = plumes.filter((p) => (p.life += dt) < p.maxLife);
      plumes.forEach((p) => {
        const q = p.life / p.maxLife;
        p.x += (p.vx + Math.sin(time * 0.8 + p.rot) * 14) * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        puff(smokeImg, p, p.size * (1 + q * 4), 1, Math.min(1, q * 6) * (1 - q) * (isMobile ? 0.6 : 1));
        if (!isMobile) puff(smokeImg, p, p.size * (0.6 + q * 2.5), 1, Math.min(1, q * 6) * (1 - q)); // dense core
        if (q < 0.18) puff(flameImg, p, p.size * 1.2, 1.3, (0.18 - q) * 2); // lit from below
      });

      // Molten lava shimmer on the rivers and crater
      if (!reduceMotion && intro > ERUPT_AT) {
        ctx.globalCompositeOperation = 'lighter';
        [[813, 735], [760, 735], [866, 733], [655, 800], [590, 875], [970, 795], [1055, 875], [815, 820]]
          .forEach(([vx, vy], i) => {
            const beat = 0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.7);
            const { x, y, fit } = place(vx, vy);
            dot(x, y, (26 + beat * 14) * fit, 0.14 + beat * 0.18);
          });
        ctx.globalCompositeOperation = 'source-over';
      }

      // Meteor streaks
      streaks.forEach((s, i) => {
        s.x += (DX * s.v * dt) / w;
        s.y += (DY * s.v * dt) / h;
        if (s.x < -0.05 || s.y > 0.8) {
          streaks[i] = { ...makeStreak(), y: rand(-0.15, 0) };
          return;
        }
        line(s.x * w, s.y * h, s.len, 1.6, s.a);
      });

      // Asteroids
      COMETS.forEach((c) => {
        const p = (time / c.period + c.offset) % 1;
        const travel = (p - 0.5) * 260 * scale;
        const a = Math.min(1, Math.sin(p * Math.PI) * 1.5);
        const x = c.x * w + DX * travel;
        const y = c.y * h + DY * travel;
        const r = c.r * scale;
        line(x, y, c.len * scale, r * 3, a * 0.35);
        line(x, y, c.len * scale, r * 1.3, a);
        dot(x, y, r * 4.5, a);
      });

      // Eruption: ash smoke, then fire, then molten sparks
      parts = parts.filter((p) => {
        p.life += dt;
        return p.life < p.maxLife && p.y < h + 40;
      });
      (['smoke', 'flame', 'spark'] as Kind[]).forEach((kind) => {
        ctx.globalCompositeOperation = kind === 'smoke' ? 'source-over' : 'lighter';
        parts.forEach((p) => {
          if (p.kind !== kind) return;
          const q = p.life / p.maxLife;
          p.vx += Math.sin(time * 3 + p.rot) * (kind === 'spark' ? 20 : 70) * dt;
          p.vy += (kind === 'spark' ? 480 : 0) * dt;
          if (kind === 'smoke') p.vy *= 1 - 0.35 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;

          if (kind === 'smoke') {
            puff(smokeImg, p, p.size * (0.7 + q * 2.2), 1, Math.sin(q * Math.PI) * 0.6);
          } else if (kind === 'flame') {
            puff(flameImg, p, p.size * (0.6 + q), 1.7, (1 - q) * 0.85);
            if (q < 0.4) puff(coreImg, p, p.size * 0.6, 1.6, (0.4 - q) * 1.8);
          } else {
            const green = Math.round(230 - q * 180);
            ctx.strokeStyle = `rgba(255,${green},${Math.round(120 - q * 110)},${(1 - q * q).toFixed(3)})`;
            ctx.lineWidth = p.size * (1 - q * 0.5);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
            ctx.stroke();
          }
        });
      });
      ctx.globalCompositeOperation = 'source-over';

      // Rising embers
      embers.forEach((e, i) => {
        e.y -= (e.v * dt) / h;
        e.x += (Math.sin(time * 1.8 + e.phase) * 12 * dt) / w;
        if (e.y < 0.08) {
          embers[i] = makeEmber(false);
          return;
        }
        const fade = Math.min(1, (e.y - 0.08) * 3);
        dot(e.x * w, e.y * h, e.r * 2.2,
          fade * (e.r > 3.5 ? 0.45 : 0.75 + 0.25 * Math.sin(time * 8 + e.phase)));
      });

      raf = requestAnimationFrame(tick);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isMobile, reduceMotion, showVolcano]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !showVolcano || showAtmosphere) return undefined;

    let raf = 0;
    const updateFade = () => {
      raf = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / (Math.max(window.innerHeight, 1) * 0.75)));
      const opacity = 1 - progress;
      wrap.style.opacity = opacity.toFixed(3);
      wrap.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateFade);
    };

    updateFade();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [showVolcano, showAtmosphere]);

  return (
    <div
      ref={wrapRef}
      className="hero-fx"
      aria-hidden="true"
      style={
        showAtmosphere
          ? undefined
          : {
              position: 'fixed',
              inset: 0,
              zIndex: 0,
              backgroundColor: 'transparent',
              willChange: 'opacity',
            }
      }
    >
      {showVolcano && <canvas ref={volcanoRef} className="hero-fx__bg-img" />}
      {showAtmosphere && (
        <>
          <div className="hero-fx__eruption-pillar" />
          <div className="hero-fx__backlight-halo" />
          <div className="hero-fx__backlight-core" />
          <div className="hero-fx__center-scrim" />
        </>
      )}
      {showVolcano && (
        <>
          <div className="hero-fx__ground-fog hero-fx__ground-fog--back" />
          <div className="hero-fx__ground-fog hero-fx__ground-fog--mid" />
          <div className="hero-fx__ground-fog hero-fx__ground-fog--front" />
        </>
      )}
      <canvas ref={canvasRef} className="hero-fx__canvas" />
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