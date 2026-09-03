import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/login.css";

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [cseaCode, setCseaCode] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Redirect to home when user is authenticated after registration
  useEffect(() => {
    if (auth.isAuthenticated && auth.user) {
      navigate("/home", { replace: true });
    }
  }, [auth.isAuthenticated, auth.user, navigate]);

  const handleInitiateRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    await auth.registerUser(email, cseaCode);
    if (!auth.error) {
      setStep("otp");
    }
  };

  const handleVerifyRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      auth.setError("Passwords do not match");
      return;
    }
    await auth.verifyRegisterUser(email, otp, password);
    // Navigation will be handled by useEffect above if registration succeeds
    // Fields are cleared via setStep below
    if (!auth.error) {
      setEmail("");
      setCseaCode("");
      setOtp("");
      setPassword("");
      setConfirmPassword("");
      setStep("email");
      // Navigation happens automatically via useEffect
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Register</h1>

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
          <form onSubmit={handleInitiateRegistration} className="login-form">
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

            <div className="form-group">
              <label htmlFor="csea-code">CSEA Code:</label>
              <input
                id="csea-code"
                type="text"
                value={cseaCode}
                onChange={(e) => setCseaCode(e.target.value)}
                required
                placeholder="Enter your CSEA code"
              />
            </div>

            <button
              type="submit"
              disabled={auth.isLoading}
              className="login-btn"
            >
              {auth.isLoading ? "Registering..." : "Register"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyRegistration} className="login-form">
            <div className="form-group">
              <label htmlFor="otp">OTP:</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                placeholder="Enter OTP sent to your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password:</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirm-password">Confirm Password:</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              disabled={auth.isLoading}
              className="login-btn"
            >
              {auth.isLoading ? "Verifying..." : "Verify & Register"}
            </button>
          </form>
        )}

        <div className="login-links">
          <button
            type="button"
            className="link-btn"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
