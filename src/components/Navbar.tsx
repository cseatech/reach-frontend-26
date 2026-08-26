import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight, LogIn, User, LogOut } from 'lucide-react';
import { CseaCloudLogo } from './Logos';

interface NavbarProps {
  onOpenRegister: () => void;
  onOpenLogin?: () => void;
  currentUser?: { name: string; email: string; passId?: string } | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenRegister,
  onOpenLogin,
  currentUser,
  onLogout,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'HOME', href: '#hero', id: 'home' },
    { label: 'ABOUT', href: '#about', id: 'about' },
    { label: 'EVENTS', href: '#events', id: 'events' },
    { label: 'FLAGSHIPS', href: '#flagships', id: 'flagships' },
    { label: 'WORKSHOPS', href: '#workshops', id: 'workshops' },
    { label: 'SCHEDULE', href: '#schedule', id: 'schedule' },
    { label: 'CREW', href: '#team', id: 'team' },
    { label: 'SPONSORS', href: '#sponsors', id: 'sponsors' },
    { label: 'CONTACT', href: '#contact', id: 'contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 font-inter ${
        scrolled
          ? 'py-3 bg-[#020916]/85 backdrop-blur-xl border-b border-cyan-500/20 shadow-[0_10px_30px_rgba(0,10,30,0.6)]'
          : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand / Logo (Matching reference image) */}
        <a href="#hero" className="flex items-center group focus:outline-none">
          <CseaCloudLogo className="h-10 sm:h-12" />
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-7 font-inter">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setActiveSection(link.id)}
              className={`text-xs font-semibold tracking-wider uppercase transition-all relative py-1 ${
                activeSection === link.id
                  ? 'text-cyan-400 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {link.label}
              {activeSection === link.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full shadow-[0_0_8px_#00f0ff]" />
              )}
            </a>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-2 bg-cyan-950/80 px-3.5 py-1.5 rounded-full border border-cyan-400/50 text-cyan-300 font-inter text-xs">
              <User className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold">{currentUser.name}</span>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="ml-1 text-slate-400 hover:text-cyan-300 cursor-pointer p-0.5"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="btn-pill-outline px-5 py-2.5 rounded-full font-outfit font-bold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-cyan-400" />
              <span>LOGIN</span>
            </button>
          )}

          {/* Pill Button REGISTER NOW → */}
          <button
            onClick={onOpenRegister}
            className="btn-pill-glow px-6 py-2.5 rounded-full font-outfit font-bold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:scale-105 transition-all"
          >
            <span>REGISTER NOW</span>
            <ArrowRight className="w-4 h-4 text-cyan-300" />
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex lg:hidden items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl aquatic-card text-cyan-300 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#020b18]/95 backdrop-blur-2xl border-b border-cyan-500/30 px-6 py-6 transition-all font-inter">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => {
                  setActiveSection(link.id);
                  setMobileMenuOpen(false);
                }}
                className="text-sm font-semibold tracking-wider text-slate-200 hover:text-cyan-400 py-1"
              >
                {link.label}
              </a>
            ))}

            {currentUser ? (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 text-xs">
                <span className="font-bold flex items-center gap-2">
                  <User className="w-4 h-4 text-cyan-400" />
                  {currentUser.name}
                </span>
                {onLogout && (
                  <button
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="text-xs text-cyan-400 font-bold uppercase"
                  >
                    LOGOUT
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin?.();
                }}
                className="w-full py-3 rounded-full btn-pill-outline font-outfit font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-cyan-400" />
                <span>LOGIN</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRegister();
              }}
              className="mt-1 w-full py-3 rounded-full btn-pill-glow font-outfit font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2"
            >
              <span>REGISTER NOW</span>
              <ArrowRight className="w-4 h-4 text-cyan-300" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

