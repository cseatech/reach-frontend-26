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
} from 'lucide-react';
import {
    fetchAllEvents,
    fetchEventAdmins,
    assignEventAdmin,
    removeEventAdmin,
    fetchAllSystemAdmins,
} from '../../api/eventsApi';
import type {
    EventItem,
    AdminUser,
} from '../../api/eventsApi';
import { AdminEventView } from './AdminEventView';


export const SuperAdminEventView: React.FC = () => {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [allSystemAdmins, setAllSystemAdmins] = useState<AdminUser[]>([]);
    const [loadingEvents, setLoadingEvents] = useState<boolean>(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    // Assigned admins for selected event
    const [assignedAdmins, setAssignedAdmins] = useState<AdminUser[]>([]);
    const [adminsLoading, setAdminsLoading] = useState<boolean>(false);
    const [superMessage, setSuperMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Active Super Admin Mode: 'admin-features' | 'admin-assignment'
    const [superMode, setSuperMode] = useState<'admin-features' | 'admin-assignment'>('admin-assignment');

    // 2 Distinct Search Query States for Super Admin Filtering (CSEA Code/ID & Name)
    const [searchAdminCseaQuery, setSearchAdminCseaQuery] = useState<string>('');
    const [searchAdminNameQuery, setSearchAdminNameQuery] = useState<string>('');

    useEffect(() => {
        loadAllEvents();
        loadSystemAdmins();
    }, []);

    const loadSystemAdmins = async () => {
        try {
            const adminsList = await fetchAllSystemAdmins();
            setAllSystemAdmins(adminsList);
        } catch (err) {
            console.error('Error fetching system admins:', err);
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
            console.error(err);
        } finally {
            setLoadingEvents(false);
        }
    };

    const handleSelectEvent = async (event: EventItem) => {
        setSelectedEvent(event);
        setAdminsLoading(true);
        setSuperMessage(null);
        try {
            const res = await fetchEventAdmins(event.event_id);
            setAssignedAdmins(res.admins || []);
        } catch (err) {
            console.error(err);
        } finally {
            setAdminsLoading(false);
        }
    };

    // Assign admin handler
    const handleAssignAdmin = async (adminId: number) => {
        if (!selectedEvent) return;
        setSuperMessage(null);
        try {
            const res = await assignEventAdmin(selectedEvent.event_id, adminId);
            if (res.success) {
                setSuperMessage({ type: 'success', text: res.message || 'Admin assigned successfully.' });
                handleSelectEvent(selectedEvent);
            } else {
                setSuperMessage({ type: 'error', text: res.message || 'Failed to assign admin.' });
            }
        } catch (err: any) {
            setSuperMessage({ type: 'error', text: err.message || 'Error assigning admin.' });
        }
    };

    // Remove assigned admin handler
    const handleRemoveAdmin = async (adminId: number) => {
        if (!selectedEvent) return;
        if (!window.confirm('Are you sure you want to revoke admin access for this event?')) return;

        setSuperMessage(null);
        try {
            const res = await removeEventAdmin(selectedEvent.event_id, adminId);
            if (res.success) {
                setSuperMessage({ type: 'success', text: res.message || 'Admin access revoked.' });
                handleSelectEvent(selectedEvent);
            } else {
                setSuperMessage({ type: 'error', text: res.message || 'Failed to remove admin.' });
            }
        } catch (err: any) {
            setSuperMessage({ type: 'error', text: err.message || 'Error removing admin.' });
        }
    };

    // UNION Search Logic & Prioritized Ordering for Admins (CSEA Code/ID -> Name/Email)
    const getFilteredAdmins = (adminList: AdminUser[]): AdminUser[] => {
        const cseaQ = searchAdminCseaQuery.trim().toLowerCase();
        const nameQ = searchAdminNameQuery.trim().toLowerCase();

        if (!cseaQ && !nameQ) return adminList;

        const cseaMatches: AdminUser[] = [];
        const nameMatches: AdminUser[] = [];
        const seenIds = new Set<number>();

        if (cseaQ) {
            adminList.forEach((adm) => {
                const cseaText = `${adm.admin_id} ${(adm as any).csea_code || ''}`.toLowerCase();
                if (cseaText.includes(cseaQ)) {
                    cseaMatches.push(adm);
                    seenIds.add(adm.admin_id);
                }
            });
        }

        if (nameQ) {
            adminList.forEach((adm) => {
                const nameText = `${adm.name} ${adm.email}`.toLowerCase();
                if (!seenIds.has(adm.admin_id) && nameText.includes(nameQ)) {
                    nameMatches.push(adm);
                    seenIds.add(adm.admin_id);
                }
            });
        }

        return [...cseaMatches, ...nameMatches];
    };

    const filteredAssignedAdmins = getFilteredAdmins(assignedAdmins);
    const assignedAdminIds = assignedAdmins.map((a) => a.admin_id);
    const unassignedAdmins = allSystemAdmins.filter((a) => !assignedAdminIds.includes(a.admin_id));
    const filteredUnassignedAdmins = getFilteredAdmins(unassignedAdmins);

    const clearAdminSearches = () => {
        setSearchAdminCseaQuery('');
        setSearchAdminNameQuery('');
    };

    return (
        <div className="space-y-8 font-inter">
            {/* Superadmin Header Banner */}
            <div className="aquatic-card p-6 sm:p-8 rounded-3xl border-2 border-purple-500/40 shadow-[0_0_50px_rgba(168,85,247,0.2)]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/90 border border-purple-400/50 text-purple-300 text-xs font-mono">
                            <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                            <span>SUPER ADMIN PRIVILEGED CONTROL CONSOLE</span>
                        </div>
                        <h2 className="font-outfit text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
                            SUPERADMIN EVENT & ADMIN ALLOCATION
                        </h2>
                        <p className="text-slate-300 text-xs sm:text-sm">
                            Full system privileges. Assign and remove event administrators, inspect all event rosters, and manage team formations.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 bg-purple-950 p-1 rounded-2xl border border-purple-500/40">
                        <button
                            onClick={() => setSuperMode('admin-assignment')}
                            className={`px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${superMode === 'admin-assignment'
                                ? 'bg-purple-500 text-black shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            ADMIN ASSIGNMENT
                        </button>
                        <button
                            onClick={() => setSuperMode('admin-features')}
                            className={`px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${superMode === 'admin-features'
                                ? 'bg-purple-500 text-black shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            ADMIN PARTICIPANTS VIEW
                        </button>
                    </div>
                </div>
            </div>

            {superMode === 'admin-features' ? (
                <AdminEventView />
            ) : (
                <div className="space-y-6">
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

                    {/* Main Grid: Left Event List, Right Admin Allocation Board */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Left: Events List */}
                        <div className="lg:col-span-4 space-y-4">
                            <h3 className="font-outfit text-sm font-bold text-purple-300 uppercase tracking-wider flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-purple-400" />
                                <span>ALL SYSTEM EVENTS ({events.length})</span>
                            </h3>

                            {loadingEvents ? (
                                <div className="py-12 text-center text-purple-400 font-mono text-xs">Loading Events...</div>
                            ) : (
                                <div className="space-y-3">
                                    {events.map((ev) => {
                                        const isSelected = selectedEvent?.event_id === ev.event_id;
                                        return (
                                            <div
                                                key={ev.event_id}
                                                onClick={() => handleSelectEvent(ev)}
                                                className={`p-4 rounded-2xl border transition-all cursor-pointer ${isSelected
                                                    ? 'bg-purple-950/90 border-purple-400 shadow-[0_0_25px_rgba(168,85,247,0.3)]'
                                                    : 'aquatic-card border-purple-500/20 hover:border-purple-400/50'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-[10px] font-mono text-purple-400 uppercase font-bold">
                                                        EVENT #{ev.event_id} • {ev.event_type}
                                                    </span>
                                                </div>
                                                <h4 className="font-outfit font-bold text-white text-base">{ev.event_name}</h4>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Right: Admin Allocation Panel for Selected Event */}
                        <div className="lg:col-span-8 space-y-6">
                            {!selectedEvent ? (
                                <div className="aquatic-card rounded-3xl p-12 text-center text-slate-400 font-mono text-sm">
                                    Select an event to view and assign admins.
                                </div>
                            ) : (
                                <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-purple-500/30 space-y-8">
                                    {/* Event Title Header */}
                                    <div className="flex items-center justify-between border-b border-purple-500/20 pb-4">
                                        <div>
                                            <span className="text-[10px] font-mono text-purple-400 tracking-widest block uppercase">
                                                SUPERADMIN EVENT CONTROL
                                            </span>
                                            <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white uppercase">
                                                {selectedEvent.event_name}
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => handleSelectEvent(selectedEvent)}
                                            className="p-2 rounded-xl bg-purple-950 border border-purple-400/40 text-purple-300 hover:text-white cursor-pointer"
                                            title="Refresh admins"
                                        >
                                            <RefreshCw className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* ── SEARCH BARS FOR SUPER ADMIN (CSEA Code / Admin ID & Name) ── */}
                                    <div className="bg-purple-950/40 p-4 rounded-2xl border border-purple-500/30 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-outfit font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                                                <Filter className="w-4 h-4 text-purple-400" />
                                                <span>SEARCH ADMINS (UNION SEARCH: CSEA CODE / ID ➔ NAME)</span>
                                            </span>
                                            {(searchAdminCseaQuery || searchAdminNameQuery) && (
                                                <button
                                                    onClick={clearAdminSearches}
                                                    className="text-[11px] font-mono text-purple-300 hover:text-white underline cursor-pointer"
                                                >
                                                    CLEAR FILTERS
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {/* Search Bar 1: CSEA Code / Admin ID */}
                                            <div className="relative">
                                                <Search className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchAdminCseaQuery}
                                                    onChange={(e) => setSearchAdminCseaQuery(e.target.value)}
                                                    placeholder="1st: Search CSEA Code / Admin ID..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#0d021a] border border-purple-500/30 rounded-xl text-xs font-mono text-white focus:border-purple-400 focus:outline-none placeholder:text-slate-500"
                                                />
                                            </div>

                                            {/* Search Bar 2: Name / Email */}
                                            <div className="relative">
                                                <Search className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchAdminNameQuery}
                                                    onChange={(e) => setSearchAdminNameQuery(e.target.value)}
                                                    placeholder="2nd: Search Admin Name / Email..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#0d021a] border border-purple-500/30 rounded-xl text-xs font-mono text-white focus:border-purple-400 focus:outline-none placeholder:text-slate-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 1: Assigned Admins */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-outfit text-sm font-bold text-purple-300 uppercase tracking-wider flex items-center gap-2">
                                                <Users className="w-4 h-4 text-purple-400" />
                                                <span>ASSIGNED ADMINS ({filteredAssignedAdmins.length})</span>
                                            </h4>
                                        </div>

                                        {adminsLoading ? (
                                            <div className="py-8 text-center text-purple-400 font-mono text-xs">Loading Assigned Admins...</div>
                                        ) : filteredAssignedAdmins.length === 0 ? (
                                            <div className="p-6 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-center text-slate-400 font-mono text-xs">
                                                No assigned admins found matching your criteria.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {filteredAssignedAdmins.map((adm) => (
                                                    <div
                                                        key={adm.admin_id}
                                                        className="p-4 rounded-2xl bg-purple-950/60 border border-purple-500/30 flex items-center justify-between space-x-3"
                                                    >
                                                        <div className="space-y-1">
                                                            <div className="font-outfit font-bold text-white text-sm flex items-center gap-1.5">
                                                                {adm.name}
                                                                {adm.privileged && (
                                                                    <span className="text-[9px] font-mono bg-purple-500 text-black px-1.5 py-0.5 rounded font-extrabold">
                                                                        SUPER
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="text-purple-300 text-xs font-mono">{adm.email}</div>
                                                            <div className="text-slate-400 text-[10px] font-mono">
                                                                ID: #{adm.admin_id} • Position: {adm.position || 'Admin'}
                                                            </div>
                                                        </div>

                                                        <button
                                                            onClick={() => handleRemoveAdmin(adm.admin_id)}
                                                            className="px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/40 hover:bg-rose-800 text-rose-200 font-outfit text-xs font-bold uppercase cursor-pointer transition-all flex items-center gap-1 flex-shrink-0"
                                                        >
                                                            <UserMinus className="w-3.5 h-3.5" />
                                                            <span>REMOVE</span>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 2: Unassigned Admins Available to Assign */}
                                    <div className="space-y-4 pt-6 border-t border-purple-500/20">
                                        <h4 className="font-outfit text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                                            <UserPlus className="w-4 h-4 text-emerald-400" />
                                            <span>UNASSIGNED SYSTEM ADMINS ({filteredUnassignedAdmins.length})</span>
                                        </h4>

                                        {filteredUnassignedAdmins.length === 0 ? (
                                            <div className="p-6 rounded-2xl bg-purple-950/20 text-center text-slate-400 font-mono text-xs">
                                                No unassigned system admins found matching your criteria.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {filteredUnassignedAdmins.map((adm) => (
                                                    <div
                                                        key={adm.admin_id}
                                                        className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/15 flex items-center justify-between space-x-3"
                                                    >
                                                        <div className="space-y-1">
                                                            <div className="font-outfit font-bold text-white text-sm">{adm.name}</div>
                                                            <div className="text-slate-400 text-xs font-mono">{adm.email}</div>
                                                            <div className="text-slate-500 text-[10px] font-mono">ID: #{adm.admin_id} • {adm.position || 'Admin'}</div>
                                                        </div>

                                                        <button
                                                            onClick={() => handleAssignAdmin(adm.admin_id)}
                                                            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-outfit text-xs font-extrabold uppercase cursor-pointer transition-all flex items-center gap-1 shadow-[0_0_15px_rgba(16,185,129,0.3)] flex-shrink-0"
                                                        >
                                                            <UserPlus className="w-3.5 h-3.5" />
                                                            <span>ASSIGN</span>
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
