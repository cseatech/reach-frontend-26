import React, { useState, useEffect } from 'react';
import { ChevronRight, Waves, Compass, Volume2, VolumeX, ShieldCheck, Activity, Cpu } from 'lucide-react';
import { CseaCloudLogo } from './Logos';
import { oceanAudio } from '../utils/audioSynth';

interface OpeningAnimationProps {
  onComplete: () => void;
}

export const OpeningAnimation: React.FC<OpeningAnimationProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [depthMeter, setDepthMeter] = useState(0);
  const [fading, setFading] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  const getTelemetryStage = (prog: number) => {
    if (prog < 20) return { stage: "01", label: "INITIALIZING HYDRO-SONAR RADAR MATRIX..." };
    if (prog < 42) return { stage: "02", label: "CALIBRATING DEEP SEA CAUSTICS & BEAMS..." };
    if (prog < 68) return { stage: "03", label: "SYNCHRONIZING BIOLUMINESCENT CORE..." };
    if (prog < 88) return { stage: "04", label: "LINKING ANNA UNIV CEG CYBER SYSTEM..." };
    return { stage: "05", label: "ABYSS TARGET DEPTH REACHED • 3850M" };
  };

  useEffect(() => {
    // Try auto-starting ambient sound if allowed
    try {
      if (!isAudioMuted) {
        oceanAudio.startOceanAmbient();
      }
    } catch {
      /* ignore audio autoplay policies */
    }

    // Immersive loading sequence (~4.8s total duration)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDepthMeter(3850);
          setTimeout(() => {
            setFading(true);
            setTimeout(onComplete, 600);
          }, 450);
          return 100;
        }

        let step = 1;
        if (prev < 15) step = 2;
        else if (prev >= 35 && prev < 60) step = 1;
        else if (prev >= 60 && prev < 85) step = 2;
        else step = 1;

        const next = Math.min(100, prev + step);
        setDepthMeter(Math.floor((next / 100) * 3850));
        return next;
      });
    }, 45);

    return () => {
      clearInterval(interval);
      try { oceanAudio.stopOceanAmbient(); } catch { /* ignore */ }
    };
  }, [onComplete, isAudioMuted]);

  const handleToggleAudio = () => {
    const active = oceanAudio.toggle();
    setIsAudioMuted(!active);
  };

  const handleEnterNow = () => {
    try { oceanAudio.playSonarPing(); } catch { /* ignore */ }
    setFading(true);
    setTimeout(onComplete, 400);
  };

  const stageInfo = getTelemetryStage(progress);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#010612] flex flex-col items-center justify-center font-jakarta text-cyan-400 transition-opacity duration-700 overflow-hidden select-none ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Photorealistic Ocean Background with Pulsing Caustics */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-65 mix-blend-screen scale-110 animate-pulse-glow"
        style={{ backgroundImage: `url('/ocean_bg.jpg')` }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,240,255,0.22)_0%,_rgba(1,6,18,0.95)_80%)]" />

      {/* Cyber Grid Lines Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,240,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,240,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* HUD Tactical Corners */}
      <div className="absolute top-6 left-6 text-cyan-400/60 font-inter text-[11px] hidden sm:flex flex-col gap-1 tracking-wider border-l-2 border-t-2 border-cyan-500/40 p-2.5">
        <span className="flex items-center gap-1.5 font-medium"><ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> SYS_STATUS: ONLINE</span>
        <span className="text-slate-400">LAT: 13.0102° N | LON: 80.2354° E</span>
      </div>

      <div className="absolute top-6 right-6 text-cyan-400/60 font-inter text-[11px] hidden sm:flex flex-col gap-1 tracking-wider text-right border-r-2 border-t-2 border-cyan-500/40 p-2.5">
        <span className="flex items-center justify-end gap-1.5 font-medium"><Cpu className="w-3.5 h-3.5 text-cyan-400" /> CSEA CYBER-CORE v2.6</span>
        <span className="text-slate-400">SUBSEA DEEP DIVE MODULE</span>
      </div>

      {/* Sound Audio Toggle Button */}
      <button
        onClick={handleToggleAudio}
        className="absolute top-6 right-6 sm:top-20 sm:right-6 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 font-inter text-xs hover:border-cyan-400 hover:scale-105 transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] cursor-pointer"
        title="Toggle Sonar Audio"
      >
        {isAudioMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" />}
        <span className="hidden xs:inline font-medium">{isAudioMuted ? 'MUTE' : 'SONAR AUDIO'}</span>
      </button>

      {/* Outer Hydro Sonar Radar Viewport */}
      <div className="relative w-80 h-80 sm:w-[26rem] sm:h-[26rem] rounded-full border border-cyan-400/50 flex items-center justify-center shadow-[0_0_150px_rgba(0,240,255,0.45)] bg-[#020b1c]/90 backdrop-blur-3xl mb-6">
        {/* 360 Degree Dual Spinning Sonar Beams */}
        <div 
          className="absolute inset-0 rounded-full pointer-events-none opacity-60"
          style={{
            background: 'conic-gradient(from 0deg at 50% 50%, rgba(0,240,255,0.7) 0deg, transparent 80deg, transparent 360deg)',
            animation: 'spin 3s linear infinite'
          }}
        />
        <div 
          className="absolute inset-4 rounded-full pointer-events-none opacity-30"
          style={{
            background: 'conic-gradient(from 180deg at 50% 50%, rgba(0,255,200,0.5) 0deg, transparent 60deg, transparent 360deg)',
            animation: 'spin 5s linear infinite reverse'
          }}
        />

        {/* Expanding Pulse Sonar Rings */}
        <div className="absolute inset-2 rounded-full border border-cyan-400/50 animate-ping opacity-30" style={{ animationDuration: '3.5s' }} />
        <div className="absolute inset-8 rounded-full border border-cyan-500/30" />
        <div className="absolute inset-16 rounded-full border border-cyan-500/20" />

        {/* Tactical Crosshair Axes */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
          <div className="w-full h-px bg-cyan-400/40" />
          <div className="h-full w-px bg-cyan-400/40 absolute" />
        </div>

        {/* Rotating Compass Outer Ring */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-spin" style={{ animationDuration: '24s' }}>
          <svg viewBox="0 0 200 200" className="w-full h-full text-cyan-400/40 fill-none stroke-current stroke-1">
            <circle cx="100" cy="100" r="96" strokeDasharray="4 8" />
            <circle cx="100" cy="100" r="88" strokeDasharray="2 4" />
          </svg>
        </div>

        {/* Center Content Inside Viewport */}
        <div className="relative z-10 text-center flex flex-col items-center p-4">
          {/* Department Tag */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-950/90 border border-cyan-400/70 text-cyan-300 font-inter text-[11px] tracking-wider mb-3 shadow-[0_0_20px_rgba(0,240,255,0.4)] animate-bounce font-semibold">
            <Waves className="w-3.5 h-3.5 text-cyan-400" />
            <span>CSEA • CEG ANNA UNIVERSITY</span>
          </div>

          {/* CSEA Cloud Logo & SYNC Title in Outfit Font */}
          <div className="flex items-center justify-center gap-3 mb-2 scale-95 sm:scale-105">
            <CseaCloudLogo className="h-12 sm:h-16" />
            <div className="h-10 w-0.5 bg-gradient-to-b from-transparent via-cyan-400 to-transparent" />
            <span className="font-outfit text-4xl sm:text-5xl font-black text-white tracking-[0.2em] drop-shadow-[0_0_25px_rgba(0,240,255,0.9)]">
              SYNC
            </span>
          </div>

          <p className="font-outfit text-[11px] tracking-[0.25em] text-cyan-200 uppercase mb-3 font-bold">
            NATIONAL SYMPOSIUM 2026
          </p>

          {/* Dynamic Depth Counter HUD in Outfit */}
          <div className="flex items-center gap-2 bg-cyan-950/90 px-4 py-1.5 rounded-full border border-cyan-400/60 font-inter text-xs text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.3)]">
            <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>DEPTH: <strong className="text-white font-outfit font-bold text-sm tracking-wider">{depthMeter}m</strong></span>
          </div>

          {/* Audio Waveform Graphic Equalizer */}
          <div className="flex items-end justify-center gap-1 h-4 mt-3">
            {[40, 80, 50, 90, 60, 100, 70, 40].map((h, i) => (
              <div
                key={i}
                className="w-1 bg-gradient-to-t from-cyan-400 to-teal-300 rounded-full animate-pulse"
                style={{
                  height: `${Math.max(25, (h * (progress / 100)))}%`,
                  animationDelay: `${i * 0.15}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Cyber Progress Telemetry Bar & Controls */}
      <div className="w-full max-w-md px-6 relative z-10 text-center">
        {/* Progress Bar Container */}
        <div className="w-full h-3 bg-slate-950/90 rounded-full border border-cyan-400/60 p-0.5 overflow-hidden shadow-[0_0_30px_rgba(0,240,255,0.4)] mb-3">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400 rounded-full transition-all duration-100 shadow-[0_0_20px_#00f0ff]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Telemetry Stage & Percentage */}
        <div className="flex items-center justify-between font-inter text-xs text-slate-200 bg-cyan-950/60 px-3.5 py-2 rounded-xl border border-cyan-500/30">
          <span className="text-cyan-300 flex items-center gap-2 font-medium tracking-wide">
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-300 font-bold text-[11px]">
              {stageInfo.stage}
            </span>
            <span className="truncate max-w-[210px] sm:max-w-[280px] text-xs">{stageInfo.label}</span>
          </span>
          <span className="text-cyan-400 font-outfit font-bold text-sm">{progress}%</span>
        </div>

        {/* Impressive ENTER ABYSS NOW Button */}
        <button
          onClick={handleEnterNow}
          className="mt-6 btn-pill-glow px-9 py-3.5 rounded-full font-outfit font-bold text-xs tracking-[0.18em] uppercase flex items-center justify-center gap-2 cursor-pointer mx-auto shadow-[0_0_35px_rgba(0,240,255,0.5)] hover:scale-105 transition-all group"
        >
          <span>ENTER ABYSS NOW</span>
          <ChevronRight className="w-4 h-4 text-cyan-300 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Footer Tagline */}
      <p className="absolute bottom-4 font-inter text-[11px] text-slate-400 tracking-[0.15em] uppercase flex items-center gap-2 font-medium">
        <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
        <span>DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING • CEG</span>
      </p>
    </div>
  );
};


