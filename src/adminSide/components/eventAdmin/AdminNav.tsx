import { useEffect, useState } from 'react';
import { ArrowLeft, LogOut, Menu, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Link, useLocation,useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

interface AdminNavSection<T extends string> {
  key: T;
  label: string;
}

interface AdminNavLink {
  label: string;
  to: string;
}

interface AdminNavProps<T extends string> {
  sections?: readonly AdminNavSection<T>[];
  activeSection?: T;
  onSectionChange?: (section: T) => void;
  links?: readonly AdminNavLink[];
  backTo?: string;
}

export default function AdminNav<T extends string = string>({
  sections = [],
  activeSection,
  onSectionChange,
  links = [],
  backTo,
}: AdminNavProps<T>) {
  const auth = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = auth;
  const navigate = useNavigate();
  const isSuperAdmin = user?.privileged === true;
  const theme = isSuperAdmin
    ? {
        badge: 'bg-blue-500/15 border-blue-400/50 text-blue-300',
        dot: 'bg-blue-400 shadow-[0_0_8px_#0077be]',
        active: 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]',
        inactive: 'text-slate-300 hover:text-white',
        group: 'border-blue-500/40 bg-blue-950',
        back: 'border-blue-500/30 bg-blue-950/80 text-blue-300 hover:border-blue-400',
      }
    : {
        badge: 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300',
        dot: 'bg-cyan-400 shadow-[0_0_8px_#00f0ff]',
        active: 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.3)]',
        inactive: 'text-slate-300 hover:text-white',
        group: 'border-cyan-500/40 bg-cyan-950',
        back: 'border-cyan-500/30 bg-cyan-950/80 text-cyan-300 hover:border-cyan-400',
      };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    const closeOnDesktopResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeOnDesktopResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeOnDesktopResize);
    };
  }, [mobileMenuOpen]);

  const handleSectionChange = (section: T) => {
    onSectionChange?.(section);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    void auth.logout();
    navigate('/admin/login', { replace: true });
  };

  const renderLinks = (mobile = false) =>
    links.map(({ label, to }) => (
      <Link
        key={to}
        to={to}
        onClick={() => mobile && setMobileMenuOpen(false)}
        aria-current={location.pathname === to ? 'page' : undefined}
        className={`rounded-xl px-3 py-2 text-xs font-outfit font-bold uppercase transition-all ${
          location.pathname === to ? theme.active : theme.inactive
        } ${mobile ? 'block w-full border border-white/10 py-4 text-left' : ''}`}
      >
        {label}
      </Link>
    ));

  const renderSections = (mobile = false) => (
    <div
      className={
        mobile
          ? 'flex flex-col gap-3'
          : `flex items-center gap-1 rounded-2xl border p-1 ${theme.group}`
      }
    >
      {sections.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={activeSection === key}
          onClick={() => handleSectionChange(key)}
          className={`rounded-xl px-3 py-2 text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${
            activeSection === key ? theme.active : theme.inactive
          } ${mobile ? 'min-h-12 w-full border border-white/10 px-4 py-4 text-left' : 'sm:px-4'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  const renderBackLink = (mobile = false) =>
    backTo && (
      <Link
        to={backTo}
        onClick={() => mobile && setMobileMenuOpen(false)}
        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-outfit font-bold uppercase transition-colors hover:text-white ${theme.back} ${
          mobile ? 'w-full py-4' : ''
        }`}
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>
    );

  return (
    <>
      <nav className="sticky top-0 z-50 -mx-4 bg-[#020d20]/95 px-4 py-2 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center justify-between gap-2">

          <div className="hidden flex-1 flex-wrap items-center justify-between gap-2 md:flex">
            {renderBackLink()}
            {renderLinks()}
            {sections.length > 0 && renderSections()}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-rose-300 transition-all hover:border-rose-400 hover:bg-rose-500/25 hover:text-white"
              title="Logout from Admin Panel"
            >
              <LogOut className="h-3.5 w-3.5 text-rose-400" />
              <span>LOGOUT</span>
            </button>
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
            aria-expanded={mobileMenuOpen}
            aria-haspopup="dialog"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-950 p-2 text-cyan-300 transition-colors hover:border-cyan-400 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-100 bg-[#020d20] md:hidden">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-nav-dialog-title"
              className="flex h-dvh w-full flex-col overflow-y-auto p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <h2 id="admin-nav-dialog-title" className="font-outfit text-sm font-bold uppercase tracking-wider text-white">
                  Navigation
                </h2>
                <button
                  type="button"
                  aria-label="Close admin menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-3 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-6 py-6">
                {renderBackLink(true)}
                {links.length > 0 && <div className="space-y-3">{renderLinks(true)}</div>}
                {sections.length > 0 && renderSections(true)}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-4 text-xs font-mono font-bold uppercase tracking-wider text-rose-300 transition-all hover:border-rose-400 hover:bg-rose-500/25 hover:text-white"
                >
                  <LogOut className="h-4 w-4 text-rose-400" />
                  <span>LOGOUT</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
