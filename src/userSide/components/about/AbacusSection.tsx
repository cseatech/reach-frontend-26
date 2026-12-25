import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import abacus27Logo from '../../../assets/ab.png';
import PaperCrumple from '../general/PaperCrumple';
import TextType from '../general/TextType';
import { BurntScroll } from './BurntScroll';
import './AbacusSection.css';

const SUBTITLE_TEXT = 'The premier technical symposium celebrating innovation and excellence';

const ABACUS_CARD_HEADING = "ABACUS'27";

const PARAGRAPH_1_TEXT =
  "Abacus'27 is the conglomeration of the brightest minds enhancing the participant's knowledge and creative potentials. The 3-day annual symposium showcases 15+ events and flagship contests of crystal gazing technology. Abacus's coverage and deliberations of earlier symposia have been a grand success with insatiable thirst for technological development rejuvenating the technology with innovation. This year, Abacus is back offline on a grander scale with an innovative edge to all the events.";

const PARAGRAPH_2_TEXT =
  'Join us for competitions, workshops, and panel discussions that bridge academia and industry. Expect hands-on sessions, live demonstrations, and networking opportunities designed to expand horizons and spark new collaborations.';

export interface AbacusSectionProps {
  /** True once the ~1.0s burn transition finishes/unmounts (or immediately under reduced motion). */
  isMotionActive?: boolean;
  /** Optional parent-coordinated 380ms reveal trigger. */
  isRevealed?: boolean;
  /** Optional parent-coordinated static init trigger for the left ab.png sheet. */
  logoCanInit?: boolean;
  /** Optional parent-coordinated static init trigger for the right ABACUS'27 sheet. */
  scrollCanInit?: boolean;
  /** Heading tag level so stacked About pages maintain a single H1. */
  headingAs?: 'h1' | 'h2';
}

