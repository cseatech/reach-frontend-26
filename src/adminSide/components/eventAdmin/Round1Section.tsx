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
        <div className="space-y-6 pt-6 border-t border-cyan-500/20">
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
                    <Users className="w-4 h-4 text-cyan-400 shrink-0" />
                    <h4 className="font-outfit text-sm font-bold text-cyan-300 group-hover:text-cyan-200 uppercase tracking-wider">
                        ROUND 1 (R1) PARTICIPANTS
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
                        {Object.keys(teamsMap).length} TEAMS • {participants.length} PARTICIPANTS
                    </span>
                    <ChevronDown
                        className={`w-4 h-4 text-cyan-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                    />
                </button>

                <button
                    type="button"
                    onClick={sortByMarks}
                    className="px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-amber-950/60 border border-amber-500/40 text-amber-300 hover:bg-amber-900/60 hover:border-amber-400 hover:text-white shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.35)]"
                    title="Sort teams by marks (descending)"
                >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    <span>SORT BY MARKS</span>
                </button>
            </div>

            {expanded && (
                <div id="round-1-participants" className="space-y-6">
                    {/* Search section with QR scan on CSEA field */}
                    <div className="bg-cyan-950/40 p-4 rounded-2xl border border-cyan-500/30 space-y-3 overflow-hidden">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-xs font-outfit font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                                <Filter className="w-4 h-4 text-cyan-400 shrink-0" />
                                <span className="hidden sm:inline">
                                    SEARCH PARTICIPANTS (CSEA CODE ➤ ROLL NO ➤ NAME ➤ TEAM NO)
                                </span>
                                <span className="sm:hidden">SEARCH PARTICIPANTS</span>
                            </span>
                            {(searchCseaQuery || searchRollQuery || searchNameQuery || searchTeamQuery) && (
                                <button
                                    onClick={clearSearches}
                                    className="text-[11px] font-mono text-cyan-400 hover:text-white underline cursor-pointer"
                                >
                                    CLEAR FILTERS
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* CSEA Code + optional QR button */}
                            <div className="flex items-center gap-2 min-w-0">
                                <div className="relative flex-1 min-w-0">
                                    <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                    <input
                                        type="text"
                                        value={searchCseaQuery}
                                        onChange={(e) => setSearchCseaQuery(e.target.value)}
                                        placeholder="Search CSEA Code (e.g. AB0000)..."
                                        className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                    />
                                </div>
                                {isMobile && (
                                    <button
                                        type="button"
                                        onClick={() => setScannerOpen(true)}
                                        title="Scan QR Code"
                                        className="shrink-0 p-2 rounded-xl bg-cyan-900/60 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-800 hover:text-white transition-all cursor-pointer"
                                    >
                                        <QrCode className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {/* Roll No */}
                            <div className="relative min-w-0">
                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                <input
                                    type="text"
                                    value={searchRollQuery}
                                    onChange={(e) => setSearchRollQuery(e.target.value)}
                                    placeholder="Search Roll No / Reg No..."
                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                />
                            </div>

                            {/* Name */}
                            <div className="relative min-w-0">
                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                <input
                                    type="text"
                                    value={searchNameQuery}
                                    onChange={(e) => setSearchNameQuery(e.target.value)}
                                    placeholder="Search Student Name..."
                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                />
                            </div>

                            {/* Team Number */}
                            <div className="relative min-w-0">
                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                <input
                                    type="text"
                                    value={searchTeamQuery}
                                    onChange={(e) => setSearchTeamQuery(e.target.value)}
                                    placeholder="Search Team Number (e.g. 1, 101)..."
                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Roster cards */}
                    {rosterLoading ? (
                        <div className="py-12 text-center text-cyan-400 font-mono text-xs">Loading Roster...</div>
                    ) : filteredParticipants.length === 0 ? (
                        <div className="py-12 text-center text-slate-400 font-mono text-xs bg-cyan-950/40 rounded-2xl">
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
                                    return (
                                        <div
                                            key={tNo}
                                            className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/25 space-y-3"
                                        >
                                            <div className="border-b border-cyan-500/20 pb-2">
                                                {/* Mobile: 2-row. Desktop: single flex row */}
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-0">
                                                    {/* Row 1: Team No + badge (mobile right-end only) */}
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="font-mono text-xs font-bold text-cyan-300">
                                                            TEAM #{tNo}
                                                        </span>
                                                        {r2TeamNos.has(tNoNum) && (
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 border border-amber-400/50 text-amber-300">
                                                                IN R2
                                                            </span>
                                                        )}
                                                        {/* Badge: mobile only, pushed to the far right of row 1 */}
                                                        {currentMark !== undefined && currentMark !== null && (
                                                            <span className="ml-auto sm:hidden px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                                {currentMark} pts
                                                            </span>
                                                        )}
                                                    </div>
                                                    {/* Row 2 (mobile) / right side (desktop): action buttons */}
                                                    <div className="flex items-center justify-between sm:justify-start gap-3">
                                                        {/* Badge: desktop only, beside the edit mark button */}
                                                        {currentMark !== undefined && currentMark !== null && (
                                                            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                                {currentMark} pts
                                                            </span>
                                                        )}
                                                        <button
                                                            onClick={() => openMarkModal(tNoNum)}
                                                            className="text-[11px] font-mono text-amber-400 hover:text-amber-200 flex items-center gap-1 cursor-pointer transition-colors"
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
                                                                    disabled={r2ActionTeamNo !== null}
                                                                    onClick={() => onRemoveR2Team?.(tNoNum)}
                                                                    className="text-[11px] font-mono text-amber-300 hover:text-amber-100 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                                    title={`Remove Team #${tNo} from Round 2`}
                                                                >
                                                                    <Award className="w-3.5 h-3.5" />
                                                                    <span>
                                                                        {r2ActionTeamNo === tNoNum ? 'UPDATING...' : 'REMOVE R2'}
                                                                    </span>
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    disabled={r2ActionTeamNo !== null}
                                                                    onClick={() => void handleAddR2Team(tNoNum)}
                                                                    className="text-[11px] font-mono text-emerald-400 hover:text-emerald-200 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                                    title={`Add Team #${tNo} to Round 2`}
                                                                >
                                                                    <Plus className="w-3.5 h-3.5" />
                                                                    <span>
                                                                        {r2ActionTeamNo === tNoNum ? 'ADDING...' : 'ADD TO R2'}
                                                                    </span>
                                                                </button>
                                                            ))}
                                                        <button
                                                            onClick={() => void handleRemoveTeam(tNo)}
                                                            className="text-[11px] font-mono text-rose-400 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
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
                                                        className="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/20 flex items-center justify-between text-xs font-mono"
                                                    >
                                                        <div>
                                                            <div className="font-bold text-white text-sm">{p.full_name}</div>
                                                            <div className="text-cyan-400 text-[11px]">
                                                                {p.csea_code} • {p.phone}
                                                            </div>
                                                            <div className="text-slate-400 text-[10px]">
                                                                {p.department} ({p.year}) • Roll: {p.register_number}
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => void handleRemoveParticipant(p.csea_code)}
                                                            className="p-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-400 hover:text-white cursor-pointer ml-2 transition-all shadow-[0_0_15px_rgba(244,63,94,0.5)] hover:shadow-[0_0_22px_rgba(244,63,94,0.9)] flex items-center justify-center"
                                                            title={`Remove ${p.csea_code}`}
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
