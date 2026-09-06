import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  LogIn,
  ShieldCheck,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Redirect to home when user is authenticated
  useEffect(() => {
    console.log("LoginPage - Auth State Changed:", {
      isAuthenticated: auth.isAuthenticated,
      user: auth.user,
    });
    if (auth.isAuthenticated && auth.user) {
      console.log("Redirecting to home...");
      navigate("/home", { replace: true });
    }
  }, [auth.isAuthenticated, auth.user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminMode) {
      await auth.loginAdmin(email, password);
    } else {
      await auth.loginUser(email, password);
    }
    // Clear fields on successful login
    if (!auth.error) {
      setEmail("");
      setPassword("");
      // Navigation will be handled by useEffect above
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-xl mx-auto font-inter flex flex-col justify-center">
      {/* Top Breadcrumb / Back Button */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate("/")}
          className="btn-pill-outline px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>BACK TO HOME</span>
        </button>
      </div>

      <div className="aquatic-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden">
        {/* Top accent glow line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" />

        {/* Toggle Container */}
        <div className="flex p-1 bg-[#020b18]/80 rounded-xl border border-cyan-500/30 mb-8 max-w-xs mx-auto">
          <button
            type="button"
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
              !isAdminMode
                ? "btn-pill-glow text-white"
                : "text-slate-400 hover:text-cyan-300"
            }`}
            onClick={() => setIsAdminMode(false)}
          >
            User Login
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
              isAdminMode
                ? "btn-pill-glow text-white"
                : "text-slate-400 hover:text-cyan-300"
            }`}
            onClick={() => setIsAdminMode(true)}
          >
            Admin Login
          </button>
        </div>

        {/* Header Badge & Title */}
        <div className="text-center mb-8">
          
          <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-1">
            SYNC &apos;26
          </p>
          <h1 className="font-outfit text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
            {isAdminMode ? "ADMIN LOGIN" : "USER LOGIN"}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm font-light mt-2">
            {isAdminMode
              ? "Enter your administrative credentials to continue."
              : "Sign in to access your registered events and pass."}
          </p>
        </div>

        {auth.error && (
          <div className="mb-6 bg-red-950/60 border border-red-500/40 text-red-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{auth.error}</span>
            </div>
            <button
              className="text-red-400 hover:text-red-200 text-base font-bold px-1 transition-colors cursor-pointer"
              onClick={() => auth.clearError()}
              aria-label="Close error"
            >
              ×
            </button>
          </div>
        )}

        {auth.isAuthenticated && auth.user && (
          <div className="mb-6 bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
            <span>
              Logged in as: <strong className="text-white">{auth.user.email}</strong>
            </span>
            <button
              className="text-cyan-400 hover:text-cyan-200 underline font-semibold transition-colors cursor-pointer"
              onClick={() => auth.logout()}
            >
              Logout
            </button>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-cyan-400" /> Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@example.com"
              className="w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-cyan-400" /> Password
              </label>
              
            </div>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
            {!isAdminMode && (
                <button
                  type="button"
                  className="text-[11px] text-cyan-400/80 hover:text-cyan-300 transition-colors cursor-pointer"
                  onClick={() => navigate("/forgot-password")}
                >
                  Forgot Password?
                </button>
              )}
          </div>

          <button
            type="submit"
            disabled={auth.isLoading}
            className="btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2"
          >
            {auth.isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                <span>LOGGING IN...</span>
              </>
            ) : (
              <>
                <span>LOGIN</span>
                <ArrowRight className="w-4 h-4 text-cyan-300" />
              </>
            )}
          </button>
        </form>

        {!isAdminMode && (
          <div className="mt-8 pt-6 border-t border-cyan-500/15 text-center">
            <p className="text-xs text-slate-400">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer ml-1"
                onClick={() => navigate("/register")}
              >
                Register now →
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;