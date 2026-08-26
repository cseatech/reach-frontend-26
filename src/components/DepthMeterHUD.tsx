import React, { useState, useEffect } from 'react';
import { Compass } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';

export const DepthMeterHUD: React.FC = () => {
  const [depth, setDepth] = useState(0);
  const [activeZoneIndex, setActiveZoneIndex] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight <= 0) return;
      
      const currentScroll = window.scrollY;
      const scrollRatio = Math.min(1, Math.max(0, currentScroll / scrollHeight));
      
      // Calculate depth from 0m to 10994m (Challenger Deep)
      const calculatedDepth = Math.floor(scrollRatio * 10994);
      setDepth(calculatedDepth);

      if (calculatedDepth < 500) setActiveZoneIndex(0);
      else if (calculatedDepth < 2000) setActiveZoneIndex(1);
      else if (calculatedDepth < 5000) setActiveZoneIndex(2);
      else if (calculatedDepth < 8500) setActiveZoneIndex(3);
      else setActiveZoneIndex(4);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const currentZone = SYNC_DATA.depthZones[activeZoneIndex];

  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-3 font-outfit">
      {/* Subaquatic Depth Meter Container */}
      <div className="aquatic-card p-3 rounded-2xl border border-cyan-500/30 flex flex-col items-center shadow-[0_0_30px_rgba(0,10,30,0.6)] backdrop-blur-xl">
        {/* Compass & Depth Meter Display */}
        <div className="flex items-center gap-2 px-2 py-1 bg-cyan-950/80 rounded-xl border border-cyan-400/40 text-cyan-300 text-xs font-mono mb-2">
          <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
          <span>DEPTH: <strong className="text-white text-sm">{depth}m</strong></span>
        </div>

        {/* Zone Badge Indicator */}
        <div className="text-[10px] font-mono tracking-wider text-cyan-300 uppercase bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-500/30 mb-3">
          {currentZone.zone}
        </div>

        {/* Vertical Depth Tracker Dots */}
        <div className="flex flex-col items-center gap-3 my-1">
          {SYNC_DATA.depthZones.map((z, idx) => {
            const isCurrent = idx === activeZoneIndex;
            const targetIds = ['hero', 'about', 'events', 'workshops', 'schedule'];
            return (
              <button
                key={z.zone}
                onClick={() => scrollToSection(targetIds[idx])}
                className="group relative flex items-center justify-center cursor-pointer focus:outline-none"
                title={`${z.zone} (${z.depth}) - Click to jump`}
              >
                {/* Outer Glow Ring for Active Zone */}
                {isCurrent && (
                  <span className="absolute w-6 h-6 rounded-full border border-cyan-400/70 animate-ping opacity-75" />
                )}

                {/* Zone Dot */}
                <div
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'bg-cyan-400 shadow-[0_0_12px_#00f0ff] scale-125'
                      : 'bg-slate-700 hover:bg-cyan-500/60'
                  }`}
                />

                {/* Tooltip Hover Label */}
                <div className="absolute right-8 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap bg-slate-900/90 text-cyan-200 px-3 py-1 rounded-lg border border-cyan-500/30 text-xs font-mono shadow-lg">
                  <p className="font-bold text-white">{z.zone}</p>
                  <p className="text-[10px] text-slate-400">{z.label} • {z.depth}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-2 text-[9px] font-mono text-slate-400 rotate-180 write-vertical tracking-widest uppercase opacity-70">
          HYDRO-HUD
        </div>
      </div>
    </div>
  );
};
