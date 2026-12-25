import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './ReachHome.css';
import '../navbar/Navbar.css';
import { BrandBurnMorph } from '../navbar/BrandBurnMorph';
import { HeroVolcanoEffects, type BlastPoint } from './HeroVolcano';

interface HeroSectionProps {
  onOpenAuth?: (mode: 'signin' | 'register') => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const PHRASES = ['UNITED BY CURIOSITY', 'DRIVEN BY INNOVATION'] as const;
const BOTTOM_SUBTITLE = 'Navigating the Future, One Innovation at a Time';

const TYPE_MS = 115;
const DELETE_MS = 60;
const HOLD_AFTER_TYPE_MS = 1200;
const HOLD_AFTER_DELETE_MS = 450;

export function HeroSection(_props: HeroSectionProps) {
  const heroContentRef = useRef<HTMLDivElement>(null);
  const blastCounterRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  const [blastPoint, setBlastPoint] = useState<BlastPoint | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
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

  const handleHeroClick = (e: ReactMouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    blastCounterRef.current += 1;
    setBlastPoint({
      id: blastCounterRef.current,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Type "UNITED BY CURIOSITY" -> delete -> type "DRIVEN BY INNOVATION"
  useEffect(() => {
    const target = PHRASES[phraseIndex];

    if (prefersReducedMotion) {
      setTypedText(PHRASES[PHRASES.length - 1]);
      return undefined;
    }

    let timeoutId: number;

    if (!isDeleting) {
      if (typedText.length < target.length) {
        timeoutId = window.setTimeout(() => {
          setTypedText(target.slice(0, typedText.length + 1));
        }, TYPE_MS);
      } else if (phraseIndex === 0) {
        timeoutId = window.setTimeout(() => {
          setIsDeleting(true);
        }, HOLD_AFTER_TYPE_MS);
      }
    } else if (typedText.length > 0) {
      timeoutId = window.setTimeout(() => {
        setTypedText(typedText.slice(0, typedText.length - 1));
      }, DELETE_MS);
    } else {
      timeoutId = window.setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex(1);
      }, HOLD_AFTER_DELETE_MS);
    }

    return () => window.clearTimeout(timeoutId);
  }, [typedText, isDeleting, phraseIndex, prefersReducedMotion]);

  // Scroll-Warp transition synced with the accelerating meteor streaks
  useEffect(() => {
    const el = heroContentRef.current;
    if (!el || isMobile || prefersReducedMotion) return undefined;

    let raf = 0;

    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
      const scale = 1 + p * 0.1;
      const translateY = p * -42;
      const opacity = Math.max(0, 1 - p * 1.35);

      el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isMobile, prefersReducedMotion]);

  return (
    <section
      className="hero"
      id="hero"
      onClick={handleHeroClick}
      style={{
        position: 'relative',
        height: '100svh',
        minHeight: '100svh',
        width: '100%',
        overflow: 'hidden',
        backgroundColor: 'transparent',
        cursor: prefersReducedMotion ? 'default' : 'pointer',
      }}
    >
      {/* Diagonal meteor streaks, volcanic ridge, smoky haze, cursor glow & click shockwaves */}
      <HeroVolcanoEffects
        blastPoint={blastPoint}
        isMobile={isMobile}
        reduceMotion={Boolean(prefersReducedMotion)}
      />

      {/* 3-slot grid: upper typewriter below navbar, REACH'27 locked at 50%, lower subtitle */}
      <div
        ref={heroContentRef}
        className="container hero-content"
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          width: '100%',
          maxWidth: '100%',
          margin: 0,
          padding: 0,
          display: 'grid',
          gridTemplateRows: '1fr auto 1fr',
          alignItems: 'center',
          justifyItems: 'center',
          textAlign: 'center',
          willChange: 'transform, opacity',
        }}
      >
        {/* Upper slot: typewriter positioned cleanly below the navbar */}
        <div
          style={{
            alignSelf: 'start',
            marginTop: 'clamp(7.5rem, 17vh, 11.5rem)',
            paddingInline: '1.25rem',
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: 'clamp(0.85rem, 1.6vw, 1.25rem)',
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: '#F7EFE6',
            minHeight: '1.5em',
            whiteSpace: 'nowrap',
          }}
        >
          {typedText}
          <span
            aria-hidden="true"
            style={{
              display: 'inline-block',
              width: '1.5px',
              height: '1em',
              marginLeft: '5px',
              verticalAlign: '-0.12em',
              backgroundColor: '#F5C84C',
              boxShadow: '0 0 8px rgba(245, 200, 76, 0.85)',
            }}
          />
        </div>

        {/* Exact center slot: REACH'27 logo with hover lift & navigation suppressed */}
        <motion.div
          onClickCapture={(e) => {
            e.preventDefault();
          }}
          whileHover={
            prefersReducedMotion
              ? undefined
              : {
                  scale: 1.035,
                  filter: 'drop-shadow(0 0 28px rgba(245, 200, 76, 0.35))',
                }
          }
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <BrandBurnMorph
            mode="reach"
            reduceMotion={Boolean(prefersReducedMotion)}
            wordmarkBounds={wordmarkBounds}
            onBoundsChange={handleBoundsChange}
            className="reach-brand-stage--hero"
            revealLetters={true}
          />
        </motion.div>

        {/* Lower slot: spaced below the logo, clear above the bottom volcanic ridge */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: prefersReducedMotion ? 0 : 0.35, ease: EASE_OUT }}
          style={{
            alignSelf: 'start',
            margin: 0,
            marginTop: 'clamp(2.25rem, 5.5vh, 4rem)',
            paddingInline: '1.25rem',
            fontSize: 'clamp(1rem, 2.05vw, 1.45rem)',
            fontWeight: 500,
            color: 'rgba(247, 239, 230, 0.92)',
          }}
        >
          {BOTTOM_SUBTITLE}
        </motion.p>
      </div>
    </section>
  );
}