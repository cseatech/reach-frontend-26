import React from 'react';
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
import type { ParticipantUser } from '../../../services/eventsApi';

interface Round1SectionProps {
    participants: ParticipantUser[];
    filteredParticipants: ParticipantUser[];
    teamsMap: { [teamNo: number]: ParticipantUser[] };
    r2TeamNos: Set<number>;
    teamMarks: Record<number, number | null>;
    rosterLoading: boolean;
    expanded: boolean;
    onToggleExpand: () => void;
    sortedByMarks: boolean;
    teamOrder: number[];
    onSortByMarks: () => void;
    searchCseaQuery: string;
    onSearchCseaChange: (value: string) => void;
    searchRollQuery: string;
    onSearchRollChange: (value: string) => void;
    searchNameQuery: string;
    onSearchNameChange: (value: string) => void;
    searchTeamQuery: string;
    onSearchTeamChange: (value: string) => void;
    onClearSearches: () => void;
    isMobile: boolean;
    onOpenQrScanner: () => void;
    onOpenMarkModal: (teamNo: number) => void;
    onRemoveTeam: (teamNo: string) => void;
    onRemoveParticipant: (cseaCode: string) => void;
    // Optional Superadmin R2 controls
    r2ActionTeamNo?: number | string | null;
    onAddR2Team?: (teamNo: number) => void;
    onRemoveR2Team?: (teamNo: number) => void;
}

export const Round1Section: React.FC<Round1SectionProps> = ({
    participants,
    filteredParticipants,
    teamsMap,
    r2TeamNos,
    teamMarks,
    rosterLoading,
    expanded,
    onToggleExpand,
    sortedByMarks,
    teamOrder,
    onSortByMarks,
    searchCseaQuery,
    onSearchCseaChange,
    searchRollQuery,
    onSearchRollChange,
    searchNameQuery,
    onSearchNameChange,
    searchTeamQuery,
    onSearchTeamChange,
    onClearSearches,
    isMobile,
    onOpenQrScanner,
    onOpenMarkModal,
    onRemoveTeam,
    onRemoveParticipant,
    r2ActionTeamNo = null,
    onAddR2Team,
    onRemoveR2Team,
}) => {
    const hasSuperAdminR2Controls = Boolean(onAddR2Team && onRemoveR2Team);

    return (
        <div className="space-y-6 pt-6 border-t border-cyan-500/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={onToggleExpand}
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
                    onClick={onSortByMarks}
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
                                    onClick={onClearSearches}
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
                                        onChange={(e) => onSearchCseaChange(e.target.value)}
                                        placeholder="Search CSEA Code (e.g. AB0000)..."
                                        className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                    />
                                </div>
                                {isMobile && (
                                    <button
                                        type="button"
                                        onClick={onOpenQrScanner}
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
                                    onChange={(e) => onSearchRollChange(e.target.value)}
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
                                    onChange={(e) => onSearchNameChange(e.target.value)}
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
                                    onChange={(e) => onSearchTeamChange(e.target.value)}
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
                                                            onClick={() => onOpenMarkModal(tNoNum)}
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
                                                                    onClick={() => onAddR2Team?.(tNoNum)}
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
                                                            onClick={() => onRemoveTeam(tNo)}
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
                                                            onClick={() => onRemoveParticipant(p.csea_code)}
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
