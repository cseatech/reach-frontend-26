import React, { useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';
import type { ScheduleItem } from '../data/syncData';

export const ScheduleSection: React.FC = () => {
  const [activeDay, setActiveDay] = useState<1 | 2>(1);

  const daySchedule = SYNC_DATA.schedule.filter((s) => s.day === activeDay);

  const getCategoryColor = (cat: ScheduleItem['category']) => {
    switch (cat) {
      case 'Tech': return 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40';
      case 'Non-Tech': return 'bg-purple-950/80 text-purple-300 border-purple-500/40';
      case 'Workshop': return 'bg-sky-950/80 text-sky-300 border-sky-500/40';
      case 'Flagship': return 'bg-teal-950/80 text-teal-300 border-teal-500/40';
      case 'Ceremony': return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
      default: return 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40';
    }
  };

  return (
    <section id="schedule" className="relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter">
      {/* Zone Badge */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full zone-badge-abyss text-xs font-mono shadow-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>HADALPELAGIC ZONE [6000M+] • TIMELINE</span>
        </div>
      </div>

      {/* Section Title at Top */}
      <div className="text-center max-w-3xl mx-auto mb-6">
        <h2 className="font-outfit text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
          SCHEDULE
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 mx-auto mt-4 rounded-full" />
      </div>

      {/* Sub-header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          HYDRO-TIMELINE <span className="text-cyan-400">OVERVIEW</span>
        </h3>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-600 mx-auto my-4 rounded-full" />
        <p className="text-slate-300 text-base sm:text-lg font-light text-justify">
          Plan your 2-day deep dive across events, workshops, hackathons, and ceremonies.
        </p>
      </div>

      {/* Day Selector Tabs */}
      <div className="flex justify-center gap-4 mb-12">
        <button
          onClick={() => setActiveDay(1)}
          className={`px-8 py-3.5 rounded-2xl font-outfit font-extrabold text-sm uppercase tracking-wider transition-all cursor-pointer ${
            activeDay === 1
              ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-black shadow-[0_0_30px_rgba(0,240,255,0.5)]'
              : 'aquatic-card text-slate-300 hover:text-white'
          }`}
        >
          DAY 1 • MARCH 27, 2026
        </button>

        <button
          onClick={() => setActiveDay(2)}
          className={`px-8 py-3.5 rounded-2xl font-outfit font-extrabold text-sm uppercase tracking-wider transition-all cursor-pointer ${
            activeDay === 2
              ? 'bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white shadow-[0_0_30px_rgba(168,85,247,0.5)]'
              : 'aquatic-card text-slate-300 hover:text-white'
          }`}
        >
          DAY 2 • MARCH 28, 2026
        </button>
      </div>

      {/* Schedule Timeline List */}
      <div className="max-w-4xl mx-auto space-y-4">
        {daySchedule.map((item, idx) => (
          <div
            key={idx}
            className="aquatic-card p-5 sm:p-6 rounded-3xl border border-cyan-500/20 aquatic-card-hover flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start sm:items-center gap-4">
              <div className="p-3 rounded-2xl bg-cyan-950/80 border border-cyan-500/30 font-mono text-xs text-cyan-300 flex-shrink-0">
                <Clock className="w-4 h-4 text-cyan-400 mb-1" />
                <span>{item.time}</span>
              </div>

              <div>
                <h3 className="font-syne text-lg font-bold text-white mb-1">
                  {item.title}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{item.venue}</span>
                  </span>
                  <span>• DEPTH: {item.depthZone}</span>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 self-start sm:self-center">
              <span
                className={`text-[10px] font-mono uppercase px-3 py-1 rounded-full border ${getCategoryColor(
                  item.category
                )}`}
              >
                {item.category}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
