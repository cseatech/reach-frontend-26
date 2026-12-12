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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="aquatic-card border border-amber-500/40 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-[0_0_40px_rgba(245,158,11,0.25)] space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-[10px] font-mono text-amber-400 uppercase tracking-widest">
                            TEAM #{teamNo}
                        </div>
                        <h3 className="font-outfit font-extrabold text-white text-lg uppercase tracking-tight">
                            Add / Edit Mark
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-cyan-900/60 cursor-pointer transition-all"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-mono text-slate-300 uppercase tracking-wider block">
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
                        className="w-full px-4 py-3 bg-[#020d20] border border-amber-500/40 rounded-xl text-sm font-mono text-white focus:border-amber-400 focus:outline-none placeholder:text-slate-500"
                    />
                </div>
                <div className="flex gap-3 pt-1">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 rounded-xl text-xs font-outfit font-bold uppercase text-slate-300 border border-cyan-500/30 hover:border-cyan-400 hover:text-white transition-all cursor-pointer"
                    >
                        CANCEL
                    </button>
                    <button
                        onClick={onSave}
                        disabled={markSaving || markInput.trim() === ''}
                        className="flex-1 px-4 py-2.5 rounded-xl text-xs font-outfit font-bold uppercase bg-amber-500 hover:bg-amber-400 text-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2"
                    >
                        <Star className="w-3.5 h-3.5" />
                        {markSaving ? 'SAVING...' : 'SAVE MARK'}
                    </button>
                </div>
            </div>
        </div>
    );
};
