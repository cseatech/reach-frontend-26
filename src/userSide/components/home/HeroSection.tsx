import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { CseaCloudLogo } from '../general/Logos';

interface HeroSectionProps {
  onOpenRegister?: () => void;
  onExploreMore?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenRegister, onExploreMore }) => {
  const handleExploreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onExploreMore) {
      onExploreMore();
    } else {
      const el = document.getElementById('about');
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  };

  return (
    <section id="hero" className="relative min-h-screen pt-16 pb-4 flex flex-col justify-center items-center font-inter overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 text-center relative z-10 flex flex-col items-center -mt-16 sm:mt-0">
        {/* CSEA Logo */}
        <div className="flex items-center justify-center mb-8 filter drop-shadow-[0_0_25px_rgba(0,240,255,0.5)]">
          <CseaCloudLogo className="h-20 sm:h-28" />
        </div>

        {/* Presenter Subtitle */}
        <p className="text-xs sm:text-sm font-inter tracking-[0.35em] text-cyan-300 uppercase mb-3 font-semibold">
          CSEA-CEG PRESENTS
        </p>

        {/* Main Title: S Y N C */}
        <h1 className="font-outfit text-6xl sm:text-8xl lg:text-9xl font-black tracking-[0.2em] text-white leading-none my-2 pl-[0.2em] aquatic-glow-text">
          SYNC
        </h1>

        {/* Tagline: CONNECT • CREATE • COLLABORATE */}
        <p className="font-outfit text-xs sm:text-base lg:text-lg tracking-[0.25em] text-cyan-200/90 font-medium uppercase my-6 pl-[0.25em]">
          CONNECT &nbsp;•&nbsp; CREATE &nbsp;•&nbsp; COLLABORATE
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col items-center gap-4 mt-4">
          {onOpenRegister && (
            <button
              onClick={onOpenRegister}
              className="btn-pill-glow px-9 py-3.5 rounded-full font-outfit font-bold text-xs sm:text-sm tracking-[0.18em] uppercase flex items-center gap-3 cursor-pointer shadow-[0_0_35px_rgba(0,240,255,0.5)] hover:scale-105 transition-transform"
            >
              <span>REGISTER NOW</span>
              <ArrowRight className="w-4 h-4 text-cyan-300" />
            </button>
          )}

          <a
            href="#about"
            onClick={handleExploreClick}
            className="text-xs font-inter tracking-widest text-cyan-400/90 hover:text-white uppercase flex items-center gap-1.5 transition-colors mt-2 font-medium cursor-pointer"
          >
            <span>EXPLORE MORE</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-cyan-400" />
          </a>
        </div>
      </div>
    </section>
  );
};
