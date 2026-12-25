import React, { useState } from 'react';
import {
  Users,
  ChevronDown,
  ArrowUpDown,
  Filter,
  Search,
  QrCode,
  Star,
  Award,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  addR2Team,
  removeEventParticipant,
  removeEventTeam,
  upsertTeamMarks,
} from '../../../services/eventsApi';
import type { ParticipantUser } from '../../../services/eventsApi';
import { groupParticipantsByTeam } from './eventAdminHelpers';
import { MarkModal } from './MarkModal';
import { QrScannerModal } from './QrScannerModal';

interface Round1SectionProps {
  eventId: number;
  participants: ParticipantUser[];
  r2TeamNos: Set<number>;
  winnerTeamNos?: Set<number>;
  teamMarks: Record<number, number | null>;
  rosterLoading: boolean;
  isMobile: boolean;
  onMarkSaved: (teamNo: number, marks: number) => void;
  onActionMessage: (message: { type: 'success' | 'error'; text: string } | null) => void;
  onReloadRoster: () => Promise<void>;
  // Optional Superadmin R2 controls
  r2ActionTeamNo?: number | string | null;
  onSetR2ActionTeamNo?: (teamNo: number | string | null) => void;
  onRefreshR2Participants?: (eventId: number | string) => Promise<void>;
  onRemoveR2Team?: (teamNo: number) => void;
}

