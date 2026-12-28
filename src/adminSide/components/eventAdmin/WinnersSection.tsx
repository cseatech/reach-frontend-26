import React, { useState } from 'react';
import {
  Trophy,
  ChevronDown,
  Trash2,
} from 'lucide-react';
import {
  removeWinnerTeam,
} from '../../../services/eventsApi';
import type { EventWinnerRecord } from '../../../services/eventsApi';
import {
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
const [expanded, setExpanded] = useState(true);

const winnerTeamGroups = groupWinnersByTeam(eventWinners);

const handleRemove = async (teamNo: number) => {
  await removeWinner(teamNo);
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
  <div className="space-y-4 pt-6 border-t border-amber-500/30">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => setExpanded((previous) => !previous)}
        className="flex items-center gap-2 text-left cursor-pointer group"
        aria-expanded={expanded}
        aria-controls="event-winners-section"
      >
        <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
        <h4 className="font-admin text-sm font-bold text-amber-300 group-hover:text-amber-200 uppercase tracking-wider">
          WINNERS
        </h4>
        <span className="px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-amber-950/40 border border-amber-500/40 text-amber-200">
          {winnerTeamGroups.length} TEAMS • {eventWinners.length} WINNERS
        </span>
        <ChevronDown
          className={`w-4 h-4 text-amber-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>
    </div>

    {expanded && (
      <div
        id="event-winners-section"
        className="space-y-4 p-4 sm:p-5 bg-[#141414] border border-amber-500/30 rounded-sm"
      >
        {winnersLoading ? (
          <div className="py-8 text-center text-amber-300/70 font-admin text-xs">
            Loading Winners...
          </div>
        ) : winnersError ? (
          <div className="p-4 bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 rounded-sm text-center text-red-200 font-admin text-xs">
            {winnersError}
          </div>
        ) : winnerTeamGroups.length === 0 ? (
          <div className="py-8 text-center text-neutral-400 font-admin text-xs bg-[#0a0a0a] border border-amber-500/20 rounded-sm">
            No winners recorded yet. Use &quot;ADD WINNER&quot; on any Round 2 team card above.
          </div>
        ) : (
          <div className="space-y-3">
            {winnerTeamGroups.map((group) => {
              const isBusy =
                group.team_no !== null && winnerActionTeamNo === group.team_no;
              const currentMark =
                group.team_no !== null ? teamMarks[group.team_no] : undefined;
              return (
                <div
                  key={group.key}
                  className="p-4 bg-[#22241b] border border-amber-500/30 rounded-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2  pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-sm border font-admin text-[10px] font-bold uppercase ${getPositionBadgeClass(group.position)}`}
                      >
                        {getPositionLabel(group.position)}
                      </span>
                      <span className="font-admin text-xs font-bold text-amber-100">
                        {group.team_no !== null
                          ? `TEAM #${group.team_no}`
                          : 'INDIVIDUAL WINNER'}
                      </span>
                      {currentMark !== undefined && currentMark !== null && (
                        <span className="px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-amber-950/40 border border-amber-500/40 text-amber-200">
                          {currentMark} pts
                        </span>
                      )}
                    </div>

                    {group.team_no !== null && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={winnerActionTeamNo !== null}
                          onClick={() => void handleRemove(group.team_no!)}
                          className="px-3 py-1.5 rounded-sm bg-red-950/30 hover:bg-red-600 border border-red-500/50 hover:border-red-400 text-red-300 hover:text-white font-admin text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer disabled:bg-[#0a0a0a] disabled:text-neutral-600 disabled:border-[#262626] disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{isBusy ? 'REMOVING...' : 'REMOVE'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {group.members.map((w) => (
                      <div
                        key={`winner-${group.key}-${w.csea_code || w.register_number}`}
                        className="p-3 bg-[#090909] border border-amber-500/20 rounded-sm text-xs font-admin"
                      >
                        <div className="font-bold text-white text-sm">{w.full_name}</div>
                        <div className="text-amber-200/80 text-[11px]">
                          {w.csea_code || 'N/A'} • {w.phone}
                        </div>
                        <div className="text-neutral-400 text-[10px]">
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
