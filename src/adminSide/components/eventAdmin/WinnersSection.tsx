import React, { useState } from 'react';
import {
    Trophy,
    ChevronDown,
    Pencil,
    Check,
    X,
    Trash2,
} from 'lucide-react';
import {
    addWinnerTeam,
    removeWinnerTeam,
} from '../../../services/eventsApi';
import type { EventWinnerRecord } from '../../../services/eventsApi';
import {
    WINNER_POSITION_OPTIONS,
    getPositionBadgeClass,
    getPositionLabel,
    groupWinnersByTeam,
} from './eventAdminHelpers';

interface WinnersSectionProps {
    eventId: number;
    eventWinners: EventWinnerRecord[];
    teamMarks: Record<number, number | null>;
    winnersLoading: boolean;
    winnersError: string | null;
    winnerActionTeamNo: number | string | null;
    onSetWinnerActionTeamNo: (teamNo: number | string | null) => void;
    onActionMessage: (message: { type: 'success' | 'error'; text: string } | null) => void;
    onRefreshWinners: (eventId: number | string) => Promise<void>;
}

export const WinnersSection: React.FC<WinnersSectionProps> = ({
    eventId,
    eventWinners,
    teamMarks,
    winnersLoading,
    winnersError,
    winnerActionTeamNo,
    onSetWinnerActionTeamNo,
    onActionMessage,
    onRefreshWinners,
}) => {
const [editingWinnerTeamNo, setEditingWinnerTeamNo] = useState<number | null>(null);
const [editWinnerPosition, setEditWinnerPosition] = useState<number>(1);
const [expanded, setExpanded] = useState(true);

const winnerTeamGroups = groupWinnersByTeam(eventWinners);
const winnerPositionByTeam = new Map<number, number>();
winnerTeamGroups.forEach((group) => {
    if (group.team_no !== null) winnerPositionByTeam.set(group.team_no, group.position);
});

const startEditWinner = (teamNo: number, currentPosition: number) => {
    setEditingWinnerTeamNo(teamNo);
    setEditWinnerPosition(currentPosition);
};

const cancelEditWinner = () => {
    setEditingWinnerTeamNo(null);
};

const handleSaveEdit = async (teamNo: number) => {
    const updated = await updateWinnerPosition(teamNo, editWinnerPosition);
    if (updated) {
        setEditingWinnerTeamNo(null);
    }
};

const handleRemove = async (teamNo: number) => {
    await removeWinner(teamNo);
    if (editingWinnerTeamNo === teamNo) {
        setEditingWinnerTeamNo(null);
    }
};

const updateWinnerPosition = async (teamNo: number, newPosition: number): Promise<boolean> => {
    if (winnerActionTeamNo !== null) return false;
    if (winnerPositionByTeam.get(teamNo) === newPosition) return true;
    if (![1, 2, 3].includes(newPosition)) {
        onActionMessage({ type: 'error', text: 'Please select a valid winner position (1st - 3rd).' });
        return false;
    }

    onSetWinnerActionTeamNo(teamNo);
    onActionMessage(null);
    try {
        await removeWinnerTeam(eventId, teamNo);
        try {
            await addWinnerTeam(eventId, teamNo, newPosition);
        } catch (addError) {
            await onRefreshWinners(eventId);
            throw addError;
        }
        await onRefreshWinners(eventId);
        onActionMessage({
            type: 'success',
            text: `Team #${teamNo} winner position updated to ${getPositionLabel(newPosition)}.`,
        });
        return true;
    } catch (err: any) {
        onActionMessage({
            type: 'error',
            text: err?.message || 'Failed to update winner position.',
        });
        return false;
    } finally {
        onSetWinnerActionTeamNo(null);
    }
};

const removeWinner = async (teamNo: number) => {
    if (winnerActionTeamNo !== null) return;
    if (!window.confirm(`Are you sure you want to remove Team #${teamNo} from Winners?`)) return;

    onSetWinnerActionTeamNo(teamNo);
    onActionMessage(null);
    try {
        const response = await removeWinnerTeam(eventId, teamNo);
        if (response.success) {
            await onRefreshWinners(eventId);
            onActionMessage({
                type: 'success',
                text: response.message || `Team #${teamNo} removed from Winners.`,
            });
        } else {
            onActionMessage({
                type: 'error',
                text: response.message || 'Failed to remove winner team.',
            });
        }
    } catch (err: any) {
        onActionMessage({
            type: 'error',
            text: err?.message || 'Error removing winner team.',
        });
    } finally {
        onSetWinnerActionTeamNo(null);
    }
};

return (
    <div className="space-y-4 pt-6 border-t border-cyan-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
                type="button"
                onClick={() => setExpanded((previous) => !previous)}
                className="flex items-center gap-2 text-left cursor-pointer group"
                aria-expanded={expanded}
                aria-controls="event-winners-section"
            >
                <Trophy className="w-4 h-4 text-emerald-400 shrink-0" />
                <h4 className="font-outfit text-sm font-bold text-emerald-300 group-hover:text-emerald-200 uppercase tracking-wider">
                    WINNERS
                </h4>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                    {winnerTeamGroups.length} TEAMS • {eventWinners.length} WINNERS
                </span>
                <ChevronDown
                    className={`w-4 h-4 text-emerald-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                />
            </button>
        </div>

        {expanded && (
            <div
                id="event-winners-section"
                className="space-y-4 p-4 sm:p-5 rounded-2xl bg-emerald-950/15 border border-emerald-500/30"
            >
                {winnersLoading ? (
                    <div className="py-8 text-center text-emerald-400 font-mono text-xs">
                        Loading Winners...
                    </div>
                ) : winnersError ? (
                    <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/30 text-center text-rose-300 font-mono text-xs">
                        {winnersError}
                    </div>
                ) : winnerTeamGroups.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 font-mono text-xs bg-[#020d20]/60 rounded-xl border border-emerald-500/15">
                        No winners recorded yet. Use &quot;ADD WINNER&quot; on any Round 2 team card above.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {winnerTeamGroups.map((group) => {
                            const isEditing =
                                group.team_no !== null && editingWinnerTeamNo === group.team_no;
                            const isBusy =
                                group.team_no !== null && winnerActionTeamNo === group.team_no;
                            const currentMark =
                                group.team_no !== null ? teamMarks[group.team_no] : undefined;
                            return (
                                <div
                                    key={group.key}
                                    className="p-4 rounded-2xl bg-[#041428]/90 border border-emerald-500/30 space-y-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 pb-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`px-2.5 py-0.5 rounded border font-mono text-[10px] font-bold uppercase ${getPositionBadgeClass(group.position)}`}
                                            >
                                                {getPositionLabel(group.position)}
                                            </span>
                                            <span className="font-mono text-xs font-bold text-white">
                                                {group.team_no !== null
                                                    ? `TEAM #${group.team_no}`
                                                    : 'INDIVIDUAL WINNER'}
                                            </span>
                                            {currentMark !== undefined && currentMark !== null && (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                    {currentMark} pts
                                                </span>
                                            )}
                                        </div>

                                        {group.team_no !== null && (
                                            <div className="flex flex-wrap items-center gap-2">
                                                {isEditing ? (
                                                    <>
                                                        <select
                                                            value={editWinnerPosition}
                                                            onChange={(e) =>
                                                                setEditWinnerPosition(Number(e.target.value))
                                                            }
                                                            disabled={winnerActionTeamNo !== null}
                                                            aria-label={`Edit position for Team #${group.team_no}`}
                                                            className="px-2.5 py-1.5 rounded-xl bg-[#020d20] border border-emerald-400/60 text-emerald-200 font-mono text-[11px] focus:outline-none focus:border-emerald-400 cursor-pointer disabled:opacity-50"
                                                        >
                                                            {WINNER_POSITION_OPTIONS.map((opt) => (
                                                                <option key={opt.value} value={opt.value}>
                                                                    {opt.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <button
                                                            type="button"
                                                            disabled={winnerActionTeamNo !== null}
                                                            onClick={() => void handleSaveEdit(group.team_no!)}
                                                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            <Check className="w-3.5 h-3.5" />
                                                            <span>{isBusy ? 'SAVING...' : 'SAVE'}</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={winnerActionTeamNo !== null}
                                                            onClick={cancelEditWinner}
                                                            className="px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-600 text-slate-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                        >
                                                            <X className="w-3.5 h-3.5" />
                                                            <span>CANCEL</span>
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            type="button"
                                                            disabled={winnerActionTeamNo !== null}
                                                            onClick={() =>
                                                                startEditWinner(group.team_no!, group.position)
                                                            }
                                                            className="px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            <Pencil className="w-3.5 h-3.5" />
                                                            <span>EDIT POSITION</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={winnerActionTeamNo !== null}
                                                            onClick={() => void handleRemove(group.team_no!)}
                                                            className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                            <span>{isBusy ? 'REMOVING...' : 'REMOVE'}</span>
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {group.members.map((w) => (
                                            <div
                                                key={`winner-${group.key}-${w.csea_code || w.register_number}`}
                                                className="p-3 rounded-xl bg-cyan-950/60 border border-emerald-500/20 text-xs font-mono"
                                            >
                                                <div className="font-bold text-white text-sm">{w.full_name}</div>
                                                <div className="text-emerald-300 text-[11px]">
                                                    {w.csea_code || 'N/A'} • {w.phone}
                                                </div>
                                                <div className="text-slate-400 text-[10px]">
                                                    {w.department} ({w.year}) • Roll: {w.register_number}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        )}
    </div>
);
};
