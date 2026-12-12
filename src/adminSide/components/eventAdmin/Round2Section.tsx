import React, { useState } from 'react';
import {
    Award,
    ChevronDown,
    Download,
    Search,
    Trophy,
    Trash2,
} from 'lucide-react';
import { addWinnerTeam } from '../../../services/eventsApi';
import type { EventWinnerRecord, ParticipantUser } from '../../../services/eventsApi';
import { exportParticipantsToCsv } from '../../utils/csvExport';
import {
    WINNER_POSITION_OPTIONS,
    getPositionBadgeClass,
    getPositionLabel,
    groupParticipantsByTeam,
    groupWinnersByTeam,
} from './eventAdminHelpers';

interface Round2SectionProps {
    eventId: number;
    eventName: string;
    r2Participants: ParticipantUser[];
    eventWinners?: EventWinnerRecord[];
    teamMarks: Record<number, number | null>;
    r2Loading: boolean;
    r2Error: string | null;
    onActionMessage: (message: { type: 'success' | 'error'; text: string } | null) => void;
    // Optional Superadmin R2 & Winner selection controls
    r2ActionTeamNo?: number | string | null;
    onRemoveR2Team?: (teamNo: number) => void;
    winnerActionTeamNo?: number | string | null;
    onSetWinnerActionTeamNo?: (teamNo: number | string | null) => void;
    onRefreshWinners?: (eventId: number | string) => Promise<void>;
}

