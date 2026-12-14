import React from 'react';
import { SYNC_DATA } from '../../data/syncData';

interface AboutSectionProps {
}

export const AboutSection: React.FC<AboutSectionProps> = () => {
  return (
    <section id="about" className="relative pt-4 lg:pt-8 pb-4 lg:pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-jakarta scroll-mt-24">
      {/* Section Title at Top */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="font-outfit text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
          ABOUT
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 mx-auto mt-4 rounded-full" />
      </div>

      {/* About SYNC & About CSEA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch mb-20">

        {/* Left Side: About SYNC */}
        <div className="lg:col-span-7">
          <div className="relative h-full p-8 rounded-3xl aquatic-card border border-cyan-500/25 flex flex-col justify-center overflow-hidden">

            {/* Decorative underwater background */}
            <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none translate-x-6 translate-y-6">
              <img
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&q=80"
                alt=""
                className="w-48 h-48 object-cover rounded-full filter contrast-200"
              />
            </div>

            <p className="text-base sm:text-lg font-bold tracking-widest text-cyan-400 uppercase mb-6 text-center relative z-10">
              ABOUT SYNC
            </p>

            <div className="relative z-10">
              {SYNC_DATA.aboutSYNC.split('\n\n').map((para, idx) => (
                <p
                  key={idx}
                  className="text-slate-300 text-sm sm:text-base leading-relaxed mb-4 font-light last:mb-0 text-justify"
                >
                  {para}
                </p>
              ))}
            </div>

          </div>
        </div>

        {/* Right Side: About CSEA */}
        <div className="lg:col-span-5 relative">
          <div className="relative h-full p-8 rounded-3xl aquatic-card border border-cyan-500/20 overflow-hidden flex flex-col justify-center">

            <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none translate-x-6 translate-y-6">
              <img
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&q=80"
                alt="Underwater Diver"
                className="w-48 h-48 object-cover rounded-full filter contrast-200"
              />
            </div>

            <p className="text-base sm:text-lg font-bold tracking-widest text-cyan-400 uppercase mb-4 text-center relative z-10">
              ABOUT CSEA
            </p>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6 font-light text-justify relative z-10">
              {SYNC_DATA.aboutCSEA}
            </p>

          </div>
        </div>

      </div>

      {/* Waveform Audio Line & Pulse Sonar Indicator */}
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