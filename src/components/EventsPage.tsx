import React from 'react';
import { ArrowLeft, Key } from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { PublicEventView } from './events/PublicEventView';
import { AdminEventView } from './events/AdminEventView';
import { SuperAdminEventView } from './events/SuperAdminEventView';
import type { UserRole } from '../context/AuthContext';

interface EventsPageProps {
  onBackToHome: () => void;
  onOpenAuth?: () => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({
  onBackToHome,
  onOpenAuth,
}) => {
  const { role, tokenRole, user, isAuthenticated } = useAuth();

  const isLoggedIn = Boolean(isAuthenticated && user);

  // Derive effective role from AuthContext state and user details
  const effectiveRole: UserRole =
    role !== 'public'
      ? role
      : tokenRole !== 'public'
        ? tokenRole
        : user?.role === 'superadmin' || (user?.role === 'admin' && user?.privileged)
          ? 'superadmin'
          : user?.role === 'admin'
            ? 'admin'
            : 'public';

  // Role access checks based on authenticated role
  const canAccessAdmin =
    role === 'admin' ||
    role === 'superadmin' ||
    tokenRole === 'admin' ||
    tokenRole === 'superadmin' ||
    user?.role === 'admin' ||
    user?.role === 'superadmin';

  const canAccessSuperAdmin =
    role === 'superadmin' ||
    tokenRole === 'superadmin' ||
    user?.role === 'superadmin' ||
    (user?.role === 'admin' && Boolean(user?.privileged));

  const isStaffRole = isLoggedIn && (effectiveRole === 'admin' || effectiveRole === 'superadmin');

  return (
    <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-inter flex flex-col space-y-8">

      {/* Top Header Navigation Bar */}
      <div className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${isStaffRole ? 'border-b border-cyan-500/20 pb-6' : 'border-b border-cyan-500/20 pb-6 lg:hidden'}`}>

        {/* Back Button */}
        <button
          onClick={onBackToHome}
          className="lg:hidden btn-pill-outline px-5 py-2.5 rounded-full text-xs font-bold font-outfit tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          <span>BACK TO HOME</span>
        </button>

        {/* Authenticated Role Status Badge (Only shown for Admin & Super Admin) */}
        {isStaffRole && (
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cyan-950/90 border border-cyan-500/40 text-[11px] font-mono text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              <span>ROLE:</span>
              <span className="font-bold text-white uppercase">
                {effectiveRole}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Render Single View Matching User Role */}
      <div className="flex-1">
        {effectiveRole === 'superadmin' && canAccessSuperAdmin ? (
          <SuperAdminEventView />
        ) : effectiveRole === 'admin' && canAccessAdmin ? (
          <AdminEventView />
        ) : (
          <PublicEventView
            onOpenAuth={onOpenAuth}
            isLoggedIn={isLoggedIn}
          />
        )}
      </div>
    </div>
  );
};
