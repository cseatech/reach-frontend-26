import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, Shield, ShieldCheck, Lock, ShieldAlert, Key, } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PublicEventView } from './events/PublicEventView';
import { AdminEventView } from './events/AdminEventView';
import { SuperAdminEventView } from './events/SuperAdminEventView';
export const EventsPage = ({ onBackToHome, onOpenAuth, }) => {
    const { role, tokenRole, setRole, user } = useAuth();
    const isLoggedIn = Boolean(user && user.token);
    const [activeTab, setActiveTab] = useState(isLoggedIn ? role || tokenRole || 'public' : 'public');
    // Reset to public view when user logs out
    useEffect(() => {
        if (!isLoggedIn) {
            setActiveTab('public');
        }
    }, [isLoggedIn]);
    // Role access checks based on JWT role
    const canAccessAdmin = tokenRole === 'admin' || tokenRole === 'superadmin';
    const canAccessSuperAdmin = tokenRole === 'superadmin';
    const handleTabSwitch = (tab) => {
        setActiveTab(tab);
        setRole(tab);
    };
    // Unauthenticated users can only see public view
    const activeRoleView = isLoggedIn ? activeTab : 'public';
    return (_jsxs("div", { className: "flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-inter flex flex-col space-y-8", children: [_jsxs("div", { className: `flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${isLoggedIn ? 'border-b border-cyan-500/20 pb-6' : 'border-b border-cyan-500/20 pb-6 lg:hidden'}`, children: [_jsxs("button", { onClick: onBackToHome, className: "lg:hidden btn-pill-outline px-5 py-2.5 rounded-full text-xs font-bold font-outfit tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]", children: [_jsx(ArrowLeft, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "BACK TO HOME" })] }), isLoggedIn && (_jsxs("div", { className: "flex flex-wrap items-center gap-3 w-full md:w-auto", children: [_jsxs("div", { className: "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cyan-950/90 border border-cyan-500/40 text-[11px] font-mono text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.2)]", children: [_jsx(Key, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "JWT ROLE:" }), _jsx("span", { className: "font-bold text-white uppercase", children: tokenRole || 'PUBLIC' })] }), _jsxs("div", { className: "flex items-center gap-1.5 p-1.5 aquatic-card rounded-full border border-cyan-500/30 flex-1 md:flex-none shadow-[0_0_20px_rgba(0,240,255,0.15)]", children: [_jsxs("button", { onClick: () => handleTabSwitch('public'), className: `flex-1 md:flex-none px-4 py-2 rounded-full text-xs font-outfit font-extrabold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeRoleView === 'public'
                                            ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                            : 'text-slate-300 hover:text-white'}`, children: [_jsx(User, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "PUBLIC" })] }), _jsxs("button", { onClick: () => handleTabSwitch('admin'), className: `flex-1 md:flex-none px-4 py-2 rounded-full text-xs font-outfit font-extrabold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeRoleView === 'admin'
                                            ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                            : canAccessAdmin
                                                ? 'text-slate-300 hover:text-white'
                                                : 'text-slate-500 opacity-60'}`, children: [_jsx(Shield, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "ADMIN" }), !canAccessAdmin && (_jsx(Lock, { className: "w-3 h-3 text-slate-500 ml-0.5" }))] }), _jsxs("button", { onClick: () => handleTabSwitch('superadmin'), className: `flex-1 md:flex-none px-4 py-2 rounded-full text-xs font-outfit font-extrabold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeRoleView === 'superadmin'
                                            ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]'
                                            : canAccessSuperAdmin
                                                ? 'text-blue-300 hover:text-white'
                                                : 'text-slate-500 opacity-60'}`, children: [_jsx(ShieldCheck, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "SUPER ADMIN" }), !canAccessSuperAdmin && (_jsx(Lock, { className: "w-3 h-3 text-slate-500 ml-0.5" }))] })] })] }))] }), _jsx("div", { className: "flex-1", children: activeRoleView === 'public' ? (_jsx(PublicEventView, { onOpenAuth: onOpenAuth, isLoggedIn: isLoggedIn })
                /* ADMIN */
                ) : activeRoleView === 'admin' ? (canAccessAdmin ? (_jsx(AdminEventView, {})) : (_jsx(AccessDeniedGuard, { requiredRole: "Admin", currentRole: tokenRole || 'PUBLIC', user: user, onFallbackPublic: () => handleTabSwitch('public') }))
                /* SUPER ADMIN */
                ) : activeRoleView === 'superadmin' ? (canAccessSuperAdmin ? (_jsx(SuperAdminEventView, {})) : (_jsx(AccessDeniedGuard, { requiredRole: "Super Admin", currentRole: tokenRole || 'PUBLIC', user: user, onFallbackPublic: () => handleTabSwitch('public') }))
                /* FALLBACK */
                ) : (_jsx(PublicEventView, { onOpenAuth: onOpenAuth, isLoggedIn: isLoggedIn })) })] }));
};
// ============================================================
// ACCESS DENIED GUARD
// ============================================================
const AccessDeniedGuard = ({ requiredRole, currentRole, user, onFallbackPublic, }) => {
    return (_jsxs("div", { className: "aquatic-card p-8 sm:p-12 rounded-3xl border border-rose-500/40 text-center space-y-6 max-w-2xl mx-auto my-12 shadow-[0_0_40px_rgba(244,63,94,0.2)]", children: [_jsx("div", { className: "w-16 h-16 rounded-2xl bg-rose-950/80 border border-rose-500/50 text-rose-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(244,63,94,0.4)]", children: _jsx(ShieldAlert, { className: "w-8 h-8" }) }), _jsxs("div", { className: "space-y-2", children: [_jsx("span", { className: "text-xs font-mono text-rose-400 uppercase tracking-widest block font-bold", children: "403 ACCESS FORBIDDEN" }), _jsxs("h3", { className: "font-outfit text-2xl sm:text-3xl font-extrabold text-white uppercase", children: [requiredRole.toUpperCase(), " PRIVILEGES REQUIRED"] }), _jsxs("p", { className: "text-slate-300 text-xs sm:text-sm font-mono max-w-md mx-auto", children: ["Your current JWT login token role is", ' ', _jsx("span", { className: "text-rose-400 font-bold uppercase", children: currentRole }), ". Access to this event management console is restricted to authenticated", ' ', _jsx("span", { className: "text-cyan-300 font-bold", children: requiredRole }), ' ', "tokens only."] })] }), _jsxs("div", { className: "p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/20 text-xs font-mono text-slate-400 space-y-1", children: [_jsxs("div", { children: ["Logged in User:", ' ', _jsx("span", { className: "text-white font-bold", children: user?.name || 'Guest' })] }), _jsxs("div", { children: ["Email:", ' ', _jsx("span", { className: "text-cyan-400", children: user?.email || 'N/A' })] })] }), _jsx("div", { className: "pt-2 flex flex-col sm:flex-row items-center justify-center gap-3", children: _jsx("button", { onClick: onFallbackPublic, className: "btn-pill-glow px-6 py-2.5 rounded-full text-xs font-outfit font-bold uppercase cursor-pointer", children: "RETURN TO PUBLIC VIEW" }) })] }));
};
