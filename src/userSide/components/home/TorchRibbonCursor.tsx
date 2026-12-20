import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface FlameParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  decay: number;
  wobble: number;
  wobbleSpeed: number;
  stretch: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  flicker: number;
}

interface TorchFlare {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
}

const TORCH_SELECTOR = '.about-bg-card, .stat-card, .hero-btn-explore, .countdown--pill, .hero-badge';

export function TorchRibbonCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const spotlight = spotlightRef.current;
    if (!canvas || !spotlight) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let targetX = width / 2;
    let targetY = height / 2;
    let spotX = targetX;
    let spotY = targetY;
    let lastX = targetX;
    let lastY = targetY;
    let spotScale = 1;
    let inside = false;
    let raf = 0;

    const flames: FlameParticle[] = [];
    const embers: EmberParticle[] = [];
    const flares: TorchFlare[] = [];

    const updateBorderIllumination = (clientX: number, clientY: number) => {
      const elements = document.querySelectorAll<HTMLElement>(TORCH_SELECTOR);
      const proximity = 240;

      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        const layer = el.closest<HTMLElement>('.zoom-stage-layer');
        if (layer && layer.style.visibility === 'hidden') continue;

        const rect = el.getBoundingClientRect();
        const clampedX = Math.max(rect.left, Math.min(clientX, rect.right));
        const clampedY = Math.max(rect.top, Math.min(clientY, rect.bottom));
        const dist = Math.hypot(clientX - clampedX, clientY - clampedY);

        if (dist < proximity) {
          el.style.setProperty('--torch-x', `${(clientX - rect.left).toFixed(1)}px`);
          el.style.setProperty('--torch-y', `${(clientY - rect.top).toFixed(1)}px`);
        } else if (el.style.getPropertyValue('--torch-x') !== '-999px') {
          el.style.setProperty('--torch-x', '-999px');
          el.style.setProperty('--torch-y', '-999px');
        }
      }
    };

    const clearBorders = () => {
      document.querySelectorAll<HTMLElement>(TORCH_SELECTOR).forEach((el) => {
        el.style.setProperty('--torch-x', '-999px');
        el.style.setProperty('--torch-y', '-999px');
      });
    };

    const spawnFlame = (x: number, y: number, vxBias = 0, vyBias = 0, sizeScale = 1) => {
      if (flames.length > 160) return;
      flames.push({
        x: x + (Math.random() - 0.5) * 8 + 27,
        y: y + (Math.random() - 0.5) * 6 + 37,
        vx: vxBias + (Math.random() - 0.5) * 0.9,
        vy: vyBias - (Math.random() * 1.9 + 1.2),
        radius: (Math.random() * 13 + 11) * sizeScale,
        life: 1,
        decay: 0.026 + Math.random() * 0.02,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: (Math.random() - 0.5) * 0.22,
        stretch: 1.35 + Math.random() * 0.45,
      });
    };

    const spawnEmber = (x: number, y: number, vxBias = 0, vyBias = 0) => {
      if (embers.length > 70) return;
      embers.push({
        x: x + (Math.random() - 0.5) * 10 + 20,
        y: y + (Math.random() - 0.5) * 8 + 20,
        vx: vxBias + (Math.random() - 0.5) * 1.6,
        vy: vyBias - (Math.random() * 2.6 + 1.5),
        size: Math.random() * 2.2 + 1.1,
        life: 1,
        decay: 0.02 + Math.random() * 0.022,
        flicker: Math.random() * Math.PI * 2,
      });
    };

    const tick = () => {
      raf = 0;
      ctx.clearRect(0, 0, width, height);

      // Keep a gentle flickering pilot flame while the cursor is inside the page
      if (inside) {
        if (Math.random() < 0.65) {
          //spawnFlame(targetX, targetY, 0, -0.4, 0.75);
        }
        if (Math.random() < 0.18) {
          spawnEmber(targetX, targetY, 0, -0.5);
        }
      }

      // 1. Warm torchlight aura follow
      // spotX += (targetX - spotX) * 0.18;
      // spotY += (targetY - spotY) * 0.18;
      // spotScale += (1 - spotScale) * 0.12;
      // spotlight.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${spotScale.toFixed(3)})`;

      // ctx.save();
      // ctx.globalCompositeOperation = 'lighter';

      // 2. Click flare waves
      for (let i = flares.length - 1; i >= 0; i--) {
        const w = flares[i];
        w.life -= 0.026;
        if (w.life <= 0) {
          flares.splice(i, 1);
          continue;
        }

        const progress = 1 - w.life;
        const eased = 1 - Math.pow(1 - progress, 3);
        w.radius = 20 + eased * (w.maxRadius - 20);

        const grad = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.radius);
        grad.addColorStop(0, `rgba(255, 243, 214, ${(w.life * 0.48).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(245, 200, 76, ${(w.life * 0.34).toFixed(3)})`);
        grad.addColorStop(0.7, `rgba(216, 64, 44, ${(w.life * 0.18).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(216, 64, 44, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Rising fire plumes (stretched teardrop tongues)
      for (let i = flames.length - 1; i >= 0; i--) {
        const f = flames[i];
        f.wobble += f.wobbleSpeed;
        f.x += f.vx + Math.sin(f.wobble) * 0.5;
        f.y += f.vy;
        f.vy -= 0.055;
        f.vx *= 0.5;
        f.life -= f.decay;

        if (f.life <= 0) {
          flames.splice(i, 1);
          continue;
        }

        const r = Math.max(2, f.radius * (0.28 + 0.32 * f.life));
        const angle = Math.atan2(f.vy, f.vx) + Math.PI / 2;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(angle * 0.35);
        ctx.scale(1, f.stretch);

        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        if (f.life > 0.65) {
          grad.addColorStop(0, `rgba(255, 248, 220, ${(f.life * 0.9).toFixed(3)})`);
          grad.addColorStop(0.28, `rgba(255, 200, 65, ${(f.life * 0.72).toFixed(3)})`);
          grad.addColorStop(0.62, `rgba(245, 115, 25, ${(f.life * 0.42).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(210, 40, 15, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 175, 50, ${(f.life * 0.78).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(220, 60, 20, ${(f.life * 0.56).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(130, 25, 10, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Crackling rising embers
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.flicker += 0.35;
        e.x += e.vx + Math.sin(e.flicker) * 0.45;
        e.y += e.vy;
        e.vy -= 0.03;
        e.vx *= 0.97;
        e.life -= e.decay;

        if (e.life <= 0) {
          embers.splice(i, 1);
          continue;
        }

        const alpha = Math.max(0, e.life * (0.65 + 0.35 * Math.sin(e.flicker)));
        ctx.fillStyle = `rgba(255, 220, 120, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * (0.4 + 0.6 * e.life), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      if (inside || flames.length > 0 || embers.length > 0 || flares.length > 0) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const handleMove = (clientX: number, clientY: number) => {
      if (!inside) {
        spotX = clientX;
        spotY = clientY;
        lastX = clientX;
        lastY = clientY;
        inside = true;
      }

      const dx = clientX - lastX;
      const dy = clientY - lastY;
      const dist = Math.hypot(dx, dy);

      targetX = clientX;
      targetY = clientY;
      spotlight.style.opacity = '1';

      const steps = Math.min(7, Math.max(1, Math.floor(dist / 6)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const px = lastX + dx * t;
        const py = lastY + dy * t;
       // spawnFlame(px, py, dx * 0.05, dy * 0.05, 1.05);
        // if (Math.random() < 0.32) {
        //   spawnEmber(px, py, dx * 0.04, dy * 0.04);
        // }
      }

      lastX = clientX;
      lastY = clientY;

      updateBorderIllumination(clientX, clientY);
      wake();
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);

    const onMouseDown = (e: MouseEvent) => {
      flares.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: 0,
        life: 0
      });

      spotScale = 1.5;
      spotlight.style.opacity = '1';

      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.3;
        const speed = Math.random() * 2.4 + 0.9;
        spawnFlame(
          e.clientX,
          e.clientY,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 0.6,
          1.3
        );
      }

      wake();
    };

    const onLeave = () => {
      inside = false;
      spotlight.style.opacity = '0';

      clearBorders();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div
        ref={spotlightRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 2147483646,
          opacity: 0,
          transition: 'opacity 0.25s ease',
          // background:
          //   'radial-gradient(circle, rgba(245, 200, 76, 0.2) 0%, rgba(242, 169, 60, 0.11) 36%, rgba(216, 64, 44, 0.05) 62%, transparent 74%)',
          mixBlendMode: 'screen',
          willChange: 'transform',
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 2147483647,
        }}
      />
    </>,
    document.body
  );
}