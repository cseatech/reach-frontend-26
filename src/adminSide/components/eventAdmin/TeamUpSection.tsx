import React from 'react';
import {
    Search,
    QrCode,
    CheckSquare,
    Square,
    UserPlus,
} from 'lucide-react';
import type { ParticipantUser } from '../../../services/eventsApi';

interface TeamUpSectionProps {
    maxTeamSize: number;
    candidateCseaInput: string;
    onCandidateCseaInputChange: (value: string) => void;
    onSearchStudent: (e: React.FormEvent) => void;
    candidateLoading: boolean;
    searchedCandidates: ParticipantUser[];
    selectedChecklistCodes: string[];
    onToggleChecklistCode: (cseaCode: string) => void;
    onTeamUp: () => void;
    teamUpLoading: boolean;
    isMobile: boolean;
    onOpenQrScanner: () => void;
}

export const TeamUpSection: React.FC<TeamUpSectionProps> = ({
    maxTeamSize,
    candidateCseaInput,
    onCandidateCseaInputChange,
    onSearchStudent,
    candidateLoading,
    searchedCandidates,
    selectedChecklistCodes,
    onToggleChecklistCode,
    onTeamUp,
    teamUpLoading,
    isMobile,
    onOpenQrScanner,
}) => {
    return (
        <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 space-y-3">
                <h4 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                    <Search className="w-4 h-4 text-cyan-400" />
                    <span className="hidden sm:inline">SEARCH NON-PARTICIPATED STUDENT BY CSEA CODE</span>
                    <span className="sm:hidden">SEARCH BY CSEA CODE</span>
                </h4>
                <form onSubmit={onSearchStudent} className="flex flex-col sm:flex-row gap-3">
                    <div className="flex items-center gap-2 flex-1">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3" />
                            <input
                                type="text"
                                value={candidateCseaInput}
                                onChange={(e) => onCandidateCseaInputChange(e.target.value)}
                                placeholder="e.g. AB0000"
                                className="w-full pl-10 pr-3.5 py-2.5 bg-[#020d20] border border-cyan-500/40 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-400 placeholder:text-slate-500"
                            />
                        </div>
                        {isMobile && (
                            <button
                                type="button"
                                onClick={onOpenQrScanner}
                                title="Scan QR Code"
                                className="shrink-0 p-2.5 rounded-xl bg-cyan-900/60 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-800 hover:text-white transition-all cursor-pointer"
                            >
                                <QrCode className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={candidateLoading || !candidateCseaInput.trim()}
                        className="btn-pill-glow px-6 py-2.5 rounded-xl text-xs font-outfit font-bold uppercase cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                        {candidateLoading ? 'SEARCHING...' : 'SEARCH & ADD TO CHECKLIST'}
                    </button>
                </form>
            </div>

            {/* Checklist */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h4 className="font-outfit text-xs font-bold text-slate-300 uppercase tracking-wider">
                        CHECKLIST ({searchedCandidates.length})
                    </h4>
                    <span className="text-xs font-mono text-cyan-400">
                        Selected: {selectedChecklistCodes.length} / Max allowed: {maxTeamSize}
                    </span>
                </div>

                {searchedCandidates.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 font-mono text-xs aquatic-card rounded-2xl">
                        Enter a student&apos;s CSEA Code above to find and add them to your team formation checklist.
                    </div>
                ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {searchedCandidates.map((c) => {
                            const isChecked = selectedChecklistCodes.includes(c.csea_code);
                            return (
                                <div
                                    key={c.csea_code}
                                    onClick={() => onToggleChecklistCode(c.csea_code)}
                                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-mono cursor-pointer transition-all ${
                                        isChecked
                                            ? 'bg-cyan-950 border-cyan-400 text-white shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                                            : 'bg-cyan-950/30 border-cyan-500/20 text-slate-300 hover:border-cyan-400/40'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        {isChecked ? (
                                            <CheckSquare className="w-5 h-5 text-cyan-400" />
                                        ) : (
                                            <Square className="w-5 h-5 text-slate-500" />
                                        )}
                                        <div>
                                            <span className="font-bold text-white">{c.full_name}</span>
                                            <span className="text-cyan-400 text-[11px] ml-2 font-mono">
                                                ({c.csea_code}) • Roll: {c.register_number}
                                            </span>
                                            <span className="text-slate-400 text-[10px] block">
                                                {c.department} • {c.college}
                                            </span>
                                        </div>
                                    </div>
                                    <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                            isChecked ? 'bg-cyan-400 text-black' : 'bg-slate-800 text-slate-400'
                                        }`}
                                    >
                                        {isChecked ? 'SELECTED' : 'UNCHECKED'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Team Up Button */}
            <div className="pt-4 border-t border-cyan-500/20 flex justify-end">
                <button
                    onClick={onTeamUp}
                    disabled={teamUpLoading || selectedChecklistCodes.length === 0}
                    className="btn-pill-glow px-8 py-3 rounded-full font-outfit font-extrabold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer shadow-[0_0_25px_rgba(0,240,255,0.4)] disabled:opacity-50"
                >
                    <UserPlus className="w-4 h-4 text-cyan-300" />
                    <span>
                        {teamUpLoading
                            ? 'CREATING TEAM...'
                            : `TEAM UP (${selectedChecklistCodes.length} SELECTED)`}
                    </span>
                </button>
            </div>
        </div>
    );
};
