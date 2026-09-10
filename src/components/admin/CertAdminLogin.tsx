import { useState } from 'react';
import type { FormEvent } from 'react';
import { ShieldCheck, User, Lock, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { certificateLogin } from '../../services/certAdminApi';

interface CertAdminLoginProps {
  onLoginSuccess: (token: string) => void;
}

export default function CertAdminLogin({ onLoginSuccess }: CertAdminLoginProps) {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await certificateLogin(username.trim(), password);
      if (res.success && res.token) {
        onLoginSuccess(res.token);
      } else {
        setError(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to log in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cert-login-wrapper px-2 sm:px-4 py-4 sm:py-8">
      <div className="cert-login-card p-6 sm:p-8">
        <div className="login-header">
          <div className="login-icon-badge">
            <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-400" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">Certificate Admin Login</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Access the winner management and certificate authorization portal</p>
        </div>

        {error && (
          <div className="alert alert-error text-xs sm:text-sm p-3 sm:p-4 rounded-xl flex items-start gap-2.5 mb-5" role="alert">
            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form space-y-4 sm:space-y-5">
          <div className="form-group">
            <label htmlFor="username" className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80">Admin Username</label>
            <div className="input-with-icon">
              <User className="field-icon w-4 h-4 text-slate-400" />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                disabled={loading}
                autoComplete="username"
                required
                className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-[#030e20]/80 border border-cyan-500/30 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-all font-inter"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password" className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80">Password</label>
            <div className="input-with-icon">
              <Lock className="field-icon w-4 h-4 text-slate-400" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                disabled={loading}
                autoComplete="current-password"
                required
                className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm bg-[#030e20]/80 border border-cyan-500/30 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-all font-inter"
              />
              <button
                type="button"
                className="btn-toggle-pw"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 text-slate-400 hover:text-cyan-300" />
                ) : (
                  <Eye className="w-4 h-4 text-slate-400 hover:text-cyan-300" />
                )}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full py-3 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 transition-all mt-2" disabled={loading}>
            {loading ? (
              <span className="spinner-container">
                <Loader2 className="w-4 h-4 animate-spin" /> Authenticating...
              </span>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
