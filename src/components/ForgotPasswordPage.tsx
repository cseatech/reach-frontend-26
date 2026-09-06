import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";
import "../styles/forgot-password.css";

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const passwordRequirements = [
    { label: "At least 8 characters", valid: newPassword.length >= 8 },
    { label: "At least one uppercase letter", valid: /[A-Z]/.test(newPassword) },
    { label: "At least one number", valid: /[0-9]/.test(newPassword) },
    { label: "At least one special character", valid: /[^A-Za-z0-9]/.test(newPassword) },
  ];
  const isPasswordValid = passwordRequirements.every((requirement) => requirement.valid);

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
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        <button className="back-btn" onClick={() => navigate("/login")}>
          ← Back to Login
        </button>

        <h1>Reset Your Password</h1>

        {auth.error && (
          <div className="error-message">
            <span>{auth.error}</span>
            <button
              className="close-btn"
              onClick={() => auth.clearError()}
              aria-label="Close error"
            >
              ×
            </button>
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleGetOTP} className="forgot-form">
            <div className="form-group">
              <label htmlFor="email">Email:</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>
            <button
              type="submit"
              disabled={auth.isLoading}
              className="submit-btn"
            >
              {auth.isLoading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOTP} className="forgot-form">
            <div className="form-group">
              <label htmlFor="otp">OTP:</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                placeholder="Enter OTP"
              />
            </div>
            <button
              type="submit"
              disabled={auth.isLoading}
              className="submit-btn"
            >
              {auth.isLoading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={handleResetPassword} className="forgot-form">
            <div className="form-group">
              <label htmlFor="newPassword">New Password:</label>
              <PasswordInput
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="Enter new password"
              />
            </div>
            {newPassword && (
              <ul className="password-requirements" aria-label="Password requirements">
                {passwordRequirements.map((requirement) => (
                  <li
                    key={requirement.label}
                    className={requirement.valid ? "valid" : "invalid"}
                  >
                    {requirement.valid ? "✓" : "✕"} {requirement.label}
                  </li>
                ))}
              </ul>
            )}
            <button
              type="submit"
              disabled={auth.isLoading || !isPasswordValid}
              className="submit-btn"
            >
              {auth.isLoading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
