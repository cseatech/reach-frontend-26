import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HeroSection } from '../components/home/HeroSection';
import { AboutSection } from '../components/home/AboutSection';
import { EventHighlightsSection } from '../components/home/EventHighlightsSection';
import { SponsorsFaqSection } from '../components/home/SponsorsFaqSection';
import { DevelopersSection } from '../components/home/DevelopersSection';
import { ContactSection } from '../components/home/ContactSection';
import { GlitterWarp } from '../components/home/GlitterWrap';
import { ZoomStage } from '../components/home/ZoomStage';
import '../components/home/ReachHome.css';

const WARP_COLORS: [string, string, string, string] = ['#D8402C', '#F2A93C', '#F5C84C', '#F7EFE6'];

export function Home() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const cursorRef = useRef<HTMLDivElement>(null);

  const scrollToScene = (index: number, total: number) => {
    const runway = document.querySelector<HTMLElement>('.zoom-stage-runway');
    if (!runway) return;
    const totalScrollable = runway.offsetHeight - window.innerHeight;
    const targetY = runway.offsetTop + (index / (total - 1)) * totalScrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = cursorRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let activeCard: HTMLElement | null = null;
    let raf = 0;

    const tick = () => {
      raf = 0;
      const dx = tx - cx;
      const dy = ty - cy;
      cx += dx * 0.18;
      cy += dy * 0.18;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      el.style.opacity = '1';

      const card = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('.about-bg-card, .stat-card') ?? null;
      if (activeCard && activeCard !== card) {
        activeCard.style.setProperty('--torch-x', '-999px');
        activeCard.style.setProperty('--torch-y', '-999px');
      }
      activeCard = card;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--torch-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--torch-y', `${e.clientY - rect.top}px`);
      }

      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      el.style.opacity = '0';
      if (activeCard) {
        activeCard.style.setProperty('--torch-x', '-999px');
        activeCard.style.setProperty('--torch-y', '-999px');
        activeCard = null;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const scenes = [
    {
      id: 'hero',
      content: (
        <HeroSection
          onOpenRegister={auth.isAuthenticated ? undefined : () => navigate('/register')}
          onExploreMore={() => scrollToScene(2, 6)}
        />
      ),
    },
    { id: 'about', content: <AboutSection /> },
    { id: 'events', content: <EventHighlightsSection onExploreEvents={() => navigate('/events')} /> },
    {
      id: 'sponsors',
      content: (
        <SponsorsFaqSection
          onOpenRegister={auth.isAuthenticated ? undefined : () => navigate('/register')}
        />
      ),
    },
    { id: 'developers', content: <DevelopersSection /> },
    { id: 'contact', content: <ContactSection /> },
  ];

  return (
    <>
      <div
        ref={cursorRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '280px',
          height: '280px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(242, 169, 60, 0.16) 0%, rgba(216, 64, 44, 0.07) 42%, transparent 72%)',
          pointerEvents: 'none',
          zIndex: 9999,
          opacity: 0,
          transition: 'opacity 0.25s ease',
          willChange: 'transform',
        }}
      />

      <div className="ignis-backdrop" aria-hidden="true">
        <img src="/ignis-bg.jpg" alt="" className="ignis-bg-img" />
        <GlitterWarp
          colors={WARP_COLORS}
          speed={1.2}
          starDensity={1.2}
          className="w-full h-full opacity-90 mix-blend-screen"
        />
        <div className="ignis-vignette" />
      </div>

      <main className="w-full" style={{ position: 'relative', zIndex: 1 }}>
        <ZoomStage scenes={scenes} scrollPerSceneVh={125} activeHash={location.hash} />
      </main>

      <footer className="footer w-full">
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
    </>
  );
}