import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
// import { OpeningAnimation } from '../components/OpeningAnimation';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { EventHighlightsSection } from '../components/EventHighlightsSection';
import { SponsorsFaqSection } from '../components/SponsorsFaqSection';
import { scrollToSection } from '../../utils/scroll';

export function Home() {
  const [showOpening, setShowOpening] = useState(() => {
    return !sessionStorage.getItem('hasSeenOpening');
  });
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Handle smooth scroll when arriving at Home with a target section in state
  useEffect(() => {
    const target = (location.state as { scrollTo?: string })?.scrollTo;
    if (target) {
      let attempts = 0;
      const maxAttempts = 20;

      const performScroll = () => {
        const el = document.getElementById(target);
        if (el) {
          scrollToSection(target, true);
        } else if (attempts < maxAttempts) {
          attempts++;
          setTimeout(performScroll, 50);
        }
      };

      // Slight timeout for layout stabilization
      const timer1 = setTimeout(performScroll, 50);
      const timer2 = setTimeout(() => {
        scrollToSection(target, true);
        window.history.replaceState({}, document.title);
      }, 350);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    } else if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.state]);

  const handleOpeningComplete = () => {
    setShowOpening(false);
    sessionStorage.setItem('hasSeenOpening', 'true');
  };

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col justify-between">
      {/* {showOpening && <OpeningAnimation onComplete={handleOpeningComplete} />} */}

      <main className="relative z-10 flex-1">
        <HeroSection
          onOpenRegister={auth.isAuthenticated ? undefined : () => navigate('/register')}
          onExploreMore={() => scrollToSection('about', true)}
        />
        <AboutSection />
        <EventHighlightsSection onExploreEvents={() => navigate('/events')} />
        <SponsorsFaqSection onOpenRegister={auth.isAuthenticated ? undefined : () => navigate('/register')} />
      </main>
    </div>
  );
}