import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import cseaVolcanoLogo from '../../../assets/csea-volcano.png';
import PaperCrumple from '../general/PaperCrumple';
import { BurntScroll } from './BurntScroll';
import './AbacusSection.css';

const CSEA_COPY = {
  heading: 'CSEA',
  paragraph:
    "Stemming from CEG's Department of Computer Science and Engineering, the CSEA epitomizes a commitment to technological advancement, bolstered by a distinguished alumni network. As a pivotal Engineering Association within the city, the CSEA amalgamates academic rigor and industry expertise, facilitating collaborative initiatives among students and esteemed faculty.",
} as const;

export interface CseaSectionProps {
  /** True only after AboutBurnTransition (~1.0s) finishes/unmounts (or immediately under reduced motion). */
  isMotionActive?: boolean;
  /** Optional one-shot callback invoked when CSEA enters/reveals so adjacent dividers sync cleanly. */
  onEntered?: () => void;
}

/** Mirrored CSEA section mounted gently after AboutBurnTransition so all 3 bands stay locked at 60 FPS. */
export const CseaSection: FC<CseaSectionProps> = ({ isMotionActive = true, onEntered }) => {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const logoStageRef = useRef<HTMLDivElement>(null);

  const [scrollCanInit, setScrollCanInit] = useState(() => Boolean(prefersReducedMotion));
  const [logoCanInit, setLogoCanInit] = useState(() => Boolean(prefersReducedMotion));
  const [cseaEntered, setCseaEntered] = useState(() => Boolean(prefersReducedMotion));
  const [isLogoInView, setIsLogoInView] = useState(true);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(max-width: 639px)');
    const handleChange = () => setIsCompactViewport(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // Wait cleanly until AboutBurnTransition completes (isMotionActive === true), then stagger both sheets
  useEffect(() => {
    if (prefersReducedMotion || !isMotionActive) return undefined;

    const scrollTimer = window.setTimeout(() => {
      setScrollCanInit(true);
    }, 120);
    const logoTimer = window.setTimeout(() => {
      setLogoCanInit(true);
    }, 260);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(logoTimer);
    };
  }, [isMotionActive, prefersReducedMotion]);

  // One-shot entrance latch once section enters view after burn transition finishes
  useEffect(() => {
    if (prefersReducedMotion || !isMotionActive || cseaEntered) return undefined;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCseaEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '80px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isMotionActive, cseaEntered, prefersReducedMotion]);

  // Pause CSS air-float + shadow cleanly when scrolled off-screen
  useEffect(() => {
    const el = logoStageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsLogoInView(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '140px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [logoCanInit, isMotionActive, prefersReducedMotion]);

  const effectiveScrollCanInit = Boolean(prefersReducedMotion) || (isMotionActive && scrollCanInit);
  const effectiveLogoCanInit = Boolean(prefersReducedMotion) || (isMotionActive && logoCanInit);
  const effectiveEntered = Boolean(prefersReducedMotion) || (isMotionActive && cseaEntered);
  const isFloating = effectiveEntered;

  useEffect(() => {
    if (effectiveEntered) {
      onEntered?.();
    }
  }, [effectiveEntered, onEntered]);

  return (
    <section
      ref={sectionRef}
      className="csea-section"
      aria-labelledby="csea-about-heading"
    >
      <div className="abacus-section__inner">
        <div className="csea-section__grid grid grid-cols-1 lg:grid-cols-[minmax(0,0.58fr)_minmax(0,0.42fr)] gap-8 lg:gap-14 items-center">
          {/* Desktop Left Column / Mobile & Tablet Bottom: CSEA Burnt-Paper Description */}
          <div className="abacus-copy csea-copy order-2 lg:order-1 min-h-[245px]">
            <div
              className={`w-full overflow-visible transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:duration-200 ${
                effectiveEntered
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-2.5 scale-[0.94]'
              }`}
            >
              {effectiveScrollCanInit ? (
                <BurntScroll
                  variant="card"
                  heading={CSEA_COPY.heading}
                  headingId="csea-about-heading"
                  headingScale={1.85}
                  typingDurationSec={2.35}
                  canInit
                  revealed={effectiveEntered}
                  active={effectiveEntered}
                  startTyping={effectiveEntered}
                  rotation={-0.5}
                  reduceMotion={Boolean(prefersReducedMotion)}
                  paragraphs={[CSEA_COPY.paragraph]}
                />
              ) : (
                <div className="burnt-scroll-sr">
                  <h2 id="csea-about-heading">{CSEA_COPY.heading}</h2>
                  <p>{CSEA_COPY.paragraph}</p>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Right Column / Mobile & Tablet Top: CSEA Parchment Logo */}
          <div className="about-paper-wrap csea-paper-wrap order-1 lg:order-2">
            <div
              className={`w-full overflow-visible transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:duration-200 ${
                effectiveEntered
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-2.5 scale-[0.94]'
              }`}
            >
              <div
                ref={logoStageRef}
                className={[
                  'about-paper-stage',
                  isFloating ? 'about-paper-stage--floating' : '',
                  !isLogoInView ? 'about-paper-stage--paused' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {effectiveLogoCanInit ? (
                  <PaperCrumple
                    logoSrc={cseaVolcanoLogo}
                    logoMode="full-color"
                    enableTowerSignals={false}
                    enableVolcano
                    restingTiltDeg={2.5}
                    alt="CSEA Official Erupting Volcano Logo"
                    width={320}
                    height={290}
                    sceneHeight={isCompactViewport ? 315 : 365}
                    flagWave
                    flagGustDuration={2.6}
                    flagPauseDuration={2.4}
                    canInit
                    active={effectiveEntered}
                  />
                ) : (
                  <div
                    style={{ height: isCompactViewport ? 315 : 365 }}
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>
            <div
              className={[
                'about-paper-shadow',
                'transition-opacity duration-500 ease-out motion-reduce:duration-150',
                effectiveEntered ? 'opacity-[0.85]' : 'opacity-0',
                isFloating ? 'about-paper-shadow--floating' : '',
                !isLogoInView ? 'about-paper-shadow--paused' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
