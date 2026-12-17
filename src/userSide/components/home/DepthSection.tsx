import { useEffect, useRef, type ReactNode } from 'react';

interface DepthSectionProps {
  children: ReactNode;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function DepthSection({ children }: DepthSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // Entering from deep background (bottom of viewport -> center)
      const enterProgress = clamp((vh - rect.top) / (vh * 0.65), 0, 1);

      // Exiting past the camera (bottom of section leaving top of viewport)
      const exitProgress = clamp((vh * 0.45 - rect.bottom) / (vh * 0.45), 0, 1);

      let scale = 1;
      let opacity = 1;
      let blur = 0;
      let translateY = 0;

      if (enterProgress < 1) {
        // Emerging from depth
        const eased = 1 - Math.pow(1 - enterProgress, 3);
        scale = 0.88 + 0.12 * eased;
        opacity = eased;
        blur = (1 - eased) * 6;
        translateY = (1 - eased) * 40;
      } else if (exitProgress > 0) {
        // Zooming past the viewer toward the next section
        const eased = exitProgress * exitProgress;
        scale = 1 + 0.14 * eased;
        opacity = 1 - eased;
        blur = eased * 6;
        translateY = -eased * 30;
      }

      el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{
        willChange: 'transform, opacity, filter',
        transformOrigin: 'center center',
      }}
    >
      {children}
    </div>
  );
}