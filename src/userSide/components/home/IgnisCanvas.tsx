import { useEffect, useRef } from 'react';

const EMBER_COLORS = ['#D8402C', '#F2A93C', '#F5C84C'];

export function IgnisCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const createEmber = (randomY = false) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 60,
      radius: Math.random() * 2.2 + 0.8,
      speedY: Math.random() * 0.85 + 0.3,
      driftX: (Math.random() - 0.5) * 0.45,
      alpha: Math.random() * 0.65 + 0.2,
      color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
    });

    const embers = Array.from({ length: 42 }, () => createEmber(true));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const ember of embers) {
        ember.y -= ember.speedY;
        ember.x += ember.driftX;
        if (ember.y < -10) {
          Object.assign(ember, createEmber(false));
        }
        ctx.globalAlpha = ember.alpha;
        ctx.fillStyle = ember.color;
        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      style={{ backgroundColor: 'var(--color-base, #2B1B14)' }}
      aria-hidden="true"
    >
      {/* <img 
        src="/bg.jpeg"
        alt=""
        className="w-full h-full object-cover object-center opacity-70"
        style={{ filter: 'saturate(1.12) contrast(1.05)' }}
      /> */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, rgba(43, 27, 20, 0.25) 0%, rgba(24, 14, 10, 0.88) 85%), linear-gradient(180deg, rgba(24, 14, 10, 0.72) 0%, rgba(24, 14, 10, 0.28) 45%, rgba(24, 14, 10, 0.92) 100%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
