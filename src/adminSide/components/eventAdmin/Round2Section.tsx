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
  winnersLoading?: boolean;
  winnersError?: string | null;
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
  winnersLoading = false,
  winnersError = null,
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
    <div className="space-y-4 pt-6 border-t border-violet-500/30">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((previous) => !previous)}
          className="flex items-center gap-2 text-left cursor-pointer group"
          aria-expanded={expanded}
          aria-controls="round-2-participants"
        >
          <Award className="w-4 h-4 text-violet-400 shrink-0" />
          <h4 className="font-admin text-sm font-bold text-violet-300 group-hover:text-violet-200 uppercase tracking-wider">
            ROUND 2 (R2) PARTICIPANTS
          </h4>
          <span className="px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-violet-950/50 border border-violet-500/50 text-violet-200">
            {Object.keys(r2TeamsMap).length} TEAMS • {r2Participants.length} PARTICIPANTS
          </span>
          <ChevronDown
            className={`w-4 h-4 text-violet-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        <div className="flex items-center gap-2">
          {r2Participants.length > 0 && (
            <button
              type="button"
              onClick={exportR2Csv}
              className="min-h-11 px-3.5 py-2 rounded-sm text-[11px] font-admin font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 bg-violet-950/40 hover:bg-violet-600 border border-violet-500/50 hover:border-violet-400 text-violet-200 hover:text-white"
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
          className="space-y-4 p-4 sm:p-5 bg-[#030405] border border-violet-500/30 rounded-sm"
        >
          {/* R2 Search Bar */}
          {r2Participants.length > 0 && (
            <div className="relative">
              <Search className="w-4 h-4 text-violet-400 absolute left-3 top-3" />
              <input
                type="text"
                value={r2SearchQuery}
                onChange={(e) =>
                  setSearchState({ eventId, query: e.target.value })
                }
                placeholder="Filter Round 2 by CSEA code, name, roll no, or team #..."
                className="w-full pl-9 pr-3 py-2.5 bg-[#000000] border border-violet-500/40 rounded-sm text-xs font-admin text-white focus:border-violet-400 focus:outline-none placeholder:text-neutral-500"
              />
            </div>
          )}

          {/* R2 Team Cards */}
          {r2Loading ? (
            <div className="py-8 text-center text-violet-300/70 font-admin text-xs">
              Loading Round 2 Participants...
            </div>
          ) : r2Error ? (
            <div className="p-4 bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 rounded-sm text-center text-red-200 font-admin text-xs">
              {r2Error}
            </div>
          ) : r2Participants.length === 0 ? (
            <div className="py-8 text-center text-neutral-400 font-admin text-xs bg-[#0a0a0a] border border-violet-500/20 rounded-sm">
              {canManageR2
                ? 'No teams in Round 2 yet. Click "ADD TO R2" on a team in the roster above.'
                : 'No Round 2 participants have been added yet.'}
            </div>
          ) : filteredR2Participants.length === 0 ? (
            <div className="py-8 text-center text-neutral-400 font-admin text-xs bg-[#0a0a0a] border border-violet-500/20 rounded-sm">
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
                      className="p-4 bg-[#0f0f0f] border border-violet-500/30 rounded-sm space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-500/20 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-sm bg-violet-600 border border-violet-400 text-white font-admin text-[10px] font-bold">
                            R2
                          </span>
                          <span className="font-admin text-xs font-bold text-white">
                            TEAM #{tNo}
                          </span>
                          {currentMark !== undefined && currentMark !== null && (
                            <span className="px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-violet-950/50 border border-violet-500/40 text-violet-200">
                              {currentMark} pts
                            </span>
                          )}
                          {winnerPos !== undefined && (
                            <span
                              className={`px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold border ${getPositionBadgeClass(winnerPos)}`}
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
                                    className="px-2.5 py-1.5 bg-[#0a0a0a] border border-amber-500/40 rounded-sm text-amber-100 font-admin text-[11px] focus:outline-none focus:border-amber-400 cursor-pointer disabled:bg-neutral-900 disabled:text-neutral-500 disabled:cursor-not-allowed"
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
                                    className="px-3 py-1.5 rounded-sm bg-amber-400 hover:bg-amber-300 border border-amber-300 text-black font-admin text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed"
                                  >
                                    <Trophy className="w-3.5 h-3.5" />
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
                                disabled={
                                  r2ActionTeamNo !== null ||
                                  winnerPos !== undefined ||
                                  winnersLoading ||
                                  Boolean(winnersError)
                                }
                                onClick={() => onRemoveR2Team?.(tNoNum)}
                                title={
                                  winnerPos !== undefined
                                    ? `Team #${tNo} is in Winners and cannot be removed from Round 2`
                                    : winnersLoading || winnersError
                                      ? 'Cannot remove a Round 2 team until winners are available'
                                      : `Remove Team #${tNo} from Round 2`
                                }
                                className={`px-3 py-1.5 rounded-sm border font-admin text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed ${
                                  winnerPos !== undefined
                                    ? 'disabled:bg-amber-950/20 disabled:border-amber-500/30 disabled:text-amber-300/70'
                                    : 'bg-red-950/30 hover:bg-red-600 border-red-500/50 hover:border-red-400 text-red-300 hover:text-white disabled:bg-[#0a0a0a] disabled:border-[#262626] disabled:text-neutral-600'
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>
                                  {isBusy
                                    ? 'REMOVING...'
                                    : winnerPos !== undefined
                                      ? 'WINNER • CANNOT REMOVE'
                                      : winnersLoading || winnersError
                                        ? 'WINNERS UNAVAILABLE'
                                        : 'REMOVE FROM R2'}
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {members.map((p) => (
                          <div
                            key={`r2-${p.csea_code}`}
                            className="p-3 bg-[#030405] border border-violet-500/20 rounded-sm text-xs font-admin"
                          >
                            <div className="font-bold text-white text-sm">{p.full_name}</div>
                            <div className="text-violet-200/80 text-[11px]">
                              {p.csea_code} • {p.phone}
                            </div>
                            <div className="text-neutral-400 text-[10px]">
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
