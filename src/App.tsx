import { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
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

function Home() {
  const [showOpening, setShowOpening] = useState(() => {
    return !sessionStorage.getItem('hasSeenOpening');
  });
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; passId?: string } | null>(null);

  const navigate = useNavigate();

  const handleNavigate = (view: AppView, sectionId?: string) => {
    if (view === 'events') {
      navigate('/events');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'workshops') {
      navigate('/workshops');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'auth') {
      navigate('/auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleOpeningComplete = () => {
    setShowOpening(false);
    sessionStorage.setItem('hasSeenOpening', 'true');
  };

  return (
    <div className="relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black">
      {showOpening && <OpeningAnimation onComplete={handleOpeningComplete} />}
      <OceanCanvas />

      <Navbar
        onOpenRegister={() => handleNavigate('auth')}
        onOpenLogin={() => handleNavigate('auth')}
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
        currentView="home"
        onNavigate={handleNavigate}
      />

      <main className="relative z-10">
        <HeroSection onOpenRegister={() => handleNavigate('auth')} />
        <AboutSection />
        <EventHighlightsSection onExploreEvents={() => handleNavigate('events')} />
        <SponsorsFaqSection onOpenRegister={() => handleNavigate('auth')} />
      </main>
    </div>
  );
}

// Wrapper for the individual pages to ensure they have the right background color
function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black">
      <main className="relative z-10">
        {children}
      </main>
    </div>
  );
}

function EventsRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <EventsPage
        onBackToHome={() => { navigate('/'); window.scrollTo(0, 0); }}
        onOpenAuth={() => { navigate('/auth'); window.scrollTo(0, 0); }}
      />
    </PageWrapper>
  );
}

function WorkshopsRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <WorkshopsPage onBackToHome={() => { navigate('/'); window.scrollTo(0, 0); }} />
    </PageWrapper>
  );
}

function AuthRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <AuthPage onBackToHome={() => { navigate('/'); window.scrollTo(0, 0); }} />
    </PageWrapper>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<EventsRoute />} />
          <Route path="/workshops" element={<WorkshopsRoute />} />
          <Route path="/auth" element={<AuthRoute />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
