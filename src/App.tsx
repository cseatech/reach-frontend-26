import { useState, useEffect } from 'react';
import { OceanCanvas } from './components/OceanCanvas';
import { OpeningAnimation } from './components/OpeningAnimation';
import { Navbar, type AppView } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { EventHighlightsSection } from './components/EventHighlightsSection';
import { EventsPage } from './components/EventsPage';
import { WorkshopsPage } from './components/WorkshopsPage';
import { AuthPage } from './components/AuthPage';
import { SponsorsFaqSection } from './components/SponsorsFaqSection';

export function App() {
  const [showOpening, setShowOpening] = useState(true);
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; passId?: string } | null>(null);

  // Sync with initial URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#events' || hash === '#/events') {
        setCurrentView('events');
      } else if (hash === '#workshops' || hash === '#/workshops') {
        setCurrentView('workshops');
      } else if (hash === '#auth' || hash === '#/auth' || hash === '#login' || hash === '#register') {
        setCurrentView('auth');
      } else {
        setCurrentView('home');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setCurrentView(view);
    if (view === 'events') {
      window.location.hash = 'events';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'workshops') {
      window.location.hash = 'workshops';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'auth') {
      window.location.hash = 'auth';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = sectionId ? `${sectionId}` : '';
      if (sectionId) {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 50);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black">
      {/* Opening Intro Animation Sequence */}
      {showOpening && (
        <OpeningAnimation onComplete={() => setShowOpening(false)} />
      )}

      {/* HTML5 Canvas Underwater Background (Jellyfish, Caustics, Glow, Seabed) */}
      <OceanCanvas />

      {/* Fixed Navigation Header */}
      <Navbar
        onOpenRegister={() => handleNavigate('auth')}
        onOpenLogin={() => handleNavigate('auth')}
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
        currentView={currentView}
        onNavigate={handleNavigate}
      />

      {/* Main Content Sections */}
      <main className="relative z-10">
        {currentView === 'home' && (
          <>
            {/* Hero Section */}
            <HeroSection onOpenRegister={() => handleNavigate('auth')} />

            {/* About Section */}
            <AboutSection onExploreEvents={() => handleNavigate('events')} />

            {/* Event Highlights Section (3 boxes + explore button) */}
            <EventHighlightsSection onExploreEvents={() => handleNavigate('events')} />

            {/* Sponsors, FAQ & CTA Banner */}
            <SponsorsFaqSection onOpenRegister={() => handleNavigate('auth')} />
          </>
        )}

        {currentView === 'events' && (
          <>
            <EventsPage onBackToHome={() => handleNavigate('home', 'hero')} />
            <SponsorsFaqSection onOpenRegister={() => handleNavigate('auth')} />
          </>
        )}

        {currentView === 'workshops' && (
          <>
            <WorkshopsPage onBackToHome={() => handleNavigate('home', 'hero')} />
            <SponsorsFaqSection onOpenRegister={() => handleNavigate('auth')} />
          </>
        )}

        {currentView === 'auth' && (
          <>
            <AuthPage onBackToHome={() => handleNavigate('home', 'hero')} />
            <SponsorsFaqSection onOpenRegister={() => handleNavigate('auth')} />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
