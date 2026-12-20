import { useState } from "react";
import type { FormEvent } from "react";
import {
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { certificateLogin } from "../../services/certAdminApi";

interface CertAdminLoginProps {
  onLoginSuccess: (token: string) => void;
}

export default function CertAdminLogin({
  onLoginSuccess,
}: CertAdminLoginProps) {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await certificateLogin(username.trim(), password);
      if (res.success && res.token) {
        onLoginSuccess(res.token);
      } else {
        setError(res.message || "Login failed. Please check your credentials.");
      }
    } catch (err: any) {
      setError(
        err.message || "Unable to log in. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl w-full mx-auto font-admin">
      <div className="bg-black p-8 sm:p-10 border border-[#2e2e2e] border-t-2 border-t-white relative overflow-hidden">
        {/* Header Badge & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black border border-[#404040] text-neutral-200 text-xs font-admin mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-white" />
            <span>CERTIFICATE ADMIN ACCESS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-admin uppercase">
            CERT ADMIN LOGIN
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-2">
            Access winner management, rank assignments, and certificate
            authorization
          </p>
        </div>

        {error && (
          <div
            className="p-4 border border-red-500/50 border-l-4 border-l-red-500 text-xs font-admin flex items-center gap-2.5 mb-6 bg-red-950/30 text-red-200"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="username"
              className="text-xs font-admin font-medium uppercase tracking-wider text-neutral-300 block"
            >
              Admin Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                disabled={loading}
                autoComplete="username"
                required
                className="w-full pl-10 pr-3.5 py-3 text-base bg-[#0a0a0a] border border-[#404040] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white transition-colors font-admin"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="text-xs font-admin font-medium uppercase tracking-wider text-neutral-300 block"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                disabled={loading}
                autoComplete="current-password"
                required
                className="w-full pl-10 pr-11 py-3 text-base bg-[#0a0a0a] border border-[#404040] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white transition-colors font-admin"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-11 min-w-11 inline-flex items-center justify-center text-neutral-400 hover:text-white transition-colors p-1 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-11 py-3.5 bg-white hover:bg-neutral-200 border border-white text-black text-xs sm:text-sm font-admin font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Authorize &amp; Access Dashboard</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
