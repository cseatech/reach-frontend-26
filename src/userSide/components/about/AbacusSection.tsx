import type { FC } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import abacus27Logo from '../../../assets/abacus-27-logo.png';
import PaperCrumple from '../general/PaperCrumple';
import TextType from '../general/TextType';
import { BurntScroll } from './BurntScroll';
import './AbacusSection.css';

const SUBTITLE_TEXT = 'The premier technical symposium celebrating innovation and excellence';

const PARAGRAPH_1_PREFIX = "ABACUS'27 ";
const PARAGRAPH_1_TEXT =
  "is the conglomeration of the brightest minds enhancing the participant's knowledge and creative potentials. The 3-day annual symposium showcases 15+ events and flagship contests of crystal gazing technology. Abacus's coverage and deliberations of earlier symposia have been a grand success with insatiable thirst for technological development rejuvenating the technology with innovation. This year, Abacus is back offline on a grander scale with an innovative edge to all the events.";

const PARAGRAPH_2_TEXT =
  'Join us for competitions, workshops, and panel discussions that bridge academia and industry. Expect hands-on sessions, live demonstrations, and networking opportunities designed to expand horizons and spark new collaborations.';

/** Editorial Abacus'27 overview section with burnt-paper logo & 3D organic parchment scroll. */
export const AbacusSection: FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [logoReady, setLogoReady] = useState(false);
  const [scrollReady, setScrollReady] = useState(false);
  const [isSectionInView, setIsSectionInView] = useState(false);
  const [safetyElapsed, setSafetyElapsed] = useState(false);
  const [isFloating, setIsFloating] = useState(() => Boolean(prefersReducedMotion));
  const [isStageInView, setIsStageInView] = useState(true);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false,
  );
  const sectionRef = useRef<HTMLElement>(null);
  const paperStageRef = useRef<HTMLDivElement>(null);
  const effectiveStage = prefersReducedMotion ? 1 : stage;

  // Reveal both sheets together with synced zoom-in + fade-in once WebGL ready (180ms safety net)
  const isRevealed =
    Boolean(prefersReducedMotion) ||
    (isSectionInView && ((logoReady && scrollReady) || safetyElapsed));

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const sectionEl = sectionRef.current;
    if (!sectionEl) return undefined;

    let disposed = false;

    const markVisible = () => {
      if (!disposed) setIsSectionInView(true);
    };

    const rect = sectionEl.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < vh) {
      queueMicrotask(markVisible);
    }

    const safetyTimer = window.setTimeout(() => {
      if (!disposed) setSafetyElapsed(true);
    }, 180);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          markVisible();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(sectionEl);

    return () => {
      disposed = true;
      window.clearTimeout(safetyTimer);
      io.disconnect();
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(max-width: 639px)');
    const handleChange = () => setIsCompactViewport(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const el = paperStageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStageInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isRevealed) return undefined;
    const floatTimer = window.setTimeout(() => {
      setIsFloating(true);
    }, 580);
    return () => window.clearTimeout(floatTimer);
  }, [prefersReducedMotion, isRevealed]);

  const handleLogoReady = useCallback(() => {
    setLogoReady(true);
  }, []);

  const handleScrollReady = useCallback(() => {
    setScrollReady(true);
  }, []);

  return (
    <section ref={sectionRef} className="abacus-section" aria-labelledby="abacus-27-heading">
      <div className="abacus-section__inner">
        <h1 id="abacus-27-heading" className="abacus-sr-only">
          About Abacus&apos;27
        </h1>

        <header className="abacus-section__intro">
          <span className="abacus-section__accent-bar" aria-hidden="true" />
          <div className="about-type-slot about-type-slot--subtitle">
            <p className="about-type-ghost abacus-section__subtitle" aria-hidden="true">
              {SUBTITLE_TEXT}
            </p>
            <TextType
              as="p"
              text={SUBTITLE_TEXT}
              typingSpeed={28}
              loop={false}
              typeEffect="fade"
              cursorStyle="bar"
              cursorColor="#F2A93C"
              cursorClassName="about-type-cursor"
              cursorGlide={false}
              cursorBlinkDuration={0.45}
              mistakes={0}
              startOnVisible
              showCursor={effectiveStage === 0}
              onFinish={() => setStage((prev) => Math.max(prev, 1))}
              className="abacus-section__subtitle about-text-type"
            />
          </div>
        </header>

        <div className="abacus-section__grid">
          <div className="about-paper-wrap">
            <div
              className={`about-sheet-reveal ${isRevealed ? 'about-sheet-reveal--visible' : ''}`}
            >
              <div
                ref={paperStageRef}
                className={[
                  'about-paper-stage',
                  isFloating ? 'about-paper-stage--floating' : '',
                  !isStageInView ? 'about-paper-stage--paused' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <PaperCrumple
                  src={abacus27Logo}
                  alt="Abacus'27 Official Logo"
                  width={320}
                  height={320}
                  sceneHeight={isCompactViewport ? 350 : 420}
                  rotation={-2.5}
                  flagWave
                  flagGustDuration={2.6}
                  flagPauseDuration={2.4}
                  onReady={handleLogoReady}
                />
              </div>
            </div>
            <div
              className={[
                'about-paper-shadow',
                !isRevealed ? 'about-paper-shadow--hidden' : '',
                isFloating ? 'about-paper-shadow--floating' : '',
                !isStageInView ? 'about-paper-shadow--paused' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-hidden="true"
            />
          </div>

          <div className="abacus-copy">
            <div
              className={`about-sheet-reveal ${isRevealed ? 'about-sheet-reveal--visible' : ''}`}
            >
              <BurntScroll
                startTyping={isRevealed}
                rotation={0.6}
                reduceMotion={Boolean(prefersReducedMotion)}
                onReady={handleScrollReady}
                paragraphs={[
                  { brandPrefix: PARAGRAPH_1_PREFIX, text: PARAGRAPH_1_TEXT },
                  { text: PARAGRAPH_2_TEXT },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
