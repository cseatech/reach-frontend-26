import { ArrowLeft, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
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
  const { user } = auth;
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

  return (
    <nav className="sticky top-0 z-50 -mx-4 bg-[#020d20]/95 px-4 py-2 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">

          {backTo && (
            <Link
              to={backTo}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-outfit font-bold uppercase transition-colors hover:text-white ${theme.back}`}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to events
            </Link>
          )}
          {links.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              aria-current={location.pathname === to ? 'page' : undefined}
              className={`rounded-xl px-3 py-2 text-[10px] font-outfit font-bold uppercase transition-all sm:text-xs ${
                location.pathname === to ? theme.active : theme.inactive
              }`}
            >
              {label}
            </Link>
          ))}

          {sections.length > 0 && (
            <div className={`flex items-center gap-1 rounded-2xl border p-1 ${theme.group}`}>
              {sections.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={activeSection === key}
                  onClick={() => onSectionChange?.(key)}
                  className={`flex-1 rounded-xl px-2 py-2 text-[10px] font-outfit font-bold uppercase transition-all cursor-pointer sm:px-4 sm:text-xs ${
                    activeSection === key ? theme.active : theme.inactive
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => void auth.logout()}
            className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-rose-300 transition-all hover:border-rose-400 hover:bg-rose-500/25 hover:text-white"
            title="Logout from Admin Panel"
          >
            <LogOut className="h-3.5 w-3.5 text-rose-400" />
            <span>LOGOUT</span>
          </button>
      </div>
    </nav>
  );
}
