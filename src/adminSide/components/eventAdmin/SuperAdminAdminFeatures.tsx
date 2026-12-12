import React, { useCallback, useEffect, useState } from 'react';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    ChevronDown,
    Download,
    RefreshCw,
} from 'lucide-react';
import {
    fetchEventWinners,
    removeR2Team,
} from '../../../services/eventsApi';
import type { EventItem, EventWinnerRecord } from '../../../services/eventsApi';
import { QrScannerModal } from './QrScannerModal';
import { Round1Section } from './Round1Section';
import { Round2Section } from './Round2Section';
import { TeamUpSection } from './TeamUpSection';
import { WinnersSection } from './WinnersSection';
import {
    groupParticipantsByTeam,
    groupWinnersByTeam,
    isMobileDevice,
} from './eventAdminHelpers';
import { useEventBoard } from './useEventBoard';

interface SuperAdminAdminFeaturesProps {
    events: EventItem[];
    loadingEvents: boolean;
    selectedEvent: EventItem | null;
    active: boolean;
    onSelectedEventChange: (event: EventItem) => void;
    onRefreshEvents: () => void;
}

export const SuperAdminAdminFeatures: React.FC<SuperAdminAdminFeaturesProps> = ({
    events,
    loadingEvents,
    selectedEvent,
    active,
    onSelectedEventChange,
    onRefreshEvents,
}) => {
    const board = useEventBoard();
    const { selectBoardEvent } = board;
    const selectedBoardEventId = board.selectedEvent?.event_id;
    const [r2ActionTeamNo, setR2ActionTeamNo] = useState<number | string | null>(null);
    const [eventWinners, setEventWinners] = useState<EventWinnerRecord[]>([]);
    const [winnersLoading, setWinnersLoading] = useState<boolean>(false);
    const [winnersError, setWinnersError] = useState<string | null>(null);
    const [winnerActionTeamNo, setWinnerActionTeamNo] = useState<number | string | null>(null);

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

    const handleSelectParticipantEvent = useCallback(
        async (event: EventItem) => {
            onSelectedEventChange(event);
            setR2ActionTeamNo(null);
            setWinnerActionTeamNo(null);
            await selectBoardEvent(event, refreshEventWinners);
        },
        [selectBoardEvent, onSelectedEventChange, refreshEventWinners],
    );

    useEffect(() => {
        if (
            active &&
            selectedEvent &&
            selectedBoardEventId !== selectedEvent.event_id
        ) {
            void selectBoardEvent(selectedEvent, refreshEventWinners);
        }
    }, [active, selectedEvent, selectedBoardEventId, selectBoardEvent, refreshEventWinners]);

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

    const winnerTeamGroups = groupWinnersByTeam(eventWinners);
    const teamCount = Object.keys(groupParticipantsByTeam(board.participants)).length;
    const r2TeamCount = Object.keys(groupParticipantsByTeam(board.r2Participants)).length;

    return (
        <div className="space-y-8">
            {board.scannerTarget && (
                <QrScannerModal
                    onScan={board.handleQrScan}
                    onClose={() => board.setScannerTarget(null)}
                />
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-cyan-400" />
                            <span>ALL EVENTS ({events.length})</span>
                        </h3>
                        <button
                            type="button"
                            onClick={() => {
                                if (board.selectedEvent) void handleSelectParticipantEvent(board.selectedEvent);
                                else onRefreshEvents();
                            }}
                            className="p-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/30 text-cyan-300 hover:text-white transition-all cursor-pointer"
                            title="Refresh event board"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {loadingEvents ? (
                        <div className="py-12 text-center text-cyan-400 font-mono text-xs">Loading Events...</div>
                    ) : events.length === 0 ? (
                        <div className="aquatic-card p-6 rounded-2xl text-center text-slate-400 font-mono text-xs">
                            No events found in the system.
                        </div>
                    ) : (
                        <>
                            <div className="lg:hidden">
                                <div className="relative">
                                    <select
                                        value={board.selectedEvent?.event_id || ''}
                                        onChange={(e) => {
                                            const event = events.find(
                                                (item) => String(item.event_id) === e.target.value,
                                            );
                                            if (event) void handleSelectParticipantEvent(event);
                                        }}
                                        className="w-full appearance-none px-4 py-3 pr-10 bg-cyan-950/90 border border-cyan-500/40 rounded-2xl text-sm font-outfit font-bold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                                    >
                                        {events.map((event) => (
                                            <option key={event.event_id} value={event.event_id}>
                                                {event.event_name} ({event.event_type})
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-cyan-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div className="hidden lg:block space-y-3">
                                {events.map((event) => {
                                    const isSelected = board.selectedEvent?.event_id === event.event_id;
                                    return (
                                        <div
                                            key={event.event_id}
                                            onClick={() => void handleSelectParticipantEvent(event)}
                                            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                                                isSelected
                                                    ? 'bg-cyan-950/90 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.25)]'
                                                    : 'aquatic-card border-cyan-500/20 hover:border-cyan-400/50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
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
                    {!board.selectedEvent ? (
                        <div className="aquatic-card rounded-3xl p-12 text-center text-slate-400 font-mono text-sm">
                            Select an event from the left list to manage participants, Round 2, and winners.
                        </div>
                    ) : (
                        <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-cyan-500/20 pb-4 gap-4">
                                <div>
                                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block">
                                        EVENT CONTROL BOARD
                                    </span>
                                    <h3 className="font-outfit text-xl sm:text-3xl font-extrabold text-white uppercase">
                                        {board.selectedEvent.event_name}
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-3 mt-1">
                                        <span className="font-outfit text-sm sm:text-base font-extrabold text-white">
                                            TEAMS ({teamCount})
                                        </span>
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-950/70 border border-amber-500/40 text-amber-300">
                                            R2 TEAMS ({r2TeamCount})
                                        </span>
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-950/70 border border-emerald-500/40 text-emerald-300">
                                            WINNERS ({winnerTeamGroups.length})
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                                    <button
                                        onClick={board.handleExportCsv}
                                        disabled={board.rosterLoading || board.participants.length === 0}
                                        className="w-full sm:w-auto px-4 py-2.5 rounded-2xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:shadow-[0_0_20px_rgba(0,240,255,0.35)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                                        title={
                                            board.participants.length === 0
                                                ? 'No participants to export'
                                                : `Export all ${board.participants.length} registered participants to CSV`
                                        }
                                    >
                                        <Download className="w-3.5 h-3.5 text-cyan-400" />
                                        <span>EXPORT CSV ({board.participants.length})</span>
                                    </button>
                                </div>
                            </div>

                            {board.actionMessage && (
                                <div
                                    className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] ${
                                        board.actionMessage.type === 'success'
                                            ? 'bg-emerald-950/80 border-emerald-400 text-emerald-400'
                                            : 'bg-rose-950/80 border-rose-400 text-rose-200'
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        {board.actionMessage.type === 'success' ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                        ) : (
                                            <AlertTriangle className="w-4 h-4 text-rose-400" />
                                        )}
                                        <span>{board.actionMessage.text}</span>
                                    </div>
                                    <button
                                        onClick={() => board.setActionMessage(null)}
                                        className="font-bold opacity-80 hover:opacity-100"
                                    >
                                        DISMISS
                                    </button>
                                </div>
                            )}

                            <TeamUpSection
                                maxTeamSize={board.selectedEvent.max_team_size || 1}
                                candidateCseaInput={board.candidateCseaInput}
                                onCandidateCseaInputChange={board.setCandidateCseaInput}
                                onSearchStudent={(e) => void board.handleSearchStudent(e)}
                                candidateLoading={board.candidateLoading}
                                searchedCandidates={board.searchedCandidates}
                                selectedChecklistCodes={board.selectedChecklistCodes}
                                onToggleChecklistCode={board.toggleChecklistCode}
                                onTeamUp={() => void board.handleTeamUp(refreshEventWinners)}
                                teamUpLoading={board.teamUpLoading}
                                isMobile={isMobileDevice}
                                onOpenQrScanner={() => board.setScannerTarget('teamup')}
                            />

                            <Round1Section
                                eventId={board.selectedEvent.event_id}
                                participants={board.participants}
                                r2TeamNos={board.r2TeamNos}
                                teamMarks={board.teamMarks}
                                rosterLoading={board.rosterLoading}
                                isMobile={isMobileDevice}
                                onMarkSaved={(teamNo, marks) =>
                                    board.setTeamMarks((previous) => ({ ...previous, [teamNo]: marks }))
                                }
                                onActionMessage={board.setActionMessage}
                                onReloadRoster={async () => {
                                    if (board.selectedEvent) {
                                        await board.selectBoardEvent(board.selectedEvent, refreshEventWinners);
                                    }
                                }}
                                r2ActionTeamNo={r2ActionTeamNo}
                                onSetR2ActionTeamNo={setR2ActionTeamNo}
                                onRefreshR2Participants={board.refreshR2Participants}
                                onRemoveR2Team={(teamNo) => void handleRemoveR2Team(teamNo)}
                            />

                            <Round2Section
                                eventId={board.selectedEvent.event_id}
                                eventName={board.selectedEvent.event_name}
                                r2Participants={board.r2Participants}
                                eventWinners={eventWinners}
                                teamMarks={board.teamMarks}
                                r2Loading={board.r2Loading}
                                r2Error={board.r2Error}
                                r2ActionTeamNo={r2ActionTeamNo}
                                onRemoveR2Team={(teamNo) => void handleRemoveR2Team(teamNo)}
                                winnerActionTeamNo={winnerActionTeamNo}
                                onSetWinnerActionTeamNo={setWinnerActionTeamNo}
                                onRefreshWinners={refreshEventWinners}
                                onActionMessage={board.setActionMessage}
                            />

                            <WinnersSection
                                eventId={board.selectedEvent.event_id}
                                eventWinners={eventWinners}
                                teamMarks={board.teamMarks}
                                winnersLoading={winnersLoading}
                                winnersError={winnersError}
                                winnerActionTeamNo={winnerActionTeamNo}
                                onSetWinnerActionTeamNo={setWinnerActionTeamNo}
                                onActionMessage={board.setActionMessage}
                                onRefreshWinners={refreshEventWinners}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
