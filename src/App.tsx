import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
  type RouteProps,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar, type AppView } from "./userSide/components/navbar/Navbar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { allRoutes } from "./routes/index";
import type { Variants } from "framer-motion";
import { IgnisCanvas } from "./userSide/components/home/IgnisCanvas";

if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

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

  return (
    <div className="relative min-h-screenflex flex-col justify-between">
      <IgnisCanvas />

      <Navbar
        onOpenRegister={() => navigate("/register")}
        onOpenLogin={() => navigate("/login")}
        currentUser={currentUser}
        onLogout={auth.logout}
        currentView={currentView}
        onNavigate={handleNavigate}
      />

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
            {(allRoutes as unknown as Record<string, unknown>[]).map(
              (route, index) => {
                const routeProps = toJsxRouteProps(route);
                return <Route key={routeProps.path ?? index} {...routeProps} />;
              },
            )}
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
