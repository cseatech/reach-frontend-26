import React from 'react';
import { ArrowLeft } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { PublicEventView } from '../components/events/PublicEventView';
import { AdminEventView } from '../../adminSide/components/eventAdmin/AdminEventView';
import { SuperAdminEventView } from '../../adminSide/components/eventAdmin/SuperAdminEventView';
import type { UserRole } from '../../context/AuthContext';

interface EventsPageProps {
  onBackToHome: () => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({
  onBackToHome,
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
      </div>

      {/* Render Single View Matching User Role */}
      <div className="flex-1">
        {effectiveRole === 'superadmin' && canAccessSuperAdmin ? (
          <SuperAdminEventView />
        ) : effectiveRole === 'admin' && canAccessAdmin ? (
          <AdminEventView />
        ) : (
          <PublicEventView
            isLoggedIn={isLoggedIn}
          />
        )}
      </div>
    </div>
  );
};