export const Round2Section: React.FC<Round2SectionProps> = ({
    eventId,
    eventName,
    r2Participants,
    eventWinners = [],
    teamMarks,
    r2Loading,
    r2Error,
    r2ActionTeamNo = null,
    onRemoveR2Team,
    winnerActionTeamNo = null,
    onSetWinnerActionTeamNo,
    onRefreshWinners,
    onActionMessage,
}) => {
    const [winnerPositionDrafts, setWinnerPositionDrafts] = useState<Record<number, number>>({});
    const [expanded, setExpanded] = useState(true);
    const [searchState, setSearchState] = useState<{ eventId: number; query: string } | null>(null);
    const r2SearchQuery = searchState?.eventId === eventId ? searchState.query : '';
    const canManageR2 = Boolean(onRemoveR2Team);
    const canSelectWinners = Boolean(onSetWinnerActionTeamNo && onRefreshWinners);
    const handleAddWinnerTeam = async (teamNoInput: number, positionInput: number) => {
        if (!canSelectWinners || !onSetWinnerActionTeamNo || !onRefreshWinners) return;
        if (winnerActionTeamNo !== null) return;
        const teamNo = Number(teamNoInput);
        const position = Number(positionInput);
        if (!Number.isInteger(teamNo) || teamNo <= 0) {
            onActionMessage({ type: 'error', text: 'Please select a valid Round 2 team.' });
            return;
        }
        if (![1, 2, 3].includes(position)) {
            onActionMessage({ type: 'error', text: 'Please select a valid winner position (1st - 3rd).' });
            return;
        }

        onSetWinnerActionTeamNo(teamNo);
        onActionMessage(null);
        try {
            const response = await addWinnerTeam(eventId, teamNo, position);
            if (response.success) {
                await onRefreshWinners(eventId);
                onActionMessage({
                    type: 'success',
                    text: response.message || `Team #${teamNo} added as ${getPositionLabel(position)} winner.`,
                });
            } else {
                onActionMessage({
                    type: 'error',
                    text: response.message || 'Failed to add winner team.',
                });
            }
        } catch (err: any) {
            onActionMessage({ type: 'error', text: err?.message || 'Error adding winner team.' });
        } finally {
            onSetWinnerActionTeamNo(null);
        }
    };
    const r2TeamsMap = groupParticipantsByTeam(r2Participants);
    const winnerPositionByTeam = new Map<number, number>();
    groupWinnersByTeam(eventWinners).forEach((group) => {
        if (group.team_no !== null) winnerPositionByTeam.set(group.team_no, group.position);
    });
    const trimmedR2Query = r2SearchQuery.trim().toLowerCase();
    const normalizedR2TeamQuery = trimmedR2Query.replace(/^(team\s*#?\s*|#\s*)/i, '').trim();
    const filteredR2Participants = !trimmedR2Query
        ? r2Participants
        : r2Participants.filter((participant) => {
              const teamNo = participant.team_no !== undefined && participant.team_no !== null
                  ? String(participant.team_no)
                  : '';
              return (
                  participant.csea_code.toLowerCase().includes(trimmedR2Query) ||
                  participant.register_number.toLowerCase().includes(trimmedR2Query) ||
                  participant.full_name.toLowerCase().includes(trimmedR2Query) ||
                  (normalizedR2TeamQuery !== '' && teamNo.toLowerCase().includes(normalizedR2TeamQuery))
              );
          });
    const filteredR2TeamsMap = groupParticipantsByTeam(filteredR2Participants);
    const exportR2Csv = () => {
        if (r2Participants.length === 0) {
            onActionMessage({ type: 'error', text: 'No Round 2 participants to export.' });
            return;
        }
        try {
            exportParticipantsToCsv(eventName, r2Participants, 'round2');
            onActionMessage({
                type: 'success',
                text: `Exported ${r2Participants.length} Round 2 participant(s) for "${eventName}" to CSV successfully.`,
            });
        } catch (err: any) {
            onActionMessage({
                type: 'error',
                text: err?.message || 'Failed to export Round 2 CSV.',
            });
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
                    aria-controls="round-2-participants"
                >
                    <Award className="w-4 h-4 text-amber-400 shrink-0" />
                    <h4 className="font-outfit text-sm font-bold text-amber-300 group-hover:text-amber-200 uppercase tracking-wider">
                        ROUND 2 (R2) PARTICIPANTS
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                        {Object.keys(r2TeamsMap).length} TEAMS • {r2Participants.length} PARTICIPANTS
                    </span>
                    <ChevronDown
                        className={`w-4 h-4 text-amber-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                    />
                </button>

                <div className="flex items-center gap-2">
                    {r2Participants.length > 0 && (
                        <button
                            type="button"
                            onClick={exportR2Csv}
                            className="px-3.5 py-2 rounded-xl text-[11px] font-outfit font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 bg-amber-950/60 hover:bg-amber-900/70 border border-amber-500/40 hover:border-amber-400 text-amber-300 hover:text-white"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>EXPORT R2 CSV ({r2Participants.length})</span>
                        </button>
                    )}
                </div>
            </div>

            {expanded && (
                <div
                    id="round-2-participants"
                    className="space-y-4 p-4 sm:p-5 rounded-2xl bg-amber-950/15 border border-amber-500/30"
                >
                    {/* R2 Search Bar */}
                    {r2Participants.length > 0 && (
                        <div className="relative">
                            <Search className="w-4 h-4 text-amber-400 absolute left-3 top-2.5" />
                            <input
                                type="text"
                                value={r2SearchQuery}
                                onChange={(e) =>
                                    setSearchState({ eventId, query: e.target.value })
                                }
                                placeholder="Filter Round 2 by CSEA code, name, roll no, or team #..."
                                className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-amber-500/30 rounded-xl text-xs font-mono text-white focus:border-amber-400 focus:outline-none placeholder:text-slate-500"
                            />
                        </div>
                    )}

                    {/* R2 Team Cards */}
                    {r2Loading ? (
                        <div className="py-8 text-center text-amber-400 font-mono text-xs">
                            Loading Round 2 Participants...
                        </div>
                    ) : r2Error ? (
                        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/30 text-center text-rose-300 font-mono text-xs">
                            {r2Error}
                        </div>
                    ) : r2Participants.length === 0 ? (
                        <div className="py-8 text-center text-slate-400 font-mono text-xs bg-[#020d20]/60 rounded-xl border border-amber-500/15">
                            {canManageR2
                                ? 'No teams in Round 2 yet. Click "ADD TO R2" on a team in the roster above.'
                                : 'No Round 2 participants have been added yet.'}
                        </div>
                    ) : filteredR2Participants.length === 0 ? (
                        <div className="py-8 text-center text-slate-400 font-mono text-xs bg-[#020d20]/60 rounded-xl">
                            No Round 2 participants found matching your filter.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {Object.keys(filteredR2TeamsMap)
                                .map(Number)
                                .map((tNoNum) => {
                                    const tNo = String(tNoNum);
                                    const members = filteredR2TeamsMap[tNoNum];
                                    if (!members || members.length === 0) return null;
                                    const currentMark = teamMarks[tNoNum];
                                    const isBusy = r2ActionTeamNo === tNoNum || r2ActionTeamNo === tNo;
                                    const winnerPos = winnerPositionByTeam?.get(tNoNum);
                                    return (
                                        <div
                                            key={`r2-${tNo}`}
                                            className="p-4 rounded-2xl bg-[#041428]/90 border border-amber-500/30 space-y-3"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-mono text-[10px] font-bold">
                                                        R2
                                                    </span>
                                                    <span className="font-mono text-xs font-bold text-white">
                                                        TEAM #{tNo}
                                                    </span>
                                                    {currentMark !== undefined && currentMark !== null && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                            {currentMark} pts
                                                        </span>
                                                    )}
                                                    {winnerPos !== undefined && (
                                                        <span
                                                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${getPositionBadgeClass(winnerPos)}`}
                                                        >
                                                            WINNER • {getPositionLabel(winnerPos)}
                                                        </span>
                                                    )}
                                                </div>

                                                {(canSelectWinners || canManageR2) && (
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {canSelectWinners &&
                                                            winnerPos === undefined &&
                                                            tNoNum > 0 && (
                                                                <div className="flex items-center gap-1.5">
                                                                    <select
                                                                        value={winnerPositionDrafts[tNoNum] ?? 1}
                                                                        onChange={(e) =>
                                                                            setWinnerPositionDrafts((prev) => ({
                                                                                ...prev,
                                                                                [tNoNum]: Number(e.target.value),
                                                                            }))
                                                                        }
                                                                        disabled={winnerActionTeamNo !== null}
                                                                        aria-label={`Winner position for Team #${tNo}`}
                                                                        className="px-2.5 py-1.5 rounded-xl bg-[#020d20] border border-emerald-500/40 text-emerald-200 font-mono text-[11px] focus:outline-none focus:border-emerald-400 cursor-pointer disabled:opacity-50"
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
                                                                        onClick={() =>
                                                                            void handleAddWinnerTeam(
                                                                                tNoNum,
                                                                                winnerPositionDrafts[tNoNum] ?? 1,
                                                                            )
                                                                        }
                                                                        className="px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    >
                                                                        <Trophy className="w-3.5 h-3.5 text-emerald-400" />
                                                                        <span>
                                                                            {winnerActionTeamNo === tNoNum
                                                                                ? 'ADDING...'
                                                                                : 'ADD WINNER'}
                                                                        </span>
                                                                    </button>
                                                                </div>
                                                            )}
                                                        {canManageR2 && (
                                                            <button
                                                                type="button"
                                                                disabled={r2ActionTeamNo !== null}
                                                                onClick={() => onRemoveR2Team?.(tNoNum)}
                                                                className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                                <span>{isBusy ? 'REMOVING...' : 'REMOVE FROM R2'}</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {members.map((p) => (
                                                    <div
                                                        key={`r2-${p.csea_code}`}
                                                        className="p-3 rounded-xl bg-cyan-950/60 border border-amber-500/20 text-xs font-mono"
                                                    >
                                                        <div className="font-bold text-white text-sm">{p.full_name}</div>
                                                        <div className="text-amber-300 text-[11px]">
                                                            {p.csea_code} • {p.phone}
                                                        </div>
                                                        <div className="text-slate-400 text-[10px]">
                                                            {p.department} ({p.year}) • Roll: {p.register_number}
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
