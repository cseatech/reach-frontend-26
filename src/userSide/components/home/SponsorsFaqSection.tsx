import { useEffect, useRef } from 'react';

const SPONSORS = [
  { name: 'E2W', src: '/sponsors/E2W.jpeg' },
  { name: 'Globe Ecologistics', src: '/sponsors/Globe%20Ecologistics.jpeg' },
  { name: 'Food Park', src: '/sponsors/Food%20Park.png' },
  { name: 'Apollo', src: '/sponsors/Apollo.jpg' },
  { name: 'Gurunath', src: '/sponsors/Gurunath.jpeg' },
  { name: 'Rajams', src: '/sponsors/Rajams.jpeg' },
];

interface SponsorsFaqSectionProps {
  onOpenRegister?: () => void;
}

export function SponsorsFaqSection({ onOpenRegister: _ }: SponsorsFaqSectionProps) {
  const gmRootRef = useRef<HTMLDivElement>(null);
  const gmPlaneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gmRoot = gmRootRef.current;
    const gmPlane = gmPlaneRef.current;
    if (!gmRoot || !gmPlane) return;
    gmPlane.innerHTML = '';
    const ROWS = 4;
    const STEP = 226;
    const PERIOD = SPONSORS.length * STEP;
    const offsets = Array.from({ length: ROWS }, (_, r) => r * 80);
    const rowEls: HTMLDivElement[] = [];

    for (let r = 0; r < ROWS; r++) {
      const row = document.createElement('div');
      row.className = 'grid-motion__row';
      row.style.top = `${r * 146 + 10}px`;
      for (let k = 0; k < SPONSORS.length * 2; k++) {
        const sp = SPONSORS[(r + k) % SPONSORS.length];
        const tile = document.createElement('div');
        tile.className = 'grid-motion__tile';
        tile.innerHTML = `<img src="${sp.src}" alt="${sp.name}" draggable="false" /><span style="font-family: var(--font-body);" >${sp.name}</span>`;
        row.appendChild(tile);
      }
      gmPlane.appendChild(row);
      rowEls.push(row);
    }

    let pointerX = 0;
    let pointerY = 0;
    let pointerActive = false;
    const onMove = (e: PointerEvent) => {
      const rect = gmRoot.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive = true;
    };
    const onLeave = () => { pointerActive = false; };
    gmRoot.addEventListener('pointermove', onMove);
    gmRoot.addEventListener('pointerleave', onLeave);

    let raf = 0;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let last = performance.now();
      const animateGM = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        rowEls.forEach((row, r) => {
          const dir = r % 2 === 0 ? -1 : 1;
          offsets[r] = (((offsets[r] + 28 * dir * dt) % PERIOD) + PERIOD) % PERIOD;
          row.style.transform = `translate3d(${(-PERIOD + offsets[r]).toFixed(1)}px, 0, 0)`;
          if (pointerActive) {
            Array.from(row.children).forEach((tile) => {
              const el = tile as HTMLElement;
              const tr = el.getBoundingClientRect();
              const gr = gmRoot.getBoundingClientRect();
              const dx = tr.left + tr.width / 2 - gr.left - pointerX;
              const dy = tr.top + tr.height / 2 - gr.top - pointerY;
              const spot = Math.max(0, 1 - Math.hypot(dx, dy) / 260);
              el.style.setProperty('--spot', spot.toFixed(2));
            });
          }
        });
        raf = requestAnimationFrame(animateGM);
      };
      raf = requestAnimationFrame(animateGM);
    }
    return () => {
      cancelAnimationFrame(raf);
      gmRoot.removeEventListener('pointermove', onMove);
      gmRoot.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section className="section" id="sponsors">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">SPONSORS</h2>
        </div>
        <div ref={gmRootRef} className="grid-motion" aria-label="Sponsors">
          <div ref={gmPlaneRef} className="grid-motion__plane" />
        </div>
      </div>
    </section>
  );
}
