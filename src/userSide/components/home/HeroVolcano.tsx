import { useEffect, useRef, useState } from 'react';
import LineSpiral from './LineSpiral';
import './HeroVolcano.css';

export interface BlastPoint {
  id: number;
  x: number;
  y: number;
}

interface HeroVolcanoEffectsProps {
  blastPoint: BlastPoint | null;
  isMobile: boolean;
  reduceMotion: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  flickerPhase: number;
}

const FIRE_SPIRAL_COLORS = ['#FFF4DC', '#F5C84C', '#F2A93C', '#D8402C', '#8C3820'];
const EMBER_COLORS = ['#FFF4DC', '#F5C84C', '#F2A93C', '#D8402C'];

export function HeroVolcanoEffects({
  blastPoint,
  isMobile,
  reduceMotion,
}: HeroVolcanoEffectsProps) {
  const embersCanvasRef = useRef<HTMLCanvasElement>(null);
  const embersRef = useRef<Ember[]>([]);
  const lastBlastIdRef = useRef(0);
  const scrollWarpRef = useRef(0);

  const [scrollWarp, setScrollWarp] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
      scrollWarpRef.current = p;
      setScrollWarp(p);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isMobile || reduceMotion) return undefined;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          setParallax({ x: nx, y: ny });
        });
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, [isMobile, reduceMotion]);

  useEffect(() => {
    if (reduceMotion || !blastPoint || blastPoint.id === lastBlastIdRef.current) return;
    lastBlastIdRef.current = blastPoint.id;

    const count = isMobile ? 18 : 38;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 110 + Math.random() * 250;
      embersRef.current.push({
        x: blastPoint.x,
        y: blastPoint.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 1.5 + Math.random() * 2.6,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.55,
        color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
        flickerPhase: Math.random() * Math.PI * 2,
      });
    }
  }, [blastPoint, isMobile, reduceMotion]);

  useEffect(() => {
    const canvas = embersCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const maxDpr = isMobile ? 1.25 : 1.5;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const spawnAmbientEmber = (): Ember => {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.min(w, h) * (0.22 + Math.random() * 0.28);
      const cx = w * 0.5 + Math.cos(angle) * radius;
      const cy = h * 0.5 + Math.sin(angle) * radius;
      const tangentX = -Math.sin(angle);
      const tangentY = Math.cos(angle);
      const swirlSpeed = 24 + Math.random() * 42;

      return {
        x: cx,
        y: cy,
        vx: tangentX * swirlSpeed + (Math.random() - 0.5) * 18,
        vy: tangentY * swirlSpeed - (28 + Math.random() * 44),
        size: 1.1 + Math.random() * 2.2,
        life: 0,
        maxLife: 1.4 + Math.random() * 1.4,
        color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
        flickerPhase: Math.random() * Math.PI * 2,
      };
    };

    if (reduceMotion) {
      ctx.clearRect(0, 0, w, h);
      return () => window.removeEventListener('resize', resize);
    }

    let raf = 0;
    let last = performance.now();
    const maxEmbers = isMobile ? 55 : 115;

    const tick = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.004, (now - last) / 1000));
      last = now;
      const warpMult = 1 + scrollWarpRef.current * 2.2;

      ctx.clearRect(0, 0, w, h);

      const list = embersRef.current;
      while (list.length < maxEmbers && Math.random() < dt * 40) {
        list.push(spawnAmbientEmber());
      }

      for (let i = list.length - 1; i >= 0; i -= 1) {
        const e = list[i];
        e.life += dt;
        if (e.life >= e.maxLife) {
          list.splice(i, 1);
          continue;
        }

        e.x += e.vx * warpMult * dt;
        e.y += e.vy * warpMult * dt;
        e.vy -= 14 * dt;

        const progress = e.life / e.maxLife;
        const fade = Math.sin(progress * Math.PI);
        const flicker = 0.65 + 0.35 * Math.sin(now * 0.016 + e.flickerPhase);

        ctx.globalAlpha = Math.max(0, fade * flicker);
        ctx.fillStyle = e.color;
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * (1 - progress * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      embersRef.current = [];
    };
  }, [isMobile, reduceMotion]);

  return (
    <div className="hero-fx" aria-hidden="true">
      <div className="hero-fx__ember-backdrop" />
      <div className="hero-fx__fire-aura" />

      <div
        className="hero-fx__spiral-wrap"
        style={{
          transform: `translate3d(${(parallax.x * -10).toFixed(1)}px, ${(parallax.y * -8).toFixed(1)}px, 0) scale(${(1 + scrollWarp * 0.18).toFixed(3)})`,
        }}
      >
        <LineSpiral
          colors={FIRE_SPIRAL_COLORS}
          colorSpread={1.15}
          colorSpeed={0.14}
          lines={isMobile ? 3 : 4}
          layers={isMobile ? 2 : 3}
          twist={1.25}
          direction="clockwise"
          speed={1.15 + scrollWarp * 2.4}
          spin={0.3}
          thickness={1.35}
          warp={0.75}
          streaks={0.9}
          depth={1.25}
          blur={0.4}
          glow={0.95}
          brightness={1.0}
          grain={0.04}
          fade={0.22}
          opacity={0.92}
          intro={!reduceMotion}
          mouseInteraction={!isMobile && !reduceMotion}
          mouseStrength={1.2}
          clickBurst={!reduceMotion}
          paused={reduceMotion}
          dpr={1.25}
        />
      </div>

      <canvas ref={embersCanvasRef} className="hero-fx__embers-canvas" />
      <div className="hero-fx__center-vignette" />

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