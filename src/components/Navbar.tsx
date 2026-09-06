import React, { useState, useEffect } from 'react';
import { ArrowRight, LogIn, User, LogOut } from 'lucide-react';
import { CseaCloudLogo } from './Logos';
import {useNavigate} from 'react-router-dom';
export type AppView = 'home' | 'events' | 'workshops' | 'auth';

interface NavbarProps {
  onOpenRegister: () => void;
  onOpenLogin?: () => void;
  currentUser?: { name: string; email: string; passId?: string } | null;
  onLogout?: () => void;
  currentView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  currentView,
  onNavigate,
}) => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track active section on scroll when on home view
  useEffect(() => {
    if (currentView !== 'home') return;

    const sections = ['hero', 'about', 'sponsors', 'contact'];
    const handleScrollSpy = () => {
      // If near the bottom of the page, activate contact
      const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 50;
      if (isAtBottom) {
        setActiveSection('contact');
        return;
      }

      const navThreshold = 180;
      let current = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= navThreshold) {
            current = id === 'hero' ? 'home' : id;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    handleScrollSpy();
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [currentView]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'HOME', view: 'home' as const, id: 'hero', num: '01' },
    { label: 'ABOUT', view: 'home' as const, id: 'about', num: '02' },
    { label: 'EVENTS', view: 'events' as const, id: 'events', num: '03' },
    { label: 'WORKSHOPS', view: 'workshops' as const, id: 'workshops', num: '04' },
    { label: 'SPONSORS', view: 'home' as const, id: 'sponsors', num: '05' },
    { label: 'CONTACT', view: 'home' as const, id: 'contact', num: '06' },
  ];

  const handleToggleMobile = () => {
    if (mobileMenuOpen) {
      setMobileMenuVisible(false);
      setTimeout(() => setMobileMenuOpen(false), 400);
    } else {
      setMobileMenuOpen(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setMobileMenuVisible(true)));
    }
  };

  const handleLinkClick = (link: { label: string; view: AppView; id: string }) => {
    setMobileMenuVisible(false);
    setTimeout(() => setMobileMenuOpen(false), 400);
    if (link.view === 'home') {
      setActiveSection(link.id === 'hero' ? 'home' : link.id);
      onNavigate('home', link.id);
    } else {
      setActiveSection(link.id);
      onNavigate(link.view);
    }
  };

  const isLinkActive = (link: { label: string; view: AppView; id: string }) => {
    if (currentView === 'home') {
      if (link.view !== 'home') return false;
      return activeSection === (link.id === 'hero' ? 'home' : link.id);
    }
    return currentView === link.view;
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 font-inter ${
          scrolled
            ? 'py-3 bg-[#020916]/85 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,10,30,0.6)]'
            : 'py-5 bg-transparent'
        }`}
        style={{
          borderBottom: scrolled ? '1px solid rgba(0,240,255,0.2)' : '1px solid transparent',
          transition: 'padding 0.5s ease, background-color 0.5s ease, box-shadow 0.5s ease, border-color 0.5s ease'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand / Logo */}
          <button
            onClick={() => {
              setActiveSection('home');
              onNavigate('home', 'hero');
            }}
            className="flex items-center group focus:outline-none cursor-pointer bg-transparent border-none p-0 relative z-50"
          >
            <CseaCloudLogo className="h-10 sm:h-12" />
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-7 font-inter">
            {navLinks.map((link) => {
              const active = isLinkActive(link);
              return (
                <button
                  key={link.label}
                  onClick={() => handleLinkClick(link)}
                  className={`text-xs font-semibold tracking-wider uppercase transition-all relative py-1 cursor-pointer bg-transparent border-none ${
                    active
                      ? 'text-cyan-400 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full shadow-[0_0_8px_#00f0ff]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Controls (Desktop) */}
          <div className="hidden md:flex items-center gap-2.5">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-2 bg-cyan-950/70 hover:bg-cyan-900/60 px-3.5 py-1.5 rounded-full border border-cyan-400/40 hover:border-cyan-400 text-cyan-300 hover:text-white font-inter text-xs font-semibold tracking-wide transition-all shadow-[0_0_12px_rgba(0,240,255,0.15)] cursor-pointer"
                  title="View Profile"
                >
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="max-w-[130px] truncate">{currentUser.name}</span>
                </button>
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-1.5 cursor-pointer bg-red-950/50 hover:bg-red-900/60 border border-red-500/40 hover:border-red-400 text-red-300 hover:text-white transition-all shadow-[0_0_12px_rgba(239,68,68,0.2)]"
                    title="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-400" />
                    <span>LOGOUT</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="btn-pill-outline px-5 py-2.5 rounded-full font-outfit font-bold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-cyan-400" />
                <span>LOGIN</span>
              </button>
            )}

            {!currentUser && (
              <button
                onClick={() => navigate('/register')}
                className="btn-pill-glow px-6 py-2.5 rounded-full font-outfit font-bold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:scale-105 transition-all"
              >
                <span>REGISTER NOW</span>
                <ArrowRight className="w-4 h-4 text-cyan-300" />
              </button>
            )}
          </div>

          {/* Animated Hamburger Button */}
          <button
            onClick={handleToggleMobile}
            className="flex lg:hidden relative z-50 w-10 h-10 items-center justify-center focus:outline-none cursor-pointer bg-transparent border-none"
            aria-label="Toggle menu"
          >
            <div className="w-6 h-5 flex flex-col justify-between">
              <span
                className="block h-0.5 bg-cyan-400 rounded-full shadow-[0_0_6px_#00f0ff]"
                style={{
                  transformOrigin: 'center',
                  transform: mobileMenuVisible ? 'translateY(9px) rotate(45deg)' : 'none',
                  transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)'
                }}
              />
              <span
                className="block h-0.5 bg-cyan-300 rounded-full"
                style={{
                  opacity: mobileMenuVisible ? 0 : 1,
                  transform: mobileMenuVisible ? 'scaleX(0)' : 'scaleX(1)',
                  transition: 'opacity 0.25s ease, transform 0.25s ease'
                }}
              />
              <span
                className="block h-0.5 bg-cyan-400 rounded-full shadow-[0_0_6px_#00f0ff]"
                style={{
                  transformOrigin: 'center',
                  transform: mobileMenuVisible ? 'translateY(-9px) rotate(-45deg)' : 'none',
                  transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)'
                }}
              />
            </div>
          </button>
        </div>
      </header>

      {/* Full-screen Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden flex flex-col"
          style={{
            background: 'rgba(1, 6, 18, 0.97)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            opacity: mobileMenuVisible ? 1 : 0,
            transition: 'opacity 0.4s ease'
          }}
        >
          {/* Subtle grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,240,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,240,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

          {/* Radial glow at center */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(0,240,255,0.07)_0%,_transparent_65%)] pointer-events-none" />
          {/* Nav Links – vertically centered */}
          <div className="flex flex-col items-center justify-center flex-1 gap-0 px-8 pt-20">
            {navLinks.map((link, i) => {
              const active = isLinkActive(link);
              return (
                <button
                  key={link.label}
                  onClick={() => handleLinkClick(link)}
                  className="w-full flex items-center gap-5 py-5 cursor-pointer bg-transparent border-none group"
                  style={{
                    borderBottom: '1px solid rgba(0,240,255,0.08)',
                    opacity: mobileMenuVisible ? 1 : 0,
                    transform: mobileMenuVisible ? 'translateX(0)' : 'translateX(-30px)',
                    transition: `opacity 0.4s ease ${i * 0.06 + 0.1}s, transform 0.4s ease ${i * 0.06 + 0.1}s`
                  }}
                >
                  {/* Number badge */}
                  <span
                    className="font-inter text-[11px] font-bold tabular-nums flex-shrink-0 w-6"
                    style={{ color: active ? '#00f0ff' : 'rgba(0,240,255,0.28)' }}
                  >
                    {link.num}
                  </span>

                  {/* Link label */}
                  <span
                    className={`font-outfit font-extrabold text-2xl tracking-widest uppercase transition-colors duration-200 ${
                      active ? 'text-cyan-400' : 'text-white group-hover:text-cyan-400'
                    }`}
                  >
                    {link.label}
                  </span>

                  {/* Active dot */}
                  {active && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#00f0ff] flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Action Buttons */}
          <div
            className="px-8 pb-12 flex flex-col gap-3"
            style={{
              opacity: mobileMenuVisible ? 1 : 0,
              transform: mobileMenuVisible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'opacity 0.4s ease 0.5s, transform 0.4s ease 0.5s'
            }}
          >
            {/* Glowing divider */}
            <div className="w-full h-px mb-2" style={{ background: 'linear-gradient(to right, transparent, rgba(0,240,255,0.35), transparent)' }} />

            {currentUser ? (
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cyan-950/50 border border-cyan-400/30 text-cyan-300 text-sm">
                <button
                  type="button"
                  className="font-bold flex items-center gap-2.5 text-left cursor-pointer hover:text-white transition-colors bg-transparent border-none p-0"
                  onClick={() => {
                    setMobileMenuVisible(false);
                    setTimeout(() => setMobileMenuOpen(false), 400);
                    navigate('/profile');
                  }}
                >
                  <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-400/40 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-white text-xs font-bold leading-tight truncate max-w-[150px]">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] text-cyan-400 font-mono tracking-wider">
                      VIEW PROFILE
                    </p>
                  </div>
                </button>

                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuVisible(false);
                      setTimeout(() => setMobileMenuOpen(false), 400);
                      onLogout();
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-1.5 cursor-pointer bg-red-950/50 hover:bg-red-900/60 border border-red-500/40 text-red-300 hover:text-white transition-all shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                    title="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-400" />
                    <span>LOGOUT</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuVisible(false);
                  setTimeout(() => setMobileMenuOpen(false), 400);
                  navigate('/login');
                }}
                className="w-full py-3.5 rounded-full btn-pill-outline font-outfit font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-cyan-400" />
                <span>LOGIN</span>
              </button>
            )}

            {!currentUser && (
              <button
                onClick={() => {
                  setMobileMenuVisible(false);
                  setTimeout(() => setMobileMenuOpen(false), 400);
                  navigate('/register');
                }}
                className="w-full py-3.5 rounded-full btn-pill-glow font-outfit font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(0,240,255,0.25)] cursor-pointer"
              >
                <span>REGISTER NOW</span>
                <ArrowRight className="w-4 h-4 text-cyan-300" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};



