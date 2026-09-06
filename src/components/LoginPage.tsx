import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";
import "../styles/login.css";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Redirect to home when user is authenticated
  useEffect(() => {
    console.log("LoginPage - Auth State Changed:", { isAuthenticated: auth.isAuthenticated, user: auth.user });
    if (auth.isAuthenticated && auth.user) {
      console.log("Redirecting to home...");
      navigate("/home", { replace: true });
    }
  }, [auth.isAuthenticated, auth.user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminMode) {
      await auth.loginAdmin(email, password);
    } else {
      await auth.loginUser(email, password);
    }
    // Clear fields on successful login
    if (!auth.error) {
      setEmail("");
      setPassword("");
      // Navigation will be handled by useEffect above
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Toggle Button */}
        <div className="toggle-container">
          <button
            className={`toggle-btn ${!isAdminMode ? "active" : ""}`}
            onClick={() => setIsAdminMode(false)}
          >
            User Login
          </button>
          <button
            className={`toggle-btn ${isAdminMode ? "active" : ""}`}
            onClick={() => setIsAdminMode(true)}
          >
            Admin Login
          </button>
        </div>

        <h1>{isAdminMode ? "Admin Login" : "User Login"}</h1>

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

        {auth.isAuthenticated && auth.user && (
          <div className="success-message">
            Logged in as: <strong>{auth.user.email}</strong>
            <button
              className="logout-btn"
              onClick={() => auth.logout()}
            >
              Logout
            </button>
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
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
            <label htmlFor="password">Password:</label>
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
            className="login-btn"
          >
            {auth.isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        {!isAdminMode && (
          <div className="login-links">
            <button
              type="button"
              className="link-btn"
              onClick={() => navigate("/forgot-password")}
            >
              Forgot Password?
            </button>
            <span className="separator">•</span>
            <button
              type="button"
              className="link-btn"
              onClick={() => navigate("/register")}
            >
              New user? Register now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
