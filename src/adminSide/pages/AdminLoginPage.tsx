import React, { useState } from "react";
import {
  ArrowRight,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
  LogOut,
} from "lucide-react";
import { useAuth, type UserRole } from "../../context/AuthContext";
import PasswordInput from "../../userSide/components/PasswordInput";
import { AdminEventView } from "../components/eventAdmin/AdminEventView";
import { SuperAdminEventView } from "../components/eventAdmin/SuperAdminEventView";

const AdminLoginPage: React.FC = () => {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { role, tokenRole, user, isAuthenticated, isInitialized } = auth;
  const isLoggedIn = Boolean(isAuthenticated && user);

  // Derive effective role from AuthContext state and user details
  const effectiveRole: UserRole =
    role !== "public"
      ? role
      : tokenRole !== "public"
        ? tokenRole
        : user?.role === "superadmin" || (user?.role === "admin" && user?.privileged)
          ? "superadmin"
          : user?.role === "admin"
            ? "admin"
            : "public";

  const canAccessAdmin =
    role === "admin" ||
    role === "superadmin" ||
    tokenRole === "admin" ||
    tokenRole === "superadmin" ||
    user?.role === "admin" ||
    user?.role === "superadmin";

  const canAccessSuperAdmin =
    role === "superadmin" ||
    tokenRole === "superadmin" ||
    user?.role === "superadmin" ||
    (user?.role === "admin" && Boolean(user?.privileged));

  const isStaffRole =
    isLoggedIn && (effectiveRole === "admin" || effectiveRole === "superadmin");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await auth.loginAdmin(email, password);
      setEmail("");
      setPassword("");
    } catch {
      // Error state is handled by AuthContext.loginAdmin
    }
  };

  if (!isInitialized) {
    return (
      <div className="flex-1 pt-32 pb-16 px-4 flex items-center justify-center font-inter">
        <div className="aquatic-card rounded-2xl p-8 border border-cyan-500/30 flex items-center gap-3 text-cyan-300">
          <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  if (isStaffRole) {
    return (
      <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-inter flex flex-col space-y-8">
        {/* Top Header Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/20 pb-6">
          <div className="flex items-center gap-3 ml-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-xs font-mono font-semibold shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff] animate-pulse" />
              <span>
                {effectiveRole === "superadmin" && canAccessSuperAdmin
                  ? "SUPERADMIN AUTHORIZED"
                  : "ADMIN AUTHORIZED"}
              </span>
            </div>

            <button
              onClick={() => auth.logout()}
              className="px-4 py-2 rounded-full text-xs font-mono font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 hover:border-rose-400 text-rose-300 hover:text-white transition-all shadow-[0_0_15px_rgba(244,63,94,0.2)] hover:shadow-[0_0_20px_rgba(244,63,94,0.35)]"
              title="Logout from Admin Panel"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>LOGOUT</span>
            </button>
          </div>
        </div>

        {/* Render Single View Matching Admin Role */}
        <div className="flex-1">
          {effectiveRole === "superadmin" && canAccessSuperAdmin ? (
            <SuperAdminEventView />
          ) : effectiveRole === "admin" && canAccessAdmin ? (
            <AdminEventView />
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-xl w-full mx-auto font-inter flex flex-col justify-center">
      <div className="aquatic-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden">
        {/* Top accent glow line */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-transparent via-cyan-400 to-transparent opacity-50" />

        {/* Header Badge & Title */}
        <div className="text-center mb-8">
          <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-1">
            SYNC&apos;26
          </p>
          <h1 className="font-outfit text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
            ADMIN LOGIN
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm font-light mt-2">
            Enter your administrative credentials to continue.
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

        {isLoggedIn && user && (
          <div className="mb-6 bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
            <span>
              Logged in as: <strong className="text-white">{user.email}</strong>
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
      </div>
    </div>
  );
};

export default AdminLoginPage;