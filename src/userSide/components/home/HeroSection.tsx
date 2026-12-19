import { useCallback, useEffect, useRef, useState } from 'react';
import './ReachHome.css';
import '../navbar/Navbar.css';
import { BrandBurnMorph } from '../navbar/BrandBurnMorph';
import Galaxy from './Galaxy';

interface HeroSectionProps {
  onOpenAuth?: (mode: 'signin' | 'register') => void;
}

const BADGE_TEXT = 'CSEA-CEG PRESENTS · ANNA UNIVERSITY, CHENNAI';
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·';

export function HeroSection({ onOpenAuth }: HeroSectionProps) {
  const heroContentRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [badgeText, setBadgeText] = useState(BADGE_TEXT);
  const [countdown, setCountdown] = useState({
    days: '13',
    hours: '23',
    mins: '56',
    secs: '27',
  });
  const [wordmarkBounds, setWordmarkBounds] = useState<{
      left: number;
      width: number;
      right: number;
    } | null>(null);
  
    const handleBoundsChange = useCallback(
      (next: { left: number; width: number; right: number }) => {
        setWordmarkBounds((prev) => {
          if (
            prev &&
            Math.abs(prev.left - next.left) < 0.5 &&
            Math.abs(prev.width - next.width) < 0.5 &&
            Math.abs(prev.right - next.right) < 0.5
          ) {
            return prev;
          }
          return next;
        });
      },
      [],
    );

  // Trigger choreographed entrance on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // DecryptedText scramble effect
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const totalFrames = BADGE_TEXT.length;
    const id = window.setInterval(() => {
      setBadgeText(
        BADGE_TEXT.split('')
          .map((char, idx) => {
            if (char === ' ' || char === '·' || char === ',' || char === '-') return char;
            if (idx < frame) return BADGE_TEXT[idx];
            return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          })
          .join('')
      );
      frame += 1.5;
      if (frame > totalFrames) {
        setBadgeText(BADGE_TEXT);
        window.clearInterval(id);
      }
    }, 28);
    return () => window.clearInterval(id);
  }, []);

  // Subtle 3D mouse parallax + Scroll Warp exit
  useEffect(() => {
    const el = heroContentRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let mouseX = 0;
    let mouseY = 0;
    let scrollProgress = 0;
    let raf = 0;

    const updateTransform = () => {
      raf = 0;
      const scale = 1 + scrollProgress * 0.12;
      const translateY = scrollProgress * -45;
      const opacity = Math.max(0, 1 - scrollProgress * 1.35);
      const blur = scrollProgress * 6;

      el.style.transform = `perspective(1000px) rotateX(${mouseY}deg) rotateY(${mouseX}deg) translate3d(0, ${translateY}px, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
      el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : 'none';
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(updateTransform);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = ((e.clientX / window.innerWidth) - 0.5) * 6;
      mouseY = ((e.clientY / window.innerHeight) - 0.5) * -6;
      schedule();
    };

    const onScroll = () => {
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
      schedule();
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Countdown timer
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

  return (
    <section className="hero" id="hero">
      <Galaxy />     
      <div
        ref={heroContentRef}
        className={`container hero-content hero-ignite${entered ? ' is-visible' : ''}`}
      >
        <div className="hero-badge hero-stagger" style={{ '--delay': '0.05s' } as React.CSSProperties}>
          
          <span className="hero-badge-text">{badgeText}</span>
        </div>

        <div style={{marginBottom: '2rem'}}>
          <BrandBurnMorph
            mode={"reach"}
            reduceMotion={false}
            wordmarkBounds={wordmarkBounds}
            onBoundsChange={handleBoundsChange}
            className="reach-brand-stage--hero"
          />
        </div>
        
        {/* <div
          className="hero-tagline hero-stagger"
          style={{ '--delay': '0.34s' } as React.CSSProperties}
          aria-label="Ignis Pyra"
        >
          <span className="hero-tagline__line hero-line-draw" aria-hidden="true" />
          <span className="hero-tagline__text">IGNIS · PYRA</span>
          <span className="hero-tagline__line hero-tagline__line--right hero-line-draw" aria-hidden="true" />
        </div> */}

        <p className="hero-subtitle hero-stagger" style={{ '--delay': '0.48s', fontFamily: 'var(--font-body)' } as React.CSSProperties}>
          The flagship technical symposium by the Computer Science and Engineering Association (CSEA),
          CEG — uniting budding engineers through competitive coding, workshops, hackathons, and
          inter-departmental collaboration.
        </p>

        <div className="hero-cta hero-stagger" style={{ '--delay': '0.62s' } as React.CSSProperties}>
          <button
            type="button"
            className="ignis-btn ignis-btn--register"
            onClick={() => onOpenAuth?.('register')}
          >
            <span className="ignis-btn__aura" aria-hidden="true">
              <span className="ignis-btn__aura-core" />
            </span>
            <span className="ignis-btn__shell">
              <span className="ignis-btn__pulse">
                <span className="ignis-btn__body">
                  <span className="ignis-btn__clip" aria-hidden="true">
                    <span className="ignis-btn__flow" />
                    <span className="ignis-btn__flow-scrolled" />
                    <span className="ignis-btn__sheen" />
                    <span className="ignis-btn__flash" />
                  </span>
                  <span className="ignis-btn__edge-scrolled" aria-hidden="true" />
                  <span className="ignis-btn__edge" aria-hidden="true" />
                  <span className="ignis-btn__content">
                    <span className="ignis-btn__label">Claim Your Pass</span>
                    <span className="ignis-btn__arrow-wrap" aria-hidden="true">
                      <svg
                        className="ignis-btn__arrow"
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path
                          d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </span>
                </span>
              </span>
            </span>
          </button>

          <a
            href="#events"
            className="ignis-btn ignis-btn--login"
            style={{ textDecoration: 'none' }}
          >
            <span className="ignis-btn__aura" aria-hidden="true">
              <span className="ignis-btn__aura-core" />
            </span>
            <span className="ignis-btn__shell">
              <span className="ignis-btn__pulse">
                <span className="ignis-btn__body">
                  <span className="ignis-btn__orbit-wrap" aria-hidden="true">
                    <span className="ignis-btn__orbit-scrolled" />
                    <span className="ignis-btn__orbit" />
                  </span>
                  <span className="ignis-btn__inner-face" aria-hidden="true">
                    <span className="ignis-btn__inner-scrolled" />
                    <span className="ignis-btn__sheen" />
                    <span className="ignis-btn__flash" />
                  </span>
                  <span className="ignis-btn__content">
                    <span className="ignis-btn__label">Explore Events</span>
                  </span>
                </span>
              </span>
            </span>
          </a>
        </div>

        {/* <div
          className="countdown countdown--pill hero-stagger"
          style={{ '--delay': '0.78s' } as React.CSSProperties}
          aria-label="Symposium Countdown"
        >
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
        </div> */}
      </div>
    </section>
  );
}