import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation, type RouteProps } from 'react-router-dom';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminLoginPage from './adminSide/pages/AdminLoginPage';
import EventList from './adminSide/pages/EventListPage';
import { AdminEventPage } from './adminSide/pages/AdminEventPage';
import SuperEventListPage from './adminSide/pages/SuperEventListPage';
import { SuperAdminEventPage } from './adminSide/pages/SuperAdminEventPage';
import { SuperAdminHome } from './adminSide/pages/SuperAdminHome';
import { SuperAdminStatsPAge } from './adminSide/pages/SuperAdminStatsPage';
import { Navbar, type AppView } from "./userSide/components/navbar/Navbar";
import { allRoutes } from "./routes/index";
import { adminRoutes } from "./routes/adminRoutes";
import { AdminWrapper } from "./adminSide/components/AdminWrapper";
import Galaxy from "./userSide/components/home/Galaxy";
import FireCollisionEffect from "./userSide/components/home/bg/FireCollisionEffect";

// Ensure browser does not interfere with custom smooth scrolls
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

const GALAXY_COLORS = ['#F5C84C', '#F2A93C', '#D8402C', '#F7EFE6'];

const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2, ease: "easeIn" } },
};

function toJsxRouteProps(route: Record<string, unknown>): RouteProps {
  const {
    loader,
    action,
    middleware,
    lazy,
    id,
    handle,
    shouldRevalidate,
    HydrateFallback,
    ErrorBoundary,
    ...jsxProps
  } = route;

  const normalized: RouteProps = { ...(jsxProps as RouteProps) };

  // Only pass `lazy` if it is a function returning a promise, not a LazyRouteObject
  if (typeof lazy === "function") {
    normalized.lazy = lazy as RouteProps["lazy"];
  }

  return normalized;
}

function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useAuth();

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isHomeRoute = location.pathname === '/';

  let currentView: AppView = "home";
  if (
    location.pathname === "/about" ||
    location.pathname.startsWith("/about/")
  ) {
    currentView = "about";
  } else if (
    location.pathname === "/events" ||
    location.pathname.startsWith("/events/")
  ) {
    currentView = "events";
  }

  const handleNavigate = (view: AppView, sectionId?: string) => {
    if (view === "about") {
      navigate("/about");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (view === "events") {
      navigate("/events");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (location.pathname === "/") {
      import("./utils/scroll").then(({ scrollToSection }) => {
        scrollToSection(sectionId, true);
      });
    } else if (sectionId && sectionId !== "hero" && sectionId !== "home") {
      navigate("/", { state: { scrollTo: sectionId } });
    } else {
      navigate("/");
      window.scrollTo({ top: 0, behavior: "smooth" });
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

  const isAdminLayoutRoute =
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/') ||
    location.pathname === '/superadmin' ||
    location.pathname.startsWith('/superadmin/');

  if (
    auth.isInitialized &&
    isRoleRoute &&
    (!auth.isAuthenticated || !isAdmin)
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
    return <Navigate to={isSuperAdmin ? '/superadmin/home' : '/admin/events'} replace />;
  }

  return (
    <div className="relative min-h-screen flex flex-col justify-between">
      {isMobile ? (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 0,
            pointerEvents: 'none',
            background: `
              radial-gradient(circle at 50% 15%, rgba(216, 64, 44, 0.14), transparent 55%),
              radial-gradient(circle at 80% 80%, rgba(242, 169, 60, 0.09), transparent 52%),
              linear-gradient(160deg, #100806 0%, #0b0504 55%, #120907 100%)
            `,
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 0,
            pointerEvents: 'none',
            isolation: 'isolate',
            background: `
              radial-gradient(ellipse 68% 58% at 50% 48%, rgba(140, 56, 32, 0.14) 0%, transparent 64%),
              radial-gradient(circle at 12% 20%, rgba(216, 64, 44, 0.10) 0%, transparent 42%),
              radial-gradient(circle at 86% 18%, rgba(120, 32, 38, 0.11) 0%, transparent 42%),
              radial-gradient(circle at 88% 82%, rgba(242, 169, 60, 0.07) 0%, transparent 45%),
              linear-gradient(160deg, #100806 0%, #0b0504 55%, #120907 100%)
            `,
          }}
        >
          <Galaxy
            starColors={GALAXY_COLORS}
            density={0.75}
            glowIntensity={0.28}
            starSize={0.9}
            flareIntensity={0.55}
            twinkleIntensity={0.35}
            starSpeed={0.35}
            speed={0.8}
            rotationSpeed={0.04}
            layers={4}
            mouseInteraction={true}
            mouseRepulsion={true}
            repulsionStrength={1.6}
            clickWarp={true}
            intro={true}
            transparent={true}
            opacity={0.8}
            dpr={1.5}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          />
          <FireCollisionEffect
            intensity={0.35}
            brightness={0.6}
            particleDensity={0}
            speed={0.1}
            glowIntensity={0.7}
            quality="low"
            enabled={!isHomeRoute}
            transparent={true}
          />
        </div>
      )}

      {!isAdminLayoutRoute && (
        <Navbar
          onOpenRegister={() => navigate("/register")}
          onOpenLogin={() => navigate("/login")}
          currentUser={currentUser}
          onLogout={auth.logout}
          currentView={currentView}
          onNavigate={handleNavigate}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="relative flex-1 flex flex-col"
          style={{ zIndex: 1 }}
        >
          <Routes location={location}>
            {(allRoutes as unknown as Record<string, unknown>[]).map(
              (route, index) => {
                const routeProps = toJsxRouteProps(route);
                return <Route key={routeProps.path ?? index} {...routeProps} />;
              },
            )}

            <Route element={<AdminWrapper />}>
              {(adminRoutes as unknown as Record<string, unknown>[]).map(
                (route, index) => {
                  const routeProps = toJsxRouteProps(route);
                  return <Route key={routeProps.path ?? index} {...routeProps} />;
                },
              )}
              <Route path="/admin/events" element={<EventList />} />
              <Route path="/admin/events/:eventName" element={<AdminEventPage />} />
              <Route path="/superadmin/events" element={<SuperEventListPage />} />
              <Route path="/superadmin/events/:eventName" element={<SuperAdminEventPage />} />
              <Route path="/superadmin/home" element={<SuperAdminHome />} />
              <Route path="/superadmin/stats" element={<SuperAdminStatsPAge />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
            </Route>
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