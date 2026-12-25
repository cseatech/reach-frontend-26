import { useEffect, useRef, useState } from 'react';
import heroVolcanoRidgeImg from '../../../assets/hero-volcano-ridge.png';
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

// ...keep Meteor, TrailSpark, and COLORS unchanged...

export function HeroVolcanoEffects({
  blastPoint,
  isMobile,
  reduceMotion,
}: HeroVolcanoEffectsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<TrailSpark[]>([]);
  const scrollWarpRef = useRef(0);
  const [ridgeLoadFailed, setRidgeLoadFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const lastBlastIdRef = useRef(0);

  // Track mouse for warm spotlight + subtle ridge/smoke parallax
  useEffect(() => {
    if (isMobile || reduceMotion) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let raf = 0;
    let nx = 0;
    let ny = 0;

    const onMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      container.style.setProperty('--mx', `${px}px`);
      container.style.setProperty('--my', `${py}px`);

      nx = (px / rect.width - 0.5) * 2;
      ny = (py / rect.height - 0.5) * 2;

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

  // Spawn radial ember sparks right at the exact click point
  useEffect(() => {
    if (reduceMotion || !blastPoint || blastPoint.id === lastBlastIdRef.current) return;
    lastBlastIdRef.current = blastPoint.id;

    const count = isMobile ? 16 : 36;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
      const speed = 130 + Math.random() * 240;
      sparksRef.current.push({
        x: blastPoint.x,
        y: blastPoint.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.5 + Math.random() * 2.4,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.42,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }
  }, [blastPoint, isMobile, reduceMotion]);

  // ...keep your existing scrollWarp & Canvas2D meteor loop unchanged...

  return (
    <div ref={containerRef} className="hero-fx" aria-hidden="true">
      {/* Warm molten horizon glow */}
      <div
        className="hero-fx__volcano-glow"
        style={
          ridgeLoadFailed
            ? {
                height: '42%',
                background:
                  'radial-gradient(ellipse 64% 72% at 50% 100%, rgba(245, 200, 76, 0.28) 0%, rgba(216, 64, 44, 0.24) 42%, rgba(140, 56, 32, 0.12) 65%, transparent 85%)',
              }
            : undefined
        }
      />

      {/* Volcanic ridge with subtle cursor parallax */}
      {!ridgeLoadFailed ? (
        <img
          src={heroVolcanoRidgeImg}
          alt=""
          className="hero-fx__volcano-img"
          decoding="async"
          loading="eager"
          draggable={false}
          onError={() => setRidgeLoadFailed(true)}
          style={{
            transform: `translate3d(calc(-50% + ${parallax.x * -14}px), ${parallax.y * -6}px, 0)`,
          }}
        />
      ) : (
        <div
          className="hero-fx__volcano-fallback"
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 0,
            width: '100%',
            height: '24vh',
            transform: 'translateX(-50%)',
            background:
              'linear-gradient(180deg, transparent 0%, rgba(140, 56, 32, 0.18) 55%, rgba(216, 64, 44, 0.36) 100%)',
          }}
        />
      )}

      {/* Drifting smoke reacting softly to cursor */}
      <div
        className="hero-fx__smoke-layer"
        style={{
          transform: `translate3d(${parallax.x * 10}px, ${parallax.y * 5}px, 0)`,
        }}
      >
        <span className="hero-fx__smoke-puff hero-fx__smoke-puff--left" />
        <span className="hero-fx__smoke-puff hero-fx__smoke-puff--center" />
        <span className="hero-fx__smoke-puff hero-fx__smoke-puff--right" />
      </div>

      {/* Interactive warm cursor spotlight */}
      {!isMobile && !reduceMotion && <div className="hero-fx__cursor-glow" />}

      {/* Click-origin shockwave ring */}
      {!reduceMotion && blastPoint && (
        <span
          key={blastPoint.id}
          className="hero-fx__shockwave"
          style={{ left: `${blastPoint.x}px`, top: `${blastPoint.y}px` }}
        />
      )}

      {/* Meteor streaks, trailing sparks & cursor blast particles */}
      <canvas ref={canvasRef} className="hero-fx__canvas" />
    </div>
  );
}