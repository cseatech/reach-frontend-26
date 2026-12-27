import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PasswordInput from "../components/general/PasswordInput";
import "../styles/reachAuth.css";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    await auth.loginUser(email, password);

    if (!auth.error) {
      setEmail("");
      setPassword("");
    }
  };

  return (
    <div className="reach-auth-page reach-auth-page--narrow">
      <div className="reach-auth-card">
        {/* Header Badge & Title */}
        <div className="reach-auth-header">
          <p className="reach-auth-eyebrow">REACH&apos;27</p>
          <h1 className="reach-auth-title">User login</h1>
          <div className="reach-auth-rule" aria-hidden="true" />
          <p className="reach-auth-subtitle">
            Sign in to access your registered events and pass.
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

        {auth.isAuthenticated && auth.user && (
          <div className="reach-auth-alert reach-auth-alert--info">
            <span className="min-w-0 break-words">
              Logged in as <strong>{auth.user.email}</strong>
            </span>
            <button
              type="button"
              className="reach-auth-link shrink-0"
              onClick={() => auth.logout()}
            >
              Logout
            </button>
          </div>
        )}

        <form onSubmit={handleLogin} className="reach-auth-form">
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

          <div className="reach-auth-field">
            <label htmlFor="password" className="reach-auth-label">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Password</span>
            </label>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              className="reach-auth-input reach-auth-password-input"
              toggleClassName="reach-auth-password-toggle"
            />
            <div>
              <button
                type="button"
                className="reach-auth-link"
                onClick={() => navigate("/forgot-password")}
              >
                Forgot password?
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={auth.isLoading}
            className="reach-auth-btn reach-auth-btn--primary reach-auth-btn--full mt-1"
          >
            {auth.isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="reach-auth-footer">
          <p className="m-0">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              className="reach-auth-link"
              onClick={() => navigate("/register")}
            >
              Register now →
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
