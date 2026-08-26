import React, { useState } from 'react';
import { Code, Bug, Box, Swords, FileText, ArrowRight, X, Calendar } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';
import type { EventItem } from '../data/syncData';

interface EventsSectionProps {
  onSelectEventForRegister: (eventId: string) => void;
}

export const EventsSection: React.FC<EventsSectionProps> = ({ onSelectEventForRegister }) => {
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Exact 5 Featured Events from reference image
  const featuredEvents = [
    {
      id: 'code-odyssey',
      name: 'CODEWAVE',
      category: 'Coding Competition',
      day: 'Day 1',
      icon: <Code className="w-8 h-8 text-cyan-400" />,
      glowColor: 'shadow-[0_0_25px_rgba(0,240,255,0.35)] border-cyan-400/40',
      data: SYNC_DATA.events.find(e => e.id === 'code-odyssey') || SYNC_DATA.events[0]
    },
    {
      id: 'bug-hunt',
      name: 'DEBUGATHON',
      category: 'Debugging Challenge',
      day: 'Day 2',
      icon: <Bug className="w-8 h-8 text-teal-400" />,
      glowColor: 'shadow-[0_0_25px_rgba(45,212,191,0.35)] border-teal-400/40',
      data: SYNC_DATA.events.find(e => e.id === 'bug-hunt') || SYNC_DATA.events[3]
    },
    {
      id: 'ui-matrix',
      name: 'TECHNEXUS',
      category: 'Technical Symposium',
      day: 'Day 2',
      icon: <Box className="w-8 h-8 text-purple-400" />,
      glowColor: 'shadow-[0_0_25px_rgba(168,85,247,0.35)] border-purple-400/40',
      data: SYNC_DATA.events.find(e => e.id === 'ui-matrix') || SYNC_DATA.events[1]
    },
    {
      id: 'game-o-mania',
      name: 'BYTE BATTLE',
      category: 'Gaming Tournament',
      day: 'Day 3',
      icon: <Swords className="w-8 h-8 text-cyan-400" />,
      glowColor: 'shadow-[0_0_25px_rgba(0,240,255,0.35)] border-cyan-400/40',
      data: SYNC_DATA.events.find(e => e.id === 'game-o-mania') || SYNC_DATA.events[6]
    },
    {
      id: 'novus-paper-presentation',
      name: 'PAPER PRESENTATION',
      category: 'Research & Ideas',
      day: 'Day 3',
      icon: <FileText className="w-8 h-8 text-indigo-400" />,
      glowColor: 'shadow-[0_0_25px_rgba(129,140,248,0.35)] border-indigo-400/40',
      data: SYNC_DATA.events[0]
    }
  ];

  return (
    <section id="events" className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter">
      {/* Header (Matching reference image) */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
          OUR EVENTS
        </p>
        <h2 className="font-outfit text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Experience. Learn. Compete.
        </h2>
      </div>

      {/* 5 Event Cards Grid in a Row (Matching reference image) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
        {featuredEvents.map((ev) => (
          <div
            key={ev.name}
            onClick={() => setSelectedEvent(ev.data)}
            className="aquatic-card p-6 rounded-2xl border aquatic-card-hover text-center flex flex-col items-center justify-between cursor-pointer group min-h-[260px]"
          >
            {/* Circular Glowing Icon Badge */}
            <div className={`p-5 rounded-2xl bg-cyan-950/80 border ${ev.glowColor} mb-6 group-hover:scale-110 transition-transform duration-300`}>
              {ev.icon}
            </div>

            {/* Title & Category */}
            <div>
              <h3 className="font-outfit text-base font-bold text-white group-hover:text-cyan-300 transition-colors uppercase tracking-wider mb-1">
                {ev.name}
              </h3>
              <p className="text-slate-400 text-xs font-light mb-3">
                {ev.category}
              </p>
            </div>

            {/* Day Badge */}
            <div className="flex items-center gap-1 text-[11px] font-mono text-slate-300 bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-500/20">
              <Calendar className="w-3 h-3 text-cyan-400" />
              <span>{ev.day}</span>
            </div>
          </div>
        ))}
      </div>

      {/* View All Events Pill Button (Matching reference image) */}
      <div className="flex justify-center">
        <button
          onClick={() => setSelectedEvent(SYNC_DATA.events[0])}
          className="btn-pill-outline px-8 py-3 rounded-full font-outfit font-bold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer"
        >
          <span>VIEW ALL EVENTS</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-inter">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/40 shadow-[0_0_50px_rgba(0,240,255,0.3)]">
            <button
              onClick={() => setSelectedEvent(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-outfit text-2xl font-extrabold text-white mb-2">
              {selectedEvent.title}
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 font-light">
              {selectedEvent.fullDesc}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 text-xs font-mono">
              <div className="bg-cyan-950/60 p-3 rounded-xl border border-cyan-500/20">
                <span className="text-slate-400 text-[10px] block">PRIZE POOL</span>
                <span className="text-cyan-300 font-bold text-sm">{selectedEvent.prizes}</span>
              </div>
              <div className="bg-cyan-950/60 p-3 rounded-xl border border-cyan-500/20">
                <span className="text-slate-400 text-[10px] block">TEAM SIZE</span>
                <span className="text-cyan-300 font-bold text-sm">{selectedEvent.teamSize}</span>
              </div>
              <div className="bg-cyan-950/60 p-3 rounded-xl border border-cyan-500/20 col-span-2 sm:col-span-1">
                <span className="text-slate-400 text-[10px] block">VENUE</span>
                <span className="text-cyan-300 font-bold text-xs truncate block">{selectedEvent.venue}</span>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-jakarta text-xs font-bold text-white uppercase tracking-wider mb-2">RULES & GUIDELINES</h4>
              <ul className="space-y-1 text-xs text-slate-300 list-disc pl-5 font-light">
                {selectedEvent.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>

            <div className="flex gap-4 pt-4 border-t border-cyan-500/20">
              <button
                onClick={() => {
                  const id = selectedEvent.id;
                  setSelectedEvent(null);
                  onSelectEventForRegister(id);
                }}
                className="flex-1 py-3 rounded-full btn-pill-glow font-jakarta font-bold text-xs tracking-wider uppercase cursor-pointer flex items-center justify-center gap-2"
              >
                <span>REGISTER FOR THIS EVENT</span>
                <ArrowRight className="w-4 h-4 text-cyan-300" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
