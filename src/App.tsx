import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { OceanCanvas } from './userSide/components/OceanCanvas';
import { OpeningAnimation } from './userSide/components/OpeningAnimation';
import { Navbar, type AppView } from './userSide/components/Navbar';
import { HeroSection } from './userSide/components/HeroSection';
import { AboutSection } from './userSide/components/AboutSection';
import { EventHighlightsSection } from './userSide/components/EventHighlightsSection';
import { EventsPage } from './userSide/pages/EventsPage';
import { EventDetailPage } from './userSide/pages/EventDetailPage';
//import { WorkshopsPage } from './components/WorkshopsPage';
//import { WorkshopDetailPage } from './components/WorkshopDetailPage';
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
import EventList from './adminSide/components/eventAdmin/EventList';
import { AdminEventView } from './adminSide/components/eventAdmin/AdminEventView';
import SuperEventList from './adminSide/components/eventAdmin/SuperEventList';
import { SuperAdminAdminFeatures } from './adminSide/components/eventAdmin/SuperAdminAdminFeatures';
import { SuperAdminEventView } from './adminSide/components/eventAdmin/SuperAdminEventView';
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
import { SuperAdminStatsView } from './adminSide/components/eventAdmin/SuperAdminStatsView';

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

function EventsRoute() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <EventsPage onBackToHome={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
    </PageWrapper>
  );
}

function EventDetailRoute() {
  return (
    <PageWrapper>
      <EventDetailPage />
    </PageWrapper>
  );
}

// function WorkshopsRoute() {
//   const navigate = useNavigate();
//   return (
//     <PageWrapper>
//       <WorkshopsPage onBackToHome={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
//     </PageWrapper>
//   );
// }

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
  if (location.pathname === '/events' || location.pathname.startsWith('/events/')) currentView = 'events';
  // else if (location.pathname === '/workshops' || location.pathname.startsWith('/workshops/')) currentView = 'workshops';
  const handleNavigate = (view: AppView, sectionId?: string) => {
    if (view === 'events') {
      navigate('/events');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      /* } else if (view === 'workshops') {
        navigate('/workshops');
        window.scrollTo({ top: 0, behavior: 'smooth' }); */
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

  const hasUserId = auth.user?.id != null || auth.user?.user_id != null;
  const hasAdminId = auth.user?.admin_id != null || auth.user?.adminId != null;
  const isAdmin = !hasUserId && hasAdminId;
  const isSuperAdmin = isAdmin && auth.user?.privileged === true;
  const isAdminEventsRoute =
    location.pathname === '/admin/events' || location.pathname.startsWith('/admin/events/');
  const isSuperAdminRoute =
    location.pathname === '/superadmin/home' ||
    location.pathname === '/superadmin/stats' ||
    location.pathname === '/superadmin/events' ||
    location.pathname.startsWith('/superadmin/events/');
  const isRoleRoute = isSuperAdmin ? isSuperAdminRoute : isAdminEventsRoute;

  if (
    auth.isInitialized &&
    location.pathname.startsWith('/superadmin/') &&
    (!auth.isAuthenticated || !isSuperAdmin)
  ) {
    return <Navigate to="/admin/login" replace />;
  }

  if (
    auth.isInitialized &&
    auth.isAuthenticated &&
    isAdmin &&
    location.pathname !== '/admin/login' &&
    !isRoleRoute
  ) {
    return <Navigate to={isSuperAdmin ? '/superadmin/events' : '/admin/events'} replace />;
  }

    function LayoutWithNavbar() {
  return (
    <>
      {/* Global Fixed Navbar */}
      <Navbar
        onOpenRegister={() => navigate('/register')}
        onOpenLogin={() => navigate('/login')}
        currentUser={currentUser}
        onLogout={auth.logout}
        currentView={currentView}
        onNavigate={handleNavigate}
      />
      <Outlet />
    </>
  );
}
  return (
    <div className="relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black flex flex-col justify-between">
      {/* Persistent 3D Ocean Canvas */}
      <OceanCanvas />

      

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
            <Route element={<LayoutWithNavbar />}>
            <Route path="/" element={<Home />} />
            <Route path="/events" element={<EventsRoute />} />
            <Route path="/events/:event_id" element={<EventDetailRoute />} />
            {/* <Route path="/workshops" element={<WorkshopsRoute />} /> */}
            {/* <Route path="/workshops/:id" element={<WorkshopDetailRoute />} /> */}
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
            </Route>
            <Route path="/admin/events" element={<EventList />} />
            <Route path="/admin/events/:eventName" element={<AdminEventView />} />
            <Route path="/superadmin/events" element={<SuperEventList />} />
            <Route path="/superadmin/events/:eventName" element={<SuperAdminAdminFeatures />} />
            <Route
              path="/superadmin/home"
              element={<SuperAdminEventView />} 
            />
            <Route path="/superadmin/stats" element={<SuperAdminStatsView />} />
            <Route
              path="/admin/login"
              element={
                <PageWrapper>
                  <AdminLoginPage />
                </PageWrapper>
              }
            />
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