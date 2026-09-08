import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Building2,
  GraduationCap,
  Calendar,
  Hash,
  KeyRound,
  Lock,
  Check,
  X,
  AlertCircle,
  Edit3,
  LogOut,
  Loader2,
  Shield,
  Save,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const isAdmin = auth.user?.role === "admin" || auth.user?.role === "superadmin";
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [profileMessage, setProfileMessage] = useState({
    type: "" as "success" | "error" | "",
    text: "",
  });
  const [passwordMessage, setPasswordMessage] = useState({
    type: "" as "success" | "error" | "",
    text: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const passwordRequirements = [
    { label: "At least 8 characters", valid: passwordForm.newPassword.length >= 8 },
    { label: "At least one uppercase letter", valid: /[A-Z]/.test(passwordForm.newPassword) },
    { label: "At least one number", valid: /[0-9]/.test(passwordForm.newPassword) },
    { label: "At least one special character", valid: /[^A-Za-z0-9]/.test(passwordForm.newPassword) },
  ];
  const isPasswordValid = passwordRequirements.every((requirement) => requirement.valid);

  // Editable fields
  const [formData, setFormData] = useState({
    full_name: auth?.user?.full_name || "",
    phone: auth?.user?.phone || "",
    college: auth?.user?.college || "",
    department: auth?.user?.department || "",
    year: auth?.user?.year || 1,
    gender: auth?.user?.gender || "Male",
  });

  // Read-only fields
  const [readOnlyData] = useState({
    csea_code: auth?.user?.csea_code || "",
    register_number: auth?.user?.register_number || "",
    email: auth?.user?.email || "",
  });
  console.log(auth.user);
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
  }, [auth,auth.user,auth.isLoading]);
  

    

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
    setProfileMessage({ type: "", text: "" });
    try {
      await auth.updateProfile(formData);
      setIsEditing(false);
      setProfileMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to update profile",
      });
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
    setProfileMessage({ type: "", text: "" });
    setIsEditing(false);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage({ type: "", text: "" });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage({ type: "error", text: "New passwords do not match" });
      return;
    }
    if (!isPasswordValid) {
      return;
    }

    setIsChangingPassword(true);
    try {
        await auth.changePasswordUser(
          passwordForm.oldPassword,
          passwordForm.newPassword,
        );
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setShowPasswordForm(false);
      setPasswordMessage({ type: "success", text: "Password changed successfully" });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to change password",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!auth.user) {
    return (
      <div className="min-h-screen pt-36 pb-24 px-4 flex items-center justify-center font-inter">
        <div className="aquatic-card rounded-2xl p-8 border border-cyan-500/30 flex items-center gap-3 text-cyan-300">
          <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
          <span>Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl w-full mx-auto font-inter flex flex-col">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex items-center justify-between mb-8 lg:hidden">
        <button
          onClick={() => navigate("/")}
          className="btn-pill-outline px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>BACK TO HOME</span>
        </button>

        <button
          className="px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900/60 hover:text-white transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)]"
          onClick={() => {
            auth.logout();
            navigate("/login", { replace: true });
          }}
        >
          <LogOut className="w-3.5 h-3.5 text-red-400" />
          <span>LOGOUT</span>
        </button>
      </div>

      <div className="aquatic-card rounded-3xl p-6 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden space-y-8">
        {/* Top accent glow line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" />

        {/* Profile Header Card */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-cyan-500/15">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center shrink-0">
              <User className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-cyan-400/40 bg-cyan-950/60 text-cyan-300">
                {isAdmin ? "ADMINISTRATOR" : "PARTICIPANT"}
                </span>
              </div>
              <h1 className="font-outfit text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
                {auth.user.name || formData.full_name}
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm font-light">
                {auth.user.email}
              </p>
            </div>
          </div>

          {!isAdmin && readOnlyData.csea_code && (
            <div className="px-4 py-3 rounded-2xl bg-cyan-950/50 border border-cyan-400/40 shadow-[0_0_20px_rgba(0,240,255,0.2)] text-left sm:text-right">
              <span className="text-[10px] font-mono uppercase text-cyan-300/80 tracking-widest block">
                CSEA CODE
              </span>
              <span className="text-base sm:text-lg font-mono font-bold text-cyan-400 tracking-wider">
                {readOnlyData.csea_code}
              </span>
            </div>
          )}
        </div>

        {/* Global Error Banner */}
        {auth.error && (
          <div className="bg-red-950/60 border border-red-500/40 text-red-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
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

        {/* Profile Save Feedback */}
        {profileMessage.text && (
          <div
            className={`border text-xs px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg ${
              profileMessage.type === "success"
                ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
                : "bg-red-950/60 border-red-500/40 text-red-200"
            }`}
          >
            {profileMessage.type === "success" ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{profileMessage.text}</span>
          </div>
        )}

        {/* Section 1: Account Information (Read-only) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-cyan-500/15">
            <Shield className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
              Account Credentials
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!isAdmin && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-cyan-400" /> CSEA CODE
                  </label>
                  <div className="bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-cyan-300 font-mono">
                    {readOnlyData.csea_code || "Not generated"}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-cyan-400" /> Register Number
                  </label>
                  <div className="bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-300 font-mono">
                    {readOnlyData.register_number || "Not specified"}
                  </div>
                </div>
              </>
            )}

            <div className={`space-y-1 ${isAdmin ? "sm:col-span-2" : "sm:col-span-2"}`}>
              <label className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-cyan-400" /> Registered Email Address
              </label>
              <div className="bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-300">
                {readOnlyData.email}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Personal Information */}
        {!isAdmin && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-500/15">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" />
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  Personal Information
                </h2>
              </div>
              {!isEditing && (
                <button
                  className="btn-pill-outline px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_12px_rgba(0,240,255,0.15)]"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit3 className="w-3 h-3 text-cyan-400" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="full_name"
                      className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                    >
                      <User className="w-3.5 h-3.5 text-cyan-400" /> Full Name
                    </label>
                    <input
                      id="full_name"
                      type="text"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="phone"
                      className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-cyan-400" /> Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      className="w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="college"
                      className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                    >
                      <Building2 className="w-3.5 h-3.5 text-cyan-400" /> College
                    </label>
                    <input
                      id="college"
                      type="text"
                      name="college"
                      value={formData.college}
                      onChange={handleChange}
                      placeholder="Enter your college"
                      className="w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="department"
                      className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-cyan-400" /> Department
                    </label>
                    <input
                      id="department"
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      placeholder="Enter your department"
                      className="w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="year"
                      className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5 text-cyan-400" /> Year
                    </label>
                    <select
                      id="year"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      className="w-full bg-[#030e20] border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner cursor-pointer"
                    >
                      <option value="1" className="bg-[#030e20] text-white">1st Year</option>
                      <option value="2" className="bg-[#030e20] text-white">2nd Year</option>
                      <option value="3" className="bg-[#030e20] text-white">3rd Year</option>
                      <option value="4" className="bg-[#030e20] text-white">4th Year</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="gender"
                      className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                    >
                      <User className="w-3.5 h-3.5 text-cyan-400" /> Gender
                    </label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full bg-[#030e20] border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner cursor-pointer"
                    >
                      <option value="Male" className="bg-[#030e20] text-white">Male</option>
                      <option value="Female" className="bg-[#030e20] text-white">Female</option>
                      <option value="Other" className="bg-[#030e20] text-white">Other</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    className="btn-pill-glow px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] disabled:opacity-50 transition-all"
                    onClick={handleSave}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>

                  <button
                    className="btn-pill-outline px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:border-cyan-400 hover:text-white transition-all disabled:opacity-50"
                    onClick={handleCancel}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div className="bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1">
                    Full Name
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {formData.full_name || "Not specified"}
                  </p>
                </div>

                <div className="bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1">
                    Phone Number
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {formData.phone || "Not specified"}
                  </p>
                </div>

                <div className="bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1">
                    College
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {formData.college || "Not specified"}
                  </p>
                </div>

                <div className="bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1">
                    Department
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {formData.department || "Not specified"}
                  </p>
                </div>

                <div className="bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1">
                    Year of Study
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {formData.year}{" "}
                    {formData.year === 1
                      ? "st"
                      : formData.year === 2
                      ? "nd"
                      : formData.year === 3
                      ? "rd"
                      : "th"}{" "}
                    Year
                  </p>
                </div>

                <div className="bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1">
                    Gender
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {formData.gender || "Not specified"}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section 3: Security & Password Change */}
        {
          !isAdmin && (
            <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between pb-2 border-b border-cyan-500/15">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                Security & Password
              </h2>
            </div>
            {!showPasswordForm && (
              <button
                className="btn-pill-outline px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_12px_rgba(0,240,255,0.15)]"
                onClick={() => {
                  setPasswordMessage({ type: "", text: "" });
                  setShowPasswordForm(true);
                }}
              >
                <Lock className="w-3 h-3 text-cyan-400" />
                <span>Change Password</span>
              </button>
            )}
          </div>

          {passwordMessage.text && (
            <div
              className={`border text-xs px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg ${
                passwordMessage.type === "success"
                  ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
                  : "bg-red-950/60 border-red-500/40 text-red-200"
              }`}
            >
              {passwordMessage.type === "success" ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{passwordMessage.text}</span>
            </div>
          )}

          {showPasswordForm && (
            <form onSubmit={handlePasswordChange} className="space-y-5 p-5 rounded-2xl bg-[#020b18]/60 border border-cyan-500/20">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="oldPassword"
                    className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-cyan-400" /> Current Password
                  </label>
                  <PasswordInput
                    id="oldPassword"
                    value={passwordForm.oldPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        oldPassword: e.target.value,
                      }))
                    }
                    required
                    placeholder="Enter current password"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="newPassword"
                    className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-cyan-400" /> New Password
                  </label>
                  <PasswordInput
                    id="newPassword"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    required
                    placeholder="Enter new password"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="confirmPassword"
                    className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-cyan-400" /> Confirm New Password
                  </label>
                  <PasswordInput
                    id="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    required
                    placeholder="Confirm new password"
                  />
                  {passwordForm.confirmPassword &&
                    passwordForm.newPassword !== passwordForm.confirmPassword && (
                      <div className="flex items-center gap-1.5 text-red-400 text-xs mt-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>New password and confirm new password do not match</span>
                      </div>
                    )}
                </div>
              </div>

              {passwordForm.newPassword && (
                <div className="p-3.5 rounded-xl bg-[#030e20]/80 border border-cyan-500/20">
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

              <div className="flex items-center gap-3 pt-2">
                <button
                  className="btn-pill-glow px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  type="submit"
                  disabled={
                    isChangingPassword ||
                    passwordForm.confirmPassword === "" ||
                    passwordForm.newPassword !== passwordForm.confirmPassword ||
                    passwordForm.newPassword === "" ||
                    passwordForm.oldPassword === "" ||
                    !isPasswordValid
                  }
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Changing...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Update Password</span>
                    </>
                  )}
                </button>

                <button
                  className="btn-pill-outline px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:border-cyan-400 hover:text-white transition-all disabled:opacity-50"
                  type="button"
                  onClick={() => setShowPasswordForm(false)}
                  disabled={isChangingPassword}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
          )
        }
      </div>
    </div>
  );
};

export default ProfilePage;
