import { useEffect, useRef, useState } from 'react';
import developersData from '../data/developers.json';
import { GlitterWarp } from '../components/home/GlitterWrap';
import './ReachHome.css';

const WARP_COLORS: [string, string, string, string] = ['#D8402C', '#F2A93C', '#F5C84C', '#F7EFE6'];

const SPONSORS = [
  { name: 'E2W', src: '/sponsors/E2W.jpeg' },
  { name: 'Globe Ecologistics', src: '/sponsors/Globe%20Ecologistics.jpeg' },
  { name: 'Food Park', src: '/sponsors/Food%20Park.png' },
  { name: 'Apollo', src: '/sponsors/Apollo.jpg' },
  { name: 'Gurunath', src: '/sponsors/Gurunath.jpeg' },
  { name: 'Rajams', src: '/sponsors/Rajams.jpeg' },
];

const CONTACTS = [
  { name: 'Jaison JV', role: 'CHAIRPERSON', phone: '+91 90256 01119', email: 'chairman@abacus.org.in' },
  { name: 'Varsha S', role: 'CHAIRPERSON', phone: '+91 80562 46330', email: 'chairman@abacus.org.in' },
  { name: 'Nethra B', role: 'VICE CHAIRPERSON', phone: '+91 63812 02110', email: 'vicechairman@abacus.org.in' },
  { name: 'Dhanush T', role: 'VICE CHAIRPERSON', phone: '+91 81248 68540', email: 'vicechairman@abacus.org.in' },
  { name: 'Roopa Varshini R', role: 'GENERAL SECRETARY', phone: '+91 90926 15584', email: 'generalsecretary@abacus.org.in' },
];

