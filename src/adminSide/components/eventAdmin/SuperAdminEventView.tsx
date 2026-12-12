import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
    fetchAllEvents,
    fetchEventAdmins,
    assignEventAdmin,
    removeEventAdmin,
    fetchAllSystemAdmins,
    addR2Team,
    removeR2Team,
    fetchEventWinners,
    addWinnerTeam,
    removeWinnerTeam,
} from '../../../services/eventsApi';
import type { EventItem, AdminUser, EventWinnerRecord } from '../../../services/eventsApi';
import { SuperAdminStatsView } from './SuperAdminStatsView';
import { SuperAdminAdminAssignment } from './SuperAdminAdminAssignment';
import { SuperAdminAdminFeatures } from './SuperAdminAdminFeatures';
import { getPositionLabel, groupWinnersByTeam } from './eventAdminHelpers';
import { useEventBoard } from './useEventBoard';

export const SuperAdminEventView: React.FC = () => {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [allSystemAdmins, setAllSystemAdmins] = useState<AdminUser[]>([]);
    const [loadingEvents, setLoadingEvents] = useState<boolean>(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    const [assignedAdmins, setAssignedAdmins] = useState<AdminUser[]>([]);
    const [adminsLoading, setAdminsLoading] = useState<boolean>(false);
    const [actionLoadingAdminId, setActionLoadingAdminId] = useState<number | null>(null);
    const [superMessage, setSuperMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [superMode, setSuperMode] = useState<'admin-stats' | 'admin-features' | 'admin-assignment'>('admin-stats');
    const [searchAdminQuery, setSearchAdminQuery] = useState<string>('');
    const board = useEventBoard();
    const { selectBoardEvent } = board;
    const [r2ActionTeamNo, setR2ActionTeamNo] = useState<number | string | null>(null);

    const [eventWinners, setEventWinners] = useState<EventWinnerRecord[]>([]);
    const [winnersLoading, setWinnersLoading] = useState<boolean>(false);
    const [winnersError, setWinnersError] = useState<string | null>(null);
    const [winnersExpanded, setWinnersExpanded] = useState<boolean>(true);
    const [winnerActionTeamNo, setWinnerActionTeamNo] = useState<number | string | null>(null);

    useEffect(() => {
        if (!superMessage) return;
        const timer = setTimeout(() => setSuperMessage(null), 5000);
        return () => clearTimeout(timer);
    }, [superMessage]);

    const loadSystemAdmins = async () => {
        try {
            const adminsList = await fetchAllSystemAdmins();
            setAllSystemAdmins(adminsList);
        } catch {
            // Ignored
        }
    };

    const loadAssignedAdmins = async (eventId: number) => {
        setAdminsLoading(true);
        try {
            const response = await fetchEventAdmins(eventId);
            setAssignedAdmins(response.admins || []);
        } catch {
            // Ignored
        } finally {
            setAdminsLoading(false);
        }
    };

    const handleSelectEvent = async (event: EventItem) => {
        setSelectedEvent(event);
        setSuperMessage(null);
        await loadAssignedAdmins(event.event_id);
    };

    const loadAllEvents = async () => {
        setLoadingEvents(true);
        try {
            const data = await fetchAllEvents();
            setEvents(data);
            if (data.length > 0) {
                await handleSelectEvent(data[0]);
            }
        } catch {
            // Ignored
        } finally {
            setLoadingEvents(false);
        }
    };

    useEffect(() => {
        void loadAllEvents();
        void loadSystemAdmins();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const refreshEventWinners = useCallback(async (eventId: number | string) => {
        setWinnersLoading(true);
        setWinnersError(null);
        try {
            const winnersData = await fetchEventWinners(eventId);
            setEventWinners(winnersData.winners || []);
        } catch (err: any) {
            setEventWinners([]);
            setWinnersError(err?.message || 'Failed to load winners.');
        } finally {
            setWinnersLoading(false);
        }
    }, []);

    const selectParticipantEvent = useCallback(
        async (event: EventItem) => {
            setSelectedEvent(event);
            setR2ActionTeamNo(null);
            setWinnerActionTeamNo(null);
            await selectBoardEvent(event, refreshEventWinners);
        },
        [selectBoardEvent, refreshEventWinners],
    );

    useEffect(() => {
        if (
            superMode === 'admin-features' &&
            selectedEvent &&
            board.selectedEvent?.event_id !== selectedEvent.event_id
        ) {
            void selectParticipantEvent(selectedEvent);
        }
    }, [superMode, selectedEvent, board.selectedEvent?.event_id, selectParticipantEvent]);

    const handleAddR2Team = async (teamNoInput: number | string) => {
        if (!board.selectedEvent || r2ActionTeamNo !== null) return;
        const trimmed = String(teamNoInput).trim();
        const parsedTeamNo = Number(trimmed);
        if (!trimmed || !Number.isInteger(parsedTeamNo) || parsedTeamNo <= 0) {
            board.setActionMessage({ type: 'error', text: 'Please enter a valid positive team number.' });
            return;
        }

        setR2ActionTeamNo(parsedTeamNo);
        board.setActionMessage(null);
        try {
            const response = await addR2Team(board.selectedEvent.event_id, parsedTeamNo);
            if (response.success) {
                await board.refreshR2Participants(board.selectedEvent.event_id);
                board.setActionMessage({
                    type: 'success',
                    text: response.message || `Team #${parsedTeamNo} added to Round 2.`,
                });
            } else {
                board.setActionMessage({
                    type: 'error',
                    text: response.message || 'Failed to add team to Round 2.',
                });
            }
        } catch (err: any) {
            board.setActionMessage({
                type: 'error',
                text: err?.message || 'Error adding team to Round 2.',
            });
        } finally {
            setR2ActionTeamNo(null);
        }
    };

    const handleRemoveR2Team = async (teamNo: number | string) => {
        if (!board.selectedEvent || r2ActionTeamNo !== null) return;
        if (!window.confirm(`Are you sure you want to remove Team #${teamNo} from Round 2?`)) return;

        setR2ActionTeamNo(teamNo);
        board.setActionMessage(null);
        try {
            const response = await removeR2Team(board.selectedEvent.event_id, teamNo);
            if (response.success) {
                await board.refreshR2Participants(board.selectedEvent.event_id);
                board.setActionMessage({
                    type: 'success',
                    text: response.message || `Team #${teamNo} removed from Round 2.`,
                });
            } else {
                board.setActionMessage({
                    type: 'error',
                    text: response.message || 'Failed to remove team from Round 2.',
                });
            }
        } catch (err: any) {
            board.setActionMessage({
                type: 'error',
                text: err?.message || 'Error removing team from Round 2.',
            });
        } finally {
            setR2ActionTeamNo(null);
        }
    };

    const handleAddWinnerTeam = async (teamNoInput: number | string, positionInput: number) => {
        if (!board.selectedEvent || winnerActionTeamNo !== null) return;
        const parsedTeamNo = Number(String(teamNoInput).trim());
        const parsedPosition = Number(positionInput);
        if (!Number.isInteger(parsedTeamNo) || parsedTeamNo <= 0) {
            board.setActionMessage({ type: 'error', text: 'Please select a valid Round 2 team.' });
            return;
        }
        if (![1, 2, 3].includes(parsedPosition)) {
            board.setActionMessage({ type: 'error', text: 'Please select a valid winner position (1st - 3rd).' });
            return;
        }

        setWinnerActionTeamNo(parsedTeamNo);
        board.setActionMessage(null);
        try {
            const response = await addWinnerTeam(board.selectedEvent.event_id, parsedTeamNo, parsedPosition);
            if (response.success) {
                await refreshEventWinners(board.selectedEvent.event_id);
                board.setActionMessage({
                    type: 'success',
                    text: response.message || `Team #${parsedTeamNo} added as ${getPositionLabel(parsedPosition)} winner.`,
                });
            } else {
                board.setActionMessage({
                    type: 'error',
                    text: response.message || 'Failed to add winner team.',
                });
            }
        } catch (err: any) {
            board.setActionMessage({
                type: 'error',
                text: err?.message || 'Error adding winner team.',
            });
        } finally {
            setWinnerActionTeamNo(null);
        }
    };

    const winnerTeamGroups = groupWinnersByTeam(eventWinners);
    const winnerPositionByTeam = new Map<number, number>();
    winnerTeamGroups.forEach((group) => {
        if (group.team_no !== null) winnerPositionByTeam.set(group.team_no, group.position);
    });

    const handleUpdateWinnerPosition = async (teamNo: number, newPosition: number): Promise<boolean> => {
        if (!board.selectedEvent || winnerActionTeamNo !== null) return false;
        if (winnerPositionByTeam.get(teamNo) === newPosition) return true;
        if (![1, 2, 3].includes(newPosition)) {
            board.setActionMessage({ type: 'error', text: 'Please select a valid winner position (1st - 3rd).' });
            return false;
        }

        setWinnerActionTeamNo(teamNo);
        board.setActionMessage(null);
        try {
            await removeWinnerTeam(board.selectedEvent.event_id, teamNo);
            try {
                await addWinnerTeam(board.selectedEvent.event_id, teamNo, newPosition);
            } catch (addError) {
                await refreshEventWinners(board.selectedEvent.event_id);
                throw addError;
            }
            await refreshEventWinners(board.selectedEvent.event_id);
            board.setActionMessage({
                type: 'success',
                text: `Team #${teamNo} winner position updated to ${getPositionLabel(newPosition)}.`,
            });
            return true;
        } catch (err: any) {
            board.setActionMessage({
                type: 'error',
                text: err?.message || 'Failed to update winner position.',
            });
            return false;
        } finally {
            setWinnerActionTeamNo(null);
        }
    };

    const handleRemoveWinnerTeam = async (teamNo: number) => {
        if (!board.selectedEvent || winnerActionTeamNo !== null) return;
        if (!window.confirm(`Are you sure you want to remove Team #${teamNo} from Winners?`)) return;

        setWinnerActionTeamNo(teamNo);
        board.setActionMessage(null);
        try {
            const response = await removeWinnerTeam(board.selectedEvent.event_id, teamNo);
            if (response.success) {
                await refreshEventWinners(board.selectedEvent.event_id);
                board.setActionMessage({
                    type: 'success',
                    text: response.message || `Team #${teamNo} removed from Winners.`,
                });
            } else {
                board.setActionMessage({
                    type: 'error',
                    text: response.message || 'Failed to remove winner team.',
                });
            }
        } catch (err: any) {
            board.setActionMessage({
                type: 'error',
                text: err?.message || 'Error removing winner team.',
            });
        } finally {
            setWinnerActionTeamNo(null);
        }
    };

    const handleAssignAdmin = async (adminId: number) => {
        if (!selectedEvent || actionLoadingAdminId !== null) return;
        setActionLoadingAdminId(adminId);
        setSuperMessage(null);
        try {
            const response = await assignEventAdmin(selectedEvent.event_id, adminId);
            if (response.success) {
                setSuperMessage({ type: 'success', text: response.message || 'Admin assigned successfully.' });
                await loadAssignedAdmins(selectedEvent.event_id);
            } else {
                setSuperMessage({ type: 'error', text: response.message || 'Failed to assign admin.' });
            }
        } catch (err: any) {
            setSuperMessage({ type: 'error', text: err.message || 'Error assigning admin.' });
        } finally {
            setActionLoadingAdminId(null);
        }
    };

    const handleRemoveAdmin = async (adminId: number) => {
        if (!selectedEvent || actionLoadingAdminId !== null) return;
        if (!window.confirm('Are you sure you want to revoke admin access for this event?')) return;

        setActionLoadingAdminId(adminId);
        setSuperMessage(null);
        try {
            const response = await removeEventAdmin(selectedEvent.event_id, adminId);
            if (response.success) {
                setSuperMessage({ type: 'success', text: response.message || 'Admin access revoked.' });
                await loadAssignedAdmins(selectedEvent.event_id);
            } else {
                setSuperMessage({ type: 'error', text: response.message || 'Failed to remove admin.' });
            }
        } catch (err: any) {
            setSuperMessage({ type: 'error', text: err.message || 'Error removing admin.' });
        } finally {
            setActionLoadingAdminId(null);
        }
    };

    const getFilteredAdmins = (adminList: AdminUser[]): AdminUser[] => {
        const query = searchAdminQuery.trim().toLowerCase();
        if (!query) return adminList;
        return adminList.filter((admin) => {
            const name = (admin.name || '').toLowerCase();
            const email = (admin.email || '').toLowerCase();
            return name.includes(query) || email.includes(query);
        });
    };

    const filteredAssignedAdmins = getFilteredAdmins(assignedAdmins.filter((admin) => !admin.privileged));
    const assignedAdminIds = assignedAdmins.map((admin) => admin.admin_id);
    const unassignedAdmins = allSystemAdmins.filter(
        (admin) => !admin.privileged && !assignedAdminIds.includes(admin.admin_id),
    );
    const filteredUnassignedAdmins = getFilteredAdmins(unassignedAdmins);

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

            {superMode === 'admin-stats' ? (
                <SuperAdminStatsView />
            ) : superMode === 'admin-features' ? (
                <SuperAdminAdminFeatures
                    events={events}
                    loadingEvents={loadingEvents}
                    board={board}
                    winnerTeamCount={winnerTeamGroups.length}
                    winnerPositionByTeam={winnerPositionByTeam}
                    eventWinners={eventWinners}
                    winnersLoading={winnersLoading}
                    winnersError={winnersError}
                    winnersExpanded={winnersExpanded}
                    onToggleWinnersExpanded={() => setWinnersExpanded((previous) => !previous)}
                    winnerActionTeamNo={winnerActionTeamNo}
                    r2ActionTeamNo={r2ActionTeamNo}
                    onRefreshWinners={refreshEventWinners}
                    onSelectEvent={(event) => void selectParticipantEvent(event)}
                    onRefreshEvents={() => {
                        if (board.selectedEvent) void selectParticipantEvent(board.selectedEvent);
                        else void loadAllEvents();
                    }}
                    onAddR2Team={(teamNo) => void handleAddR2Team(teamNo)}
                    onRemoveR2Team={(teamNo) => void handleRemoveR2Team(teamNo)}
                    onAddWinnerTeam={(teamNo, position) => void handleAddWinnerTeam(teamNo, position)}
                    onUpdateWinnerPosition={handleUpdateWinnerPosition}
                    onRemoveWinnerTeam={handleRemoveWinnerTeam}
                />
            ) : (
                <SuperAdminAdminAssignment
                    events={events}
                    loadingEvents={loadingEvents}
                    selectedEvent={selectedEvent}
                    adminsLoading={adminsLoading}
                    assignedAdmins={filteredAssignedAdmins}
                    unassignedAdmins={filteredUnassignedAdmins}
                    searchAdminQuery={searchAdminQuery}
                    actionLoadingAdminId={actionLoadingAdminId}
                    message={superMessage}
                    onSelectEvent={(event) => void handleSelectEvent(event)}
                    onSearchChange={setSearchAdminQuery}
                    onClearSearch={() => setSearchAdminQuery('')}
                    onAssignAdmin={(adminId) => void handleAssignAdmin(adminId)}
                    onRemoveAdmin={(adminId) => void handleRemoveAdmin(adminId)}
                    onDismissMessage={() => setSuperMessage(null)}
                />
            )}
        </div>
    );
};