export const Round1Section: React.FC<Round1SectionProps> = ({
  eventId,
  participants,
  r2TeamNos,
  winnerTeamNos,
  teamMarks,
  rosterLoading,
  isMobile,
  onMarkSaved,
  onActionMessage,
  onReloadRoster,
  r2ActionTeamNo = null,
  onSetR2ActionTeamNo,
  onRefreshR2Participants,
  onRemoveR2Team,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [searchCseaQuery, setSearchCseaQuery] = useState('');
  const [searchRollQuery, setSearchRollQuery] = useState('');
  const [searchNameQuery, setSearchNameQuery] = useState('');
  const [searchTeamQuery, setSearchTeamQuery] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [markModalTeamNo, setMarkModalTeamNo] = useState<number | null>(null);
  const [markInput, setMarkInput] = useState('');
  const [markSaving, setMarkSaving] = useState(false);
  const [sortState, setSortState] = useState<{
    participants: ParticipantUser[];
    teamOrder: number[];
  } | null>(null);
  const hasSuperAdminR2Controls = Boolean(onSetR2ActionTeamNo && onRefreshR2Participants && onRemoveR2Team);
  const cseaQuery = searchCseaQuery.trim().toLowerCase();
  const rollQuery = searchRollQuery.trim().toLowerCase();
  const nameQuery = searchNameQuery.trim().toLowerCase();
  const teamQuery = searchTeamQuery
    .trim()
    .toLowerCase()
    .replace(/^(team\s*#?\s*|#\s*)/i, '')
    .trim();

  const filteredParticipants = (() => {
    if (!cseaQuery && !rollQuery && !nameQuery && !teamQuery) return participants;

    const cseaMatches: ParticipantUser[] = [];
    const rollMatches: ParticipantUser[] = [];
    const nameMatches: ParticipantUser[] = [];
    const teamMatches: ParticipantUser[] = [];
    const seenCodes = new Set<string>();

    participants.forEach((participant) => {
      if (cseaQuery && participant.csea_code.toLowerCase().includes(cseaQuery)) {
        cseaMatches.push(participant);
        seenCodes.add(participant.csea_code);
      }
    });
    participants.forEach((participant) => {
      if (
        rollQuery &&
        !seenCodes.has(participant.csea_code) &&
        participant.register_number.toLowerCase().includes(rollQuery)
      ) {
        rollMatches.push(participant);
        seenCodes.add(participant.csea_code);
      }
    });
    participants.forEach((participant) => {
      if (
        nameQuery &&
        !seenCodes.has(participant.csea_code) &&
        participant.full_name.toLowerCase().includes(nameQuery)
      ) {
        nameMatches.push(participant);
        seenCodes.add(participant.csea_code);
      }
    });
    participants.forEach((participant) => {
      const teamNo = participant.team_no !== undefined && participant.team_no !== null
        ? String(participant.team_no)
        : '';
      if (teamQuery && !seenCodes.has(participant.csea_code) && teamNo.toLowerCase().includes(teamQuery)) {
        teamMatches.push(participant);
        seenCodes.add(participant.csea_code);
      }
    });
    return [...cseaMatches, ...rollMatches, ...nameMatches, ...teamMatches];
  })();

  const teamsMap = groupParticipantsByTeam(filteredParticipants);
  const sortedByMarks = sortState?.participants === participants;
  const teamOrder = sortedByMarks ? sortState.teamOrder : [];
  const clearSearches = () => {
    setSearchCseaQuery('');
    setSearchRollQuery('');
    setSearchNameQuery('');
    setSearchTeamQuery('');
  };
  const sortByMarks = () => {
    const sortedTeamNos = Object.keys(teamsMap).map(Number).sort((a, b) => {
      const markA = teamMarks[a] ?? -Infinity;
      const markB = teamMarks[b] ?? -Infinity;
      return markB - markA;
    });
    setSortState({ participants, teamOrder: sortedTeamNos });
  };
  const openMarkModal = (teamNo: number) => {
    setMarkModalTeamNo(teamNo);
    const existingMark = teamMarks[teamNo];
    setMarkInput(existingMark !== undefined && existingMark !== null ? String(existingMark) : '');
  };
  const closeMarkModal = () => {
    setMarkModalTeamNo(null);
    setMarkInput('');
  };
  const saveMark = async () => {
    if (markModalTeamNo === null) return;
    const parsedMarks = parseFloat(markInput);
    if (isNaN(parsedMarks)) {
      onActionMessage({ type: 'error', text: 'Please enter a valid number for marks.' });
      return;
    }
    setMarkSaving(true);
    try {
      const response = await upsertTeamMarks(eventId, markModalTeamNo, parsedMarks);
      if (response.success) {
        onMarkSaved(markModalTeamNo, parsedMarks);
        onActionMessage({
          type: 'success',
          text: `Marks for Team #${markModalTeamNo} updated to ${parsedMarks}.`,
        });
        closeMarkModal();
      }
    } catch (err: any) {
      onActionMessage({ type: 'error', text: err.message || 'Failed to save marks.' });
    } finally {
      setMarkSaving(false);
    }
  };
  const handleRemoveParticipant = async (cseaCode: string) => {
    const code = cseaCode.trim().toUpperCase();
    const participant = participants.find(
      (item) => item.csea_code.trim().toUpperCase() === code,
    );
    if (
      participant?.team_no !== undefined &&
      participant.team_no !== null &&
      r2TeamNos.has(Number(participant.team_no))
    ) {
      onActionMessage({
        type: 'error',
        text: `Team #${participant.team_no} is in Round 2 and cannot be deleted from Round 1.`,
      });
      return;
    }
    if (!window.confirm(`Are you sure you want to remove participant ${code}?`)) return;
    onActionMessage(null);
    try {
      const response = await removeEventParticipant(eventId, code);
      if (response.success) {
        await onReloadRoster();
        onActionMessage({
          type: 'success',
          text: response.message || `Participant ${code} removed.`,
        });
      } else {
        onActionMessage({
          type: 'error',
          text: response.message || 'Failed to remove participant.',
        });
      }
    } catch (err: any) {
      onActionMessage({ type: 'error', text: err.message || 'Error removing participant.' });
    }
  };
  const handleRemoveTeam = async (teamNo: string) => {
    if (r2TeamNos.has(Number(teamNo))) {
      onActionMessage({
        type: 'error',
        text: `Team #${teamNo} is in Round 2 and cannot be deleted from Round 1.`,
      });
      return;
    }
    if (!window.confirm(`Are you sure you want to remove entire Team #${teamNo}?`)) return;
    onActionMessage(null);
    try {
      const response = await removeEventTeam(eventId, teamNo);
      if (response.success) {
        await onReloadRoster();
        onActionMessage({
          type: 'success',
          text: response.message || `Team #${teamNo} removed.`,
        });
      } else {
        onActionMessage({
          type: 'error',
          text: response.message || 'Failed to remove team.',
        });
      }
    } catch (err: any) {
      onActionMessage({ type: 'error', text: err.message || 'Error removing team.' });
    }
  };
  const handleAddR2Team = async (teamNoInput: number) => {
    if (!onSetR2ActionTeamNo || !onRefreshR2Participants || r2ActionTeamNo !== null) return;
    const parsedTeamNo = Number(String(teamNoInput).trim());
    if (!Number.isInteger(parsedTeamNo) || parsedTeamNo <= 0) {
      onActionMessage({ type: 'error', text: 'Please enter a valid positive team number.' });
      return;
    }

    onSetR2ActionTeamNo(parsedTeamNo);
    onActionMessage(null);
    try {
      const response = await addR2Team(eventId, parsedTeamNo);
      if (response.success) {
        await onRefreshR2Participants(eventId);
        onActionMessage({
          type: 'success',
          text: response.message || `Team #${parsedTeamNo} added to Round 2.`,
        });
      } else {
        onActionMessage({
          type: 'error',
          text: response.message || 'Failed to add team to Round 2.',
        });
      }
    } catch (err: any) {
      onActionMessage({ type: 'error', text: err?.message || 'Error adding team to Round 2.' });
    } finally {
      onSetR2ActionTeamNo(null);
    }
  };

  return (
    <div className="space-y-6 pt-6 border-t border-[#262626]">
      <MarkModal
        teamNo={markModalTeamNo}
        markInput={markInput}
        onMarkInputChange={setMarkInput}
        markSaving={markSaving}
        onClose={closeMarkModal}
        onSave={() => void saveMark()}
      />
      {scannerOpen && (
        <QrScannerModal
          onScan={(code) => {
            setSearchCseaQuery(code);
            setScannerOpen(false);
          }}
          onClose={() => setScannerOpen(false)}
        />
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((previous) => !previous)}
          className="flex items-center gap-2 text-left cursor-pointer group"
          aria-expanded={expanded}
          aria-controls="round-1-participants"
        >
          <Users className="w-4 h-4 text-white shrink-0" />
          <h4 className="font-admin text-sm font-bold text-white group-hover:text-neutral-300 uppercase tracking-wider">
            ROUND 1 (R1) PARTICIPANTS
          </h4>
          <span className="px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-[#1c1c1c] border border-[#404040] text-neutral-200">
            {Object.keys(teamsMap).length} TEAMS • {participants.length} PARTICIPANTS
          </span>
          <ChevronDown
            className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        <button
          type="button"
          onClick={sortByMarks}
          className="min-h-11 px-4 py-2 rounded-sm text-xs font-admin font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 bg-[#000000] border border-[#404040] text-neutral-100 hover:bg-white hover:border-white hover:text-black"
          title="Sort teams by marks (descending)"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>SORT BY MARKS</span>
        </button>
      </div>

      {expanded && (
        <div id="round-1-participants" className="space-y-6">
          {/* Search section with QR scan on CSEA field */}
          <div className="bg-[#060708] p-4 border border-[#2e2e2e] rounded-sm space-y-3 overflow-hidden">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-admin font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-neutral-300 shrink-0" />
                <span className="hidden sm:inline">
                  SEARCH PARTICIPANTS (CSEA CODE ➤ ROLL NO ➤ NAME ➤ TEAM NO)
                </span>
                <span className="sm:hidden">SEARCH PARTICIPANTS</span>
              </span>
              {(searchCseaQuery || searchRollQuery || searchNameQuery || searchTeamQuery) && (
                <button
                  onClick={clearSearches}
                  className="text-[11px] font-admin text-neutral-300 hover:text-white underline cursor-pointer"
                >
                  CLEAR FILTERS
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* CSEA Code + optional QR button */}
              <div className="flex items-center gap-2 min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchCseaQuery}
                    onChange={(e) => setSearchCseaQuery(e.target.value)}
                    placeholder="Search CSEA Code (e.g. AB0000)..."
                    className="w-full pl-9 pr-3 py-2.5 bg-[#000000] border border-[#404040] rounded-sm text-xs font-admin text-white focus:border-white focus:outline-none placeholder:text-neutral-500 min-w-0"
                  />
                </div>
                {isMobile && (
                  <button
                    type="button"
                    onClick={() => setScannerOpen(true)}
                    title="Scan QR Code"
                    className="shrink-0 min-h-11 min-w-11 inline-flex items-center justify-center p-2 bg-[#000000] border border-[#404040] rounded-sm text-neutral-200 hover:bg-white hover:border-white hover:text-black transition-colors cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Roll No */}
              <div className="relative min-w-0">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchRollQuery}
                  onChange={(e) => setSearchRollQuery(e.target.value)}
                  placeholder="Search Roll No / Reg No..."
                  className="w-full pl-9 pr-3 py-2.5 bg-[#000000] border border-[#404040] rounded-sm text-xs font-admin text-white focus:border-white focus:outline-none placeholder:text-neutral-500 min-w-0"
                />
              </div>

              {/* Name */}
              <div className="relative min-w-0">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchNameQuery}
                  onChange={(e) => setSearchNameQuery(e.target.value)}
                  placeholder="Search Student Name..."
                  className="w-full pl-9 pr-3 py-2.5 bg-[#000000] border border-[#404040] rounded-sm text-xs font-admin text-white focus:border-white focus:outline-none placeholder:text-neutral-500 min-w-0"
                />
              </div>

              {/* Team Number */}
              <div className="relative min-w-0">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchTeamQuery}
                  onChange={(e) => setSearchTeamQuery(e.target.value)}
                  placeholder="Search Team Number (e.g. 1, 101)..."
                  className="w-full pl-9 pr-3 py-2.5 bg-[#000000] border border-[#404040] rounded-sm text-xs font-admin text-white focus:border-white focus:outline-none placeholder:text-neutral-500 min-w-0"
                />
              </div>
            </div>
          </div>

          {/* Roster cards */}
          {rosterLoading ? (
            <div className="py-12 text-center text-neutral-400 font-admin text-xs">Loading Roster...</div>
          ) : filteredParticipants.length === 0 ? (
            <div className="py-12 text-center text-neutral-400 font-admin text-xs bg-[#0a0a0a] border border-[#262626] rounded-sm">
              No participants found matching your filters.
            </div>
          ) : (
            <div className="space-y-4">
              {(sortedByMarks ? teamOrder : Object.keys(teamsMap).map(Number))
                .filter((tNo) => teamsMap[tNo] && teamsMap[tNo].length > 0)
                .map((tNoNum) => {
                  const tNo = String(tNoNum);
                  const teamMembers = teamsMap[tNoNum];
                  if (!teamMembers || teamMembers.length === 0) return null;
                  const currentMark = teamMarks[tNoNum];
                  const teamInR2 = r2TeamNos.has(tNoNum);
                  const teamIsWinner = winnerTeamNos?.has(tNoNum) ?? false;
                  return (
                    <div
                      key={tNo}
                      className="p-4 bg-[#131313] border border-[#2e2e2e] rounded-sm space-y-3"
                    >
                      <div className="border-b border-[#2e2e2e] pb-2">
                        {/* Mobile: 2-row. Desktop: single flex row */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                          {/* Row 1: Team No + badge (mobile right-end only) */}
                          <div className="flex items-center gap-2.5">
                            <span className="font-admin text-xs font-bold text-white">
                              TEAM #{tNo}
                            </span>
                            {teamInR2 && (
                              <span className="px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-violet-600 border border-violet-400 text-white uppercase">
                                IN R2
                              </span>
                            )}
                            {/* Badge: mobile only, pushed to the far right of row 1 */}
                            {currentMark !== undefined && currentMark !== null && (
                              <span className="ml-auto sm:hidden px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-[#0a0a0a] border border-neutral-500 text-neutral-200">
                                {currentMark} pts
                              </span>
                            )}
                          </div>
                          {/* Row 2 (mobile) / right side (desktop): action buttons */}
                          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3">
                            {/* Badge: desktop only, beside the edit mark button */}
                            {currentMark !== undefined && currentMark !== null && (
                              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-sm text-[10px] font-admin font-bold bg-[#0a0a0a] border border-neutral-500 text-neutral-200">
                                {currentMark} pts
                              </span>
                            )}
                            <button
                              onClick={() => openMarkModal(tNoNum)}
                              className="text-[11px] font-admin text-neutral-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                              title={`Add or edit mark for Team #${tNo}`}
                            >
                              <Star className="w-3.5 h-3.5" />
                              {currentMark !== undefined && currentMark !== null
                                ? 'EDIT MARK'
                                : 'ADD MARK'}
                            </button>
                            {hasSuperAdminR2Controls &&
                              (r2TeamNos.has(tNoNum) ? (
                                <button
                                  type="button"
                                  disabled={r2ActionTeamNo !== null || teamIsWinner}
                                  onClick={() => onRemoveR2Team?.(tNoNum)}
                                  className={`text-[11px] font-admin flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors ${
                                    teamIsWinner
                                      ? 'disabled:text-amber-400/70'
                                      : 'text-red-400 hover:text-red-300 disabled:text-neutral-600'
                                  }`}
                                  title={
                                    teamIsWinner
                                      ? `Team #${tNo} is in Winners and cannot be removed from Round 2`
                                      : `Remove Team #${tNo} from Round 2`
                                  }
                                >
                                  <Award className="w-3.5 h-3.5" />
                                  <span>
                                    {r2ActionTeamNo === tNoNum
                                      ? 'UPDATING...'
                                      : teamIsWinner
                                        ? 'WINNER • CANNOT REMOVE'
                                        : 'REMOVE R2'}
                                  </span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={r2ActionTeamNo !== null}
                                  onClick={() => void handleAddR2Team(tNoNum)}
                                  className="text-[11px] font-admin font-bold text-violet-300 hover:text-violet-200 flex items-center gap-1 cursor-pointer disabled:text-neutral-600 disabled:cursor-not-allowed transition-colors"
                                  title={`Add Team #${tNo} to Round 2`}
                                >
                                  <Plus className="w-3.5 h-3.5 text-violet-400" />
                                  <span>
                                    {r2ActionTeamNo === tNoNum ? 'ADDING...' : 'ADD TO R2'}
                                  </span>
                                </button>
                              ))}
                            <button
                              type="button"
                              disabled={teamInR2}
                              onClick={() => void handleRemoveTeam(tNo)}
                              title={
                                teamInR2
                                  ? `Team #${tNo} is in Round 2 and cannot be deleted from Round 1`
                                  : `Remove Team #${tNo}`
                              }
                              className="text-[11px] font-admin text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer disabled:text-neutral-600 disabled:cursor-not-allowed transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remove Team #{tNo}
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {teamMembers.map((p) => (
                          <div
                            key={p.csea_code}
                            className="p-3 bg-[#080808] border border-[#262626] rounded-sm flex items-center justify-between text-xs font-admin"
                          >
                            <div>
                              <div className="font-bold text-white text-sm">{p.full_name}</div>
                              <div className="text-neutral-300 text-[11px]">
                                {p.csea_code} • {p.phone}
                              </div>
                              <div className="text-neutral-400 text-[10px]">
                                {p.department} ({p.year}) • Roll: {p.register_number}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={
                                p.team_no !== undefined &&
                                p.team_no !== null &&
                                r2TeamNos.has(Number(p.team_no))
                              }
                              onClick={() => void handleRemoveParticipant(p.csea_code)}
                              className="min-h-11 min-w-11 p-2 rounded-sm bg-red-950/30 hover:bg-red-600 border border-red-500/50 hover:border-red-400 text-red-300 hover:text-white cursor-pointer ml-2 transition-colors flex items-center justify-center disabled:bg-[#0a0a0a] disabled:border-[#262626] disabled:text-neutral-600 disabled:cursor-not-allowed"
                              title={
                                p.team_no !== undefined &&
                                p.team_no !== null &&
                                r2TeamNos.has(Number(p.team_no))
                                  ? `Team #${p.team_no} is in Round 2 and cannot be deleted from Round 1`
                                  : `Remove ${p.csea_code}`
                              }
                            >
                              <X className="w-4 h-4 stroke-3" />
                            </button>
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