export function ReachHomePage() {
  const emberCanvasRef = useRef<HTMLCanvasElement>(null);
  const gmRootRef = useRef<HTMLDivElement>(null);
  const gmPlaneRef = useRef<HTMLDivElement>(null);
  const bounceRootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authFeedback, setAuthFeedback] = useState('');
  const [countdown, setCountdown] = useState({ days: '14', hours: '08', mins: '42', secs: '19' });

  // Countdown
  useEffect(() => {
    const targetTime = Date.now() + 14 * 24 * 60 * 60 * 1000;
    const tick = () => {
      const diff = Math.max(0, targetTime - Date.now());
      setCountdown({
        days: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0'),
        hours: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0'),
        mins: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0'),
        secs: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Ember + swirling mouse fire trail
  useEffect(() => {
    const canvas = emberCanvasRef.current;
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const EMBER_COLORS = ['#D8402C', '#F2A93C', '#F5C84C', '#FFF3D6'];
    const createEmber = (randomY = false) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 60,
      radius: Math.random() * 2.2 + 0.8,
      speedY: Math.random() * 0.9 + 0.35,
      driftX: (Math.random() - 0.5) * 0.45,
      alpha: Math.random() * 0.65 + 0.2,
      color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
    });
    const embers = Array.from({ length: 42 }, () => createEmber(true));
    const mouseEmbers: Array<{ x: number; y: number; vx: number; vy: number; radius: number; life: number; decay: number; spin: number; color: string }> = [];
    let lastX: number | null = null;
    let lastY: number | null = null;
    let raf = 0;

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const onMouseMove = (e: MouseEvent) => {
      const vx = lastX === null ? 0 : e.clientX - lastX;
      const vy = lastY === null ? 0 : e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      for (let i = 0; i < 4; i++) {
        const angle = Math.atan2(vy, vx) + (Math.random() - 0.5) * 1.4;
        const speed = Math.random() * 1.8 + 0.6;
        mouseEmbers.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          vx: Math.cos(angle) * speed * 0.5 + (Math.random() - 0.5) * 0.8,
          vy: Math.sin(angle) * speed * 0.5 - Math.random() * 1.2,
          radius: Math.random() * 3.5 + 1.5,
          life: 1,
          decay: Math.random() * 0.022 + 0.018,
          spin: (Math.random() - 0.5) * 0.12,
          color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      for (const ember of embers) {
        ember.y -= ember.speedY;
        ember.x += ember.driftX;
        if (ember.y < -10) Object.assign(ember, createEmber(false));
        ctx.globalAlpha = ember.alpha;
        ctx.fillStyle = ember.color;
        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = mouseEmbers.length - 1; i >= 0; i--) {
        const p = mouseEmbers[i];
        const cos = Math.cos(p.spin);
        const sin = Math.sin(p.spin);
        const nvx = p.vx * cos - p.vy * sin;
        const nvy = p.vx * sin + p.vy * cos - 0.04;
        p.vx = nvx;
        p.vy = nvy;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
          mouseEmbers.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life * 0.85;
        ctx.shadowBlur = 14;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      raf = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove);
    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  // GridMotion for Sponsors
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
        tile.innerHTML = `<img src="${sp.src}" alt="${sp.name}" draggable="false" /><span>${sp.name}</span>`;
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

  // BounceCards for Developers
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
    let hovered = -1;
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
      cards.forEach((el, i) => {
        const card = bodies[i];
        const slot = slots[i];
        let tx = slot.x;
        let ty = slot.y;
        let tr = slot.rotate;
        let ts = 1;
        if (hovered >= 0) {
          if (i === hovered) {
            ty = slot.y - 10;
            tr = 0;
            ts = 1.08;
          } else {
            tx = slot.x + Math.sign(i - hovered) * 140;
          }
        }
        [card.x, card.vx] = step(card.x, card.vx, tx, 210, 21, dt);
        [card.y, card.vy] = step(card.y, card.vy, ty, 210, 21, dt);
        [card.rotate, card.vr] = step(card.rotate, card.vr, tr, 210, 21, dt);
        [card.scale, card.vs] = reduce ? [ts, 0] : step(card.scale, card.vs, ts, 170, 12.8, dt);
        moving += Math.abs(card.vx) + Math.abs(card.vy) + Math.abs(card.vs) * 50 + Math.abs(tx - card.x) + Math.abs(ts - card.scale) * 50;
        el.style.transform = `translate(-50%, -50%) translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, 0) rotate(${card.rotate.toFixed(2)}deg) scale(${Math.max(0, card.scale).toFixed(4)})`;
        el.style.zIndex = i === hovered ? String(cards.length + 1) : String(i + 1);
        el.toggleAttribute('data-active', i === hovered);
      });
      if (moving > 0.05) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    cards.forEach((el, i) => {
      el.addEventListener('pointerenter', () => {
        hovered = i;
        wake();
      });
    });
    const onLeave = () => {
      hovered = -1;
      wake();
    };
    bounceRoot.addEventListener('pointerleave', onLeave);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      bounceRoot.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const openAuth = (mode: 'signin' | 'register') => {
    setAuthMode(mode);
    setAuthFeedback('');
    dialogRef.current?.showModal();
  };

  return (
    <>
      <div className="ignis-backdrop" aria-hidden="true">
        <img src="/ignis-bg.jpg" alt="" className="ignis-bg-img" />
        <GlitterWarp
          colors={WARP_COLORS}
          speed={0.75}
          density={1.0}
          glitterIntensity={0.9}
        />
        <div className="ignis-vignette" />
        <canvas ref={emberCanvasRef} id="ember-canvas" />
      </div>

      <main style={{ position: 'relative', zIndex: 1 }}>
        <section className="hero" id="hero">
          <div className="container hero-content">
            <div className="hero-badge">
              <span className="pulse-dot" />
              <span>CSEA-CEG PRESENTS · ANNA UNIVERSITY, CHENNAI</span>
            </div>

            <h1 className="hero-title">
              REACH <span className="text-gradient">&apos;26</span><br />
              <span className="text-gradient-alt">IGNIS · PYRA</span>
            </h1>

            <p className="hero-subtitle">
              The flagship technical symposium by the Computer Science and Engineering Association (CSEA),
              CEG — uniting budding engineers through competitive coding, workshops, hackathons, and
              inter-departmental collaboration.
            </p>

            <div className="hero-cta">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => openAuth('register')}>
                Claim Your Pass
              </button>
              <a href="#events" className="btn btn-outline btn-lg">Explore Events</a>
            </div>

            <div className="countdown" aria-label="Symposium Countdown">
              <div className="count-box">
                <span className="count-num">{countdown.days}</span>
                <span className="count-label">Days</span>
              </div>
              <div className="count-sep">:</div>
              <div className="count-box">
                <span className="count-num">{countdown.hours}</span>
                <span className="count-label">Hours</span>
              </div>
              <div className="count-sep">:</div>
              <div className="count-box">
                <span className="count-num">{countdown.mins}</span>
                <span className="count-label">Mins</span>
              </div>
              <div className="count-sep">:</div>
              <div className="count-box">
                <span className="count-num">{countdown.secs}</span>
                <span className="count-label">Secs</span>
              </div>
            </div>
          </div>
        </section>

        <section className="stats-strip" id="about">
          <div className="container">
            <div className="section-header" style={{ marginBottom: '1.5rem' }}>
              <h2 className="section-title">ABOUT</h2>
            </div>

            <div className="about-cards-grid">
              <article className="about-bg-card">
                <h3 style={{ textAlign: 'center', color: 'var(--marigold)', letterSpacing: '0.12em' }}>ABOUT REACH</h3>
                <p>
                  Reach is an intra-college symposium hosted by the Department of Computer Science. It is
                  conducted with the notion of aggrandizing the intellect and kindling the passion for
                  computer science in budding engineers. Reach promotes inter-department collaboration and
                  interdisciplinary activities. Apart from technical events, it focuses on other
                  nontechnical events to maintain the perfect equilibrium between tech and non-tech
                  events. This year, we have decided to have the events around Digital Well-being. Reach
                  &apos;26 is about to blossom afresh on 25th and 26th of September, 2026. Encompassing
                  multifarious events, this version has the benchmark features to enthrall the multitude,
                  albeit in a sustainable manner. Every experience brings a greater clarity of vision and
                  thus with the past experiences, Reach &apos;26 is all set to reach further horizons.
                </p>
              </article>
              <article className="about-bg-card">
                <h3 style={{ textAlign: 'center', color: 'var(--marigold)', letterSpacing: '0.12em' }}>ABOUT CSEA</h3>
                <p>
                  The Computer Science and Engineering Association (CSEA) of College of Engineering
                  Guindy is an association with a legacy of more than 35 years, established for the
                  primary goal of Knowledge Advancement. Being the brainchild of Department of Computer
                  Science and Engineering (DCSE) of CEG, one of the oldest engineering colleges of the
                  country, the association ensures that the role of technocrats and specialists in
                  various industries is implied.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="events">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">EVENT HIGHLIGHTS</h2>
            </div>

            <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
              <article className="stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.85rem', padding: '2.25rem 1.5rem' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(242, 169, 60, 0.14)', border: '1px solid var(--rust-copper)', display: 'grid', placeItems: 'center', color: 'var(--marigold)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></svg>
                </div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--warm-bone)' }}>February 19-21, 2026</h3>
                <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.92rem' }}>Three days of immersive experiences</p>
              </article>

              <article className="stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.85rem', padding: '2.25rem 1.5rem' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(242, 169, 60, 0.14)', border: '1px solid var(--rust-copper)', display: 'grid', placeItems: 'center', color: 'var(--marigold)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                </div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--warm-bone)' }}>CEG, Anna University</h3>
                <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.92rem' }}>Guindy - Chennai, Tamil Nadu</p>
              </article>

              <article className="stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.85rem', padding: '2.25rem 1.5rem' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(242, 169, 60, 0.14)', border: '1px solid var(--rust-copper)', display: 'grid', placeItems: 'center', color: 'var(--marigold)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                </div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--warm-bone)' }}>1500+ Attendees</h3>
                <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.92rem' }}>Industry experts, leaders &amp; innovators</p>
              </article>
            </div>
          </div>
        </section>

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
                    <p>{dev.role}</p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '0.4rem' }}>
                      <a href={dev.github} target="_blank" rel="noreferrer" aria-label="GitHub" style={{ color: 'var(--warm-bone)', display: 'inline-flex', padding: '4px' }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></svg>
                      </a>
                      <a href={dev.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" style={{ color: 'var(--warm-bone)', display: 'inline-flex', padding: '4px' }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="contact">
          <div className="container">
            <div className="section-header" style={{ gap: '0.75rem' }}>
              <h2 className="section-title">CONTACT US</h2>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', letterSpacing: '0.16em', color: 'var(--marigold)' }}>REACH OUT</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              {CONTACTS.map((c) => (
                <article key={c.name} className="stat-card">
                  <h3 style={{ fontSize: '1.05rem', color: 'var(--warm-bone)', marginBottom: '0.25rem' }}>{c.name}</h3>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', letterSpacing: '0.08em', color: 'var(--marigold)', marginBottom: '0.6rem' }}>{c.role}</p>
                  <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.85rem' }}>{c.phone}</p>
                  <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.8rem', wordBreak: 'break-word' }}>{c.email}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ width: '84px' }} aria-hidden="true" />
          <p style={{ fontSize: '0.85rem', color: 'var(--warm-bone-muted)', textAlign: 'center' }}>
            &copy; 2026 CSEA-CEG. All Rights Reserved.
          </p>
          <div className="footer-links" style={{ gap: '1.1rem' }}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" style={{ display: 'inline-flex' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" style={{ display: 'inline-flex' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg>
            </a>
            <a href="mailto:chairman@abacus.org.in" aria-label="Email" style={{ display: 'inline-flex' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
            </a>
          </div>
        </div>
      </footer>

      <dialog ref={dialogRef} className="auth-dialog" aria-labelledby="auth-title" onClick={(e) => { if (e.target === dialogRef.current) dialogRef.current?.close(); }}>
        <div className="auth-card">
          <button type="button" className="dialog-close" onClick={() => dialogRef.current?.close()} aria-label="Close modal">✕</button>
          <div className="auth-header">
            <span className="brand-tag">REACH PORTAL</span>
            <h2 id="auth-title">Enter the Forge</h2>
            <p>Sign in or create your symposium pass.</p>
          </div>
          <div className="auth-tabs" role="tablist">
            <button type="button" className={`auth-tab${authMode === 'signin' ? ' active' : ''}`} onClick={() => setAuthMode('signin')}>Sign In</button>
            <button type="button" className={`auth-tab${authMode === 'register' ? ' active' : ''}`} onClick={() => setAuthMode('register')}>Register</button>
          </div>
          <form
            className="auth-form"
            onSubmit={(e) => {
              e.preventDefault();
              setAuthFeedback(`Welcome to Ignis & Pyra! Confirmation sent to ${authEmail}.`);
            }}
          >
            {authMode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Full Name</label>
                <input type="text" id="auth-name" placeholder="Arjun Karthik" autoComplete="name" />
              </div>
            )}
            <div className="field">
              <label htmlFor="auth-email">College / Personal Email</label>
              <input type="email" id="auth-email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="you@ceg.edu.in" required autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input type="password" id="auth-password" placeholder="••••••••" required autoComplete="current-password" />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              {authMode === 'register' ? 'Create REACH Pass' : 'Sign In'}
            </button>
            <p className="auth-feedback" role="status" aria-live="polite">{authFeedback}</p>
          </form>
        </div>
      </dialog>
    </>
  );
}