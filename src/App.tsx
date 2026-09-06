import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { OceanCanvas } from './components/OceanCanvas';
import { OpeningAnimation } from './components/OpeningAnimation';
import { Navbar, type AppView } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { EventHighlightsSection } from './components/EventHighlightsSection';
import { EventsPage } from './components/EventsPage';
import { WorkshopsPage } from './components/WorkshopsPage';
import { SponsorsFaqSection } from './components/SponsorsFaqSection';
import { AuthProvider } from './context/AuthContext'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import ForgotPasswordPage from './components/ForgotPasswordPage'
import ProfilePage from './components/ProfilePage'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
import { useAuth } from './context/AuthContext'
function Home() {
  const [showOpening, setShowOpening] = useState(() => {
    return !sessionStorage.getItem('hasSeenOpening');
  });
  const auth = useAuth();
  const navigate = useNavigate();
  const currentUser = auth.user
    ? {
        name: auth.user.full_name || auth.user.name || auth.user.email,
        email: auth.user.email,
        passId: auth.user.csea_code,
      }
    : null;

  const handleNavigate = (view: AppView, sectionId?: string) => {
    if (view === 'events') {
      navigate('/events');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'workshops') {
      navigate('/workshops');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }else {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 80; // 80px offset for fixed navbar
          window.scrollTo({ top: y, behavior: 'smooth' });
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
        onOpenRegister={() => navigate('/register')}
        onOpenLogin={() => navigate('/login')}
        currentUser={currentUser}
        onLogout={auth.logout}
        currentView="home"
        onNavigate={handleNavigate}
      />

      <main className="relative z-10">
        <HeroSection
          onOpenRegister={auth.isAuthenticated ? undefined : () => navigate('/register')}
          onExploreMore={() => handleNavigate('home', 'about')}
        />
        <AboutSection />
        <EventHighlightsSection onExploreEvents={() => handleNavigate('events')} />
        <SponsorsFaqSection onOpenRegister={auth.isAuthenticated ? undefined : () => navigate('/register')} />
      </main>
    </div>
  );
}

// Wrapper for the individual pages — includes the same OceanCanvas + Navbar as the landing page
function PageWrapper({ children, currentView, onNavigate }: {
  children: React.ReactNode;
  currentView?: string;
  onNavigate?: (view: AppView, sectionId?: string) => void;
}) {
  const auth = useAuth();
  const navigate = useNavigate();
  const handleNavigate = onNavigate ?? ((view: AppView) => {
    if (view === 'events') navigate('/events');
    else if (view === 'workshops') navigate('/workshops');
    else navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  return (
    <div className="relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black">
      <OceanCanvas />
      <Navbar
        onOpenRegister={() => navigate('/register')}
        onOpenLogin={() => navigate('/login')}
        currentUser={auth.user ? {
          name: auth.user.full_name || auth.user.name || auth.user.email,
          email: auth.user.email,
          passId: auth.user.csea_code,
        } : null}
        onLogout={auth.logout}
        currentView={(currentView ?? 'home') as AppView}
        onNavigate={handleNavigate}
      />
      <main className="relative z-10">
        {children}
      </main>
    </div>
  );
}

function EventsRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper currentView="events">
      <EventsPage onBackToHome={() => { navigate('/'); window.scrollTo(0,0); }} />
    </PageWrapper>
  );
}

function WorkshopsRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper currentView="workshops">
      <WorkshopsPage onBackToHome={() => { navigate('/'); window.scrollTo(0,0); }} />
    </PageWrapper>
  );
}


export default function App() {
  return (
    
        <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<EventsRoute />} />
        <Route path="/workshops" element={<WorkshopsRoute />} />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <PageWrapper currentView="auth">
                  <LoginPage />
                </PageWrapper>
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <PageWrapper currentView="auth">
                  <RegisterPage />
                </PageWrapper>
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <PageWrapper currentView="auth">
                  <ForgotPasswordPage />
                </PageWrapper>
              </PublicRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <PageWrapper currentView="home">
                  <ProfilePage />
                </PageWrapper>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    
  );
}
