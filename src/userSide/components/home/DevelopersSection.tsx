import { useEffect, useRef } from 'react';
import developersData from '../../data/developers.json';

export function DevelopersSection() {
  const bounceRootRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef<number>(-1);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const bounceRoot = bounceRootRef.current;
    if (!bounceRoot) return;
    const cards = Array.from(bounceRoot.querySelectorAll('.bounce-cards__card')) as HTMLElement[];
    const PATTERN = [1, 0.5, -0.3, -1, 0.2, 0.75];
    const middle = (cards.length - 1) / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slots = cards.map((_, i) => ({
      x: (i - middle) * 85,
      y: 0,
      rotate: 10 * PATTERN[i % PATTERN.length],
    }));
    const bodies = slots.map((slot) => ({
      x: slot.x,
      y: slot.y,
      rotate: slot.rotate,
      scale: reduce ? 1 : 0,
      vx: 0,
      vy: 0,
      vr: 0,
      vs: 0,
    }));
    let raf = 0;
    let last = performance.now();

    const step = (val: number, vel: number, target: number, k: number, d: number, dt: number): [number, number] => {
      const next = vel + ((target - val) * k - vel * d) * dt;
      return [val + next * dt, next];
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      let moving = 0;
      const active = activeIndexRef.current;

      cards.forEach((el, i) => {
        const card = bodies[i];
        const slot = slots[i];
        let tx = slot.x;
        let ty = slot.y;
        let tr = slot.rotate;
        let ts = 1;
        if (active >= 0) {
          if (i === active) {
            ty = slot.y - 10;
            tr = 0;
            ts = 1.08;
          } else {
            tx = slot.x + Math.sign(i - active) * 140;
          }
        }
        [card.x, card.vx] = step(card.x, card.vx, tx, 210, 21, dt);
        [card.y, card.vy] = step(card.y, card.vy, ty, 210, 21, dt);
        [card.rotate, card.vr] = step(card.rotate, card.vr, tr, 210, 21, dt);
        [card.scale, card.vs] = reduce ? [ts, 0] : step(card.scale, card.vs, ts, 170, 12.8, dt);
        moving +=
          Math.abs(card.vx) +
          Math.abs(card.vy) +
          Math.abs(card.vs) * 50 +
          Math.abs(tx - card.x) +
          Math.abs(ts - card.scale) * 50;
        el.style.transform = `translate(-50%, -50%) translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, 0) rotate(${card.rotate.toFixed(2)}deg) scale(${Math.max(0, card.scale).toFixed(4)})`;
        el.style.zIndex = i === active ? String(cards.length + 1) : String(i + 1);
        el.toggleAttribute('data-active', i === active);
      });
      if (moving > 0.05) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    wakeRef.current = wake;

    const enterHandlers = cards.map((el, i) => {
      const onEnter = () => {
        activeIndexRef.current = i;
        wake();
      };
      el.addEventListener('pointerenter', onEnter);
      return { el, onEnter };
    });

    const onLeave = () => {
      // Only auto-reset on mouse hover; keep arrow selection on touch devices
      if (window.matchMedia('(hover: hover)').matches) {
        activeIndexRef.current = -1;
        wake();
      }
    };

    bounceRoot.addEventListener('pointerleave', onLeave);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      enterHandlers.forEach(({ el, onEnter }) => el.removeEventListener('pointerenter', onEnter));
      bounceRoot.removeEventListener('pointerleave', onLeave);
      wakeRef.current = null;
    };
  }, []);

  const stepDeveloper = (dir: -1 | 1) => {
    const total = developersData.length;
    if (!total) return;
    if (activeIndexRef.current < 0) {
      activeIndexRef.current = dir === 1 ? 0 : total - 1;
    } else {
      activeIndexRef.current = (activeIndexRef.current + dir + total) % total;
    }
    wakeRef.current?.();
  };

  return (
    <section className="section" id="developers">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">DEVELOPERS</h2>
        </div>

        <div ref={bounceRootRef} className="bounce-cards">
          {developersData.map((dev) => (
            <div key={dev.id} className="bounce-cards__card">
              <img src={dev.image} alt={dev.name} draggable={false} />
              <div className="bounce-cards__info">
                <h3>{dev.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '0.4rem' }}>
                  <a
                    href={dev.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    style={{ color: 'var(--warm-bone)', display: 'inline-flex', padding: '4px' }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                      <path d="M9 18c-4.51 2-5-2-7-2" />
                    </svg>
                  </a>
                  <a
                    href={dev.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    style={{ color: 'var(--warm-bone)', display: 'inline-flex', padding: '4px' }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect width="4" height="12" x="2" y="9" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="dev-mobile-arrows">
          <button
            type="button"
            className="dev-mobile-arrow-btn"
            onClick={() => stepDeveloper(-1)}
            aria-label="Previous developer"
          >
            &larr;
          </button>
          <button
            type="button"
            className="dev-mobile-arrow-btn"
            onClick={() => stepDeveloper(1)}
            aria-label="Next developer"
          >
            &rarr;
          </button>
        </div>
      </div>
    </section>
  );
}