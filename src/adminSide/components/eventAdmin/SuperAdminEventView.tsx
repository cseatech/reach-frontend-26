import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { fetchAllEvents } from '../../../services/eventsApi';
import type { EventItem } from '../../../services/eventsApi';
import { SuperAdminAdminAssignment } from './SuperAdminAdminAssignment';
import { SuperAdminAdminFeatures } from './SuperAdminAdminFeatures';
import { SuperAdminStatsView } from './SuperAdminStatsView';

type SuperAdminMode = 'admin-stats' | 'admin-features' | 'admin-assignment';

export const SuperAdminEventView: React.FC = () => {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loadingEvents, setLoadingEvents] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
    const [superMode, setSuperMode] = useState<SuperAdminMode>('admin-stats');

    const loadAllEvents = async () => {
        setLoadingEvents(true);
        try {
            const data = await fetchAllEvents();
            setEvents(data);
            if (data.length > 0) setSelectedEvent(data[0]);
        } catch {
            // Ignored
        } finally {
            setLoadingEvents(false);
        }
    };

    useEffect(() => {
        void loadAllEvents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="space-y-8 font-inter">
            <div className="aquatic-card p-6 sm:p-8 rounded-3xl border-2 border-blue-500/40 shadow-[0_0_50px_rgba(0,119,190,0.2)]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/90 border border-blue-400/50 text-blue-300 text-xs font-mono">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                            <span>SUPER ADMIN PRIVILEGED CONTROL CONSOLE</span>
                        </div>
                        <h2 className="font-outfit text-xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
                            <span className="hidden sm:inline">SUPERADMIN EVENT &amp; ADMIN ALLOCATION</span>
                            <span className="sm:hidden">SUPER ADMIN PANEL</span>
                        </h2>
                        <p className="text-slate-300 text-xs sm:text-sm">
                            Full system privileges. Assign and remove event administrators, inspect all event rosters, and manage team formations, Round 2, and winners.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 bg-blue-950 p-1 rounded-2xl border border-blue-500/40 w-full sm:w-auto">
                        <button
                            onClick={() => setSuperMode('admin-stats')}
                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${
                                superMode === 'admin-stats'
                                    ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]'
                                    : 'text-slate-300 hover:text-white'
                            }`}
                        >
                            STATS
                        </button>
                        <button
                            onClick={() => setSuperMode('admin-assignment')}
                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${
                                superMode === 'admin-assignment'
                                    ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]'
                                    : 'text-slate-300 hover:text-white'
                            }`}
                        >
                            ASSIGNMENT
                        </button>
                        <button
                            onClick={() => setSuperMode('admin-features')}
                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${
                                superMode === 'admin-features'
                                    ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(0,119,190,0.4)]'
                                    : 'text-slate-300 hover:text-white'
                            }`}
                        >
                            PARTICIPANTS
                        </button>
                    </div>
                </div>
            </div>

            {superMode === 'admin-stats' && <SuperAdminStatsView />}

            <div className={superMode === 'admin-features' ? '' : 'hidden'}>
                <SuperAdminAdminFeatures
                    events={events}
                    loadingEvents={loadingEvents}
                    selectedEvent={selectedEvent}
                    active={superMode === 'admin-features'}
                    onSelectedEventChange={setSelectedEvent}
                    onRefreshEvents={() => void loadAllEvents()}
                />
            </div>

            <div className={superMode === 'admin-assignment' ? '' : 'hidden'}>
                <SuperAdminAdminAssignment
                    events={events}
                    loadingEvents={loadingEvents}
                    selectedEvent={selectedEvent}
                    onSelectedEventChange={setSelectedEvent}
                />
            </div>
        </div>
    );
};
