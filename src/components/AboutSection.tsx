import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';

interface AboutSectionProps {
  onExploreEvents?: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onExploreEvents }) => {
  return (
    <section id="about" className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-jakarta">
      {/* About CSEA & About SYNC (Matching reference image layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch mb-20">
        {/* Left Side: About CSEA */}
        <div className="lg:col-span-5 relative">
          <div className="relative h-full p-8 rounded-3xl aquatic-card border border-cyan-500/20 overflow-hidden">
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
              {SYNC_DATA.title}
            </h2>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 font-light">
              {SYNC_DATA.aboutCSEA}
            </p>

            <button
              onClick={onExploreEvents}
              className="btn-pill-outline px-6 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer w-fit"
            >
              <span>EXPLORE EVENTS</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Side: About SYNC */}
        <div className="lg:col-span-7">
          <div className="h-full p-8 rounded-3xl aquatic-card border border-cyan-500/25">
            <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
              ABOUT SYNC
            </p>
            <h3 className="font-jakarta text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-4">
              {SYNC_DATA.dates}
            </h3>
            {SYNC_DATA.aboutSYNC.split('\n\n').map((para, idx) => (
              <p key={idx} className="text-slate-300 text-sm leading-relaxed mb-4 font-light last:mb-0">
                {para}
              </p>
            ))}
          </div>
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
