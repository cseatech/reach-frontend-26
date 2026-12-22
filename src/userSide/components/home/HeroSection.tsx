import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './ReachHome.css';
import '../navbar/Navbar.css';
import { BrandBurnMorph } from '../navbar/BrandBurnMorph';
import MagicRings from './MagicRings';

interface HeroSectionProps {
  onOpenAuth?: (mode: 'signin' | 'register') => void;
}

const BADGE_TEXT = 'CSEA-CEG PRESENTS · ANNA UNIVERSITY, CHENNAI';
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·';
const SUBTITLE_LINES = [
  'The flagship technical symposium by the Computer Science and Engineering',
  'Association (CSEA), CEG — uniting budding engineers through competitive coding,',
  'workshops, hackathons, and inter-departmental collaboration.',
];
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ onOpenAuth }: HeroSectionProps) {
  const heroContentRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [badgeText, setBadgeText] = useState(BADGE_TEXT);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  );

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
    []
  );

  // Track mobile viewport for lightweight fallback & scroll smoothness
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Trigger choreographed entrance on mount (for badge styling)
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // DecryptedText scramble effect on badge
  useEffect(() => {
    if (prefersReducedMotion) return;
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
  }, [prefersReducedMotion]);

  // Subtle 3D mouse parallax + Scroll Warp exit (desktop only)
  useEffect(() => {
    const el = heroContentRef.current;
    if (!el) return;

    if (isMobile || prefersReducedMotion) {
      el.style.transform = '';
      el.style.opacity = '';
      el.style.filter = '';
      return;
    }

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
      mouseX = (e.clientX / window.innerWidth - 0.5) * 6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * -6;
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
  }, [isMobile, prefersReducedMotion]);

  const subtitleStart = isMobile ? 0.42 : 0.48;
  const lineStep = isMobile ? 0.09 : 0.11;
  const ctaDelay = isMobile ? 0.68 : 0.82;

  return (
    <section
      className="hero"
      id="hero"
      style={{ position: 'relative', overflow: 'hidden', backgroundColor: 'transparent' }}
    >
      {/* Ignis/Pyra MagicRings over the global Galaxy starfield */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        {isMobile ? (
          <div className="hero-rings-fallback" />
        ) : (
          <MagicRings
            color="#F5C84C"
            colorTwo="#D8402C"
            motion="pulse"
            ringCount={6}
            speed={0.9}
            lineThickness={2.2}
            glow={1.15}
            baseRadius={0.34}
            radiusStep={0.075}
            expansion={0.08}
            taper={1.35}
            grain={0.06}
            hoverScale={1.08}
            hoverIntensity={0.85}
            parallax={0.04}
            clickBurst={true}
            intro={true}
            theme="dark"
            maxDevicePixelRatio={2}
            style={{ width: '100%', height: '100%' }}
          />
        )}

        {/* Soft smoked-obsidian center pocket for text legibility */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(11, 5, 4, 0.42) 0%, rgba(11, 5, 4, 0.10) 65%, transparent 100%)',
          }}
        />
      </div>

      <div
        ref={heroContentRef}
        className={`container hero-content hero-ignite${entered ? ' is-visible' : ''}`}
        style={{ position: 'relative', zIndex: 2 }}
      >
        <div className="hero-badge hero-stagger" style={{ '--delay': '0.05s' } as CSSProperties}>
          <span className="hero-badge-text">{badgeText}</span>
        </div>

        {/* Custom BrandBurnMorph REACH'27 logo with tightened letter-by-letter reveal */}
        <div style={{ marginBottom: '2rem' }}>
          <BrandBurnMorph
            mode="reach"
            reduceMotion={Boolean(prefersReducedMotion)}
            wordmarkBounds={wordmarkBounds}
            onBoundsChange={handleBoundsChange}
            className="reach-brand-stage--hero"
            revealLetters={true}
          />
        </div>

        {/* Option 2: Line-by-line masked slide reveal */}
        <p className="hero-subtitle" style={{ fontFamily: 'var(--font-body)' }}>
          {SUBTITLE_LINES.map((line, index) => (
            <span
              key={index}
              style={{
                display: 'block',
                overflow: 'hidden',
                paddingBottom: '0.14em',
                marginBottom: '-0.1em',
              }}
            >
              <motion.span
                initial={prefersReducedMotion ? false : { y: '120%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: 0.55,
                  delay: prefersReducedMotion ? 0 : subtitleStart + index * lineStep,
                  ease: EASE_OUT,
                }}
                style={{
                  display: 'inline-block',
                  willChange: 'transform, opacity',
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </p>

        {/* CTA glide-in timed as the final subtitle line settles */}
        <motion.div
          className="hero-cta"
          initial={prefersReducedMotion ? false : { y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            duration: 0.45,
            delay: prefersReducedMotion ? 0 : ctaDelay,
            ease: EASE_OUT,
          }}
        >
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
        </motion.div>
      </div>
    </section>
  );
}