import React, { useCallback, useEffect, useState } from 'react';
import AboutBurnTransition from '../components/about/AboutBurnTransition';
import { AbacusSection } from '../components/about/AbacusSection';
import { BurntScroll } from '../components/about/BurntScroll';
import { CseaSection } from '../components/about/CseaSection';

const REACH_ABOUT_BANNER = {
  heading: "REACH '27",
  subheading: '"Where Ideas Meet and New Possibilities Begin"',
  paragraphs: [
    "Each year under REACH '27, we bring outreach initiatives to leading colleges across Tamil Nadu to spark student engagement and build excitement around our annual symposium. Our focused REACH workshops introduce participants to emerging technologies, keeping them aligned with modern innovation and real-world industry expectations. Moving beyond classroom theory, REACH hosts curated competitive events that sharpen core technical skills and build lasting confidence for future placements and interviews.",
  ],
};

export const AboutPage: React.FC = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const [showBurnTransition, setShowBurnTransition] = useState(() => !prefersReducedMotion);
  const [bannerCanInit, setBannerCanInit] = useState(() => prefersReducedMotion);
  const [logoCanInit, setLogoCanInit] = useState(() => prefersReducedMotion);
  const [scrollCanInit, setScrollCanInit] = useState(() => prefersReducedMotion);
  const [isRevealed, setIsRevealed] = useState(() => prefersReducedMotion);
  const [isMotionActive, setIsMotionActive] = useState(() => prefersReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => {
      setPrefersReducedMotion(media.matches);
    };
    media.addEventListener('change', handleMotionChange);
    return () => media.removeEventListener('change', handleMotionChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    // Fast staggered single-frame setup so all 3 sheets pre-warm cleanly before the <=0.5s reveal & typing onset
    const bannerTimer = window.setTimeout(() => {
      setBannerCanInit(true);
    }, 20);
    const logoTimer = window.setTimeout(() => {
      setLogoCanInit(true);
    }, 110);
    const scrollTimer = window.setTimeout(() => {
      setScrollCanInit(true);
    }, 200);
    const revealTimer = window.setTimeout(() => {
      setIsRevealed(true);
    }, 350);

    // 1150ms safety fallback so rAF suspension can never stall reveal, paper motion, or typing
    const failSafeTimer = window.setTimeout(() => {
      setShowBurnTransition(false);
      setBannerCanInit(true);
      setLogoCanInit(true);
      setScrollCanInit(true);
      setIsRevealed(true);
      setIsMotionActive(true);
    }, 1150);

    return () => {
      window.clearTimeout(bannerTimer);
      window.clearTimeout(logoTimer);
      window.clearTimeout(scrollTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(failSafeTimer);
    };
  }, [prefersReducedMotion]);

  const handleBurnComplete = useCallback(() => {
    setShowBurnTransition(false);
    setIsRevealed(true);
    setIsMotionActive(true);
  }, []);

  const effectiveBannerCanInit = prefersReducedMotion || bannerCanInit;
  const effectiveLogoCanInit = prefersReducedMotion || logoCanInit;
  const effectiveScrollCanInit = prefersReducedMotion || scrollCanInit;
  const effectiveIsRevealed = prefersReducedMotion || isRevealed || isMotionActive;
  const effectiveMotionActive = prefersReducedMotion || isMotionActive;
  const effectiveShowBurnTransition = !prefersReducedMotion && showBurnTransition;

  return (
    <div className="abacus-page">
      {/* Page-bounded wrapper starting directly below fixed Navbar (zero navbar coverage) */}
      <div className="abacus-page__burn-frame">
        <h1 className="abacus-sr-only">About REACH &apos;27 and Abacus &apos;27</h1>

        {/* Top Section: Compact Full-Width Horizontal REACH '27 Burnt-Paper Banner */}
        <div className="abacus-page__reach-band w-full px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
          <section
            aria-labelledby="reach-27-about-heading"
            className="w-full max-w-[1040px] mx-auto"
          >
            <div
              className={`w-full overflow-visible transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:duration-200 ${
                effectiveIsRevealed
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-2.5 scale-[0.94]'
              }`}
            >
              <BurntScroll
                variant="banner"
                heading={REACH_ABOUT_BANNER.heading}
                headingId="reach-27-about-heading"
                subheading={REACH_ABOUT_BANNER.subheading}
                paragraphs={REACH_ABOUT_BANNER.paragraphs}
                headingScale={2.05}
                canInit={effectiveBannerCanInit}
                revealed={effectiveIsRevealed}
                active={effectiveMotionActive}
                startTyping={effectiveIsRevealed}
                rotation={-0.3}
                reduceMotion={prefersReducedMotion}
              />
            </div>
          </section>
        </div>

        {/* Bottom Section: Existing Abacus Showcase (Unchanged) */}
        <div className="abacus-page__abacus-band mt-6 lg:mt-8 w-full">
          <AbacusSection
            headingAs="h2"
            isMotionActive={effectiveMotionActive}
            isRevealed={effectiveIsRevealed}
            logoCanInit={effectiveLogoCanInit}
            scrollCanInit={effectiveScrollCanInit}
          />
        </div>

        {/* Third Band: Mirrored CSEA Showcase (Desktop: Left Desc, Right Logo) */}
        <div className="abacus-page__csea-band mt-10 lg:mt-14 w-full">
          <CseaSection isMotionActive={effectiveMotionActive} />
        </div>

        {effectiveShowBurnTransition && (
          <AboutBurnTransition
            duration={1000}
            className="abacus-burn-transition"
            onComplete={handleBurnComplete}
          />
        )}
      </div>
    </div>
  );
};
