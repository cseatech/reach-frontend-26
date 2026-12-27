import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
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
import "../styles/reachAuth.css";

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
    <div className="reach-auth-page reach-auth-page--narrow">
      <div className="reach-auth-card">
        {/* Step Indicator */}
        <div className="reach-auth-steps" aria-label="Password recovery steps">
          <span
            className={`reach-auth-step ${
              step === "email"
                ? "reach-auth-step--active"
                : "reach-auth-step--done"
            }`}
          >
            Email
          </span>
          <span className="reach-auth-step-arrow" aria-hidden="true">
            →
          </span>
          <span
            className={`reach-auth-step ${
              step === "otp"
                ? "reach-auth-step--active"
                : step === "password"
                  ? "reach-auth-step--done"
                  : ""
            }`}
          >
            OTP
          </span>
          <span className="reach-auth-step-arrow" aria-hidden="true">
            →
          </span>
          <span
            className={`reach-auth-step ${
              step === "password" ? "reach-auth-step--active" : ""
            }`}
          >
            Password
          </span>
        </div>

        {/* Header Badge & Title */}
        <div className="reach-auth-header">
          <div className="reach-auth-icon-box" aria-hidden="true">
            {step === "email" ? (
              <Mail className="w-6 h-6" />
            ) : step === "otp" ? (
              <ShieldCheck className="w-6 h-6" />
            ) : (
              <KeyRound className="w-6 h-6" />
            )}
          </div>
          <p className="reach-auth-eyebrow">Account recovery</p>
          <h1 className="reach-auth-title">
            {step === "email"
              ? "Forgot password"
              : step === "otp"
                ? "Verify OTP"
                : "New password"}
          </h1>
          <div className="reach-auth-rule" aria-hidden="true" />
          <p className="reach-auth-subtitle">
            {step === "email"
              ? "Enter your registered email address to receive a verification OTP."
              : step === "otp"
                ? `Enter the OTP sent to ${email}`
                : "Set a strong, new password for your REACH'26 account."}
          </p>
        </div>

        {auth.error && (
          <div
            role="alert"
            className="reach-auth-alert reach-auth-alert--error"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle
                className="w-4 h-4 reach-auth-alert--error-icon"
                aria-hidden="true"
              />
              <span>{auth.error}</span>
            </div>
            <button
              type="button"
              className="reach-auth-alert-close"
              onClick={() => auth.clearError()}
              aria-label="Close error"
            >
              ×
            </button>
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleGetOTP} className="reach-auth-form">
            <div className="reach-auth-field">
              <label htmlFor="email" className="reach-auth-label">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Email address</span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@example.com"
                className="reach-auth-input"
              />
            </div>

            <button
              type="submit"
              disabled={auth.isLoading}
              className="reach-auth-btn reach-auth-btn--primary reach-auth-btn--full mt-1"
            >
              {auth.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Sending OTP...</span>
                </>
              ) : (
                <>
                  <span>Send verification OTP</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOTP} className="reach-auth-form">
            <div className="space-y-3 text-center">
              <div
                className={`reach-auth-timer ${
                  timeLeft <= 60 ? "reach-auth-timer--urgent" : ""
                }`}
              >
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  OTP expires in <strong>{formatTime(timeLeft)}</strong>
                </span>
              </div>

              <div className="reach-auth-field">
                <label
                  htmlFor="otp"
                  className="reach-auth-label justify-center w-full"
                >
                  Verification code (OTP)
                </label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  placeholder="••••••"
                  className="reach-auth-input reach-auth-input--otp"
                />
              </div>

              <p className="text-sm m-0" style={{ color: "var(--text-secondary)" }}>
                Entered the wrong email?{" "}
                <button
                  type="button"
                  onClick={() => setStep("email")}
                  className="reach-auth-link"
                >
                  Change email
                </button>
              </p>
            </div>

            <button
              type="submit"
              disabled={auth.isLoading || !otp.trim()}
              className="reach-auth-btn reach-auth-btn--primary reach-auth-btn--full"
            >
              {auth.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Verify OTP</span>
                </>
              )}
            </button>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={handleResetPassword} className="reach-auth-form">
            <div className="reach-auth-field">
              <label htmlFor="newPassword" className="reach-auth-label">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New password</span>
              </label>
              <PasswordInput
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="Enter new password"
                className="reach-auth-input reach-auth-password-input"
                toggleClassName="reach-auth-password-toggle"
              />
            </div>

            {newPassword && (
              <div className="reach-auth-requirements">
                <p className="reach-auth-requirements-title">
                  Password requirements
                </p>
                <div className="reach-auth-requirements-grid">
                  {passwordRequirements.map((requirement) => (
                    <div
                      key={requirement.label}
                      className={`reach-auth-req-item ${
                        requirement.valid
                          ? "reach-auth-req-item--valid"
                          : "reach-auth-req-item--invalid"
                      }`}
                    >
                      {requirement.valid ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <X className="w-4 h-4" aria-hidden="true" />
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
              className="reach-auth-btn reach-auth-btn--primary reach-auth-btn--full mt-1"
            >
              {auth.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Resetting...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Reset password</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="reach-auth-footer">
          <button
            type="button"
            className="reach-auth-link"
            onClick={() => navigate("/login")}
          >
            ← Back to login
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
