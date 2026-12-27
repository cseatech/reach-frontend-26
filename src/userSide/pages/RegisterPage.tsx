import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  UserPlus,
  ShieldCheck,
  Mail,
  Lock,
  Phone,
  Building2,
  GraduationCap,
  Calendar,
  User,
  Hash,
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
  const [timeLeft, setTimeLeft] = useState(env.otpTimerSeconds);
  const passwordRequirements = [
    {
      label: "At least 8 characters",
      valid: registrationData.password.length >= 8,
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(registrationData.password),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(registrationData.password),
    },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9]/.test(registrationData.password),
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
          setStep("details");
          setOtp("");
          auth.setError("OTP has expired. Please initiate registration again.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  // Redirect to home when user is authenticated after registration
  useEffect(() => {
    if (auth.isAuthenticated && auth.user) {
      navigate("/", { replace: true });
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
    <div className="reach-auth-page reach-auth-page--wide">
      <div className="reach-auth-card">
        {/* Step Indicator */}
        <div className="reach-auth-steps" aria-label="Registration steps">
          <div
            className={`reach-auth-step ${
              step === "details"
                ? "reach-auth-step--active"
                : "reach-auth-step--done"
            }`}
          >
            <span>Details</span>
          </div>
          <div className="reach-auth-step-line" aria-hidden="true" />
          <div
            className={`reach-auth-step ${
              step === "otp" ? "reach-auth-step--active" : ""
            }`}
          >
            <span>Verify OTP</span>
          </div>
        </div>

        {/* Header Badge & Title */}
        <div className="reach-auth-header">
          <div className="reach-auth-icon-box" aria-hidden="true">
            {step === "details" ? (
              <UserPlus className="w-6 h-6" />
            ) : (
              <ShieldCheck className="w-6 h-6" />
            )}
          </div>
          <p className="reach-auth-eyebrow">REACH&apos;27 Registration</p>
          <h1 className="reach-auth-title">
            {step === "details" ? "Create account" : "Verify email"}
          </h1>
          <div className="reach-auth-rule" aria-hidden="true" />
          <p className="reach-auth-subtitle">
            {step === "details"
              ? "Register to participate in workshops, and flagship events."
              : `Enter the one-time verification code sent to ${registrationData.email}`}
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

        {step === "details" && (
          <form
            onSubmit={handleInitiateRegistration}
            className="reach-auth-form--grid"
          >
            <div className="reach-auth-field">
              <label htmlFor="register_number" className="reach-auth-label">
                <Hash className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Register number</span>
              </label>
              <input
                id="register_number"
                value={registrationData.register_number}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    register_number: e.target.value,
                  }))
                }
                required
                placeholder="e.g. 2021BCSE001"
                className="reach-auth-input"
              />
            </div>

            <div className="reach-auth-field">
              <label htmlFor="full_name" className="reach-auth-label">
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Full name</span>
              </label>
              <input
                id="full_name"
                autoComplete="name"
                value={registrationData.full_name}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    full_name: e.target.value,
                  }))
                }
                required
                placeholder="John Doe"
                className="reach-auth-input"
              />
            </div>

            <div className="reach-auth-field">
              <label htmlFor="email" className="reach-auth-label">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Email address</span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={registrationData.email}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                required
                placeholder="name@example.com"
                className="reach-auth-input"
              />
            </div>

            <div className="reach-auth-field">
              <label htmlFor="phone" className="reach-auth-label">
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Phone number</span>
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                value={registrationData.phone}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    phone: e.target.value,
                  }))
                }
                required
                placeholder="+91 9876543210"
                className="reach-auth-input"
              />
            </div>

            <div className="reach-auth-field">
              <label htmlFor="college" className="reach-auth-label">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>College / Institution</span>
              </label>
              <input
                id="college"
                value={registrationData.college}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    college: e.target.value,
                  }))
                }
                required
                placeholder="Enter college name"
                className="reach-auth-input"
              />
            </div>

            <div className="reach-auth-field">
              <label htmlFor="department" className="reach-auth-label">
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Department</span>
              </label>
              <input
                id="department"
                value={registrationData.department}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    department: e.target.value,
                  }))
                }
                required
                placeholder="e.g. Computer Science"
                className="reach-auth-input"
              />
            </div>

            <div className="reach-auth-field">
              <label htmlFor="year" className="reach-auth-label">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Year of study</span>
              </label>
              <select
                id="year"
                value={registrationData.year}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    year: Number(e.target.value),
                  }))
                }
                required
                className="reach-auth-select"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
                <option value={5}>5th Year</option>
              </select>
            </div>

            <div className="reach-auth-field">
              <label htmlFor="gender" className="reach-auth-label">
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Gender</span>
              </label>
              <select
                id="gender"
                value={registrationData.gender}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    gender: e.target.value,
                  }))
                }
                required
                className="reach-auth-select"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="reach-auth-field">
              <label htmlFor="password" className="reach-auth-label">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Password</span>
              </label>
              <PasswordInput
                id="password"
                value={registrationData.password}
                onChange={(e) =>
                  setRegistrationData((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }))
                }
                required
                placeholder="Create password"
                className="reach-auth-input reach-auth-password-input"
                toggleClassName="reach-auth-password-toggle"
              />
            </div>

            <div className="reach-auth-field">
              <label htmlFor="confirm-password" className="reach-auth-label">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Confirm password</span>
              </label>
              <PasswordInput
                id="confirm-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm password"
                className="reach-auth-input reach-auth-password-input"
                toggleClassName="reach-auth-password-toggle"
              />
              {confirmPassword &&
                registrationData.password !== confirmPassword && (
                  <div className="reach-auth-field-error">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Passwords do not match</span>
                  </div>
                )}
            </div>

            {registrationData.password && (
              <div className="reach-auth-requirements reach-auth-col-span-2">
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
              disabled={
                auth.isLoading ||
                !isPasswordValid ||
                registrationData.password !== confirmPassword
              }
              className="reach-auth-btn reach-auth-btn--primary reach-auth-btn--full reach-auth-col-span-2 mt-1"
            >
              {auth.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <span>Continue to verification</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form
            onSubmit={handleVerifyRegistration}
            className="reach-auth-form max-w-md mx-auto"
          >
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

              <div className="reach-auth-field text-left">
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
                  onClick={() => setStep("details")}
                  className="reach-auth-link"
                >
                  Change details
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
                  <span>Verify &amp; complete registration</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="reach-auth-footer">
          <p className="m-0">
            Already have an account?{" "}
            <button
              type="button"
              className="reach-auth-link"
              onClick={() => navigate("/login")}
            >
              Sign in →
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
