import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    UserPlus,
    UserMinus,
    Users,
    Calendar,
    CheckCircle2,
    AlertTriangle,
    RefreshCw,
    Search,
    Filter,
    ChevronDown,
} from 'lucide-react';
import {
    fetchAllEvents,
    fetchEventAdmins,
    assignEventAdmin,
    removeEventAdmin,
    fetchAllSystemAdmins,
} from '../../../services/eventsApi';
import type {
    EventItem,
    AdminUser,
} from '../../../services/eventsApi';
import { AdminEventView } from './AdminEventView';
import { SuperAdminStatsView } from './SuperAdminStatsView';


export const SuperAdminEventView: React.FC = () => {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [allSystemAdmins, setAllSystemAdmins] = useState<AdminUser[]>([]);
    const [loadingEvents, setLoadingEvents] = useState<boolean>(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    // Assigned admins for selected event
    const [assignedAdmins, setAssignedAdmins] = useState<AdminUser[]>([]);
    const [adminsLoading, setAdminsLoading] = useState<boolean>(false);
    const [actionLoadingAdminId, setActionLoadingAdminId] = useState<number | null>(null);
    const [superMessage, setSuperMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Active Super Admin Mode: 'admin-stats' | 'admin-features' | 'admin-assignment'
    const [superMode, setSuperMode] = useState<'admin-stats' | 'admin-features' | 'admin-assignment'>('admin-stats');

    // Search Query State for Super Admin Filtering (by Name / Email)
    const [searchAdminQuery, setSearchAdminQuery] = useState<string>('');

    // Auto-dismiss superMessage after 5 seconds
    useEffect(() => {
        if (!superMessage) return;
        const t = setTimeout(() => setSuperMessage(null), 5000);
        return () => clearTimeout(t);
    }, [superMessage]);

    useEffect(() => {
        loadAllEvents();
        loadSystemAdmins();
    }, []);

    const loadSystemAdmins = async () => {
        try {
            const adminsList = await fetchAllSystemAdmins();
            setAllSystemAdmins(adminsList);
        } catch (err) {
        }
    };

    const loadAllEvents = async () => {
        setLoadingEvents(true);
        try {
            const data = await fetchAllEvents();
            setEvents(data);
            if (data.length > 0) {
                handleSelectEvent(data[0]);
            }
        } catch (err) {
        } finally {
            setLoadingEvents(false);
        }
    };

    const loadAssignedAdmins = async (eventId: number) => {
        setAdminsLoading(true);
        try {
            const res = await fetchEventAdmins(eventId);
            setAssignedAdmins(res.admins || []);
        } catch (err) {
        } finally {
            setAdminsLoading(false);
        }
    };

    const handleSelectEvent = async (event: EventItem) => {
        setSelectedEvent(event);
        setSuperMessage(null);
        await loadAssignedAdmins(event.event_id);
    };

    // Assign admin handler
    const handleAssignAdmin = async (adminId: number) => {
        if (!selectedEvent || actionLoadingAdminId !== null) return;
        setActionLoadingAdminId(adminId);
        setSuperMessage(null);
        try {
            const res = await assignEventAdmin(selectedEvent.event_id, adminId);
            if (res.success) {
                setSuperMessage({ type: 'success', text: res.message || 'Admin assigned successfully.' });
                await loadAssignedAdmins(selectedEvent.event_id);
            } else {
                setSuperMessage({ type: 'error', text: res.message || 'Failed to assign admin.' });
            }
        } catch (err: any) {
            setSuperMessage({ type: 'error', text: err.message || 'Error assigning admin.' });
        } finally {
            setActionLoadingAdminId(null);
        }
    };

    // Remove assigned admin handler
    const handleRemoveAdmin = async (adminId: number) => {
        if (!selectedEvent || actionLoadingAdminId !== null) return;
        if (!window.confirm('Are you sure you want to revoke admin access for this event?')) return;

        setActionLoadingAdminId(adminId);
        setSuperMessage(null);
        try {
            const res = await removeEventAdmin(selectedEvent.event_id, adminId);
            if (res.success) {
                setSuperMessage({ type: 'success', text: res.message || 'Admin access revoked.' });
                await loadAssignedAdmins(selectedEvent.event_id);
            } else {
                setSuperMessage({ type: 'error', text: res.message || 'Failed to remove admin.' });
            }
        } catch (err: any) {
            setSuperMessage({ type: 'error', text: err.message || 'Error removing admin.' });
        } finally {
            setActionLoadingAdminId(null);
        }
    };

    // Filter Admins by Name / Email
    const getFilteredAdmins = (adminList: AdminUser[]): AdminUser[] => {
        const q = searchAdminQuery.trim().toLowerCase();
        if (!q) return adminList;

        return adminList.filter((adm) => {
            const name = (adm.name || '').toLowerCase();
            const email = (adm.email || '').toLowerCase();
            return name.includes(q) || email.includes(q);
        });
    };

    const filteredAssignedAdmins = getFilteredAdmins(assignedAdmins.filter((a) => !a.privileged));
    const assignedAdminIds = assignedAdmins.map((a) => a.admin_id);
    const unassignedAdmins = allSystemAdmins.filter((a) => !a.privileged && !assignedAdminIds.includes(a.admin_id));
    const filteredUnassignedAdmins = getFilteredAdmins(unassignedAdmins);

    const clearAdminSearches = () => {
        setSearchAdminQuery('');
    };

    return (
        <div className="space-y-8 font-inter">
            {/* Superadmin Header Banner */}
            <div className="aquatic-card p-6 sm:p-8 rounded-3xl border-2 border-blue-500/40 shadow-[0_0_50px_rgba(0,119,190,0.2)]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/90 border border-blue-400/50 text-blue-300 text-xs font-mono">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                            <span>SUPER ADMIN PRIVILEGED CONTROL CONSOLE</span>
                        </div>
                        <h2 className="font-outfit text-xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
                            <span className="hidden sm:inline">SUPERADMIN EVENT & ADMIN ALLOCATION</span>
                            <span className="sm:hidden">SUPER ADMIN PANEL</span>
                        </h2>
                        <p className="text-slate-300 text-xs sm:text-sm">
                            Full system privileges. Assign and remove event administrators, inspect all event rosters, and manage team formations.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 bg-blue-950 p-1 rounded-2xl border border-blue-500/40 w-full sm:w-auto">
                        <button
                            onClick={() => setSuperMode('admin-stats')}
                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${superMode === 'admin-stats'
                                ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            <span>STATS</span>
                        </button>
                        <button
                            onClick={() => setSuperMode('admin-assignment')}
                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${superMode === 'admin-assignment'
                                ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            <span>ASSIGNMENT</span>
                        </button>
                        <button
                            onClick={() => setSuperMode('admin-features')}
                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${superMode === 'admin-features'
                                ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            <span>PARTICIPANTS</span>
                        </button>
                    </div>
                </div>
            </div>

            {superMode === 'admin-stats' ? (
                <SuperAdminStatsView />
            ) : superMode === 'admin-features' ? (
                <AdminEventView />
            ) : (
                <div className="space-y-6">
                    {/* Main Grid: Left Event List, Right Admin Allocation Board */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Left: Events List */}
                        <div className="lg:col-span-4 space-y-4">
                            <h3 className="font-outfit text-sm font-bold text-blue-300 uppercase tracking-wider flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-blue-400" />
                                <span>ALL SYSTEM EVENTS ({events.length})</span>
                            </h3>

                            {loadingEvents ? (
                                <div className="py-12 text-center text-blue-400 font-mono text-xs">Loading Events...</div>
                            ) : (
                                <>
                                    {/* Mobile: Dropdown select */}
                                    <div className="lg:hidden">
                                        <div className="relative">
                                            <select
                                                value={selectedEvent?.event_id || ''}
                                                onChange={(e) => {
                                                    const ev = events.find((ev) => String(ev.event_id) === e.target.value);
                                                    if (ev) handleSelectEvent(ev);
                                                }}
                                                className="w-full appearance-none px-4 py-3 pr-10 bg-blue-950/90 border border-blue-500/40 rounded-2xl text-sm font-outfit font-bold text-white focus:border-blue-400 focus:outline-none cursor-pointer"
                                            >
                                                {events.map((ev) => (
                                                    <option key={ev.event_id} value={ev.event_id}>
                                                        {ev.event_name} ({ev.event_type})
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown className="w-4 h-4 text-blue-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Desktop: Card list */}
                                    <div className="hidden lg:block space-y-3">
                                        {events.map((ev) => {
                                            const isSelected = selectedEvent?.event_id === ev.event_id;
                                            return (
                                                <div
                                                    key={ev.event_id}
                                                    onClick={() => handleSelectEvent(ev)}
                                                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${isSelected
                                                        ? 'bg-blue-950/90 border-blue-400 shadow-[0_0_25px_rgba(0,119,190,0.3)]'
                                                        : 'aquatic-card border-blue-500/20 hover:border-blue-400/50'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-[10px] font-mono text-blue-400 uppercase font-bold">
                                                            {ev.event_type}
                                                        </span>
                                                    </div>
                                                    <h4 className="font-outfit font-bold text-white text-base">{ev.event_name}</h4>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Right: Admin Allocation Panel for Selected Event */}
                        <div className="lg:col-span-8 space-y-6">
                            {!selectedEvent ? (
                                <div className="aquatic-card rounded-3xl p-12 text-center text-slate-400 font-mono text-sm">
                                    Select an event to view and assign admins.
                                </div>
                            ) : (
                                <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-blue-500/30 space-y-8">
                                    {/* Event Title Header */}
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-blue-500/20 pb-4 gap-3">
                                        <div>
                                            <span className="text-[10px] font-mono text-blue-400 tracking-widest block uppercase">
                                                SUPERADMIN EVENT CONTROL
                                            </span>
                                            <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white uppercase">
                                                {selectedEvent.event_name}
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => handleSelectEvent(selectedEvent)}
                                            className="btn-pill-outline px-4 py-2.5 rounded-full text-xs font-bold font-outfit uppercase flex items-center gap-2 cursor-pointer"
                                            title="Refresh admins"
                                        >
                                            <RefreshCw className="w-4 h-4" />
                                            <div className='sm:hidden block'>Refresh</div>
                                        </button>
                                    </div>

                                    {/* Notification message */}
                                    {superMessage && (
                                        <div
                                            className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] ${superMessage.type === 'success'
                                                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                                                : 'bg-rose-950/80 border-rose-400 text-rose-200'
                                                }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                {superMessage.type === 'success' ? (
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                                ) : (
                                                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                                                )}
                                                <span>{superMessage.text}</span>
                                            </div>
                                            <button onClick={() => setSuperMessage(null)} className="font-bold opacity-80 hover:opacity-100">
                                                DISMISS
                                            </button>
                                        </div>
                                    )}

                                    {/* ── SEARCH BAR FOR SUPER ADMIN (Name / Email) ── */}
                                    <div className="bg-blue-950/40 p-4 rounded-2xl border border-blue-500/30 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-outfit font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                                                <Filter className="w-4 h-4 text-blue-400" />
                                                <span>SEARCH ADMINS BY NAME</span>
                                            </span>
                                            {searchAdminQuery && (
                                                <button
                                                    onClick={clearAdminSearches}
                                                    className="text-[11px] font-mono text-blue-300 hover:text-white underline cursor-pointer"
                                                >
                                                    CLEAR FILTER
                                                </button>
                                            )}
                                        </div>

                                        <div className="relative">
                                            <Search className="w-4 h-4 text-blue-400 absolute left-3.5 top-3" />
                                            <input
                                                type="text"
                                                value={searchAdminQuery}
                                                onChange={(e) => setSearchAdminQuery(e.target.value)}
                                                placeholder="Search admin by name or email..."
                                                className="w-full pl-10 pr-3 py-2 bg-[#020d20] border border-blue-500/30 rounded-xl text-xs font-mono text-white focus:border-blue-400 focus:outline-none placeholder:text-slate-500"
                                            />
                                        </div>
                                    </div>

                                    {/* Section 1: Assigned Admins */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-outfit text-sm font-bold text-blue-300 uppercase tracking-wider flex items-center gap-2">
                                                <Users className="w-4 h-4 text-blue-400" />
                                                <span>ASSIGNED ADMINS ({filteredAssignedAdmins.length})</span>
                                            </h4>
                                        </div>

                                        {adminsLoading ? (
                                            <div className="py-8 text-center text-blue-400 font-mono text-xs">Loading Assigned Admins...</div>
                                        ) : filteredAssignedAdmins.length === 0 ? (
                                            <div className="p-6 rounded-2xl bg-blue-950/30 border border-blue-500/20 text-center text-slate-400 font-mono text-xs">
                                                No assigned admins found matching your criteria.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {filteredAssignedAdmins.map((adm) => (
                                                    <div
                                                        key={adm.admin_id}
                                                        className="p-4 rounded-2xl bg-blue-950/60 border border-blue-500/30 flex items-center justify-between space-x-3"
                                                    >
                                                        <div className="space-y-1">
                                                            <div className="font-outfit font-bold text-white text-sm flex items-center gap-1.5">
                                                                {adm.name}
                                                                {adm.privileged && (
                                                                    <span className="text-[9px] font-mono bg-blue-500 text-black px-1.5 py-0.5 rounded font-extrabold">
                                                                        SUPER
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="text-blue-300 text-xs font-mono">{adm.email}</div>
                                                            <div className="text-slate-400 text-[10px] font-mono">
                                                                {adm.position || 'Admin'}{adm.domain ? ` | ${adm.domain}` : ''}
                                                            </div>
                                                        </div>

                                                        <button
                                                            disabled={actionLoadingAdminId !== null}
                                                            onClick={() => handleRemoveAdmin(adm.admin_id)}
                                                            className={`px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 font-outfit text-xs font-bold uppercase transition-all flex items-center gap-1 flex-shrink-0 ${actionLoadingAdminId !== null
                                                                    ? 'opacity-50 cursor-not-allowed'
                                                                    : 'hover:bg-rose-800 cursor-pointer'
                                                                }`}
                                                        >
                                                            {actionLoadingAdminId === adm.admin_id ? (
                                                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                            ) : (
                                                                <UserMinus className="w-3.5 h-3.5" />
                                                            )}
                                                            <span>{actionLoadingAdminId === adm.admin_id ? 'REMOVING...' : 'REMOVE'}</span>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 2: Unassigned Admins Available to Assign */}
                                    <div className="space-y-4 pt-6 border-t border-blue-500/20">
                                        <h4 className="font-outfit text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                                            <UserPlus className="w-4 h-4 text-emerald-400" />
                                            <span>UNASSIGNED SYSTEM ADMINS ({filteredUnassignedAdmins.length})</span>
                                        </h4>

                                        {filteredUnassignedAdmins.length === 0 ? (
                                            <div className="p-6 rounded-2xl bg-blue-950/20 text-center text-slate-400 font-mono text-xs">
                                                No unassigned system admins found matching your criteria.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {filteredUnassignedAdmins.map((adm) => (
                                                    <div
                                                        key={adm.admin_id}
                                                        className="p-4 rounded-2xl bg-blue-950/20 border border-blue-500/15 flex items-center justify-between space-x-3"
                                                    >
                                                        <div className="space-y-1">
                                                            <div className="font-outfit font-bold text-white text-sm">{adm.name}</div>
                                                            <div className="text-slate-400 text-xs font-mono">{adm.email}</div>
                                                            <div className="text-slate-500 text-[10px] font-mono">
                                                                {adm.position || 'Admin'}{adm.domain ? ` | ${adm.domain}` : ''}
                                                            </div>
                                                        </div>

                                                        <button
                                                            disabled={actionLoadingAdminId !== null}
                                                            onClick={() => handleAssignAdmin(adm.admin_id)}
                                                            className={`px-4 py-2 rounded-xl text-black font-outfit text-xs font-extrabold uppercase transition-all flex items-center gap-1 flex-shrink-0 ${actionLoadingAdminId !== null
                                                                    ? 'bg-emerald-500/50 opacity-50 cursor-not-allowed shadow-none'
                                                                    : 'bg-emerald-500 hover:bg-emerald-400 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                                                                }`}
                                                        >
                                                            {actionLoadingAdminId === adm.admin_id ? (
                                                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                            ) : (
                                                                <UserPlus className="w-3.5 h-3.5" />
                                                            )}
                                                            <span>{actionLoadingAdminId === adm.admin_id ? 'ASSIGNING...' : 'ASSIGN'}</span>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
