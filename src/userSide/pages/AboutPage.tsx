import React, { useCallback, useEffect, useState } from 'react';
import AboutBurnTransition from '../components/about/AboutBurnTransition';
import { AbacusSection } from '../components/about/AbacusSection';

export const AboutPage: React.FC = () => {
  const [showBurnTransition, setShowBurnTransition] = useState(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isMotionActive, setIsMotionActive] = useState(() => !showBurnTransition);

  useEffect(() => {
    if (!showBurnTransition) return undefined;
    // 1150ms safety fallback so rAF suspension can never stall paper motion or typing
    const failSafeTimer = window.setTimeout(() => {
      setShowBurnTransition(false);
      setIsMotionActive(true);
    }, 1150);
    return () => window.clearTimeout(failSafeTimer);
  }, [showBurnTransition]);

  const handleBurnComplete = useCallback(() => {
    setShowBurnTransition(false);
    setIsMotionActive(true);
  }, []);

  return (
    <div className="abacus-page">
      {/* <div className="abacus-page__backdrop" aria-hidden="true">
        <img
          src="/bg.jpeg"
          alt=""
          className="abacus-page__bg-img"
          decoding="async"
          draggable={false}
        />
        <div className="abacus-page__scrim" />
      </div>

      {/* Page-bounded wrapper starting directly below fixed Navbar (zero navbar coverage) */}
      <div className="abacus-page__burn-frame">
        <AbacusSection isMotionActive={isMotionActive} />
        {showBurnTransition && (
          <AboutBurnTransition duration={1000} onComplete={handleBurnComplete} />
        )}
      </div>
    </div>
  );
};
