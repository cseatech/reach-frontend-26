import React from 'react';
import { Terminal, FileText, CheckCircle2, ArrowRight } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';

interface FlagshipSectionProps {
  onOpenRegister: () => void;
}

export const FlagshipSection: React.FC<FlagshipSectionProps> = ({ onOpenRegister }) => {
  return (
    <section id="flagships" className="relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter">
      {/* Zone Indicator */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full zone-badge-abyss text-xs font-mono shadow-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>ABYSSOPELAGIC ZONE [3000M - 6000M] • FLAGSHIP ARENA</span>
        </div>
      </div>

      {/* Section Title at Top */}
      <div className="text-center max-w-3xl mx-auto mb-6">
        <h2 className="font-outfit text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
          FLAGSHIPS
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 mx-auto mt-4 rounded-full" />
      </div>

      {/* Sub-header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          NATIONAL <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-blue-400 bg-clip-text text-transparent">FLAGSHIP CONCLAVES</span>
        </h3>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 mx-auto my-4 rounded-full" />
        <p className="text-slate-300 text-base sm:text-lg text-justify">
          High-stakes technical battles designed for elite software builders and research scholars.
        </p>
      </div>

      {/* Flagships Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {SYNC_DATA.flagships.map((flag) => (
          <div
            key={flag.id}
            className="aquatic-card p-8 rounded-3xl border border-cyan-500/30 relative overflow-hidden flex flex-col justify-between group hover:border-cyan-400/60 transition-all duration-300 shadow-[0_0_40px_rgba(0,240,255,0.15)]"
          >
            {/* Background Subaquatic Cyan Radial Light */}
            <div className="absolute -right-20 -top-20 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div>
              {/* Badge & Icon */}
              <div className="flex items-center justify-between mb-4">
                <div className="p-3.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.3)]">
                  {flag.id === 'synchacks-2026' ? <Terminal className="w-7 h-7" /> : <FileText className="w-7 h-7" />}
                </div>

                <span className="text-xs font-mono uppercase px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-bold">
                  {flag.subtitle}
                </span>
              </div>

              {/* Title & Desc */}
              <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                {flag.title}
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 font-light">
                {flag.desc}
              </p>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-3 mb-6 font-mono text-xs">
                <div className="bg-cyan-950/40 p-3 rounded-2xl border border-cyan-500/20">
                  <span className="text-slate-400 text-[10px] block">PRIZE POOL</span>
                  <span className="text-cyan-300 font-bold text-sm">{flag.prizes}</span>
                </div>
                <div className="bg-cyan-950/40 p-3 rounded-2xl border border-cyan-500/20">
                  <span className="text-slate-400 text-[10px] block">TEAM FORMATION</span>
                  <span className="text-teal-300 font-bold text-sm">{flag.teamSize}</span>
                </div>
              </div>

              {/* Tracks */}
              <div className="mb-6">
                <h4 className="text-xs font-mono text-cyan-400 font-bold uppercase mb-2">HACKATHON / RESEARCH TRACKS:</h4>
                <div className="flex flex-wrap gap-2">
                  {flag.tracks.map((track) => (
                    <span
                      key={track}
                      className="text-[11px] font-mono text-slate-200 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-cyan-500/30"
                    >
                      • {track}
                    </span>
                  ))}
                </div>
              </div>

              {/* Perks */}
              <div className="mb-8">
                <h4 className="text-xs font-mono text-cyan-300 font-bold uppercase mb-2">INCLUDED PERKS:</h4>
                <ul className="space-y-1.5 text-xs text-slate-300 font-light">
                  {flag.perks.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action */}
            <button
              onClick={onOpenRegister}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 text-black font-outfit font-extrabold text-xs tracking-wider uppercase cursor-pointer hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all flex items-center justify-center gap-2"
            >
              <span>REGISTER FOR {flag.title.toUpperCase()}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

