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
      <div className="p-4 sm:p-5 bg-[#0a0c0d] border border-[#2e2e2e] rounded-sm space-y-3">
        <h4 className="font-admin text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Search className="w-4 h-4 text-neutral-300" />
          <span className="hidden sm:inline">SEARCH NON-PARTICIPATED STUDENT BY CSEA CODE</span>
          <span className="sm:hidden">SEARCH BY CSEA CODE</span>
        </h4>
        <form onSubmit={onSearchStudent} className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={candidateCseaInput}
                onChange={(e) => onCandidateCseaInputChange(e.target.value)}
                placeholder="e.g. AB0000"
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#000000] border border-[#404040] rounded-sm text-xs font-admin text-white focus:outline-none focus:border-white placeholder:text-neutral-500"
              />
            </div>
            {isMobile && (
              <button
                type="button"
                onClick={onOpenQrScanner}
                title="Scan QR Code"
                className="shrink-0 min-h-11 min-w-11 inline-flex items-center justify-center p-2.5 bg-[#000000] border border-[#404040] rounded-sm text-neutral-200 hover:bg-white hover:border-white hover:text-black transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={candidateLoading || !candidateCseaInput.trim()}
            className="min-h-11 bg-white hover:bg-neutral-200 border border-white rounded-sm text-black px-6 py-2.5 text-xs font-admin font-bold uppercase tracking-wider cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
          >
            {candidateLoading ? 'SEARCHING...' : 'SEARCH & ADD TO CHECKLIST'}
          </button>
        </form>
      </div>

      {/* Checklist */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-admin text-xs font-bold text-neutral-300 uppercase tracking-wider">
            CHECKLIST ({searchedCandidates.length})
          </h4>
          <span className="text-xs font-admin text-neutral-400">
            Selected: <strong className="text-white">{selectedChecklistCodes.length}</strong> / Max allowed: {maxTeamSize}
          </span>
        </div>

        {searchedCandidates.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 font-admin text-xs bg-[#0f0f0f] border border-[#262626] rounded-sm">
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
                  className={`p-3.5 border rounded-sm flex items-center justify-between text-xs font-admin cursor-pointer transition-colors ${
                    isChecked
                      ? 'bg-[#1f1f1f] border-white text-white'
                      : 'bg-[#070809] border-[#2e2e2e] text-neutral-300 hover:border-neutral-500'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-white shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-neutral-500 shrink-0" />
                    )}
                    <div>
                      <span className="font-bold text-white">{c.full_name}</span>
                      <span className="text-neutral-300 text-[11px] ml-2 font-admin">
                        ({c.csea_code}) • Roll: {c.register_number}
                      </span>
                      <span className="text-neutral-400 text-[10px] block">
                        {c.department} • {c.college}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 border rounded-sm text-[10px] font-bold uppercase ${
                      isChecked
                        ? 'bg-white border-white text-black'
                        : 'bg-[#1c1c1c] border-[#333333] text-neutral-400'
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
      <div className="pt-4 border-t border-[#262626] flex justify-end">
        <button
          onClick={onTeamUp}
          disabled={teamUpLoading || selectedChecklistCodes.length === 0}
          className="min-h-11 bg-white hover:bg-neutral-200 border border-white rounded-sm text-black px-8 py-3 font-admin font-extrabold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors"
        >
          <UserPlus className="w-4 h-4" />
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
