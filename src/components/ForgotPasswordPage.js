import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail, Lock, KeyRound, ShieldCheck, AlertCircle, Check, X, Loader2, Clock, } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { env } from "../config/env";
import PasswordInput from "./PasswordInput";
const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};
const ForgotPasswordPage = () => {
    const navigate = useNavigate();
    const auth = useAuth();
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [step, setStep] = useState("email");
    const [timeLeft, setTimeLeft] = useState(env.otpTimerSeconds);
    const passwordRequirements = [
        { label: "At least 8 characters", valid: newPassword.length >= 8 },
        { label: "At least one uppercase letter", valid: /[A-Z]/.test(newPassword) },
        { label: "At least one number", valid: /[0-9]/.test(newPassword) },
        { label: "At least one special character", valid: /[^A-Za-z0-9]/.test(newPassword) },
    ];
    const isPasswordValid = passwordRequirements.every((requirement) => requirement.valid);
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
                    setStep("email");
                    setOtp("");
                    auth.setError("OTP has expired. Please request a new verification OTP.");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [step]);
    const handleGetOTP = async (e) => {
        e.preventDefault();
        await auth.getOTP(email);
        if (!auth.error) {
            setStep("otp");
        }
    };
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        await auth.verifyOTP(email, otp);
        if (!auth.error) {
            setStep("password");
        }
    };
    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!isPasswordValid) {
            return;
        }
        await auth.resetPassword(newPassword);
        if (!auth.error) {
            setEmail("");
            setOtp("");
            setNewPassword("");
            setStep("email");
            navigate("/login");
        }
    };
    return (_jsxs("div", { className: "flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-xl w-full mx-auto font-inter flex flex-col justify-center", children: [_jsx("div", { className: "flex items-center justify-between mb-8 lg:hidden", children: _jsxs("button", { onClick: () => navigate("/login"), className: "btn-pill-outline px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]", children: [_jsx(ArrowLeft, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "BACK TO LOGIN" })] }) }), _jsxs("div", { className: "aquatic-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden", children: [_jsx("div", { className: "absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" }), _jsxs("div", { className: "flex items-center justify-center gap-2 mb-8 text-xs font-mono", children: [_jsx("span", { className: `px-3 py-1 rounded-full border transition-all ${step === "email"
                                    ? "border-cyan-400 bg-cyan-950/80 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                                    : "border-slate-800 bg-slate-900/60 text-slate-400"}`, children: "1. Email" }), _jsx("span", { className: "text-slate-600", children: "\u2192" }), _jsx("span", { className: `px-3 py-1 rounded-full border transition-all ${step === "otp"
                                    ? "border-cyan-400 bg-cyan-950/80 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                                    : "border-slate-800 bg-slate-900/60 text-slate-400"}`, children: "2. OTP" }), _jsx("span", { className: "text-slate-600", children: "\u2192" }), _jsx("span", { className: `px-3 py-1 rounded-full border transition-all ${step === "password"
                                    ? "border-cyan-400 bg-cyan-950/80 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                                    : "border-slate-800 bg-slate-900/60 text-slate-400"}`, children: "3. Password" })] }), _jsxs("div", { className: "text-center mb-8", children: [_jsx("div", { className: "w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center mb-4 mx-auto", children: step === "email" ? (_jsx(Mail, { className: "w-7 h-7 text-cyan-400" })) : step === "otp" ? (_jsx(ShieldCheck, { className: "w-7 h-7 text-cyan-400" })) : (_jsx(KeyRound, { className: "w-7 h-7 text-cyan-400" })) }), _jsx("p", { className: "text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-1", children: "ACCOUNT RECOVERY" }), _jsx("h1", { className: "font-outfit text-3xl sm:text-4xl font-black text-white tracking-tight uppercase", children: step === "email"
                                    ? "FORGOT PASSWORD"
                                    : step === "otp"
                                        ? "VERIFY OTP"
                                        : "NEW PASSWORD" }), _jsx("p", { className: "text-slate-400 text-xs sm:text-sm font-light mt-2 max-w-sm mx-auto", children: step === "email"
                                    ? "Enter your registered email address to receive a verification OTP."
                                    : step === "otp"
                                        ? `Enter the OTP sent to ${email}`
                                        : "Set a strong, new password for your SYNC'26 account." })] }), auth.error && (_jsxs("div", { className: "mb-6 bg-red-950/60 border border-red-500/40 text-red-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(AlertCircle, { className: "w-4 h-4 text-red-400 shrink-0" }), _jsx("span", { children: auth.error })] }), _jsx("button", { className: "text-red-400 hover:text-red-200 text-base font-bold px-1 transition-colors cursor-pointer", onClick: () => auth.clearError(), "aria-label": "Close error", children: "\u00D7" })] })), step === "email" && (_jsxs("form", { onSubmit: handleGetOTP, className: "space-y-5", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "email", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Mail, { className: "w-3.5 h-3.5 text-cyan-400" }), " Email Address"] }), _jsx("input", { id: "email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), required: true, placeholder: "name@example.com", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsx("button", { type: "submit", disabled: auth.isLoading, className: "btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2", children: auth.isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-4 h-4 animate-spin text-cyan-300" }), _jsx("span", { children: "SENDING OTP..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "SEND VERIFICATION OTP" }), _jsx(ArrowRight, { className: "w-4 h-4 text-cyan-300" })] })) })] })), step === "otp" && (_jsxs("form", { onSubmit: handleVerifyOTP, className: "space-y-6", children: [_jsxs("div", { className: "space-y-3 text-center", children: [_jsxs("div", { className: `inline-flex items-center gap-2 text-xs font-mono px-3.5 py-1.5 rounded-full border mb-1 transition-all ${timeLeft <= 60
                                            ? "bg-red-950/60 border-red-500/40 text-red-400 animate-pulse"
                                            : "bg-cyan-950/60 border-cyan-500/30 text-cyan-400"}`, children: [_jsx(Clock, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["OTP expires in ", _jsx("strong", { className: "text-white", children: formatTime(timeLeft) })] })] }), _jsx("label", { htmlFor: "otp", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 block", children: "Verification Code (OTP)" }), _jsx("input", { id: "otp", type: "text", value: otp, onChange: (e) => setOtp(e.target.value), required: true, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full bg-[#030e20]/90 border border-cyan-500/40 rounded-xl px-4 py-3.5 text-center text-2xl font-mono tracking-[0.4em] text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all shadow-inner" }), _jsxs("p", { className: "text-xs text-slate-400 mt-2", children: ["Entered the wrong email?", " ", _jsx("button", { type: "button", onClick: () => setStep("email"), className: "text-cyan-400 hover:text-cyan-300 underline cursor-pointer font-medium", children: "Change email" })] })] }), _jsx("button", { type: "submit", disabled: auth.isLoading || !otp.trim(), className: "btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all", children: auth.isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-4 h-4 animate-spin text-cyan-300" }), _jsx("span", { children: "VERIFYING..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Check, { className: "w-4 h-4 text-cyan-300" }), _jsx("span", { children: "VERIFY OTP" })] })) })] })), step === "password" && (_jsxs("form", { onSubmit: handleResetPassword, className: "space-y-5", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "newPassword", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-cyan-400" }), " New Password"] }), _jsx(PasswordInput, { id: "newPassword", value: newPassword, onChange: (e) => setNewPassword(e.target.value), required: true, placeholder: "Enter new password" })] }), newPassword && (_jsxs("div", { className: "p-3.5 rounded-xl bg-[#020b18]/70 border border-cyan-500/20", children: [_jsx("p", { className: "text-[11px] font-mono text-cyan-300 uppercase tracking-wider mb-2", children: "Password Requirements:" }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs", children: passwordRequirements.map((requirement) => (_jsxs("div", { className: `flex items-center gap-1.5 transition-colors ${requirement.valid ? "text-emerald-400" : "text-red-400"}`, children: [requirement.valid ? (_jsx(Check, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" })) : (_jsx(X, { className: "w-3.5 h-3.5 text-red-400 shrink-0" })), _jsx("span", { children: requirement.label })] }, requirement.label))) })] })), _jsx("button", { type: "submit", disabled: auth.isLoading || !isPasswordValid, className: "btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2", children: auth.isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-4 h-4 animate-spin text-cyan-300" }), _jsx("span", { children: "RESETTING..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Check, { className: "w-4 h-4 text-cyan-300" }), _jsx("span", { children: "RESET PASSWORD" })] })) })] })), _jsx("div", { className: "mt-8 pt-6 border-t border-cyan-500/15 text-center", children: _jsx("button", { type: "button", className: "text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer", onClick: () => navigate("/login"), children: "\u2190 Back to Login" }) })] })] }));
};
export default ForgotPasswordPage;