/** Editorial Abacus'27 overview section with 380ms CSS reveal & 1000ms WebGL motion/typing wake. */
export const AbacusSection: FC<AbacusSectionProps> = ({
  isMotionActive = true,
  isRevealed: isRevealedProp,
  logoCanInit: logoCanInitProp,
  scrollCanInit: scrollCanInitProp,
  headingAs = 'h1',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isParentCoordinated =
    isRevealedProp !== undefined &&
    logoCanInitProp !== undefined &&
    scrollCanInitProp !== undefined;

  const [stage, setStage] = useState(0);
  const [logoCanInitState, setLogoCanInitState] = useState(() => Boolean(prefersReducedMotion));
  const [scrollCanInitState, setScrollCanInitState] = useState(() => Boolean(prefersReducedMotion));
  const [isRevealedState, setIsRevealedState] = useState(() => Boolean(prefersReducedMotion));
  const [isStageInView, setIsStageInView] = useState(true);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false,
  );
  const [isDesktopLg, setIsDesktopLg] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );
  const [isDesktopXl, setIsDesktopXl] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1200px)').matches : true,
  );
  const sectionRef = useRef<HTMLElement>(null);
  const paperStageRef = useRef<HTMLDivElement>(null);
  const effectiveStage = prefersReducedMotion ? 1 : stage;

  const logoCanInit =
    Boolean(prefersReducedMotion) ||
    (logoCanInitProp !== undefined ? logoCanInitProp : logoCanInitState);
  const scrollCanInit =
    Boolean(prefersReducedMotion) ||
    (scrollCanInitProp !== undefined ? scrollCanInitProp : scrollCanInitState);

  // Reveal visually within 0.5s (380ms) on CSS compositor while WebGL rAF loops wait until t = 1.0s
  const isRevealed =
    Boolean(prefersReducedMotion) ||
    (isRevealedProp !== undefined ? isRevealedProp : isRevealedState) ||
    isMotionActive;
  const activeMotion = Boolean(prefersReducedMotion) || isMotionActive;
  const isFloating = activeMotion;
  const HeadingTag = headingAs;

  // Shrunken Abacus logo scene height matched cleanly to wide landscape description sheet
  const sceneHeight = isCompactViewport ? 295 : isDesktopXl ? 370 : isDesktopLg ? 350 : 330;

  useEffect(() => {
    if (prefersReducedMotion || isParentCoordinated) return undefined;

    // t=80ms & t=190ms: staggered single-frame static draws; t=380ms: compositor zoom+fade reveal
    const logoTimer = window.setTimeout(() => {
      setLogoCanInitState(true);
    }, 80);
    const scrollTimer = window.setTimeout(() => {
      setScrollCanInitState(true);
    }, 190);
    const revealTimer = window.setTimeout(() => {
      setIsRevealedState(true);
    }, 380);

    return () => {
      window.clearTimeout(logoTimer);
      window.clearTimeout(scrollTimer);
      window.clearTimeout(revealTimer);
    };
  }, [prefersReducedMotion, isParentCoordinated]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const compactMedia = window.matchMedia('(max-width: 639px)');
    const lgMedia = window.matchMedia('(min-width: 1024px)');
    const xlMedia = window.matchMedia('(min-width: 1200px)');
    const handleCompactChange = () => setIsCompactViewport(compactMedia.matches);
    const handleLgChange = () => setIsDesktopLg(lgMedia.matches);
    const handleXlChange = () => setIsDesktopXl(xlMedia.matches);
    compactMedia.addEventListener('change', handleCompactChange);
    lgMedia.addEventListener('change', handleLgChange);
    xlMedia.addEventListener('change', handleXlChange);
    return () => {
      compactMedia.removeEventListener('change', handleCompactChange);
      lgMedia.removeEventListener('change', handleLgChange);
      xlMedia.removeEventListener('change', handleXlChange);
    };
  }, []);

  useEffect(() => {
    const el = paperStageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStageInView(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '140px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="abacus-section" aria-labelledby="abacus-27-heading">
      <div className="abacus-section__inner abacus-section__inner--wide">
        <HeadingTag id="abacus-27-heading" className="abacus-sr-only">
          About Abacus&apos;27
        </HeadingTag>

        <header
          className={`abacus-section__intro transition-opacity duration-500 ease-out motion-reduce:duration-150 ${
            isRevealed ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="abacus-section__accent-bar" aria-hidden="true" />
          <div className="about-type-slot about-type-slot--subtitle">
            <p className="about-type-ghost abacus-section__subtitle" aria-hidden="true">
              {SUBTITLE_TEXT}
            </p>
            {isRevealed && (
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
            )}
          </div>
        </header>

        <div className="abacus-section__grid abacus-section__grid--wide">
          <div className="about-paper-wrap about-paper-wrap--abacus">
            <div
              className={`w-full overflow-visible transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:duration-200 ${
                isRevealed
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-2.5 scale-[0.94]'
              }`}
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
                  sceneHeight={sceneHeight}
                  rotation={-2.5}
                  flagWave
                  flagGustDuration={2.6}
                  flagPauseDuration={2.4}
                  canInit={logoCanInit}
                  active={activeMotion}
                />
              </div>
            </div>
            <div
              className={[
                'about-paper-shadow',
                'transition-opacity duration-500 ease-out motion-reduce:duration-150',
                isRevealed ? 'opacity-[0.85]' : 'opacity-0',
                isFloating ? 'about-paper-shadow--floating' : '',
                !isStageInView ? 'about-paper-shadow--paused' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-hidden="true"
            />
          </div>

          <div className="abacus-copy abacus-copy--wide">
            <div
              className={`w-full overflow-visible transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:duration-200 ${
                isRevealed
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-2.5 scale-[0.94]'
              }`}
            >
              <BurntScroll
                variant="card"
                heading={ABACUS_CARD_HEADING}
                headingScale={1.78}
                minAspectRatio={isDesktopXl ? 1.85 : isDesktopLg ? 1.48 : undefined}
                maxAspectRatio={isDesktopXl ? 2.0 : undefined}
                canInit={scrollCanInit}
                revealed={isRevealed}
                active={activeMotion}
                startTyping={isRevealed}
                rotation={0.45}
                reduceMotion={Boolean(prefersReducedMotion)}
                paragraphs={[PARAGRAPH_1_TEXT, PARAGRAPH_2_TEXT]}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
