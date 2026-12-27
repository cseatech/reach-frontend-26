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
  const displayName = user?.full_name || user?.name || user?.email;
  const role = isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN';
  const theme = isSuperAdmin
    ? {
        active: 'text-black bg-white border border-white',
        inactive: 'text-neutral-300 border border-[#262626] hover:text-white hover:border-neutral-500 hover:bg-[#1f1f1f]',
        group: 'border-[#333333] bg-[#1c1c1c]',
        back: 'border-[#404040] bg-[#060606] text-neutral-200 hover:border-white hover:bg-[#1f1f1f] hover:text-white',
      }
    : {
        active: 'text-black bg-white border border-white',
        inactive: 'text-neutral-300 border border-[#262626] hover:text-white hover:border-neutral-500 hover:bg-[#1f1f1f]',
        group: 'border-[#333333] bg-[#1c1c1c]',
        back: 'border-[#404040] bg-[#060606] text-neutral-200 hover:border-white hover:bg-[#1f1f1f] hover:text-white',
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
        className={`px-3 py-2 text-xs font-admin font-bold uppercase tracking-wider transition-colors ${
          location.pathname === to ? theme.active : theme.inactive
        } ${mobile ? 'block w-full min-h-11 py-3.5 text-left' : ''}`}
      >
        {label}
      </Link>
    ));

  const getSectionButtonClass = (key: T, isActive: boolean) => {
    if (key === 'round2') {
      return isActive
        ? 'bg-violet-600 text-white border border-violet-400'
        : 'text-violet-300 border border-violet-500/30 hover:text-white hover:border-violet-400 hover:bg-violet-950/40';
    }
    if (key === 'winners') {
      return isActive
        ? 'bg-amber-400 text-black border border-amber-300'
        : 'text-amber-300 border border-amber-500/30 hover:text-amber-100 hover:border-amber-400 hover:bg-amber-950/40';
    }
    return isActive ? theme.active : theme.inactive;
  };

  const renderSections = (mobile = false) => (
    <div
      className={
        mobile
          ? 'flex flex-col gap-3'
          : `flex items-center gap-1 border p-1 ${theme.group}`
      }
    >
      {sections.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={activeSection === key}
          onClick={() => handleSectionChange(key)}
          className={`px-3 py-2 text-xs font-admin font-bold uppercase tracking-wider transition-colors cursor-pointer ${getSectionButtonClass(
            key,
            activeSection === key,
          )} ${mobile ? 'min-h-12 w-full px-4 py-3.5 text-left' : 'sm:px-4 border-0'}`}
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
        className={`inline-flex items-center gap-2 border px-3 py-2 text-xs font-admin font-bold uppercase tracking-wider transition-colors ${theme.back} ${
          mobile ? 'w-full min-h-11 py-3.5' : ''
        }`}
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>
    );

  const renderUserIdentity = (mobile = false) =>
    user && (
      <div
        className={`flex min-w-0 flex-col leading-tight text-right ${
          mobile ? 'max-w-[55vw] md:hidden' : 'hidden max-w-40 md:flex'
        }`}
      >
        <span className="truncate text-xs font-admin font-bold text-neutral-100">
          {displayName}
        </span>
        <span className="text-[10px] font-admin font-bold tracking-wider text-cyan-300">
          {role}
        </span>
      </div>
    );

  return (
    <>
      <nav className="max-w-screen sticky top-0 z-50 -mx-4 border-b border-[#262626] bg-[#0a0a0a] px-4 py-2.5 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center justify-between gap-2">
          <div className="hidden flex-1 flex-wrap items-center justify-between gap-2 md:flex">
            {renderBackLink()}
            {renderLinks()}
            {sections.length > 0 && renderSections()}
            <div className="ml-auto flex items-center gap-3">
              {renderUserIdentity()}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 border border-red-500/60 bg-red-950/30 px-4 py-2 text-xs font-admin font-bold uppercase tracking-wider text-red-300 transition-colors hover:border-red-400 hover:bg-red-600 hover:text-white cursor-pointer"
                title="Logout from Admin Panel"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>LOGOUT</span>
              </button>
            </div>
          </div>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
              aria-expanded={mobileMenuOpen}
              aria-haspopup="dialog"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="md:hidden inline-flex min-h-11 min-w-11 items-center justify-center border border-[#404040] bg-[#141414] p-2 text-neutral-200 transition-colors hover:border-white hover:bg-[#1f1f1f] hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          <div className="ml-auto flex items-center justify-start gap-2 md:hidden">
            
            {renderUserIdentity(true)}
          </div>
        </div>
      </nav>

      {mobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-100 bg-[#0a0a0a] md:hidden">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-nav-dialog-title"
              className="flex h-dvh w-full flex-col overflow-y-auto p-6"
            >
              <div className="flex items-center justify-between border-b border-[#262626] pb-5">
                <h2 id="admin-nav-dialog-title" className="font-admin text-sm font-bold uppercase tracking-wider text-white">
                  Navigation
                </h2>
                <button
                  type="button"
                  aria-label="Close admin menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-11 min-w-11 inline-flex items-center justify-center border border-red-500/40 bg-red-950/20 p-2.5 text-red-300 transition-colors hover:border-red-400 hover:bg-red-600 hover:text-white cursor-pointer"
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
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-red-500/60 bg-red-950/30 px-4 py-3.5 text-xs font-admin font-bold uppercase tracking-wider text-red-300 transition-colors hover:border-red-400 hover:bg-red-600 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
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
