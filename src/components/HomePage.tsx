import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/home.css";

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();

  useEffect(() => {
    // Fetch current user details if not already loaded
    if (!auth.user) {
      auth.fetchCurrentUser();
    }
  }, []);

  const handleLogout = () => {
    auth.logout();
    navigate("/login");
  };

  if (!auth.user) {
    return (
      <div className="home-container">
        <div className="loading">Loading user information...</div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="top-bar">
        <div className="user-details">
          {auth.user.csea_code && (
            <div className="detail-item">
              <span className="detail-label">CSEA Code:</span>
              <span className="detail-value">{auth.user.csea_code}</span>
            </div>
          )}
          <div className="detail-item">
            <span className="detail-label">Email:</span>
            <span className="detail-value">{auth.user.email}</span>
          </div>
        </div>
        <div className="button-group">
          <button className="profile-btn" onClick={() => navigate("/profile")}>
            Profile
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="home-content">
        {/* Main content area - can be extended later */}
      </div>
    </div>
  );
};

export default HomePage;
