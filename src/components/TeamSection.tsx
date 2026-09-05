import React from 'react';
import { Anchor } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';

export const TeamSection: React.FC = () => {
  return (
    <section id="team" className="relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-outfit">
      {/* Zone Indicator */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full zone-badge-abyss text-xs font-mono shadow-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>HADAL DEEP TRENCH • CSEA SUBMARINE CREW</span>
        </div>
      </div>

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="font-syne text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          THE <span className="text-cyan-400">ORGANIZING CREW</span>
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-600 mx-auto my-4 rounded-full" />
        <p className="text-slate-300 text-base sm:text-lg">
          Meet the faculty mentors & CSEA office bearers driving SYNC 2026 at College of Engineering Guindy.
        </p>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SYNC_DATA.team.map((member) => (
          <div
            key={member.name}
            className="aquatic-card p-6 rounded-3xl border border-cyan-500/20 aquatic-card-hover text-center flex flex-col items-center group"
          >
            {/* Avatar Container with Subaquatic Glow Frame */}
            <div className="relative w-24 h-24 rounded-full p-1 bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-600 mb-4 shadow-[0_0_20px_rgba(0,240,255,0.3)] group-hover:scale-105 transition-transform">
              <img
                src={member.avatarUrl}
                alt={member.name}
                className="w-full h-full object-cover rounded-full bg-slate-900"
              />
              <span className="absolute bottom-0 right-0 p-1.5 rounded-full bg-cyan-950 border border-cyan-400 text-cyan-300 text-[10px] font-mono shadow">
                <Anchor className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Rank Call-sign Badge */}
            <span className="text-[10px] font-mono text-cyan-300 uppercase px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 mb-2 font-bold">
              {member.callsign}
            </span>

            {/* Name */}
            <h3 className="font-syne text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
              {member.name}
            </h3>

            {/* Role */}
            <p className="text-xs font-mono text-cyan-400 font-semibold mt-0.5">
              {member.role}
            </p>

            <p className="text-[11px] text-slate-400 font-mono mt-1">
              {member.subRole} • {member.year}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
