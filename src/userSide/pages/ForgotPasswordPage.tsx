import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Lock,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  Check,
  X,
  Loader2,
  Clock,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { env } from "../../config/env";
import PasswordInput from "../components/general/PasswordInput";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [timeLeft, setTimeLeft] = useState(env.otpTimerSeconds);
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
  const isPasswordValid = passwordRequirements.every(
    (requirement) => requirement.valid,
  );

  // Countdown timer for OTP step
  useEffect(() => {
    if (step !== "otp") {
      return;
    }

    setTimeLeft(env.otpTimerSeconds);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setStep("email");
          setOtp("");
          auth.setError(
            "OTP has expired. Please request a new verification OTP.",
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  const handleGetOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    await auth.getOTP(email);
    if (!auth.error) {
      setStep("otp");
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    await auth.verifyOTP(email, otp);
    if (!auth.error) {
      setStep("password");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      return;
    }
    await auth.resetPassword(newPassword);
    if (!auth.error) {
      setEmail("");
      setOtp("");
      setNewPassword("");
      setStep("email");
      navigate("/login");
    }
  };

  return (
    <div className="flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-xl w-full mx-auto font-inter flex flex-col justify-center">
      {/* Top Breadcrumb / Back Button */}
      <div className="flex items-center justify-between mb-8 lg:hidden">
        <button
          onClick={() => navigate("/login")}
          className="btn-pill-outline px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>BACK TO LOGIN</span>
        </button>
      </div>

      <div className="aquatic-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden">
        {/* Top accent glow line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" />

        {/* Step Indicator Pills */}
        <div className="flex items-center justify-center gap-2 mb-8 text-xs font-mono">
          <span
            className={`px-3 py-1 rounded-full border transition-all ${
              step === "email"
                ? "border-cyan-400 bg-cyan-950/80 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                : "border-slate-800 bg-slate-900/60 text-slate-400"
            }`}
          >
            1. Email
          </span>
          <span className="text-slate-600">→</span>
          <span
            className={`px-3 py-1 rounded-full border transition-all ${
              step === "otp"
                ? "border-cyan-400 bg-cyan-950/80 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                : "border-slate-800 bg-slate-900/60 text-slate-400"
            }`}
          >
            2. OTP
          </span>
          <span className="text-slate-600">→</span>
          <span
            className={`px-3 py-1 rounded-full border transition-all ${
              step === "password"
                ? "border-cyan-400 bg-cyan-950/80 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                : "border-slate-800 bg-slate-900/60 text-slate-400"
            }`}
          >
            3. Password
          </span>
        </div>

        {/* Header Badge & Title */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center mb-4 mx-auto">
            {step === "email" ? (
              <Mail className="w-7 h-7 text-cyan-400" />
            ) : step === "otp" ? (
              <ShieldCheck className="w-7 h-7 text-cyan-400" />
            ) : (
              <KeyRound className="w-7 h-7 text-cyan-400" />
            )}
          </div>
          <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-1">
            ACCOUNT RECOVERY
          </p>
          <h1 className="font-outfit text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
            {step === "email"
              ? "FORGOT PASSWORD"
              : step === "otp"
                ? "VERIFY OTP"
                : "NEW PASSWORD"}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm font-light mt-2 max-w-sm mx-auto">
            {step === "email"
              ? "Enter your registered email address to receive a verification OTP."
              : step === "otp"
                ? `Enter the OTP sent to ${email}`
                : "Set a strong, new password for your SYNC'26 account."}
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

        {step === "email" && (
          <form onSubmit={handleGetOTP} className="space-y-5">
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

            <button
              type="submit"
              disabled={auth.isLoading}
              className="btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2"
            >
              {auth.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                  <span>SENDING OTP...</span>
                </>
              ) : (
                <>
                  <span>SEND VERIFICATION OTP</span>
                  <ArrowRight className="w-4 h-4 text-cyan-300" />
                </>
              )}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOTP} className="space-y-6">
            <div className="space-y-3 text-center">
              <div
                className={`inline-flex items-center gap-2 text-xs font-mono px-3.5 py-1.5 rounded-full border mb-1 transition-all ${
                  timeLeft <= 60
                    ? "bg-red-950/60 border-red-500/40 text-red-400 animate-pulse"
                    : "bg-cyan-950/60 border-cyan-500/30 text-cyan-400"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  OTP expires in{" "}
                  <strong className="text-white">{formatTime(timeLeft)}</strong>
                </span>
              </div>

              <label
                htmlFor="otp"
                className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 block"
              >
                Verification Code (OTP)
              </label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                placeholder="••••••"
                className="w-full bg-[#030e20]/90 border border-cyan-500/40 rounded-xl px-4 py-3.5 text-center text-2xl font-mono tracking-[0.4em] text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all shadow-inner"
              />
              <p className="text-xs text-slate-400 mt-2">
                Entered the wrong email?{" "}
                <button
                  type="button"
                  onClick={() => setStep("email")}
                  className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer font-medium"
                >
                  Change email
                </button>
              </p>
            </div>

            <button
              type="submit"
              disabled={auth.isLoading || !otp.trim()}
              className="btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {auth.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                  <span>VERIFYING...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 text-cyan-300" />
                  <span>VERIFY OTP</span>
                </>
              )}
            </button>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="newPassword"
                className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-cyan-400" /> New Password
              </label>
              <PasswordInput
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="Enter new password"
              />
            </div>

            {newPassword && (
              <div className="p-3.5 rounded-xl bg-[#020b18]/70 border border-cyan-500/20">
                <p className="text-[11px] font-mono text-cyan-300 uppercase tracking-wider mb-2">
                  Password Requirements:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {passwordRequirements.map((requirement) => (
                    <div
                      key={requirement.label}
                      className={`flex items-center gap-1.5 transition-colors ${
                        requirement.valid ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {requirement.valid ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      )}
                      <span>{requirement.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={auth.isLoading || !isPasswordValid}
              className="btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2"
            >
              {auth.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                  <span>RESETTING...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 text-cyan-300" />
                  <span>RESET PASSWORD</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-cyan-500/15 text-center">
          <button
            type="button"
            className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer"
            onClick={() => navigate("/login")}
          >
            ← Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
