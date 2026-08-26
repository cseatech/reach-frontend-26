import React from 'react';
import { Users, Calendar, Trophy, Code, ArrowRight } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const stats = [
    { label: 'Members', value: '500+', icon: <Users className="w-6 h-6 text-cyan-400" /> },
    { label: 'Events', value: '25+', icon: <Calendar className="w-6 h-6 text-cyan-400" /> },
    { label: 'Competitions', value: '15+', icon: <Trophy className="w-6 h-6 text-cyan-400" /> },
    { label: 'Possibilities', value: '∞', icon: <Code className="w-6 h-6 text-cyan-400" /> },
  ];

  return (
    <section id="about" className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-jakarta">
      {/* About CSEA Content & Stat Cards (Matching reference image) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
        {/* Left Side: Diver graphic + Description */}
        <div className="lg:col-span-5 relative">
          {/* Subtle Diver Silhouette Graphic Background */}
          <div className="relative p-8 rounded-3xl aquatic-card border border-cyan-500/20 overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none translate-x-6 translate-y-6">
              <img
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&q=80"
                alt="Underwater Diver"
                className="w-48 h-48 object-cover rounded-full filter contrast-200"
              />
            </div>

            <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
              ABOUT CSEA
            </p>

            <h2 className="font-jakarta text-3xl sm:text-4xl font-extrabold text-white leading-tight mb-4">
              Redefining Tech.<br />Inspiring Innovation.
            </h2>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 font-light">
              The Computer Science and Engineering Association of CEG fosters a culture of learning, innovation and collaboration. We bring ideas to life.
            </p>

            <button className="btn-pill-outline px-6 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer">
              <span>KNOW MORE</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Side: 4 Stat Cards in a row (Matching reference image) */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((st) => (
            <div
              key={st.label}
              className="aquatic-card p-6 rounded-2xl border border-cyan-500/25 aquatic-card-hover text-center flex flex-col items-center justify-between min-h-[160px]"
            >
              <div className="p-3 rounded-xl bg-cyan-950/80 border border-cyan-500/30 mb-3">
                {st.icon}
              </div>

              <span className="font-jakarta text-3xl font-extrabold text-white aquatic-glow-text mb-1">
                {st.value}
              </span>

              <span className="text-[11px] font-medium text-slate-300">
                {st.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Waveform Audio Line & Pulse Sonar Indicator (Matching reference image) */}
      <div className="relative py-8 flex items-center justify-center">
        {/* Horizontal Line */}
        <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
        
        {/* Pulsing Sonar Center Indicator */}
        <div className="relative z-10 w-10 h-10 rounded-full aquatic-card border border-cyan-400 flex items-center justify-center shadow-[0_0_20px_#00f0ff]">
          <span className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
        </div>
      </div>
    </section>
  );
};
