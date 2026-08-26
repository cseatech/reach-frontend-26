import React, { useState } from 'react';
import { X, LogIn, Mail, Lock, ShieldCheck, UserCheck, Sparkles, KeyRound } from 'lucide-react';
import { oceanAudio } from '../utils/audioSynth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { name: string; email: string; passId?: string }) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [loginTab, setLoginTab] = useState<'email' | 'passId'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passIdInput, setPassIdInput] = useState('');

  if (!isOpen) return null;

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      alert('Please enter your email and password.');
      return;
    }

    oceanAudio.playSonarPing();
    const userName = email.split('@')[0].toUpperCase();
    onLoginSuccess({
      name: userName,
      email: email,
      passId: `SYNC-2026-ABYSS-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    onClose();
  };

  const handlePassIdLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passIdInput) {
      alert('Please enter your SYNC Pass ID.');
      return;
    }

    oceanAudio.playSonarPing();
    onLoginSuccess({
      name: 'DEEP DIVER',
      email: 'participant@ceg.annauniv.edu',
      passId: passIdInput.toUpperCase(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-inter">
      <div className="relative w-full max-w-md aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/40 shadow-[0_0_60px_rgba(0,240,255,0.35)] text-slate-100">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3.5 rounded-2xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.3)]">
            <LogIn className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-outfit text-2xl font-extrabold text-white">
              PARTICIPANT LOGIN
            </h3>
            <p className="text-slate-400 text-xs font-light">
              Access your SYNC 2026 portal & ticket pass
            </p>
          </div>
        </div>

        {/* Login Method Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-cyan-950/80 rounded-2xl border border-cyan-500/30 mb-6 text-xs font-inter font-semibold">
          <button
            onClick={() => setLoginTab('email')}
            className={`py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              loginTab === 'email'
                ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>EMAIL LOGIN</span>
          </button>

          <button
            onClick={() => setLoginTab('passId')}
            className={`py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              loginTab === 'passId'
                ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>PASS ID LOGIN</span>
          </button>
        </div>

        {loginTab === 'email' ? (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="text-xs font-inter text-cyan-300 block mb-1.5 font-medium">
                EMAIL ADDRESS
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  placeholder="student@annauniv.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-cyan-950/50 border border-cyan-500/30 rounded-2xl text-xs font-inter text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-inter text-cyan-300 block mb-1.5 font-medium">
                PASSWORD
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-cyan-950/50 border border-cyan-500/30 rounded-2xl text-xs font-inter text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 text-black font-outfit font-extrabold text-xs tracking-wider uppercase cursor-pointer hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all flex items-center justify-center gap-2 mt-6"
            >
              <Sparkles className="w-4 h-4" />
              <span>SIGN IN TO PORTAL</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handlePassIdLogin} className="space-y-4">
            <div>
              <label className="text-xs font-inter text-cyan-300 block mb-1.5 font-medium">
                ENTRY PASS ID
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="SYNC-2026-ABYSS-4892"
                  value={passIdInput}
                  onChange={(e) => setPassIdInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-cyan-950/50 border border-cyan-500/30 rounded-2xl text-xs font-inter text-white focus:border-cyan-400 focus:outline-none font-mono uppercase"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 text-black font-outfit font-extrabold text-xs tracking-wider uppercase cursor-pointer hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all flex items-center justify-center gap-2 mt-6"
            >
              <UserCheck className="w-4 h-4" />
              <span>VERIFY PASS & ENTER</span>
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-cyan-500/20 text-center">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>SECURE CSEA DEEP-SEA AUTHENTICATION</span>
          </p>
        </div>
      </div>
    </div>
  );
};
