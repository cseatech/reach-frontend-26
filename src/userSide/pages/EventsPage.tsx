import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import AboutBurnTransition from '../components/about/AboutBurnTransition';
import { PublicEventView } from '../components/events/PublicEventView';
import './EventsPage.css';

export const EventsPage = () => {
  const { user, isAuthenticated } = useAuth();
  const isLoggedIn = Boolean(isAuthenticated && user);

  // const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
  //   typeof window !== 'undefined'
  //     ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
  //     : false,
  // );

  // const [showBurnTransition, setShowBurnTransition] = useState(!prefersReducedMotion);
  // const [isRevealed, setIsRevealed] = useState(prefersReducedMotion);
  // const [isMotionActive, setIsMotionActive] = useState(prefersReducedMotion);

  // useEffect(() => {
  //   if (typeof window === 'undefined') return undefined;
  //   const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  //   const handleMotionChange = () => {
  //     const reduced = media.matches;
  //     setPrefersReducedMotion(reduced);
  //     if (reduced) {
  //       setShowBurnTransition(false);
  //       setIsRevealed(true);
  //       setIsMotionActive(true);
  //     }
  //   };
  //   media.addEventListener('change', handleMotionChange);
  //   return () => media.removeEventListener('change', handleMotionChange);
  // }, []);

  // useEffect(() => {
  //   if (prefersReducedMotion) return undefined;

  //   // Reveal Events content on compositor within 0.5s while keeping secondary motion paused until 1.0s
  //   const revealTimer = window.setTimeout(() => {
  //     setIsRevealed(true);
  //   }, 380);

  //   // 1150ms safety fallback so rAF suspension can never stall transition teardown
  //   const failSafeTimer = window.setTimeout(() => {
  //     setShowBurnTransition(false);
  //     setIsRevealed(true);
  //     setIsMotionActive(true);
  //   }, 1150);

  //   return () => {
  //     window.clearTimeout(revealTimer);
  //     window.clearTimeout(failSafeTimer);
  //   };
  // }, [prefersReducedMotion]);

  // const handleBurnComplete = useCallback(() => {
  //   setShowBurnTransition(false);
  //   setIsRevealed(true);
  //   setIsMotionActive(true);
  // }, []);

  // // Drop transform & will-change cleanly after entrance finishes so position: sticky in ScrollStack stays native
  // const revealWrapperClass = !isRevealed
  //   ? 'flex-1 opacity-0 translate-y-2.5 scale-[0.97] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:duration-200'
  //   : !isMotionActive
  //     ? 'flex-1 opacity-100 translate-y-0 scale-100 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transform-none motion-reduce:duration-200'
  //     : 'flex-1 opacity-100';

  return (
    <div className="events-page flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-inter flex flex-col space-y-8">
      <div >
        <PublicEventView isLoggedIn={isLoggedIn}  />
      </div>

      {/* {showBurnTransition && (
        <AboutBurnTransition
          duration={1000}
          className="events-burn-transition"
          onComplete={handleBurnComplete}
        />
      )} */}
    </div>
  );
};
