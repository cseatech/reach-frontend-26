import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  // Building2, (Commented out - Update Profile disabled)
  // GraduationCap, (Commented out - Update Profile disabled)
  // Calendar, (Commented out - Update Profile disabled)
  Hash,
  KeyRound,
  Lock,
  Check,
  X,
  AlertCircle,
  // Edit3, (Commented out - Update Profile disabled)
  LogOut,
  Loader2,
  Shield,
  // Save, (Commented out - Update Profile disabled)
  QrCode,
  Trophy,
  Award,
  Download,
  Sparkles,
  Zap,
  HelpCircle,
  CalendarDays,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "../../context/AuthContext";
import { authAPI } from "../../services/api";
import PasswordInput from "../components/general/PasswordInput";

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const isAdmin =
    auth.user?.role === "admin" || auth.user?.role === "superadmin";
  // ── Update Profile States (Commented out) ──
  // const [isEditing, setIsEditing] = useState(false);
  // const [isLoading, setIsLoading] = useState(false);
  // const [profileMessage, setProfileMessage] = useState({
  //   type: "" as "success" | "error" | "",
  //   text: "",
  // });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({
    type: "" as "success" | "error" | "",
    text: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // ── New sections state ──
  const [participatedEvents, setParticipatedEvents] = useState<any[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [certsLoading, setCertsLoading] = useState(false);
  const [showQrCode, setShowQrCode] = useState(true);
  const [expandedEvents, setExpandedEvents] = useState(true);
  const [expandedCerts, setExpandedCerts] = useState(true);
  const [downloadingCert, setDownloadingCert] = useState<string | null>(null);
  const passwordRequirements = [
    {
      label: "At least 8 characters",
      valid: passwordForm.newPassword.length >= 8,
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(passwordForm.newPassword),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(passwordForm.newPassword),
    },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9]/.test(passwordForm.newPassword),
    },
  ];
  const isPasswordValid = passwordRequirements.every(
    (requirement) => requirement.valid,
  );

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
  }, [auth, auth.user, auth.isLoading]);

  // ── Fetch participated events & certificates ──
  const fetchProfileData = useCallback(async () => {
    const cseaCode = auth.user?.csea_code;
    if (!cseaCode || isAdmin) return;

    // Fetch participated events
    setEventsLoading(true);
    try {
      const eventsRes = await authAPI.getParticipatedEvents(cseaCode);
      setParticipatedEvents(eventsRes?.data?.registered_events || []);
    } catch (err) {
      setParticipatedEvents([]);
    } finally {
      setEventsLoading(false);
    }

    // ── Fetch certificates ──
    setCertsLoading(true);
    try {
      const certsRes = await authAPI.getCertificates(cseaCode);
      setCertificates(certsRes?.data || []);
    } catch (err) {
      setCertificates([]);
    } finally {
      setCertsLoading(false);
    }
  }, [auth.user?.csea_code, isAdmin]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  // ── Certificate download handler (Supports both Winner / Appreciation & Participation) ──
  const handleCertificateDownload = async (
    eventId: number,
    certType: "appreciation" | "participation" = "appreciation",
    eventName?: string,
  ) => {
    const cseaCode = auth.user?.csea_code;
    if (!cseaCode || !eventId) return;

    const downloadKey = `${eventId}-${certType}`;
    setDownloadingCert(downloadKey);
    try {
      const typeParam =
        certType === "participation" ? "participation" : "winner";
      const blob = await authAPI.downloadCertificateBlob(
        cseaCode,
        eventId,
        typeParam,
      );

      // Verify blob is valid PDF
      if (blob.type === "application/json") {
        const text = await blob.text();
        const json = JSON.parse(text);
        throw new Error(json.message || "Failed to download certificate");
      }

      const pdfBlob = new Blob([blob], { type: "application/pdf" });
      const url = window.URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      const cleanEvent = (eventName || "Event").replace(/[^a-zA-Z0-9_-]/g, "_");
      const certLabel =
        certType === "participation" ? "Participation" : "Winner";
      a.download = `Certificate_${certLabel}_${cseaCode}_${cleanEvent}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (err: any) {
      console.error("Certificate download error:", err);
      alert(err.message || "Failed to download certificate. Please try again.");
    } finally {
      setDownloadingCert(null);
    }
  };

  // Position & certificate badge helpers
  const getPositionLabel = (pos?: number | null, certType?: string) => {
    if (certType === "Participation" || !pos) return "Participation";
    if (pos === 1) return "1st Place";
    if (pos === 2) return "2nd Place";
    if (pos === 3) return "3rd Place";
    return `${pos}th Place`;
  };
  const getPositionEmoji = (pos?: number | null, certType?: string) => {
    if (certType === "Participation" || !pos) return "📜";
    if (pos === 1) return "🥇";
    if (pos === 2) return "🥈";
    if (pos === 3) return "🥉";
    return "🏅";
  };
  const getPositionGradient = (pos?: number | null, certType?: string) => {
    if (certType === "Participation" || !pos)
      return "from-cyan-500/15 via-blue-500/10 to-cyan-700/5";
    if (pos === 1) return "from-amber-400/20 via-yellow-500/10 to-amber-600/5";
    if (pos === 2) return "from-slate-300/20 via-gray-400/10 to-slate-500/5";
    if (pos === 3) return "from-orange-400/20 via-amber-600/10 to-orange-700/5";
    return "from-cyan-400/20 via-cyan-500/10 to-cyan-600/5";
  };
  const getPositionBorder = (pos?: number | null, certType?: string) => {
    if (certType === "Participation" || !pos)
      return "border-cyan-400/30 hover:border-cyan-300/60";
    if (pos === 1) return "border-amber-400/40 hover:border-amber-400/70";
    if (pos === 2) return "border-slate-400/40 hover:border-slate-300/70";
    if (pos === 3) return "border-orange-400/40 hover:border-orange-400/70";
    return "border-cyan-400/40 hover:border-cyan-400/70";
  };

  // ── Update Profile Handlers (Commented out) ──
  // const handleChange = (
  //   e: React.ChangeEvent<
  //     HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  //   >
  // ) => {
  //   const { name, value } = e.target;
  //   setFormData((prev) => ({
  //     ...prev,
  //     [name]: name === "year" ? parseInt(value) : value,
  //   }));
  // };

  // const handleSave = async () => {
  //   setIsLoading(true);
  //   setProfileMessage({ type: "", text: "" });
  //   try {
  //     await auth.updateProfile(formData);
  //     setIsEditing(false);
  //     setProfileMessage({ type: "success", text: "Profile updated successfully!" });
  //   } catch (error) {
  //     setProfileMessage({
  //       type: "error",
  //       text: error instanceof Error ? error.message : "Failed to update profile",
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // const handleCancel = () => {
  //   if (auth.user) {
  //     setFormData({
  //       full_name: auth.user.full_name || "",
  //       phone: auth.user.phone || "",
  //       college: auth.user.college || "",
  //       department: auth.user.department || "",
  //       year: auth.user.year || 1,
  //       gender: auth.user.gender || "Male",
  //     });
  //   }
  //   setProfileMessage({ type: "", text: "" });
  //   setIsEditing(false);
  // };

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
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowPasswordForm(false);
      setPasswordMessage({
        type: "success",
        text: "Password changed successfully",
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error instanceof Error ? error.message : "Unable to change password",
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

        {/* Profile Save Feedback (Commented out) */}
        {/* {profileMessage.text && (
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
        )} */}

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
                    <Hash className="w-3.5 h-3.5 text-cyan-400" /> Register
                    Number
                  </label>
                  <div className="bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-300 font-mono">
                    {readOnlyData.register_number || "Not specified"}
                  </div>
                </div>
              </>
            )}

            <div
              className={`space-y-1 ${isAdmin ? "sm:col-span-2" : "sm:col-span-2"}`}
            >
              <label className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-cyan-400" /> Registered Email
                Address
              </label>
              <div className="bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-300">
                {readOnlyData.email}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Personal Information (Read-only; Update Profile commented out) */}
        {!isAdmin && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-500/15">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" />
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  Personal Information
                </h2>
              </div>
              {/* Edit Profile Button (Commented out) */}
              {/* {!isEditing && (
                <button
                  className="btn-pill-outline px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_12px_rgba(0,240,255,0.15)]"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit3 className="w-3 h-3 text-cyan-400" />
                  <span>Edit</span>
                </button>
              )} */}
            </div>

            {/* Update Profile Form (Commented out) */}
            {/* {isEditing ? (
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
            ) : ( */}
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
            {/* )} */}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* Section: QR Code — Beautiful glowing card                 */}
        {/* ═══════════════════════════════════════════════════════════ */}
        {!isAdmin && readOnlyData.csea_code && (
          <div className="space-y-4">
            <button
              onClick={() => setShowQrCode(!showQrCode)}
              className="flex items-center justify-between w-full pb-2 border-b border-cyan-500/15 cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-cyan-400" />
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  Your QR Pass
                </h2>
              </div>
              <motion.div
                animate={{ rotate: showQrCode ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4 text-cyan-400/60 group-hover:text-cyan-400 transition-colors" />
              </motion.div>
            </button>

            <AnimatePresence>
              {showQrCode && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col items-center py-6">
                    {/* QR Card with glow */}
                    <div className="relative group">
                      {/* Outer glow ring */}
                      <div className="absolute -inset-3 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-500" />

                      {/* QR Container */}
                      <div className="relative bg-gradient-to-br from-[#0a1628] to-[#061020] rounded-2xl p-6 border border-cyan-500/30 shadow-[0_0_30px_rgba(0,240,255,0.12)] group-hover:shadow-[0_0_50px_rgba(0,240,255,0.2)] transition-all duration-500">
                        {/* Inner white box for QR */}
                        <div className="bg-white rounded-xl p-4 shadow-inner">
                          <QRCodeSVG
                            value={readOnlyData.csea_code}
                            size={180}
                            level="H"
                            includeMargin={false}
                            bgColor="#ffffff"
                            fgColor="#0a1628"
                          />
                        </div>

                        {/* Code label below QR */}
                        <div className="mt-4 text-center">
                          <p className="text-[10px] font-mono uppercase tracking-[3px] text-cyan-400/60 mb-1">
                            CSEA CODE
                          </p>
                          <p className="text-lg font-mono font-black text-cyan-400 tracking-[6px]">
                            {readOnlyData.csea_code}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Caption */}
                    <p className="mt-4 text-xs text-slate-500 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400/50" />
                      Scan at the venue for instant check-in
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* Section: Participated Events — Event cards grid           */}
        {/* ═══════════════════════════════════════════════════════════ */}
        {!isAdmin && (
          <div className="space-y-4">
            <button
              onClick={() => setExpandedEvents(!expandedEvents)}
              className="flex items-center justify-between w-full pb-2 border-b border-cyan-500/15 cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  Participated Events
                </h2>
                {!eventsLoading && participatedEvents.length > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-400/30 text-cyan-400">
                    {participatedEvents.length}
                  </span>
                )}
              </div>
              <motion.div
                animate={{ rotate: expandedEvents ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4 text-cyan-400/60 group-hover:text-cyan-400 transition-colors" />
              </motion.div>
            </button>

            <AnimatePresence>
              {expandedEvents && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  {eventsLoading ? (
                    <div className="flex items-center justify-center py-10 gap-3 text-cyan-300/60">
                      <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                      <span className="text-sm">Loading events...</span>
                    </div>
                  ) : participatedEvents.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="w-14 h-14 rounded-2xl bg-cyan-950/40 border border-cyan-500/20 flex items-center justify-center mx-auto mb-3">
                        <CalendarDays className="w-7 h-7 text-cyan-400/40" />
                      </div>
                      <p className="text-sm text-slate-400">
                        No events registered yet
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Events you participate in will appear here
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {participatedEvents.map((event: any, idx: number) => (
                        <motion.div
                          key={`${event.event_id}-${idx}`}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.05 }}
                          className="group relative bg-gradient-to-br from-[#0a1628]/80 to-[#061020]/80 rounded-2xl p-4 border border-cyan-500/15 hover:border-cyan-400/40 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.1)] cursor-default"
                        >
                          <div className="flex justify-between w-full">
                            {/* Event name */}
                            <h3 className="text-sm font-semibold text-white group-hover:text-cyan-200 transition-colors leading-snug">
                              {event.event_name}
                            </h3>

                            {/* Event type badge */}
                            <div className="flex items-start justify-between mb-2.5">
                              <span
                                className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                  event.event_type === "Tech"
                                    ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-400"
                                    : "bg-purple-950/60 border-purple-500/30 text-purple-400"
                                }`}
                              >
                                {event.event_type || "Event"}
                              </span>
                            </div>
                          </div>

                          {/* Prize info */}
                          {event.prize && (
                            <p className="text-[11px] text-cyan-400/60 mt-1.5 font-mono">
                              ₹{event.prize.toLocaleString()} Prize Pool
                            </p>
                          )}

                          {/* Certificate download actions (Participation & Winner if awarded) */}
                          <div className="mt-3 pt-2.5 border-t border-cyan-500/10 flex flex-wrap items-center justify-center gap-2">
                            {certificates.some(
                              (c: any) =>
                                c.event_id === event.event_id &&
                                c.certificate_type === "Appreciation",
                            ) && (
                              <button
                                onClick={() =>
                                  handleCertificateDownload(
                                    event.event_id,
                                    "appreciation",
                                    event.event_name,
                                  )
                                }
                                disabled={
                                  downloadingCert ===
                                  `${event.event_id}-appreciation`
                                }
                                className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all duration-300 bg-amber-950/60 border border-amber-500/40 text-amber-300 hover:border-amber-400/70 hover:text-white hover:shadow-[0_0_10px_rgba(245,158,11,0.25)] active:scale-95 cursor-pointer disabled:opacity-50"
                                title="Download Winner / Appreciation Certificate"
                              >
                                {downloadingCert ===
                                `${event.event_id}-appreciation` ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
                                ) : (
                                  <Trophy className="w-3 h-3 text-amber-400" />
                                )}
                                <span>
                                  {downloadingCert ===
                                  `${event.event_id}-appreciation`
                                    ? "Downloading..."
                                    : "Winner Certificate"}
                                </span>
                              </button>
                            )}

                            {/* Participation certificate download button */}
                            <button
                              onClick={() =>
                                handleCertificateDownload(
                                  event.event_id,
                                  "participation",
                                  event.event_name,
                                )
                              }
                              disabled={
                                downloadingCert ===
                                `${event.event_id}-participation`
                              }
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all duration-300 bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 hover:border-cyan-400/60 hover:text-white hover:shadow-[0_0_10px_rgba(0,240,255,0.2)] active:scale-95 cursor-pointer disabled:opacity-50"
                              title="Download Participation Certificate"
                            >
                              {downloadingCert ===
                              `${event.event_id}-participation` ? (
                                <Loader2 className="w-3 h-3 animate-spin text-cyan-400" />
                              ) : (
                                <Download className="w-3 h-3 text-cyan-400" />
                              )}
                              <span>
                                {downloadingCert ===
                                `${event.event_id}-participation`
                                  ? "Downloading..."
                                  : "Participation Certificate"}
                              </span>
                            </button>
                          </div>

                          {/* Subtle shine effect on hover */}
                          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-cyan-400/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* Section: Won Events & Certificates — Trophy cards          */}
        {/* ═══════════════════════════════════════════════════════════ */}
        {!isAdmin && (
          <div className="space-y-4">
            <button
              onClick={() => setExpandedCerts(!expandedCerts)}
              className="flex items-center justify-between w-full pb-2 border-b border-cyan-500/15 cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  Certificates & Awards
                </h2>
                {!certsLoading && certificates.length > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-400/30 text-amber-400">
                    {certificates.length}
                  </span>
                )}
              </div>
              <motion.div
                animate={{ rotate: expandedCerts ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4 text-cyan-400/60 group-hover:text-cyan-400 transition-colors" />
              </motion.div>
            </button>

            <AnimatePresence>
              {expandedCerts && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  {certsLoading ? (
                    <div className="flex items-center justify-center py-10 gap-3 text-cyan-300/60">
                      <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                      <span className="text-sm">Loading certificates...</span>
                    </div>
                  ) : certificates.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="w-14 h-14 rounded-2xl bg-amber-950/30 border border-amber-500/20 flex items-center justify-center mx-auto mb-3">
                        <Award className="w-7 h-7 text-amber-400/40" />
                      </div>
                      <p className="text-sm text-slate-400">
                        No certificates yet
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Win events to earn certificates and trophies!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {certificates.map((cert: any, idx: number) => {
                        const isParticipation =
                          cert.certificate_type === "Participation";
                        const certTypeParam = isParticipation
                          ? "participation"
                          : "appreciation";
                        const downloadKey = `${cert.event_id}-${certTypeParam}`;
                        const isDownloading = downloadingCert === downloadKey;

                        return (
                          <motion.div
                            key={`${cert.event_name}-${cert.certificate_type}-${idx}`}
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.35, delay: idx * 0.08 }}
                            className={`group relative rounded-2xl p-4 sm:p-5 border transition-all duration-300 cursor-default bg-gradient-to-r ${getPositionGradient(cert.position, cert.certificate_type)} ${getPositionBorder(cert.position, cert.certificate_type)} hover:shadow-lg`}
                          >
                            <div className="flex items-center gap-4">
                              <div className="relative shrink-0">
                                <div
                                  className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${
                                    isParticipation
                                      ? "bg-cyan-500/15 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                                      : cert.position === 1
                                        ? "bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                                        : cert.position === 2
                                          ? "bg-slate-400/15 shadow-[0_0_20px_rgba(148,163,184,0.15)]"
                                          : cert.position === 3
                                            ? "bg-orange-500/15 shadow-[0_0_20px_rgba(249,115,22,0.15)]"
                                            : "bg-cyan-500/15"
                                  }`}
                                >
                                  {getPositionEmoji(
                                    cert.position,
                                    cert.certificate_type,
                                  )}
                                </div>
                                {cert.position === 1 && !isParticipation && (
                                  <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-amber-400 animate-pulse" />
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <h3 className="text-sm sm:text-base font-bold text-white truncate group-hover:text-cyan-100 transition-colors">
                                  {cert.event_name}
                                </h3>
                                <div className="flex items-center gap-2 mt-1">
                                  <span
                                    className={`text-xs font-semibold ${
                                      isParticipation
                                        ? "text-cyan-300"
                                        : cert.position === 1
                                          ? "text-amber-400"
                                          : cert.position === 2
                                            ? "text-slate-300"
                                            : cert.position === 3
                                              ? "text-orange-400"
                                              : "text-cyan-400"
                                    }`}
                                  >
                                    {getPositionLabel(
                                      cert.position,
                                      cert.certificate_type,
                                    )}
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={() =>
                                  handleCertificateDownload(
                                    cert.event_id,
                                    certTypeParam,
                                    cert.event_name,
                                  )
                                }
                                disabled={isDownloading}
                                className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all duration-300 ${
                                  isDownloading
                                    ? "bg-cyan-950/40 border border-cyan-500/20 text-cyan-400/50"
                                    : "bg-gradient-to-r from-cyan-950/60 to-cyan-900/40 border border-cyan-500/30 text-cyan-300 hover:border-cyan-400/60 hover:text-white hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] active:scale-95"
                                }`}
                              >
                                {isDownloading ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Download className="w-3.5 h-3.5" />
                                )}
                                <span className="hidden sm:inline">
                                  {isDownloading
                                    ? "Downloading..."
                                    : "Download"}
                                </span>
                              </button>
                            </div>

                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Section 3: Contact for Certificate Queries */}
        {!isAdmin && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-500/15">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  Contact for Queries
                </h2>
              </div>
            </div>

            <p className="text-xs text-slate-400 font-light">
              For any queries or issues related to certificates, please contact:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { name: "Siva Sanjay", phone: "+91 7871610716" },
                { name: "Shevaani", phone: "+91 8270005275" },
              ].map((contact) => (
                <a
                  key={contact.name}
                  href={`tel:${contact.phone}`}
                  className="group relative flex items-center justify-between p-4 rounded-2xl bg-[#020b18]/60 border border-cyan-500/15 hover:border-cyan-400/40 hover:bg-cyan-950/30 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.1)] overflow-hidden"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-105 group-hover:bg-cyan-500/20 group-hover:border-cyan-400/40 transition-all shrink-0 shadow-[0_0_10px_rgba(0,240,255,0.1)]">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-cyan-200 transition-colors">
                        {contact.name}
                      </h3>
                      <p className="text-xs font-mono text-cyan-400/80 mt-0.5 flex items-center gap-1.5">
                        <span>{contact.phone}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono uppercase tracking-wider bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 group-hover:border-cyan-400/60 group-hover:text-white group-hover:shadow-[0_0_12px_rgba(0,240,255,0.25)] transition-all shrink-0">
                    <Phone className="w-3 h-3 text-cyan-400" />
                    <span>Call</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Security & Password Change */}
        {!isAdmin && (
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
              <form
                onSubmit={handlePasswordChange}
                className="space-y-5 p-5 rounded-2xl bg-[#020b18]/60 border border-cyan-500/20"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="oldPassword"
                      className="text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5 text-cyan-400" /> Current
                      Password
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
                      <Lock className="w-3.5 h-3.5 text-cyan-400" /> New
                      Password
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
                      <Lock className="w-3.5 h-3.5 text-cyan-400" /> Confirm New
                      Password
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
                      passwordForm.newPassword !==
                        passwordForm.confirmPassword && (
                        <div className="flex items-center gap-1.5 text-red-400 text-xs mt-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            New password and confirm new password do not match
                          </span>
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
                            requirement.valid
                              ? "text-emerald-400"
                              : "text-red-400"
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
                      passwordForm.newPassword !==
                        passwordForm.confirmPassword ||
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
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
