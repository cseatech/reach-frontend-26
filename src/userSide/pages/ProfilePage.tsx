import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  KeyRound,
  Lock,
  Check,
  X,
  Hash,
  AlertCircle,
  LogOut,
  Loader2,
  Shield,
  QrCode,
  Trophy,
  Award,
  Download,
  Zap,
  HelpCircle,
  CalendarDays,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "../../context/AuthContext";
import { authAPI } from "../../services/api";
import PasswordInput from "../components/general/PasswordInput";
import "../styles/reachAuth.css";

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const shouldReduceMotion = useReducedMotion();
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
    if (!cseaCode) return;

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
  }, [auth.user?.csea_code]);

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
      <div className="reach-auth-page reach-auth-page--narrow">
        <div className="reach-auth-card">
          <div className="reach-profile-loading">
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>Loading profile...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reach-auth-page reach-auth-page--profile">
      {/* Top Action Bar (mobile / tablet) */}
      <div className="reach-auth-topbar justify-end">
        <button
          type="button"
          className="reach-auth-btn reach-auth-btn--danger reach-auth-btn--sm"
          onClick={() => {
            auth.logout();
            navigate("/login", { replace: true });
          }}
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>

      <div className="reach-auth-card reach-auth-card--profile">
        {/* Profile Header */}
        <div className="reach-profile-header">
          <div className="reach-profile-identity">
            <div className="reach-profile-avatar" aria-hidden="true">
              <User className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <span className="reach-profile-badge">Participant</span>
              <h1 className="reach-profile-name">
                {auth.user.name || formData.full_name}
              </h1>
              <p className="reach-profile-email">{auth.user.email}</p>
            </div>
          </div>

          {readOnlyData.csea_code && (
            <div className="reach-profile-code-box">
              <span className="reach-profile-code-label">CSEA code</span>
              <span className="reach-profile-code-value">
                {readOnlyData.csea_code}
              </span>
            </div>
          )}
        </div>

        {/* Global Error Banner */}
        {auth.error && (
          <div
            role="alert"
            className="reach-auth-alert reach-auth-alert--error reach-auth-alert--inline"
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

        {/* Section 1: Account Credentials */}
        <section className="reach-profile-section">
          <div className="reach-profile-section-head">
            <div className="reach-profile-section-title-group">
              <Shield className="w-4 h-4" aria-hidden="true" />
              <h2 className="reach-profile-section-title">
                Account credentials
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label inline-flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" aria-hidden="true" />
                <span>CSEA code</span>
              </span>
              <p className="reach-profile-data-value reach-profile-data-value--accent">
                {readOnlyData.csea_code || "Not generated"}
              </p>
            </div>

            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label inline-flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Register number</span>
              </span>
              <p className="reach-profile-data-value reach-profile-data-value--mono">
                {readOnlyData.register_number || "Not specified"}
              </p>
            </div>

            <div className="reach-profile-data-box sm:col-span-2">
              <span className="reach-profile-data-label inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Registered email address</span>
              </span>
              <p className="reach-profile-data-value">{readOnlyData.email}</p>
            </div>
          </div>
        </section>

        {/* Section 2: Personal Information */}
        <section className="reach-profile-section">
          <div className="reach-profile-section-head">
            <div className="reach-profile-section-title-group">
              <User className="w-4 h-4" aria-hidden="true" />
              <h2 className="reach-profile-section-title">
                Personal information
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label">Full name</span>
              <p className="reach-profile-data-value">
                {formData.full_name || "Not specified"}
              </p>
            </div>

            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label">Phone number</span>
              <p className="reach-profile-data-value reach-profile-data-value--mono">
                {formData.phone || "Not specified"}
              </p>
            </div>

            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label">College</span>
              <p className="reach-profile-data-value">
                {formData.college || "Not specified"}
              </p>
            </div>

            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label">Department</span>
              <p className="reach-profile-data-value">
                {formData.department || "Not specified"}
              </p>
            </div>

            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label">Year of study</span>
              <p className="reach-profile-data-value">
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

            <div className="reach-profile-data-box">
              <span className="reach-profile-data-label">Gender</span>
              <p className="reach-profile-data-value">
                {formData.gender || "Not specified"}
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: QR Pass */}
        {readOnlyData.csea_code && (
          <section className="reach-profile-section">
            <button
              type="button"
              onClick={() => setShowQrCode(!showQrCode)}
              aria-expanded={showQrCode}
              className="reach-profile-section-head reach-profile-section-head--interactive"
            >
              <div className="reach-profile-section-title-group">
                <QrCode className="w-4 h-4" aria-hidden="true" />
                <h2 className="reach-profile-section-title">Your QR pass</h2>
              </div>
              <ChevronDown
                className={`w-4 h-4 reach-profile-chevron ${
                  showQrCode ? "reach-profile-chevron--open" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <div className="reach-profile-note">
              <strong>Note:</strong> Take a screenshot — you need this QR pass
              to participate in the events.
            </div>

            <AnimatePresence initial={false}>
              {showQrCode && (
                <motion.div
                  initial={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, height: "auto" }
                  }
                  exit={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.25,
                    ease: "easeInOut",
                  }}
                  className="overflow-hidden"
                >
                  <div className="reach-profile-qr-wrap">
                    <div className="reach-profile-qr-frame">
                      <div className="reach-profile-qr-canvas">
                        <QRCodeSVG
                          value={readOnlyData.csea_code}
                          size={180}
                          level="H"
                          bgColor="#F7EFE6"
                          fgColor="#0F0E0D"
                        />
                      </div>

                      <div className="reach-profile-qr-meta">
                        <span className="reach-profile-code-label">
                          CSEA code
                        </span>
                        <p className="reach-profile-qr-code">
                          {readOnlyData.csea_code}
                        </p>
                      </div>
                    </div>

                    <p
                      className="mt-3 text-sm m-0"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Scan at the venue for instant check-in
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}

        {/* Section 4: Participated Events */}
        <section className="reach-profile-section">
          <button
            type="button"
            onClick={() => setExpandedEvents(!expandedEvents)}
            aria-expanded={expandedEvents}
            className="reach-profile-section-head reach-profile-section-head--interactive"
          >
            <div className="reach-profile-section-title-group">
              <Zap className="w-4 h-4" aria-hidden="true" />
              <h2 className="reach-profile-section-title">
                Participated events
              </h2>
              {!eventsLoading && participatedEvents.length > 0 && (
                <span className="reach-profile-count-badge">
                  {participatedEvents.length}
                </span>
              )}
            </div>
            <ChevronDown
              className={`w-4 h-4 reach-profile-chevron ${
                expandedEvents ? "reach-profile-chevron--open" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {expandedEvents && (
              <motion.div
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, height: "auto" }
                }
                exit={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.25,
                  ease: "easeInOut",
                }}
                className="overflow-hidden"
              >
                {eventsLoading ? (
                  <div className="reach-profile-loading">
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Loading events...</span>
                  </div>
                ) : participatedEvents.length === 0 ? (
                  <div className="reach-profile-empty">
                    <div className="reach-profile-empty-icon" aria-hidden="true">
                      <CalendarDays className="w-6 h-6" />
                    </div>
                    <p
                      className="text-sm font-medium m-0"
                      style={{ color: "var(--color-light)" }}
                    >
                      No events registered yet
                    </p>
                    <p className="text-sm mt-1 mb-0">
                      Events you participate in will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {participatedEvents.map((event: any, idx: number) => (
                      <div
                        key={`${event.event_id}-${idx}`}
                        className="reach-profile-event-card flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3
                              className="text-base font-medium leading-snug m-0 break-words"
                              style={{ color: "var(--color-light)" }}
                            >
                              {event.event_name}
                            </h3>
                            <span
                              className={`reach-profile-tag shrink-0 ${
                                event.event_type === "Tech"
                                  ? "reach-profile-tag--tech"
                                  : ""
                              }`}
                            >
                              {event.event_type || "Event"}
                            </span>
                          </div>

                          {event.prize && (
                            <p
                              className="text-xs mt-2 mb-0 font-mono"
                              style={{ color: "var(--color-accent)" }}
                            >
                              ₹{event.prize.toLocaleString()} Prize Pool
                            </p>
                          )}
                        </div>

                        <div
                          className="pt-3 flex flex-wrap items-center gap-2"
                          style={{
                            borderTop: "var(--border-width) solid var(--border-default)",
                          }}
                        >
                          {certificates.some(
                            (c: any) =>
                              c.event_id === event.event_id &&
                              c.certificate_type === "Appreciation",
                          ) && (
                            <button
                              type="button"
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
                              className="reach-auth-btn reach-auth-btn--accent reach-auth-btn--sm flex-1"
                              title="Download Winner / Appreciation Certificate"
                            >
                              {downloadingCert ===
                              `${event.event_id}-appreciation` ? (
                                <Loader2
                                  className="w-3.5 h-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Trophy
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {downloadingCert ===
                                `${event.event_id}-appreciation`
                                  ? "Downloading..."
                                  : "Winner certificate"}
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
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
                            className="reach-auth-btn reach-auth-btn--outline reach-auth-btn--sm flex-1"
                            title="Download Participation Certificate"
                          >
                            {downloadingCert ===
                            `${event.event_id}-participation` ? (
                              <Loader2
                                className="w-3.5 h-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Download
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {downloadingCert ===
                              `${event.event_id}-participation`
                                ? "Downloading..."
                                : "Participation cert"}
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Section 5: Certificates & Awards */}
        <section className="reach-profile-section">
          <button
            type="button"
            onClick={() => setExpandedCerts(!expandedCerts)}
            aria-expanded={expandedCerts}
            className="reach-profile-section-head reach-profile-section-head--interactive"
          >
            <div className="reach-profile-section-title-group">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <h2 className="reach-profile-section-title">
                Certificates &amp; awards
              </h2>
              {!certsLoading && certificates.length > 0 && (
                <span className="reach-profile-count-badge">
                  {certificates.length}
                </span>
              )}
            </div>
            <ChevronDown
              className={`w-4 h-4 reach-profile-chevron ${
                expandedCerts ? "reach-profile-chevron--open" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {expandedCerts && (
              <motion.div
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, height: "auto" }
                }
                exit={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.25,
                  ease: "easeInOut",
                }}
                className="overflow-hidden"
              >
                {certsLoading ? (
                  <div className="reach-profile-loading">
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Loading certificates...</span>
                  </div>
                ) : certificates.length === 0 ? (
                  <div className="reach-profile-empty">
                    <div className="reach-profile-empty-icon" aria-hidden="true">
                      <Award className="w-6 h-6" />
                    </div>
                    <p
                      className="text-sm font-medium m-0"
                      style={{ color: "var(--color-light)" }}
                    >
                      No certificates yet
                    </p>
                    <p className="text-sm mt-1 mb-0">
                      Win events to earn certificates and trophies.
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
                        <div
                          key={`${cert.event_name}-${cert.certificate_type}-${idx}`}
                          className="reach-profile-cert-card flex flex-col sm:flex-row sm:items-center gap-3.5"
                        >
                          <div className="flex items-center gap-3.5 flex-1 min-w-0">
                            <div
                              className={`reach-profile-cert-icon ${
                                !isParticipation && cert.position === 1
                                  ? "reach-profile-cert-icon--gold"
                                  : "reach-profile-cert-icon--secondary"
                              }`}
                              aria-hidden="true"
                            >
                              {getPositionEmoji(
                                cert.position,
                                cert.certificate_type,
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <h3
                                className="text-base font-medium m-0 truncate"
                                style={{ color: "var(--color-light)" }}
                              >
                                {cert.event_name}
                              </h3>
                              <p
                                className="text-xs font-mono uppercase tracking-wider mt-1 mb-0"
                                style={{
                                  color: isParticipation
                                    ? "var(--text-secondary)"
                                    : "var(--color-accent)",
                                }}
                              >
                                {getPositionLabel(
                                  cert.position,
                                  cert.certificate_type,
                                )}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleCertificateDownload(
                                cert.event_id,
                                certTypeParam,
                                cert.event_name,
                              )
                            }
                            disabled={isDownloading}
                            className="reach-auth-btn reach-auth-btn--outline shrink-0 w-full sm:w-auto"
                          >
                            {isDownloading ? (
                              <Loader2
                                className="w-4 h-4 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Download
                                className="w-4 h-4"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {isDownloading ? "Downloading..." : "Download"}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Section 6: Contact for Certificate Queries */}
        <section className="reach-profile-section">
          <div className="reach-profile-section-head">
            <div className="reach-profile-section-title-group">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <h2 className="reach-profile-section-title">
                Contact for queries
              </h2>
            </div>
          </div>

          <p
            className="text-sm m-0"
            style={{ color: "var(--text-secondary)" }}
          >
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
                className="reach-profile-contact-card"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="reach-profile-empty-icon m-0 shrink-0"
                    style={{ margin: 0, width: "2.5rem", height: "2.5rem" }}
                    aria-hidden="true"
                  >
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="text-sm font-medium m-0"
                      style={{ color: "var(--color-light)" }}
                    >
                      {contact.name}
                    </h3>
                    <p
                      className="text-xs font-mono mt-0.5 mb-0"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {contact.phone}
                    </p>
                  </div>
                </div>

                <span className="reach-profile-tag shrink-0">Call</span>
              </a>
            ))}
          </div>
        </section>

        {/* Section 7: Security & Password */}
        <section className="reach-profile-section">
          <div className="reach-profile-section-head">
            <div className="reach-profile-section-title-group">
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              <h2 className="reach-profile-section-title">
                Security &amp; password
              </h2>
            </div>
            {!showPasswordForm && (
              <button
                type="button"
                className="reach-auth-btn reach-auth-btn--outline reach-auth-btn--sm"
                onClick={() => {
                  setPasswordMessage({ type: "", text: "" });
                  setShowPasswordForm(true);
                }}
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Change password</span>
              </button>
            )}
          </div>

          {passwordMessage.text && (
            <div
              role="status"
              className={`reach-auth-alert reach-auth-alert--inline ${
                passwordMessage.type === "success"
                  ? "reach-auth-alert--success"
                  : "reach-auth-alert--error"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {passwordMessage.type === "success" ? (
                  <Check
                    className="w-4 h-4 reach-auth-alert--success-icon"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="w-4 h-4 reach-auth-alert--error-icon"
                    aria-hidden="true"
                  />
                )}
                <span>{passwordMessage.text}</span>
              </div>
            </div>
          )}

          {showPasswordForm && (
            <form
              onSubmit={handlePasswordChange}
              className="reach-profile-password-panel reach-auth-form"
            >
              <div className="reach-auth-form--grid">
                <div className="reach-auth-field reach-auth-col-span-2">
                  <label htmlFor="oldPassword" className="reach-auth-label">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Current password</span>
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
                    className="reach-auth-input reach-auth-password-input"
                    toggleClassName="reach-auth-password-toggle"
                  />
                </div>

                <div className="reach-auth-field">
                  <label htmlFor="newPassword" className="reach-auth-label">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>New password</span>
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
                    className="reach-auth-input reach-auth-password-input"
                    toggleClassName="reach-auth-password-toggle"
                  />
                </div>

                <div className="reach-auth-field">
                  <label htmlFor="confirmPassword" className="reach-auth-label">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Confirm new password</span>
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
                    className="reach-auth-input reach-auth-password-input"
                    toggleClassName="reach-auth-password-toggle"
                  />
                  {passwordForm.confirmPassword &&
                    passwordForm.newPassword !==
                      passwordForm.confirmPassword && (
                      <div className="reach-auth-field-error">
                        <AlertCircle
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          New password and confirm new password do not match
                        </span>
                      </div>
                    )}
                </div>
              </div>

              {passwordForm.newPassword && (
                <div
                  className="reach-auth-requirements"
                  style={{ backgroundColor: "var(--color-support)" }}
                >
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

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  className="reach-auth-btn reach-auth-btn--primary"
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
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Changing...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Update password</span>
                    </>
                  )}
                </button>

                <button
                  className="reach-auth-btn reach-auth-btn--outline"
                  type="button"
                  onClick={() => setShowPasswordForm(false)}
                  disabled={isChangingPassword}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
