import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/profile.css";

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Editable fields
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    college: "",
    department: "",
    year: 1,
    gender: "Male",
  });

  // Read-only fields
  const [readOnlyData] = useState({
    csea_code: "",
    register_number: "",
    email: "",
  });

  useEffect(() => {
    if (auth.user) {
      setFormData({
        full_name: auth.user.full_name || "",
        phone: auth.user.phone || "",
        college: auth.user.college || "",
        department: auth.user.department || "",
        year: auth.user.year || 1,
        gender: auth.user.gender || "Male",
      });

      // Set read-only data from user
      Object.assign(readOnlyData, {
        csea_code: auth.user.csea_code || "",
        register_number: auth.user.register_number || "",
        email: auth.user.email || "",
      });
    }
  }, [auth.user]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "year" ? parseInt(value) : value,
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await auth.updateProfile(formData);
      if (!auth.error) {
        setIsEditing(false);
        alert("Profile updated successfully!");
      } else {
        alert("Error updating profile: " + auth.error);
      }
    } catch (error) {
      alert("Failed to update profile");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (auth.user) {
      setFormData({
        full_name: auth.user.full_name || "",
        phone: auth.user.phone || "",
        college: auth.user.college || "",
        department: auth.user.department || "",
        year: auth.user.year || 1,
        gender: auth.user.gender || "Male",
      });
    }
    setIsEditing(false);
  };

  if (!auth.user) {
    return (
      <div className="profile-container">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <button className="back-btn" onClick={() => navigate("/home")}>
          ← Back to Home
        </button>
        <h1>My Profile</h1>
        <div></div>
      </div>

      <div className="profile-card">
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

        {/* Read-only Section */}
        <div className="profile-section">
          <h2>Account Information</h2>
          <div className="form-row">
            <div className="form-group">
              <label>CSEA Code</label>
              <input type="text" value={readOnlyData.csea_code} disabled />
            </div>
            <div className="form-group">
              <label>Register Number</label>
              <input type="text" value={readOnlyData.register_number} disabled />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={readOnlyData.email} disabled />
            </div>
          </div>
        </div>

        {/* Editable Section */}
        <div className="profile-section">
          <div className="section-header">
            <h2>Personal Information</h2>
            {!isEditing && (
              <button
                className="edit-btn"
                onClick={() => setIsEditing(true)}
              >
                Edit
              </button>
            )}
          </div>

          {isEditing ? (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="full_name">Full Name</label>
                  <input
                    id="full_name"
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="college">College</label>
                  <input
                    id="college"
                    type="text"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="Enter your college"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="department">Department</label>
                  <input
                    id="department"
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="Enter your department"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="year">Year</label>
                  <select
                    id="year"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                  >
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="action-buttons">
                <button
                  className="save-btn"
                  onClick={handleSave}
                  disabled={isLoading}
                >
                  {isLoading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  className="cancel-btn"
                  onClick={handleCancel}
                  disabled={isLoading}
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <div className="view-mode">
              <div className="form-row">
                <div className="info-group">
                  <label>Full Name</label>
                  <p>{formData.full_name || "Not specified"}</p>
                </div>
                <div className="info-group">
                  <label>Phone</label>
                  <p>{formData.phone || "Not specified"}</p>
                </div>
              </div>

              <div className="form-row">
                <div className="info-group">
                  <label>College</label>
                  <p>{formData.college || "Not specified"}</p>
                </div>
                <div className="info-group">
                  <label>Department</label>
                  <p>{formData.department || "Not specified"}</p>
                </div>
              </div>

              <div className="form-row">
                <div className="info-group">
                  <label>Year</label>
                  <p>{formData.year} {formData.year === 1 ? "st" : formData.year === 2 ? "nd" : formData.year === 3 ? "rd" : "th"} Year</p>
                </div>
                <div className="info-group">
                  <label>Gender</label>
                  <p>{formData.gender || "Not specified"}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
