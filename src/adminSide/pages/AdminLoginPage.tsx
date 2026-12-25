import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import {
  ArrowRight,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PasswordInput from "../../userSide/components/general/PasswordInput";

const AdminLoginPage: React.FC = () => {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { user, isAuthenticated, isInitialized } = auth;
  const isLoggedIn = Boolean(isAuthenticated && user);
  const hasUserId = user?.id != null || user?.user_id != null;
  const hasAdminId = user?.admin_id != null || user?.adminId != null;
  const isAdmin = !hasUserId && hasAdminId;
  const isStaffRole = isLoggedIn && isAdmin;
  const isSuperAdmin = isAdmin && user?.privileged === true;

  if (isStaffRole) {
    return <Navigate to={isSuperAdmin ? '/superadmin/home' : '/admin/events'} replace />;
  }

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
      <div className="flex-1 pt-32 pb-16 px-4 flex items-center justify-center font-admin">
        <div className="bg-[#272525] p-8 border border-[#2e2e2e] flex items-center gap-3 text-neutral-200">
          <Loader2 className="w-5 h-5 animate-spin text-white" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-xl w-full mx-auto font-admin flex flex-col justify-center">
      <div className="bg-[#1c1c1c] p-8 sm:p-10 border border-[#2e2e2e] border-t-2 border-t-white relative overflow-hidden">
        {/* Header Badge & Title */}
        <div className="text-center mb-8">
          <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-1">
            REACH&apos;27
          </p>
          <h1 className="font-admin text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
            ADMIN LOGIN
          </h1>
          <p className="text-neutral-400 text-xs sm:text-sm font-light mt-2">
            Enter your administrative credentials to continue.
          </p>
        </div>

        {auth.error && (
          <div className="mb-6 bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 text-red-200 text-xs px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{auth.error}</span>
            </div>
            <button
              className="text-red-300 hover:text-white text-base font-bold px-1 transition-colors cursor-pointer"
              onClick={() => auth.clearError()}
              aria-label="Close error"
            >
              ×
            </button>
          </div>
        )}

        {isLoggedIn && user && (
          <div className="mb-6 bg-[#1c1c1c] border border-[#404040] text-neutral-200 text-xs px-4 py-3 flex items-center justify-between gap-2">
            <span>
              Logged in as: <strong className="text-white">{user.email}</strong>
            </span>
            <button
              className="text-red-400 hover:text-red-300 underline font-semibold transition-colors cursor-pointer"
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
              className="text-xs font-admin font-medium uppercase tracking-wider text-neutral-300 flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-neutral-400" /> Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@example.com"
              className="w-full bg-[#0a0a0a] border border-[#404040] px-4 py-3 text-base text-white placeholder-neutral-500 focus:outline-none focus:border-white transition-colors font-admin"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-admin font-medium uppercase tracking-wider text-neutral-300 flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-neutral-400" /> Password
              </label>
            </div>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              className="w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-admin shadow-inner"
            />
          </div>

          <button
            type="submit"
            disabled={auth.isLoading}
            className="w-full min-h-11 py-3.5 bg-white hover:bg-neutral-200 border border-white text-black font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors mt-2"
          >
            {auth.isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>LOGGING IN...</span>
              </>
            ) : (
              <>
                <span>LOGIN</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
