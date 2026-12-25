import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import {
  ArrowRight,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
  KeyRound,
  Check,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PasswordInput from "../../userSide/components/general/PasswordInput";
import { adminAPI } from "../../services/api";

const AdminLoginPage: React.FC = () => {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<
    "email" | "otp" | "password"
  >("email");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoverySuccess, setRecoverySuccess] = useState<string | null>(null);

  const passwordRequirements = [
    { label: "At least 8 characters", valid: newPassword.length >= 8 },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(newPassword),
    },
    { label: "At least one number", valid: /[0-9]/.test(newPassword) },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9]/.test(newPassword),
    },
  ];
  const isRecoveryPasswordValid = passwordRequirements.every(
    (requirement) => requirement.valid,
  );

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

  const openRecovery = () => {
    auth.clearError();
    setRecoveryError(null);
    setRecoverySuccess(null);
    setRecoveryStep("email");
    setRecoveryOpen(true);
  };

  const closeRecovery = () => {
    setRecoveryOpen(false);
    setRecoveryStep("email");
    setOtp("");
    setNewPassword("");
    setResetToken(null);
    setRecoveryError(null);
  };

  const handleRequestRecoveryOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryLoading(true);
    setRecoveryError(null);
    setRecoverySuccess(null);
    try {
      await adminAPI.requestPasswordResetOTP(email);
      setRecoveryStep("otp");
    } catch (error) {
      setRecoveryError(
        error instanceof Error ? error.message : "Could not send the OTP.",
      );
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleVerifyRecoveryOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryLoading(true);
    setRecoveryError(null);
    try {
      const response = await adminAPI.verifyPasswordResetOTP(email, otp);
      const token = response.data?.resetToken;
      if (!token) {
        throw new Error("Password reset token was not returned.");
      }
      setResetToken(token);
      setRecoveryStep("password");
    } catch (error) {
      setRecoveryError(
        error instanceof Error ? error.message : "Could not verify the OTP.",
      );
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleResetAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken || !isRecoveryPasswordValid) {
      return;
    }

    setRecoveryLoading(true);
    setRecoveryError(null);
    try {
      const response = await adminAPI.resetPassword(resetToken, newPassword);
      setRecoverySuccess(
        response.message || "Password reset successfully. You can now sign in.",
      );
      setPassword("");
      setOtp("");
      setNewPassword("");
      setResetToken(null);
      setRecoveryStep("email");
      setRecoveryOpen(false);
    } catch (error) {
      setRecoveryError(
        error instanceof Error ? error.message : "Could not reset the password.",
      );
    } finally {
      setRecoveryLoading(false);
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
            {recoveryOpen
              ? recoveryStep === "email"
                ? "FORGOT PASSWORD"
                : recoveryStep === "otp"
                  ? "VERIFY OTP"
                  : "NEW PASSWORD"
              : "ADMIN LOGIN"}
          </h1>
          <p className="text-neutral-400 text-xs sm:text-sm font-light mt-2">
            {recoveryOpen
              ? recoveryStep === "email"
                ? "Enter your admin email address to receive a recovery OTP."
                : recoveryStep === "otp"
                  ? `Enter the OTP sent to ${email}.`
                  : "Choose a strong new password for your admin account."
              : "Enter your administrative credentials to continue."}
          </p>
        </div>

        {!recoveryOpen && recoverySuccess && (
          <div className="mb-6 border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
            {recoverySuccess}
          </div>
        )}

        {!recoveryOpen && auth.error && (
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

        {!recoveryOpen && isLoggedIn && user && (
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

        {!recoveryOpen ? (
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
            <div className="text-right">
              <button
                type="button"
                onClick={openRecovery}
                className="text-xs text-neutral-400 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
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
        ) : (
          <div className="space-y-5">
            {recoveryError && (
              <div className="border border-red-500/50 bg-red-950/30 px-4 py-3 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{recoveryError}</span>
              </div>
            )}

            {recoveryStep === "email" && (
              <form onSubmit={handleRequestRecoveryOTP} className="space-y-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="recovery-email"
                    className="text-xs font-admin font-medium uppercase tracking-wider text-neutral-300 flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-neutral-400" /> Admin
                    email
                  </label>
                  <input
                    id="recovery-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    placeholder="name@example.com"
                    className="w-full bg-[#0a0a0a] border border-[#404040] px-4 py-3 text-base text-white placeholder-neutral-500 focus:outline-none focus:border-white transition-colors font-admin"
                  />
                </div>
                <button
                  type="submit"
                  disabled={recoveryLoading}
                  className="w-full min-h-11 py-3.5 bg-white hover:bg-neutral-200 border border-white text-black font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors"
                >
                  {recoveryLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      SENDING OTP...
                    </>
                  ) : (
                    <>
                      <span>SEND RECOVERY OTP</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {recoveryStep === "otp" && (
              <form onSubmit={handleVerifyRecoveryOTP} className="space-y-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="recovery-otp"
                    className="text-xs font-admin font-medium uppercase tracking-wider text-neutral-300 flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-neutral-400" /> One-
                    time code
                  </label>
                  <input
                    id="recovery-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    required
                    placeholder="6-digit OTP"
                    className="w-full bg-[#0a0a0a] border border-[#404040] px-4 py-3 text-center text-lg tracking-[0.3em] text-white placeholder-neutral-500 focus:outline-none focus:border-white transition-colors font-admin"
                  />
                </div>
                <button
                  type="submit"
                  disabled={recoveryLoading || otp.length !== 6}
                  className="w-full min-h-11 py-3.5 bg-white hover:bg-neutral-200 border border-white text-black font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors"
                >
                  {recoveryLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      VERIFYING...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      VERIFY OTP
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryStep("email");
                    setOtp("");
                    setRecoveryError(null);
                  }}
                  className="w-full text-xs text-neutral-400 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Change email address
                </button>
              </form>
            )}

            {recoveryStep === "password" && (
              <form onSubmit={handleResetAdminPassword} className="space-y-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-new-password"
                    className="text-xs font-admin font-medium uppercase tracking-wider text-neutral-300 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-neutral-400" /> New
                    password
                  </label>
                  <PasswordInput
                    id="admin-new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                    placeholder="Enter new password"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {passwordRequirements.map((requirement) => (
                    <div
                      key={requirement.label}
                      className={
                        requirement.valid ? "text-emerald-400" : "text-neutral-500"
                      }
                    >
                      {requirement.valid ? "✓" : "•"} {requirement.label}
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={recoveryLoading || !isRecoveryPasswordValid}
                  className="w-full min-h-11 py-3.5 bg-white hover:bg-neutral-200 border border-white text-black font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors"
                >
                  {recoveryLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      RESETTING...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      RESET PASSWORD
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {recoveryOpen && (
          <button
            type="button"
            onClick={closeRecovery}
            className="mt-6 w-full text-xs text-neutral-400 hover:text-white font-semibold transition-colors cursor-pointer"
          >
            ← Back to admin login
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminLoginPage;
