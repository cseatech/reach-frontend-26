import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, Phone, Building2, GraduationCap, Calendar, Hash, KeyRound, Lock, Check, X, AlertCircle, Edit3, LogOut, Loader2, Shield, Save, } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";
const ProfilePage = () => {
    const navigate = useNavigate();
    const auth = useAuth();
    const isAdmin = auth.user?.role === "admin" || auth.user?.role === "superadmin";
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [profileMessage, setProfileMessage] = useState({
        type: "",
        text: "",
    });
    const [passwordMessage, setPasswordMessage] = useState({
        type: "",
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
    }, [auth, auth.user, auth.isLoading]);
    const handleChange = (e) => {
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
        }
        catch (error) {
            setProfileMessage({
                type: "error",
                text: error instanceof Error ? error.message : "Failed to update profile",
            });
            console.error(error);
        }
        finally {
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
    const handlePasswordChange = async (e) => {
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
            await auth.changePasswordUser(passwordForm.oldPassword, passwordForm.newPassword);
            setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
            setShowPasswordForm(false);
            setPasswordMessage({ type: "success", text: "Password changed successfully" });
        }
        catch (error) {
            setPasswordMessage({
                type: "error",
                text: error instanceof Error ? error.message : "Unable to change password",
            });
        }
        finally {
            setIsChangingPassword(false);
        }
    };
    if (!auth.user) {
        return (_jsx("div", { className: "min-h-screen pt-36 pb-24 px-4 flex items-center justify-center font-inter", children: _jsxs("div", { className: "aquatic-card rounded-2xl p-8 border border-cyan-500/30 flex items-center gap-3 text-cyan-300", children: [_jsx(Loader2, { className: "w-5 h-5 animate-spin text-cyan-400" }), _jsx("span", { children: "Loading profile..." })] }) }));
    }
    return (_jsxs("div", { className: "flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl w-full mx-auto font-inter flex flex-col", children: [_jsxs("div", { className: "flex items-center justify-between mb-8 lg:hidden", children: [_jsxs("button", { onClick: () => navigate("/"), className: "btn-pill-outline px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]", children: [_jsx(ArrowLeft, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "BACK TO HOME" })] }), _jsxs("button", { className: "px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900/60 hover:text-white transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)]", onClick: () => {
                            auth.logout();
                            navigate("/login", { replace: true });
                        }, children: [_jsx(LogOut, { className: "w-3.5 h-3.5 text-red-400" }), _jsx("span", { children: "LOGOUT" })] })] }), _jsxs("div", { className: "aquatic-card rounded-3xl p-6 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden space-y-8", children: [_jsx("div", { className: "absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" }), _jsxs("div", { className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-cyan-500/15", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "w-16 h-16 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center shrink-0", children: _jsx(User, { className: "w-8 h-8 text-cyan-400" }) }), _jsxs("div", { children: [_jsx("div", { className: "flex items-center gap-2 mb-1", children: _jsx("span", { className: "text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-cyan-400/40 bg-cyan-950/60 text-cyan-300", children: isAdmin ? "ADMINISTRATOR" : "PARTICIPANT" }) }), _jsx("h1", { className: "font-outfit text-2xl sm:text-3xl font-black text-white tracking-tight uppercase", children: auth.user.name || formData.full_name }), _jsx("p", { className: "text-slate-400 text-xs sm:text-sm font-light", children: auth.user.email })] })] }), !isAdmin && readOnlyData.csea_code && (_jsxs("div", { className: "px-4 py-3 rounded-2xl bg-cyan-950/50 border border-cyan-400/40 shadow-[0_0_20px_rgba(0,240,255,0.2)] text-left sm:text-right", children: [_jsx("span", { className: "text-[10px] font-mono uppercase text-cyan-300/80 tracking-widest block", children: "CSEA CODE" }), _jsx("span", { className: "text-base sm:text-lg font-mono font-bold text-cyan-400 tracking-wider", children: readOnlyData.csea_code })] }))] }), auth.error && (_jsxs("div", { className: "bg-red-950/60 border border-red-500/40 text-red-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(AlertCircle, { className: "w-4 h-4 text-red-400 shrink-0" }), _jsx("span", { children: auth.error })] }), _jsx("button", { className: "text-red-400 hover:text-red-200 text-base font-bold px-1 transition-colors cursor-pointer", onClick: () => auth.clearError(), "aria-label": "Close error", children: "\u00D7" })] })), profileMessage.text && (_jsxs("div", { className: `border text-xs px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg ${profileMessage.type === "success"
                            ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
                            : "bg-red-950/60 border-red-500/40 text-red-200"}`, children: [profileMessage.type === "success" ? (_jsx(Check, { className: "w-4 h-4 text-emerald-400 shrink-0" })) : (_jsx(AlertCircle, { className: "w-4 h-4 text-red-400 shrink-0" })), _jsx("span", { children: profileMessage.text })] })), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 pb-2 border-b border-cyan-500/15", children: [_jsx(Shield, { className: "w-4 h-4 text-cyan-400" }), _jsx("h2", { className: "text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold", children: "Account Credentials" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [!isAdmin && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "space-y-1", children: [_jsxs("label", { className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Hash, { className: "w-3.5 h-3.5 text-cyan-400" }), " CSEA CODE"] }), _jsx("div", { className: "bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-cyan-300 font-mono", children: readOnlyData.csea_code || "Not generated" })] }), _jsxs("div", { className: "space-y-1", children: [_jsxs("label", { className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Hash, { className: "w-3.5 h-3.5 text-cyan-400" }), " Register Number"] }), _jsx("div", { className: "bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-300 font-mono", children: readOnlyData.register_number || "Not specified" })] })] })), _jsxs("div", { className: `space-y-1 ${isAdmin ? "sm:col-span-2" : "sm:col-span-2"}`, children: [_jsxs("label", { className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Mail, { className: "w-3.5 h-3.5 text-cyan-400" }), " Registered Email Address"] }), _jsx("div", { className: "bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-300", children: readOnlyData.email })] })] })] }), !isAdmin && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-cyan-500/15", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(User, { className: "w-4 h-4 text-cyan-400" }), _jsx("h2", { className: "text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold", children: "Personal Information" })] }), !isEditing && (_jsxs("button", { className: "btn-pill-outline px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_12px_rgba(0,240,255,0.15)]", onClick: () => setIsEditing(true), children: [_jsx(Edit3, { className: "w-3 h-3 text-cyan-400" }), _jsx("span", { children: "Edit" })] }))] }), isEditing ? (_jsxs("div", { className: "space-y-5", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "full_name", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(User, { className: "w-3.5 h-3.5 text-cyan-400" }), " Full Name"] }), _jsx("input", { id: "full_name", type: "text", name: "full_name", value: formData.full_name, onChange: handleChange, placeholder: "Enter your full name", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "phone", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Phone, { className: "w-3.5 h-3.5 text-cyan-400" }), " Phone Number"] }), _jsx("input", { id: "phone", type: "tel", name: "phone", value: formData.phone, onChange: handleChange, placeholder: "Enter your phone number", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "college", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Building2, { className: "w-3.5 h-3.5 text-cyan-400" }), " College"] }), _jsx("input", { id: "college", type: "text", name: "college", value: formData.college, onChange: handleChange, placeholder: "Enter your college", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "department", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(GraduationCap, { className: "w-3.5 h-3.5 text-cyan-400" }), " Department"] }), _jsx("input", { id: "department", type: "text", name: "department", value: formData.department, onChange: handleChange, placeholder: "Enter your department", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "year", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-cyan-400" }), " Year"] }), _jsxs("select", { id: "year", name: "year", value: formData.year, onChange: handleChange, className: "w-full bg-[#030e20] border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner cursor-pointer", children: [_jsx("option", { value: "1", className: "bg-[#030e20] text-white", children: "1st Year" }), _jsx("option", { value: "2", className: "bg-[#030e20] text-white", children: "2nd Year" }), _jsx("option", { value: "3", className: "bg-[#030e20] text-white", children: "3rd Year" }), _jsx("option", { value: "4", className: "bg-[#030e20] text-white", children: "4th Year" })] })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "gender", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(User, { className: "w-3.5 h-3.5 text-cyan-400" }), " Gender"] }), _jsxs("select", { id: "gender", name: "gender", value: formData.gender, onChange: handleChange, className: "w-full bg-[#030e20] border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner cursor-pointer", children: [_jsx("option", { value: "Male", className: "bg-[#030e20] text-white", children: "Male" }), _jsx("option", { value: "Female", className: "bg-[#030e20] text-white", children: "Female" }), _jsx("option", { value: "Other", className: "bg-[#030e20] text-white", children: "Other" })] })] })] }), _jsxs("div", { className: "flex items-center gap-3 pt-2", children: [_jsx("button", { className: "btn-pill-glow px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] disabled:opacity-50 transition-all", onClick: handleSave, disabled: isLoading, children: isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin" }), _jsx("span", { children: "Saving..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Save, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "Save Changes" })] })) }), _jsx("button", { className: "btn-pill-outline px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:border-cyan-400 hover:text-white transition-all disabled:opacity-50", onClick: handleCancel, disabled: isLoading, children: "Cancel" })] })] })) : (_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5", children: [_jsxs("div", { className: "bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4", children: [_jsx("span", { className: "text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1", children: "Full Name" }), _jsx("p", { className: "text-sm font-semibold text-white", children: formData.full_name || "Not specified" })] }), _jsxs("div", { className: "bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4", children: [_jsx("span", { className: "text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1", children: "Phone Number" }), _jsx("p", { className: "text-sm font-semibold text-white", children: formData.phone || "Not specified" })] }), _jsxs("div", { className: "bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4", children: [_jsx("span", { className: "text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1", children: "College" }), _jsx("p", { className: "text-sm font-semibold text-white", children: formData.college || "Not specified" })] }), _jsxs("div", { className: "bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4", children: [_jsx("span", { className: "text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1", children: "Department" }), _jsx("p", { className: "text-sm font-semibold text-white", children: formData.department || "Not specified" })] }), _jsxs("div", { className: "bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4", children: [_jsx("span", { className: "text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1", children: "Year of Study" }), _jsxs("p", { className: "text-sm font-semibold text-white", children: [formData.year, " ", formData.year === 1
                                                        ? "st"
                                                        : formData.year === 2
                                                            ? "nd"
                                                            : formData.year === 3
                                                                ? "rd"
                                                                : "th", " ", "Year"] })] }), _jsxs("div", { className: "bg-[#020b18]/60 border border-cyan-500/15 rounded-2xl p-4", children: [_jsx("span", { className: "text-[11px] font-mono uppercase tracking-wider text-cyan-400/70 block mb-1", children: "Gender" }), _jsx("p", { className: "text-sm font-semibold text-white", children: formData.gender || "Not specified" })] })] }))] })), !isAdmin && (_jsxs("div", { className: "space-y-4 pt-2", children: [_jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-cyan-500/15", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(KeyRound, { className: "w-4 h-4 text-cyan-400" }), _jsx("h2", { className: "text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold", children: "Security & Password" })] }), !showPasswordForm && (_jsxs("button", { className: "btn-pill-outline px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_12px_rgba(0,240,255,0.15)]", onClick: () => {
                                            setPasswordMessage({ type: "", text: "" });
                                            setShowPasswordForm(true);
                                        }, children: [_jsx(Lock, { className: "w-3 h-3 text-cyan-400" }), _jsx("span", { children: "Change Password" })] }))] }), passwordMessage.text && (_jsxs("div", { className: `border text-xs px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg ${passwordMessage.type === "success"
                                    ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
                                    : "bg-red-950/60 border-red-500/40 text-red-200"}`, children: [passwordMessage.type === "success" ? (_jsx(Check, { className: "w-4 h-4 text-emerald-400 shrink-0" })) : (_jsx(AlertCircle, { className: "w-4 h-4 text-red-400 shrink-0" })), _jsx("span", { children: passwordMessage.text })] })), showPasswordForm && (_jsxs("form", { onSubmit: handlePasswordChange, className: "space-y-5 p-5 rounded-2xl bg-[#020b18]/60 border border-cyan-500/20", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-1.5 sm:col-span-2", children: [_jsxs("label", { htmlFor: "oldPassword", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-cyan-400" }), " Current Password"] }), _jsx(PasswordInput, { id: "oldPassword", value: passwordForm.oldPassword, onChange: (e) => setPasswordForm((prev) => ({
                                                            ...prev,
                                                            oldPassword: e.target.value,
                                                        })), required: true, placeholder: "Enter current password" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "newPassword", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-cyan-400" }), " New Password"] }), _jsx(PasswordInput, { id: "newPassword", value: passwordForm.newPassword, onChange: (e) => setPasswordForm((prev) => ({
                                                            ...prev,
                                                            newPassword: e.target.value,
                                                        })), required: true, placeholder: "Enter new password" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "confirmPassword", className: "text-xs font-mono uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-cyan-400" }), " Confirm New Password"] }), _jsx(PasswordInput, { id: "confirmPassword", value: passwordForm.confirmPassword, onChange: (e) => setPasswordForm((prev) => ({
                                                            ...prev,
                                                            confirmPassword: e.target.value,
                                                        })), required: true, placeholder: "Confirm new password" }), passwordForm.confirmPassword &&
                                                        passwordForm.newPassword !== passwordForm.confirmPassword && (_jsxs("div", { className: "flex items-center gap-1.5 text-red-400 text-xs mt-1", children: [_jsx(AlertCircle, { className: "w-3.5 h-3.5 shrink-0" }), _jsx("span", { children: "New password and confirm new password do not match" })] }))] })] }), passwordForm.newPassword && (_jsxs("div", { className: "p-3.5 rounded-xl bg-[#030e20]/80 border border-cyan-500/20", children: [_jsx("p", { className: "text-[11px] font-mono text-cyan-300 uppercase tracking-wider mb-2", children: "Password Requirements:" }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs", children: passwordRequirements.map((requirement) => (_jsxs("div", { className: `flex items-center gap-1.5 transition-colors ${requirement.valid ? "text-emerald-400" : "text-red-400"}`, children: [requirement.valid ? (_jsx(Check, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" })) : (_jsx(X, { className: "w-3.5 h-3.5 text-red-400 shrink-0" })), _jsx("span", { children: requirement.label })] }, requirement.label))) })] })), _jsxs("div", { className: "flex items-center gap-3 pt-2", children: [_jsx("button", { className: "btn-pill-glow px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] disabled:opacity-40 disabled:cursor-not-allowed transition-all", type: "submit", disabled: isChangingPassword ||
                                                    passwordForm.confirmPassword === "" ||
                                                    passwordForm.newPassword !== passwordForm.confirmPassword ||
                                                    passwordForm.newPassword === "" ||
                                                    passwordForm.oldPassword === "" ||
                                                    !isPasswordValid, children: isChangingPassword ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin" }), _jsx("span", { children: "Changing..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Check, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "Update Password" })] })) }), _jsx("button", { className: "btn-pill-outline px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:border-cyan-400 hover:text-white transition-all disabled:opacity-50", type: "button", onClick: () => setShowPasswordForm(false), disabled: isChangingPassword, children: "Cancel" })] })] }))] }))] })] }));
};
export default ProfilePage;
