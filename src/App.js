import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { OceanCanvas } from './components/OceanCanvas';
import { OpeningAnimation } from './components/OpeningAnimation';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { EventHighlightsSection } from './components/EventHighlightsSection';
import { EventsPage } from './components/EventsPage';
import { WorkshopsPage } from './components/WorkshopsPage';
import { SponsorsFaqSection } from './components/SponsorsFaqSection';
import { Footer } from './components/Footer';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ProfilePage from './components/ProfilePage';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
// Ensure browser does not interfere with custom smooth scrolls
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
}
export const scrollToSection = (sectionId, smooth = true) => {
    if (!sectionId || sectionId === 'hero' || sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80; // 80px offset for fixed navbar
        window.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
    }
    else {
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    }
};
const pageVariants = {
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
        const target = location.state?.scrollTo;
        if (target) {
            let attempts = 0;
            const maxAttempts = 20;
            const performScroll = () => {
                const el = document.getElementById(target);
                if (el) {
                    scrollToSection(target, true);
                }
                else if (attempts < maxAttempts) {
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
        }
        else if (!location.hash) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [location.pathname, location.state]);
    const handleOpeningComplete = () => {
        setShowOpening(false);
        sessionStorage.setItem('hasSeenOpening', 'true');
    };
    return (_jsxs("div", { className: "relative min-h-screen text-slate-100 flex flex-col justify-between", children: [showOpening && _jsx(OpeningAnimation, { onComplete: handleOpeningComplete }), _jsxs("main", { className: "relative z-10 flex-1", children: [_jsx(HeroSection, { onOpenRegister: auth.isAuthenticated ? undefined : () => navigate('/register'), onExploreMore: () => scrollToSection('about', true) }), _jsx(AboutSection, {}), _jsx(EventHighlightsSection, { onExploreEvents: () => navigate('/events') }), _jsx(SponsorsFaqSection, { onOpenRegister: auth.isAuthenticated ? undefined : () => navigate('/register') })] })] }));
}
// Wrapper for the individual subpages — animates smoothly with Footer included
function PageWrapper({ children }) {
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);
    return (_jsxs("div", { className: "relative min-h-screen text-slate-100 flex flex-col justify-between", children: [_jsx("main", { className: "relative z-10 flex-1 flex flex-col", children: children }), _jsx(Footer, {})] }));
}
function EventsRoute() {
    const navigate = useNavigate();
    return (_jsx(PageWrapper, { children: _jsx(EventsPage, { onBackToHome: () => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); } }) }));
}
function WorkshopsRoute() {
    const navigate = useNavigate();
    return (_jsx(PageWrapper, { children: _jsx(WorkshopsPage, { onBackToHome: () => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); } }) }));
}
function MainLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const auth = useAuth();
    // Determine current navbar view
    let currentView = 'home';
    if (location.pathname === '/events')
        currentView = 'events';
    else if (location.pathname === '/workshops')
        currentView = 'workshops';
    else if (['/login', '/register', '/forgot-password'].includes(location.pathname))
        currentView = 'auth';
    const handleNavigate = (view, sectionId) => {
        if (view === 'events') {
            navigate('/events');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        else if (view === 'workshops') {
            navigate('/workshops');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        else {
            if (location.pathname === '/') {
                scrollToSection(sectionId, true);
            }
            else {
                if (sectionId && sectionId !== 'hero' && sectionId !== 'home') {
                    navigate('/', { state: { scrollTo: sectionId } });
                }
                else {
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
    return (_jsxs("div", { className: "relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black flex flex-col justify-between", children: [_jsx(OceanCanvas, {}), _jsx(Navbar, { onOpenRegister: () => navigate('/register'), onOpenLogin: () => navigate('/login'), currentUser: currentUser, onLogout: auth.logout, currentView: currentView, onNavigate: handleNavigate }), _jsx(AnimatePresence, { mode: "wait", children: _jsx(motion.div, { variants: pageVariants, initial: "initial", animate: "animate", exit: "exit", className: "flex-1 flex flex-col", children: _jsxs(Routes, { location: location, children: [_jsx(Route, { path: "/", element: _jsx(Home, {}) }), _jsx(Route, { path: "/events", element: _jsx(EventsRoute, {}) }), _jsx(Route, { path: "/workshops", element: _jsx(WorkshopsRoute, {}) }), _jsx(Route, { path: "/login", element: _jsx(PublicRoute, { children: _jsx(PageWrapper, { children: _jsx(LoginPage, {}) }) }) }), _jsx(Route, { path: "/register", element: _jsx(PublicRoute, { children: _jsx(PageWrapper, { children: _jsx(RegisterPage, {}) }) }) }), _jsx(Route, { path: "/forgot-password", element: _jsx(PublicRoute, { children: _jsx(PageWrapper, { children: _jsx(ForgotPasswordPage, {}) }) }) }), _jsx(Route, { path: "/profile", element: _jsx(ProtectedRoute, { children: _jsx(PageWrapper, { children: _jsx(ProfilePage, {}) }) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }, location.pathname) })] }));
}
export default function App() {
    return (_jsx(AuthProvider, { children: _jsx(BrowserRouter, { children: _jsx(MainLayout, {}) }) }));
}
