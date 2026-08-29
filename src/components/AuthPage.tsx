import React from 'react';
import { ArrowLeft, UserCheck } from 'lucide-react';

interface AuthPageProps {
  onBackToHome: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onBackToHome }) => {
  return (
    <div className="min-h-screen pt-36 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter flex flex-col">
      {/* Top Breadcrumb / Back Button */}
      <div className="flex items-center justify-between mb-12">
        <button
          onClick={onBackToHome}
          className="btn-pill-outline px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          <span>BACK TO HOME</span>
        </button>
      </div>

      {/* Clean Placeholder Container */}
      <div className="flex-1 flex flex-col items-center justify-center text-center aquatic-card rounded-3xl p-12 sm:p-20 border border-cyan-500/20 shadow-[0_10px_30px_rgba(0,10,30,0.5)] my-auto">
        <div className="w-16 h-16 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center mb-6">
          <UserCheck className="w-8 h-8 text-cyan-400" />
        </div>

        <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
          SYNC &apos;26 PORTAL
        </p>

        <h1 className="font-outfit text-4xl sm:text-6xl font-black text-white tracking-tight uppercase mb-4">
          LOGIN / REGISTER
        </h1>

        <p className="text-slate-400 text-sm sm:text-base font-light max-w-md mx-auto mb-8">
          This section is ready for login and registration content.
        </p>
      </div>
    </div>
  );
};
