import React, { useCallback, useEffect, useState } from 'react';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    ChevronDown,
    Filter,
    RefreshCw,
    Search,
    UserMinus,
    UserPlus,
    Users,
} from 'lucide-react';
import {
    assignEventAdmin,
    fetchAllSystemAdmins,
    fetchEventAdmins,
    removeEventAdmin,
} from '../../../services/eventsApi';
import type { AdminUser, EventItem } from '../../../services/eventsApi';

interface SuperAdminAdminAssignmentProps {
    events: EventItem[];
    loadingEvents: boolean;
    selectedEvent: EventItem | null;
    onSelectedEventChange: (event: EventItem) => void;
}

export const SuperAdminAdminAssignment: React.FC<SuperAdminAdminAssignmentProps> = ({
    events,
    loadingEvents,
    selectedEvent,
    onSelectedEventChange,
}) => {
    const [allSystemAdmins, setAllSystemAdmins] = useState<AdminUser[]>([]);
    const [assignedAdmins, setAssignedAdmins] = useState<AdminUser[]>([]);
    const [loadedEventId, setLoadedEventId] = useState<number | null>(null);
    const [actionLoadingAdminId, setActionLoadingAdminId] = useState<number | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [searchAdminQuery, setSearchAdminQuery] = useState('');

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(null), 5000);
        return () => clearTimeout(timer);
    }, [message]);

    useEffect(() => {
        void fetchAllSystemAdmins()
            .then(setAllSystemAdmins)
            .catch(() => {
                // Ignored
            });
    }, []);

    const fetchAssignedAdmins = useCallback(async (eventId: number) => {
        const response = await fetchEventAdmins(eventId);
        return response.admins || [];
    }, []);

    const selectedEventId = selectedEvent?.event_id;
    const adminsLoading = selectedEventId !== undefined && loadedEventId !== selectedEventId;
    useEffect(() => {
        if (selectedEventId !== undefined) {
            void fetchAssignedAdmins(selectedEventId)
                .then(setAssignedAdmins)
                .catch(() => {
                    // Ignored
                })
                .finally(() => setLoadedEventId(selectedEventId));
        }
    }, [selectedEventId, fetchAssignedAdmins]);

    const loadAssignedAdmins = async (eventId: number) => {
        try {
            setAssignedAdmins(await fetchAssignedAdmins(eventId));
        } catch {
            // Ignored
        } finally {
            setLoadedEventId(eventId);
        }
    };

    const handleSelectEvent = (event: EventItem) => {
        setMessage(null);
        onSelectedEventChange(event);
        if (event.event_id === selectedEvent?.event_id) {
            setLoadedEventId(null);
            void loadAssignedAdmins(event.event_id);
        }
    };

    const handleAssignAdmin = async (adminId: number) => {
        if (!selectedEvent || actionLoadingAdminId !== null) return;
        setActionLoadingAdminId(adminId);
        setMessage(null);
        try {
            const response = await assignEventAdmin(selectedEvent.event_id, adminId);
            if (response.success) {
                setMessage({ type: 'success', text: response.message || 'Admin assigned successfully.' });
                setLoadedEventId(null);
                await loadAssignedAdmins(selectedEvent.event_id);
            } else {
                setMessage({ type: 'error', text: response.message || 'Failed to assign admin.' });
            }
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Error assigning admin.' });
        } finally {
            setActionLoadingAdminId(null);
        }
    };

    const handleRemoveAdmin = async (adminId: number) => {
        if (!selectedEvent || actionLoadingAdminId !== null) return;
        if (!window.confirm('Are you sure you want to revoke admin access for this event?')) return;

        setActionLoadingAdminId(adminId);
        setMessage(null);
        try {
            const response = await removeEventAdmin(selectedEvent.event_id, adminId);
            if (response.success) {
                setMessage({ type: 'success', text: response.message || 'Admin access revoked.' });
                setLoadedEventId(null);
                await loadAssignedAdmins(selectedEvent.event_id);
            } else {
                setMessage({ type: 'error', text: response.message || 'Failed to remove admin.' });
            }
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Error removing admin.' });
        } finally {
            setActionLoadingAdminId(null);
        }
    };

    const filterAdmins = (admins: AdminUser[]) => {
        const query = searchAdminQuery.trim().toLowerCase();
        if (!query) return admins;
        return admins.filter((admin) =>
            (admin.name || '').toLowerCase().includes(query) ||
            (admin.email || '').toLowerCase().includes(query),
        );
    };

    const filteredAssignedAdmins = filterAdmins(assignedAdmins.filter((admin) => !admin.privileged));
    const assignedAdminIds = assignedAdmins.map((admin) => admin.admin_id);
    const unassignedAdmins = allSystemAdmins.filter(
        (admin) => !admin.privileged && !assignedAdminIds.includes(admin.admin_id),
    );
    const filteredUnassignedAdmins = filterAdmins(unassignedAdmins);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-4 space-y-4">
                    <h3 className="font-outfit text-sm font-bold text-blue-300 uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-400" />
                        <span>ALL SYSTEM EVENTS ({events.length})</span>
                    </h3>

                    {loadingEvents ? (
                        <div className="py-12 text-center text-blue-400 font-mono text-xs">Loading Events...</div>
                    ) : (
                        <>
                            <div className="lg:hidden">
                                <div className="relative">
                                    <select
                                        value={selectedEvent?.event_id || ''}
                                        onChange={(e) => {
                                            const event = events.find(
                                                (item) => String(item.event_id) === e.target.value,
                                            );
                                            if (event) handleSelectEvent(event);
                                        }}
                                        className="w-full appearance-none px-4 py-3 pr-10 bg-blue-950/90 border border-blue-500/40 rounded-2xl text-sm font-outfit font-bold text-white focus:border-blue-400 focus:outline-none cursor-pointer"
                                    >
                                        {events.map((event) => (
                                            <option key={event.event_id} value={event.event_id}>
                                                {event.event_name} ({event.event_type})
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-blue-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div className="hidden lg:block space-y-3">
                                {events.map((event) => {
                                    const isSelected = selectedEvent?.event_id === event.event_id;
                                    return (
                                        <div
                                            key={event.event_id}
                                            onClick={() => handleSelectEvent(event)}
                                            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                                                isSelected
                                                    ? 'bg-blue-950/90 border-blue-400 shadow-[0_0_25px_rgba(0,119,190,0.3)]'
                                                    : 'aquatic-card border-blue-500/20 hover:border-blue-400/50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[10px] font-mono text-blue-400 uppercase font-bold">
                                                    {event.event_type}
                                                </span>
                                                <span className="text-[10px] font-mono text-slate-400">
                                                    Max Team: {event.max_team_size || 1}
                                                </span>
                                            </div>
                                            <h4 className="font-outfit font-bold text-white text-base">
                                                {event.event_name}
                                            </h4>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>

                <div className="lg:col-span-8 space-y-6">
                    {!selectedEvent ? (
                        <div className="aquatic-card rounded-3xl p-12 text-center text-slate-400 font-mono text-sm">
                            Select an event to view and assign admins.
                        </div>
                    ) : (
                        <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-blue-500/30 space-y-8">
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
                                    <div className="sm:hidden block">Refresh</div>
                                </button>
                            </div>

                            {message && (
                                <div
                                    className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] ${
                                        message.type === 'success'
                                            ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                                            : 'bg-rose-950/80 border-rose-400 text-rose-200'
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        {message.type === 'success' ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                        ) : (
                                            <AlertTriangle className="w-4 h-4 text-rose-400" />
                                        )}
                                        <span>{message.text}</span>
                                    </div>
                                    <button
                                        onClick={() => setMessage(null)}
                                        className="font-bold opacity-80 hover:opacity-100"
                                    >
                                        DISMISS
                                    </button>
                                </div>
                            )}

                            <div className="bg-blue-950/40 p-4 rounded-2xl border border-blue-500/30 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-outfit font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                                        <Filter className="w-4 h-4 text-blue-400" />
                                        <span>SEARCH ADMINS BY NAME</span>
                                    </span>
                                    {searchAdminQuery && (
                                        <button
                                            onClick={() => setSearchAdminQuery('')}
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

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-outfit text-sm font-bold text-blue-300 uppercase tracking-wider flex items-center gap-2">
                                        <Users className="w-4 h-4 text-blue-400" />
                                        <span>ASSIGNED ADMINS ({filteredAssignedAdmins.length})</span>
                                    </h4>
                                </div>
                                {adminsLoading ? (
                                    <div className="py-8 text-center text-blue-400 font-mono text-xs">
                                        Loading Assigned Admins...
                                    </div>
                                ) : filteredAssignedAdmins.length === 0 ? (
                                    <div className="p-6 rounded-2xl bg-blue-950/30 border border-blue-500/20 text-center text-slate-400 font-mono text-xs">
                                        No assigned admins found matching your criteria.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {filteredAssignedAdmins.map((admin) => (
                                            <div
                                                key={admin.admin_id}
                                                className="p-4 rounded-2xl bg-blue-950/60 border border-blue-500/30 flex items-center justify-between space-x-3"
                                            >
                                                <div className="space-y-1">
                                                    <div className="font-outfit font-bold text-white text-sm flex items-center gap-1.5">
                                                        {admin.name}
                                                        {admin.privileged && (
                                                            <span className="text-[9px] font-mono bg-blue-500 text-black px-1.5 py-0.5 rounded font-extrabold">
                                                                SUPER
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-blue-300 text-xs font-mono">{admin.email}</div>
                                                    <div className="text-slate-400 text-[10px] font-mono">
                                                        {admin.position || 'Admin'}{admin.domain ? ` | ${admin.domain}` : ''}
                                                    </div>
                                                </div>
                                                <button
                                                    disabled={actionLoadingAdminId !== null}
                                                    onClick={() => void handleRemoveAdmin(admin.admin_id)}
                                                    className={`px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 font-outfit text-xs font-bold uppercase transition-all flex items-center gap-1 flex-shrink-0 ${
                                                        actionLoadingAdminId !== null
                                                            ? 'opacity-50 cursor-not-allowed'
                                                            : 'hover:bg-rose-800 cursor-pointer'
                                                    }`}
                                                >
                                                    {actionLoadingAdminId === admin.admin_id ? (
                                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                    ) : (
                                                        <UserMinus className="w-3.5 h-3.5" />
                                                    )}
                                                    <span>
                                                        {actionLoadingAdminId === admin.admin_id ? 'REMOVING...' : 'REMOVE'}
                                                    </span>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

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
                                        {filteredUnassignedAdmins.map((admin) => (
                                            <div
                                                key={admin.admin_id}
                                                className="p-4 rounded-2xl bg-blue-950/20 border border-blue-500/15 flex items-center justify-between space-x-3"
                                            >
                                                <div className="space-y-1">
                                                    <div className="font-outfit font-bold text-white text-sm">{admin.name}</div>
                                                    <div className="text-slate-400 text-xs font-mono">{admin.email}</div>
                                                    <div className="text-slate-500 text-[10px] font-mono">
                                                        {admin.position || 'Admin'}{admin.domain ? ` | ${admin.domain}` : ''}
                                                    </div>
                                                </div>
                                                <button
                                                    disabled={actionLoadingAdminId !== null}
                                                    onClick={() => void handleAssignAdmin(admin.admin_id)}
                                                    className={`px-4 py-2 rounded-xl text-black font-outfit text-xs font-extrabold uppercase transition-all flex items-center gap-1 flex-shrink-0 ${
                                                        actionLoadingAdminId !== null
                                                            ? 'bg-emerald-500/50 opacity-50 cursor-not-allowed shadow-none'
                                                            : 'bg-emerald-500 hover:bg-emerald-400 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                                                    }`}
                                                >
                                                    {actionLoadingAdminId === admin.admin_id ? (
                                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                    ) : (
                                                        <UserPlus className="w-3.5 h-3.5" />
                                                    )}
                                                    <span>
                                                        {actionLoadingAdminId === admin.admin_id ? 'ASSIGNING...' : 'ASSIGN'}
                                                    </span>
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
    );
};
