import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, UserPlus, ShieldCheck, Mail, Lock, Phone, Building2, GraduationCap, Calendar, User, Hash, AlertCircle, Check, X, Loader2, Clock, } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { env } from "../config/env";
import PasswordInput from "./PasswordInput";
const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};
const RegisterPage = () => {
    const navigate = useNavigate();
    const auth = useAuth();
    const [step, setStep] = useState("details");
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
        { label: "At least 8 characters", valid: registrationData.password.length >= 8 },
        { label: "At least one uppercase letter", valid: /[A-Z]/.test(registrationData.password) },
        { label: "At least one number", valid: /[0-9]/.test(registrationData.password) },
        { label: "At least one special character", valid: /[^A-Za-z0-9]/.test(registrationData.password) },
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
    const handleInitiateRegistration = async (e) => {
        e.preventDefault();
        if (!isPasswordValid || registrationData.password !== confirmPassword) {
            auth.setError(registrationData.password !== confirmPassword
                ? "Passwords do not match"
                : "Password does not meet all requirements");
            return;
        }
        try {
            await auth.registerUser(registrationData);
            setStep("otp");
        }
        catch {
            return;
        }
    };
    const handleVerifyRegistration = async (e) => {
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
        }
        catch {
            return;
        }
    };
    return (_jsxs("div", { className: "flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-3xl w-full mx-auto font-inter flex flex-col justify-center", children: [_jsx("div", { className: "flex items-center justify-between mb-8 lg:hidden", children: _jsxs("button", { onClick: () => navigate("/"), className: "btn-pill-outline px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]", children: [_jsx(ArrowLeft, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "BACK TO HOME" })] }) }), _jsxs("div", { className: "aquatic-card rounded-3xl p-6 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden", children: [_jsx("div", { className: "absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" }), _jsxs("div", { className: "flex items-center justify-center gap-3 mb-8", children: [_jsxs("div", { className: `flex items-center gap-2 text-xs font-mono uppercase tracking-wider ${step === "details" ? "text-cyan-400" : "text-emerald-400"}`, children: [_jsx("span", { className: `w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border ${step === "details"
                                            ? "border-cyan-400 bg-cyan-950/80 text-cyan-300"
                                            : "border-emerald-400 bg-emerald-950/80 text-emerald-300"}`, children: step === "otp" ? "✓" : "1" }), _jsx("span", { children: "Details" })] }), _jsx("div", { className: "w-10 h-[1px] bg-cyan-500/30" }), _jsxs("div", { className: `flex items-center gap-2 text-xs font-mono uppercase tracking-wider ${step === "otp" ? "text-cyan-400" : "text-slate-500"}`, children: [_jsx("span", { className: `w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border ${step === "otp"
                                            ? "border-cyan-400 bg-cyan-950/80 text-cyan-300"
                                            : "border-slate-700 bg-slate-900 text-slate-500"}`, children: "2" }), _jsx("span", { children: "Verify OTP" })] })] }), _jsxs("div", { className: "text-center mb-8", children: [_jsx("div", { className: "w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center mb-4 mx-auto", children: step === "details" ? (_jsx(UserPlus, { className: "w-7 h-7 text-cyan-400" })) : (_jsx(ShieldCheck, { className: "w-7 h-7 text-cyan-400" })) }), _jsx("p", { className: "text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-1", children: "SYNC'26 REGISTRATION" }), _jsx("h1", { className: "font-outfit text-3xl sm:text-4xl font-black text-white tracking-tight uppercase", children: step === "details" ? "CREATE ACCOUNT" : "VERIFY EMAIL" }), _jsx("p", { className: "text-slate-400 text-xs sm:text-sm font-light mt-2 max-w-md mx-auto", children: step === "details"
                                    ? "Register to participate in hackathons, workshops, and flagship events."
                                    : `Enter the one-time verification code sent to ${registrationData.email}` })] }), auth.error && (_jsxs("div", { className: "mb-6 bg-red-950/60 border border-red-500/40 text-red-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(AlertCircle, { className: "w-4 h-4 text-red-400 shrink-0" }), _jsx("span", { children: auth.error })] }), _jsx("button", { className: "text-red-400 hover:text-red-200 text-base font-bold px-1 transition-colors cursor-pointer", onClick: () => auth.clearError(), "aria-label": "Close error", children: "\u00D7" })] })), step === "details" && (_jsxs("form", { onSubmit: handleInitiateRegistration, className: "grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "register_number", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Hash, { className: "w-3.5 h-3.5 text-cyan-400" }), " Register Number"] }), _jsx("input", { id: "register_number", value: registrationData.register_number, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            register_number: e.target.value,
                                        })), required: true, placeholder: "e.g. 2021BCSE001", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "full_name", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(User, { className: "w-3.5 h-3.5 text-cyan-400" }), " Full Name"] }), _jsx("input", { id: "full_name", value: registrationData.full_name, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            full_name: e.target.value,
                                        })), required: true, placeholder: "John Doe", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "email", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Mail, { className: "w-3.5 h-3.5 text-cyan-400" }), " Email Address"] }), _jsx("input", { id: "email", type: "email", value: registrationData.email, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            email: e.target.value,
                                        })), required: true, placeholder: "name@example.com", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "phone", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Phone, { className: "w-3.5 h-3.5 text-cyan-400" }), " Phone Number"] }), _jsx("input", { id: "phone", type: "tel", value: registrationData.phone, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            phone: e.target.value,
                                        })), required: true, placeholder: "+91 9876543210", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "college", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Building2, { className: "w-3.5 h-3.5 text-cyan-400" }), " College / Institution"] }), _jsx("input", { id: "college", value: registrationData.college, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            college: e.target.value,
                                        })), required: true, placeholder: "Enter college name", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "department", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(GraduationCap, { className: "w-3.5 h-3.5 text-cyan-400" }), " Department"] }), _jsx("input", { id: "department", value: registrationData.department, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            department: e.target.value,
                                        })), required: true, placeholder: "e.g. Computer Science", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "year", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-cyan-400" }), " Year of Study"] }), _jsxs("select", { id: "year", value: registrationData.year, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            year: Number(e.target.value),
                                        })), required: true, className: "w-full bg-[#030e20] border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner cursor-pointer", children: [_jsx("option", { value: 1, className: "bg-[#030e20] text-white", children: "1st Year" }), _jsx("option", { value: 2, className: "bg-[#030e20] text-white", children: "2nd Year" }), _jsx("option", { value: 3, className: "bg-[#030e20] text-white", children: "3rd Year" }), _jsx("option", { value: 4, className: "bg-[#030e20] text-white", children: "4th Year" }), _jsx("option", { value: 5, className: "bg-[#030e20] text-white", children: "5th Year" })] })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "gender", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(User, { className: "w-3.5 h-3.5 text-cyan-400" }), " Gender"] }), _jsxs("select", { id: "gender", value: registrationData.gender, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            gender: e.target.value,
                                        })), required: true, className: "w-full bg-[#030e20] border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner cursor-pointer", children: [_jsx("option", { value: "Male", className: "bg-[#030e20] text-white", children: "Male" }), _jsx("option", { value: "Female", className: "bg-[#030e20] text-white", children: "Female" }), _jsx("option", { value: "Other", className: "bg-[#030e20] text-white", children: "Other" })] })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "password", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-cyan-400" }), " Password"] }), _jsx(PasswordInput, { id: "password", value: registrationData.password, onChange: (e) => setRegistrationData((prev) => ({
                                            ...prev,
                                            password: e.target.value,
                                        })), required: true, placeholder: "Create password" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "confirm-password", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-cyan-400" }), " Confirm Password"] }), _jsx(PasswordInput, { id: "confirm-password", value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), required: true, placeholder: "Confirm password" }), confirmPassword && registrationData.password !== confirmPassword && (_jsxs("div", { className: "flex items-center gap-1.5 text-red-400 text-xs mt-1", children: [_jsx(AlertCircle, { className: "w-3.5 h-3.5 shrink-0" }), _jsx("span", { children: "Passwords do not match" })] }))] }), registrationData.password && (_jsxs("div", { className: "sm:col-span-2 p-3.5 rounded-xl bg-[#020b18]/70 border border-cyan-500/20", children: [_jsx("p", { className: "text-[11px] font-mono text-cyan-300 uppercase tracking-wider mb-2", children: "Password Requirements:" }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs", children: passwordRequirements.map((requirement) => (_jsxs("div", { className: `flex items-center gap-1.5 transition-colors ${requirement.valid ? "text-emerald-400" : "text-red-400"}`, children: [requirement.valid ? (_jsx(Check, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" })) : (_jsx(X, { className: "w-3.5 h-3.5 text-red-400 shrink-0" })), _jsx("span", { children: requirement.label })] }, requirement.label))) })] })), _jsx("button", { type: "submit", disabled: auth.isLoading ||
                                    !isPasswordValid ||
                                    registrationData.password !== confirmPassword, className: "btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-40 disabled:cursor-not-allowed transition-all mt-2 sm:col-span-2", children: auth.isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-4 h-4 animate-spin text-cyan-300" }), _jsx("span", { children: "REGISTERING..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "CONTINUE TO VERIFICATION" }), _jsx(ArrowRight, { className: "w-4 h-4 text-cyan-300" })] })) })] })), step === "otp" && (_jsxs("form", { onSubmit: handleVerifyRegistration, className: "space-y-6 max-w-md mx-auto", children: [_jsxs("div", { className: "space-y-3 text-center", children: [_jsxs("div", { className: `inline-flex items-center gap-2 text-xs font-mono px-3.5 py-1.5 rounded-full border mb-1 transition-all ${timeLeft <= 60
                                            ? "bg-red-950/60 border-red-500/40 text-red-400 animate-pulse"
                                            : "bg-cyan-950/60 border-cyan-500/30 text-cyan-400"}`, children: [_jsx(Clock, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["OTP expires in ", _jsx("strong", { className: "text-white", children: formatTime(timeLeft) })] })] }), _jsx("label", { htmlFor: "otp", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 block", children: "Verification Code (OTP)" }), _jsx("input", { id: "otp", type: "text", value: otp, onChange: (e) => setOtp(e.target.value), required: true, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full bg-[#030e20]/90 border border-cyan-500/40 rounded-xl px-4 py-3.5 text-center text-2xl font-mono tracking-[0.4em] text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all shadow-inner" }), _jsxs("p", { className: "text-xs text-slate-400 mt-2", children: ["Entered the wrong email?", " ", _jsx("button", { type: "button", onClick: () => setStep("details"), className: "text-cyan-400 hover:text-cyan-300 underline cursor-pointer font-medium", children: "Change details" })] })] }), _jsx("button", { type: "submit", disabled: auth.isLoading || !otp.trim(), className: "btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-40 disabled:cursor-not-allowed transition-all", children: auth.isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-4 h-4 animate-spin text-cyan-300" }), _jsx("span", { children: "VERIFYING..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Check, { className: "w-4 h-4 text-cyan-300" }), _jsx("span", { children: "VERIFY & COMPLETE REGISTRATION" })] })) })] })), _jsx("div", { className: "mt-8 pt-6 border-t border-cyan-500/15 text-center", children: _jsxs("p", { className: "text-xs text-slate-400", children: ["Already have an account?", " ", _jsx("button", { type: "button", className: "text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer ml-1", onClick: () => navigate("/login"), children: "Sign in \u2192" })] }) })] })] }));
};
export default RegisterPage;
