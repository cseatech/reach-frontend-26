import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";
import "../styles/login.css";

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [step, setStep] = useState<"details" | "otp">("details");
  const [otp, setOtp] = useState("");
  const [registrationData, setRegistrationData] = useState({
    register_number: "",
    full_name: "",
    email: "",
    phone: "",
    college: "",
    department: "",
    year: 1,
    gender: "Male",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const passwordRequirements = [
    { label: "At least 8 characters", valid: registrationData.password.length >= 8 },
    { label: "At least one uppercase letter", valid: /[A-Z]/.test(registrationData.password) },
    { label: "At least one number", valid: /[0-9]/.test(registrationData.password) },
    { label: "At least one special character", valid: /[^A-Za-z0-9]/.test(registrationData.password) },
  ];
  const isPasswordValid = passwordRequirements.every((requirement) => requirement.valid);

  // Redirect to home when user is authenticated after registration
  useEffect(() => {
    if (auth.isAuthenticated && auth.user) {
      navigate("/home", { replace: true });
    }
  }, [auth.isAuthenticated, auth.user, navigate]);

  const handleInitiateRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid || registrationData.password !== confirmPassword) {
      auth.setError(
        registrationData.password !== confirmPassword
          ? "Passwords do not match"
          : "Password does not meet all requirements",
      );
      return;
    }
    try {
      await auth.registerUser(registrationData);
      setStep("otp");
    } catch {
      return;
    }
  };

  const handleVerifyRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationData.password !== confirmPassword) {
      auth.setError("Passwords do not match");
      return;
    }
    try {
      await auth.verifyRegisterUser(registrationData.email, otp);
      setRegistrationData({
        register_number: "",
        full_name: "",
        email: "",
        phone: "",
        college: "",
        department: "",
        year: 1,
        gender: "Male",
        password: "",
      });
      setOtp("");
      setConfirmPassword("");
      setStep("details");
      navigate("/login", { replace: true });
    } catch {
      return;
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

        {step === "details" && (
          <form onSubmit={handleInitiateRegistration} className="login-form">
            <div className="form-group">
              <label htmlFor="register_number">Register Number:</label>
              <input
                id="register_number"
                value={registrationData.register_number}
                onChange={(e) => setRegistrationData((prev) => ({ ...prev, register_number: e.target.value }))}
                required
                placeholder="Enter your register number"
              />
            </div>
            <div className="form-group">
              <label htmlFor="full_name">Full Name:</label>
              <input
                id="full_name"
                value={registrationData.full_name}
                onChange={(e) => setRegistrationData((prev) => ({ ...prev, full_name: e.target.value }))}
                required
                placeholder="Enter your full name"
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email:</label>
              <input id="email" type="email" value={registrationData.email} onChange={(e) => setRegistrationData((prev) => ({ ...prev, email: e.target.value }))} required placeholder="Enter your email" />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone:</label>
              <input id="phone" type="tel" value={registrationData.phone} onChange={(e) => setRegistrationData((prev) => ({ ...prev, phone: e.target.value }))} required placeholder="Enter your phone number" />
            </div>
            <div className="form-group">
              <label htmlFor="college">College:</label>
              <input id="college" value={registrationData.college} onChange={(e) => setRegistrationData((prev) => ({ ...prev, college: e.target.value }))} required placeholder="Enter your college" />
            </div>
            <div className="form-group">
              <label htmlFor="department">Department:</label>
              <input id="department" value={registrationData.department} onChange={(e) => setRegistrationData((prev) => ({ ...prev, department: e.target.value }))} required placeholder="Enter your department" />
            </div>
            <div className="form-group">
              <label htmlFor="year">Year:</label>
              <select id="year" value={registrationData.year} onChange={(e) => setRegistrationData((prev) => ({ ...prev, year: Number(e.target.value) }))} required>
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
                <option value={5}>5th Year</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="gender">Gender:</label>
              <select id="gender" value={registrationData.gender} onChange={(e) => setRegistrationData((prev) => ({ ...prev, gender: e.target.value }))} required>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="password">Password:</label>
              <PasswordInput id="password" value={registrationData.password} onChange={(e) => setRegistrationData((prev) => ({ ...prev, password: e.target.value }))} required placeholder="Enter your password" />
            </div>
            {registrationData.password && (
              <ul className="password-requirements" aria-label="Password requirements">
                {passwordRequirements.map((requirement) => <li key={requirement.label} className={requirement.valid ? "valid" : "invalid"}>{requirement.valid ? "✓" : "✕"} {requirement.label}</li>)}
              </ul>
            )}
            <div className="form-group">
              <label htmlFor="confirm-password">Confirm Password:</label>
              <PasswordInput id="confirm-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Confirm your password" />
              {confirmPassword && registrationData.password !== confirmPassword && (
                <span className="live-error-message" style={{ color: "#c0392b", fontSize: "13px", marginTop: "4px" }}>
                  New password and confirm new password do not match
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={auth.isLoading || !isPasswordValid || registrationData.password !== confirmPassword}
              className="login-btn"
            >
              {auth.isLoading ? "Registering..." : "Register"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyRegistration} className="login-form">
            <div className="form-group">
              <label htmlFor="otp">OTP sent to {registrationData.email}:</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                placeholder="Enter OTP sent to your email"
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
