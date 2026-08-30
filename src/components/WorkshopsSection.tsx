import React from 'react';
import { Calendar, MapPin, Award, UserCheck, ArrowRight } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';

interface WorkshopsSectionProps {
  onOpenRegister: () => void;
}

export const WorkshopsSection: React.FC<WorkshopsSectionProps> = ({ onOpenRegister }) => {
  return (
    <section id="workshops" className="relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter">
      {/* Zone Badge */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full zone-badge-abyss text-xs font-mono shadow-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>ABYSSOPELAGIC ZONE [3000M - 6000M] • WORKSHOPS</span>
        </div>
      </div>

      {/* Section Title at Top */}
      <div className="text-center max-w-3xl mx-auto mb-6">
        <h2 className="font-outfit text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
          WORKSHOPS
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 mx-auto mt-4 rounded-full" />
      </div>

      {/* Sub-header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          HANDS-ON <span className="text-cyan-400">SESSIONS</span>
        </h3>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-600 mx-auto my-4 rounded-full" />
        <p className="text-slate-300 text-base sm:text-lg font-light text-justify">
          Master next-generation tech skills led by CEG Alumni, Industry Leads, and Senior Researchers. Verified certificates included.
        </p>
      </div>

      {/* Workshops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {SYNC_DATA.workshops.map((ws) => (
          <div
            key={ws.id}
            className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/25 aquatic-card-hover flex flex-col justify-between group"
          >
            <div>
              {/* Badge & Zone */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-mono text-cyan-300 uppercase bg-cyan-950/80 px-3 py-1 rounded-full border border-cyan-500/40 font-bold">
                  {ws.badge}
                </span>

                <span className="text-xs font-mono text-slate-400">
                  {ws.fee}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-outfit text-xl sm:text-2xl font-extrabold text-white group-hover:text-cyan-300 transition-colors mb-3">
                {ws.title}
              </h3>

              {/* Instructor Badge */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-cyan-950/40 border border-cyan-500/20 mb-6">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-mono text-white font-bold block">{ws.instructor}</span>
                  <span className="text-[11px] text-slate-400 block">{ws.instructorRole}</span>
                </div>
              </div>

              {/* Timing & Venue */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-300 mb-6">
                <div className="flex items-center gap-1.5 bg-cyan-950/40 p-2.5 rounded-xl border border-cyan-500/20">
                  <Calendar className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span className="truncate">{ws.date}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-cyan-950/40 p-2.5 rounded-xl border border-cyan-500/20">
                  <MapPin className="w-4 h-4 text-purple-400 flex-shrink-0" />
                  <span className="truncate">{ws.venue}</span>
                </div>
              </div>

              {/* Topics Syllabus */}
              <div className="mb-6">
                <h4 className="text-xs font-mono text-cyan-300 font-bold uppercase mb-2">SYLLABUS & LAB MODULES:</h4>
                <ul className="space-y-1.5 text-xs text-slate-300 font-light">
                  {ws.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-0.5">▸</span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Perks */}
              <div className="mb-8">
                <h4 className="text-xs font-mono text-purple-300 font-bold uppercase mb-2">CERTIFICATION & PERKS:</h4>
                <div className="flex flex-wrap gap-2">
                  {ws.perks.map((perk) => (
                    <span
                      key={perk}
                      className="text-[11px] font-mono text-cyan-200 bg-purple-950/40 px-2.5 py-1 rounded-lg border border-purple-500/30 flex items-center gap-1"
                    >
                      <Award className="w-3 h-3 text-purple-400" />
                      <span>{perk}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Action */}
            <button
              onClick={onOpenRegister}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-600 text-black font-outfit font-extrabold text-xs tracking-wider uppercase cursor-pointer hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all flex items-center justify-center gap-2"
            >
              <span>REGISTER FOR WORKSHOP</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};
