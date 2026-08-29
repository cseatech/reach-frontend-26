import React from 'react';
import { Calendar, MapPin, Users, ArrowRight, Sparkles } from 'lucide-react';

interface EventHighlightsSectionProps {
  onExploreEvents: () => void;
}

export const EventHighlightsSection: React.FC<EventHighlightsSectionProps> = ({
  onExploreEvents,
}) => {
  const highlights = [
    {
      icon: <Calendar className="w-8 h-8 text-cyan-400" />,
      title: 'October 25-26, 2025',
      subtitle: 'Two days of immersive experiences',
    },
    {
      icon: <MapPin className="w-8 h-8 text-cyan-400" />,
      title: 'CEG, Anna University',
      subtitle: 'Guindy - Chennai, Tamil Nadu',
    },
    {
      icon: <Users className="w-8 h-8 text-cyan-400" />,
      title: '1500+ Attendees',
      subtitle: 'Industry experts, leaders & innovators',
    },
  ];

  return (
    <section id="event-highlights" className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter">
      {/* Cyan Ambient Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-80 bg-gradient-to-r from-cyan-500/10 via-blue-500/15 to-cyan-500/10 blur-3xl pointer-events-none -z-10 rounded-full" />

      {/* Header matching site style */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
          HIGHLIGHTS
        </p>
        <h2 className="font-outfit text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          EVENT HIGHLIGHTS
        </h2>
        {/* Cyan accent bar */}
        <div className="w-20 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto mt-4 rounded-full shadow-[0_0_12px_#00f0ff]" />
      </div>

      {/* 3 Highlight Cards matching aquatic glassmorphism theme */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-14">
        {highlights.map((item, idx) => (
          <div
            key={idx}
            className="aquatic-card p-8 sm:p-10 rounded-3xl border border-cyan-500/25 aquatic-card-hover flex flex-col items-center text-center group cursor-pointer"
          >
            {/* Circular Glowing Icon Badge matching site theme */}
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              {item.icon}
            </div>

            {/* Title */}
            <h3 className="font-outfit text-xl sm:text-2xl font-bold text-white mb-2 tracking-tight group-hover:text-cyan-300 transition-colors">
              {item.title}
            </h3>

            {/* Subtitle */}
            <p className="text-slate-300 text-xs sm:text-sm font-light leading-relaxed max-w-[250px]">
              {item.subtitle}
            </p>
          </div>
        ))}
      </div>

      {/* Explore Events Button in Bottom Section matching site button theme */}
      <div className="flex flex-col items-center justify-center">
        <button
          onClick={onExploreEvents}
          className="btn-pill-glow px-9 py-3.5 sm:px-11 sm:py-4 rounded-full font-outfit font-bold text-xs sm:text-sm tracking-wider uppercase flex items-center gap-3 cursor-pointer shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:scale-105 transition-all"
        >
          <Sparkles className="w-4 h-4 text-cyan-300" />
          <span>EXPLORE EVENTS</span>
          <ArrowRight className="w-4 h-4 text-cyan-300 group-hover:translate-x-1 transition-transform" />
        </button>
        <p className="text-slate-400 text-xs font-light mt-3 tracking-wider">
          Click to view full catalogue, rules, prize details & registration
        </p>
      </div>
    </section>
  );
};
