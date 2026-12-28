import React from 'react';
import { X, Star } from 'lucide-react';

interface MarkModalProps {
  teamNo: number | null;
  markInput: string;
  onMarkInputChange: (value: string) => void;
  markSaving: boolean;
  onClose: () => void;
  onSave: () => void;
}

export const MarkModal: React.FC<MarkModalProps> = ({
  teamNo,
  markInput,
  onMarkInputChange,
  markSaving,
  onClose,
  onSave,
}) => {
  if (teamNo === null) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030403] p-4">
      <div className="bg-[#090909] border border-neutral-500 p-6 w-full max-w-sm space-y-5">
        <div className="flex items-center justify-between border-b border-[#262626] pb-3">
          <div>
            <div className="text-[10px] font-admin text-neutral-400 uppercase tracking-widest">
              TEAM #{teamNo}
            </div>
            <h3 className="font-admin font-extrabold text-white text-lg uppercase tracking-tight">
              Add / Edit Mark
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close mark modal"
            className="min-h-11 min-w-11 inline-flex items-center justify-center border border-red-500/40 bg-red-950/20 text-red-300 hover:border-red-400 hover:bg-red-600 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-admin text-neutral-300 uppercase tracking-wider block">
            Marks
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={markInput}
            onChange={(e) => onMarkInputChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSave()}
            placeholder="e.g. 85.50"
            autoFocus
            className="w-full px-4 py-3 bg-[#000000] border border-[#404040] text-sm font-admin text-white focus:border-white focus:outline-none placeholder:text-neutral-500"
          />
        </div>
        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 min-h-11 px-4 py-2.5 text-xs font-admin font-bold uppercase tracking-wider text-red-300 bg-red-950/20 border border-red-500/40 hover:border-red-400 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
          >
            CANCEL
          </button>
          <button
            onClick={onSave}
            disabled={markSaving || markInput.trim() === ''}
            className="flex-1 min-h-11 px-4 py-2.5 text-xs font-admin font-bold uppercase tracking-wider bg-white hover:bg-neutral-200 border border-white text-black transition-colors cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Star className="w-3.5 h-3.5" />
            {markSaving ? 'SAVING...' : 'SAVE MARK'}
          </button>
        </div>
      </div>
    </div>
  );
};
