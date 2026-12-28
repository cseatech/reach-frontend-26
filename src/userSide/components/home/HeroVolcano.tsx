import { useEffect, useRef, useState, type ReactNode } from 'react';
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
  galaxyBackground?: ReactNode;
}

interface Spark {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
  hue: 'gold' | 'amber' | 'ember';
}

export function HeroVolcanoEffects({
  blastPoint,
  isMobile,
  reduceMotion,
  galaxyBackground,
}: HeroVolcanoEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollWarpRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const surgeRef = useRef(0);
  const lastBlastIdRef = useRef(0);

  const [scrollWarp, setScrollWarp] = useState(0);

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
    const onMove = (e: MouseEvent) => {
      pointerRef.current = {
        x: (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2,
        y: (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2,
      };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [isMobile, reduceMotion]);

  useEffect(() => {
    if (!blastPoint || reduceMotion || blastPoint.id === lastBlastIdRef.current) return;
    lastBlastIdRef.current = blastPoint.id;
    surgeRef.current = 1;
  }, [blastPoint, reduceMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const sparkCount = isMobile ? 45 : 95;
    const sparks: Spark[] = Array.from({ length: sparkCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.16 + Math.random() * 0.44,
      speed: (0.28 + Math.random() * 0.45) * (Math.random() > 0.2 ? 1 : -0.6),
      size: 1 + Math.random() * 2.2,
      alpha: 0.35 + Math.random() * 0.65,
      hue: Math.random() > 0.65 ? 'gold' : Math.random() > 0.3 ? 'amber' : 'ember',
    }));

    let raf = 0;
    let last = performance.now();
    let rotation = 0;

    const drawSpiralArm = (
      cx: number,
      cy: number,
      baseRadius: number,
      armOffset: number,
      time: number,
      lineWidth: number,
      strokeStyle: string
    ) => {
      ctx.beginPath();
      const steps = 110;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const theta = t * Math.PI * 3.1 + armOffset + rotation;
        const wave = Math.sin(t * 14 - time * 3.2 + armOffset * 2) * (6 + t * 14);
        const r = baseRadius * (0.14 + t * 0.68) + wave;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r * 0.78;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    };

    const render = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const time = now * 0.001;

      surgeRef.current *= Math.exp(-dt * 2.4);
      const warp = scrollWarpRef.current;
      const speedMult = reduceMotion ? 0 : 1 + warp * 2.6 + surgeRef.current * 3.2;
      rotation += dt * 0.34 * speedMult;

      const cx = width * 0.5 + pointerRef.current.x * -14;
      const cy = height * 0.5 + pointerRef.current.y * -9;
      const maxR = Math.max(width, height) * (0.56 + warp * 0.14);

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 3 sweeping molten fire-spiral arms (outer ember bloom + core flame)
      const arms = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
      for (let a = 0; a < arms.length; a += 1) {
        const arm = arms[a];
        drawSpiralArm(
          cx,
          cy,
          maxR,
          arm,
          time,
          isMobile ? 16 : 24,
          'rgba(216, 64, 44, 0.18)'
        );
        drawSpiralArm(
          cx,
          cy,
          maxR,
          arm,
          time,
          isMobile ? 7 : 11,
          'rgba(242, 169, 60, 0.42)'
        );
        drawSpiralArm(
          cx,
          cy,
          maxR,
          arm,
          time,
          isMobile ? 2.2 : 3.2,
          'rgba(255, 244, 220, 0.72)'
        );
      }

      // Orbiting fire sparks along the spiral
      for (let i = 0; i < sparks.length; i += 1) {
        const s = sparks[i];
        if (!reduceMotion) s.angle += dt * s.speed * speedMult;
        const spiralAngle = s.angle + s.radius * 5.2;
        const r = s.radius * maxR;
        const x = cx + Math.cos(spiralAngle) * r;
        const y = cy + Math.sin(spiralAngle) * r * 0.78;
        const flicker = 0.65 + 0.35 * Math.sin(time * 7 + i);

        ctx.fillStyle =
          s.hue === 'gold'
            ? `rgba(255, 244, 220, ${s.alpha * flicker})`
            : s.hue === 'amber'
              ? `rgba(245, 200, 76, ${s.alpha * flicker})`
              : `rgba(216, 64, 44, ${s.alpha * flicker})`;

        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [isMobile, reduceMotion]);

  return (
    <div className="hero-fx" aria-hidden="true">
      {galaxyBackground ? (
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          {galaxyBackground}
        </div>
      ) : null}

      <canvas
        ref={canvasRef}
        className="hero-fx__spiral-canvas"
        style={{
          transform: `scale(${(1 + scrollWarp * 0.14).toFixed(3)})`,
        }}
      />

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