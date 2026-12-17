import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { OceanCanvas } from './userSide/components/OceanCanvas';
import { OpeningAnimation } from './userSide/components/OpeningAnimation';
import { Navbar, type AppView } from './userSide/components/Navbar';
import { HeroSection } from './userSide/components/HeroSection';
import { AboutSection } from './userSide/components/AboutSection';
import { EventHighlightsSection } from './userSide/components/EventHighlightsSection';
// Dummy About, Events & Workshops placeholders wired for co-developers
import { AboutPage } from './userSide/pages/AboutPage';
import { EventsPlaceholderPage } from './userSide/pages/EventsPlaceholderPage';
import { WorkshopsPage } from './userSide/pages/WorkshopsPage';
// TODO (Co-developer): Uncomment/switch back to full API-connected Events & Workshops pages when ready:
// import { EventsPage } from './userSide/pages/EventsPage';
// import { EventDetailPage } from './userSide/pages/EventDetailPage';
// import { WorkshopDetailPage } from './userSide/pages/WorkshopDetailPage';
import { SponsorsFaqSection } from './userSide/components/SponsorsFaqSection';
import { Footer } from './userSide/components/Footer';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './userSide/pages/LoginPage';
import RegisterPage from './userSide/pages/RegisterPage';
import ForgotPasswordPage from './userSide/pages/ForgotPasswordPage';
import ProfilePage from './userSide/pages/ProfilePage';
import ProtectedRoute from './userSide/components/ProtectedRoute';
import PublicRoute from './userSide/components/PublicRoute';
import AdminLoginPage from './adminSide/pages/AdminLoginPage';
import CertAdminPage from './adminSide/pages/CertAdminPage';

// Ensure browser does not interfere with custom smooth scrolls
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

export const scrollToSection = (sectionId?: string, smooth = true) => {
  if (!sectionId || sectionId === 'hero' || sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY - 80; // 80px offset for fixed navbar
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
  } else {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  }
};

import type { Variants } from 'framer-motion';

const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2, ease: 'easeIn' } }
};

function Home() {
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
      {showOpening && <OpeningAnimation onComplete={handleOpeningComplete} />}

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

// Wrapper for the individual subpages — animates smoothly with Footer included
function PageWrapper({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col justify-between">
      <main className="relative z-10 flex-1 flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}

// Dummy About route — kept empty for upcoming content at `/about`
function AboutRoute() {
  return (
    <PageWrapper>
      <AboutPage />
    </PageWrapper>
  );
}

// Dummy Events route — placeholder for co-developers working on `/events`
// (Existing API-connected EventsPage/EventDetailPage remain intact for handoff)
function EventsRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <EventsPlaceholderPage
        onBackToHome={() => {
          navigate('/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </PageWrapper>
  );
}

// TODO (Co-developer): Enable when EventDetailPage is wired to the new Events flow
// function EventDetailRoute() {
//   return (
//     <PageWrapper>
//       <EventDetailPage />
//     </PageWrapper>
//   );
// }

// Dummy Workshops route — placeholder for co-developers working on `/workshops`
function WorkshopsRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <WorkshopsPage onBackToHome={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
    </PageWrapper>
  );
}

// TODO (Co-developer): Enable when WorkshopDetailPage is ready
// function WorkshopDetailRoute() {
//   const navigate = useNavigate();
//   return (
//     <PageWrapper>
//       <WorkshopDetailPage onBack={() => { navigate('/workshops'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
//     </PageWrapper>
//   );
// }

function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useAuth();

  // Determine current navbar view
  let currentView: AppView = 'home';
  if (location.pathname === '/about' || location.pathname.startsWith('/about/')) currentView = 'about';
  else if (location.pathname === '/events' || location.pathname.startsWith('/events/')) currentView = 'events';
  else if (location.pathname === '/workshops' || location.pathname.startsWith('/workshops/')) currentView = 'workshops';
  const handleNavigate = (view: AppView, sectionId?: string) => {
    if (view === 'about') {
      navigate('/about');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'events') {
      navigate('/events');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'workshops') {
      navigate('/workshops');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (location.pathname === '/') {
        scrollToSection(sectionId, true);
      } else {
        if (sectionId && sectionId !== 'hero' && sectionId !== 'home') {
          navigate('/', { state: { scrollTo: sectionId } });
        } else {
          navigate('/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    }
  };

  const currentUser = auth.user
    ? {
      name: auth.user.full_name || auth.user.name || auth.user.email,
      email: auth.user.email,
      passId: auth.user.csea_code,
    }
    : null;

  return (
    <div className="relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black flex flex-col justify-between">
      {/* Persistent 3D Ocean Canvas */}
      <OceanCanvas />

      {/* Global Fixed Navbar */}
      <Navbar
        onOpenRegister={() => navigate('/register')}
        onOpenLogin={() => navigate('/login')}
        currentUser={currentUser}
        onLogout={auth.logout}
        currentView={currentView}
        onNavigate={handleNavigate}
      />

      {/* Smoothly Animated Route Transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="flex-1 flex flex-col"
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutRoute />} />
            <Route path="/events" element={<EventsRoute />} />
            {/* TODO (Co-developer): Enable when EventDetailPage is wired
            <Route path="/events/:event_id" element={<EventDetailRoute />} /> */}
            <Route path="/workshops" element={<WorkshopsRoute />} />
            {/* TODO (Co-developer): Enable when WorkshopDetailPage is ready
            <Route path="/workshops/:id" element={<WorkshopDetailRoute />} /> */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <PageWrapper>
                    <LoginPage />
                  </PageWrapper>
                </PublicRoute>
              }
            />
            <Route
              path="/admin/login"
              element={
                <PublicRoute>
                  <PageWrapper>
                    <AdminLoginPage />
                  </PageWrapper>
                </PublicRoute>
              }
            />
            <Route path="/admin/certificates" element={<CertAdminPage />} />
            <Route path="/admin/certificate" element={<CertAdminPage />} />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <PageWrapper>
                    <RegisterPage />
                  </PageWrapper>
                </PublicRoute>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <PublicRoute>
                  <PageWrapper>
                    <ForgotPasswordPage />
                  </PageWrapper>
                </PublicRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <PageWrapper>
                    <ProfilePage />
                  </PageWrapper>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MainLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}