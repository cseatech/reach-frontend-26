import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail, Lock, AlertCircle, Loader2, } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";
const LoginPage = () => {
    const navigate = useNavigate();
    const auth = useAuth();
    const [isAdminMode, setIsAdminMode] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    // Redirect to home when user is authenticated
    useEffect(() => {
        console.log("LoginPage - Auth State Changed:", {
            isAuthenticated: auth.isAuthenticated,
            user: auth.user,
        });
        if (auth.isAuthenticated && auth.user) {
            console.log("Redirecting to home...");
            navigate("/", { replace: true });
        }
    }, [auth.isAuthenticated, auth.user, navigate]);
    const handleLogin = async (e) => {
        e.preventDefault();
        if (isAdminMode) {
            await auth.loginAdmin(email, password);
        }
        else {
            await auth.loginUser(email, password);
        }
        // Clear fields on successful login
        if (!auth.error) {
            setEmail("");
            setPassword("");
            // Navigation will be handled by useEffect above
        }
    };
    return (_jsxs("div", { className: "flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-xl w-full mx-auto font-inter flex flex-col justify-center", children: [_jsx("div", { className: "flex items-center justify-between mb-8 lg:hidden", children: _jsxs("button", { onClick: () => navigate("/"), className: "btn-pill-outline px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]", children: [_jsx(ArrowLeft, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "BACK TO HOME" })] }) }), _jsxs("div", { className: "aquatic-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20 shadow-[0_10px_35px_rgba(0,10,30,0.6)] backdrop-blur-xl relative overflow-hidden", children: [_jsx("div", { className: "absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" }), _jsxs("div", { className: "flex p-1 bg-[#020b18]/80 rounded-xl border border-cyan-500/30 mb-8 max-w-xs mx-auto", children: [_jsx("button", { type: "button", className: `flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${!isAdminMode
                                    ? "btn-pill-glow text-white"
                                    : "text-slate-400 hover:text-cyan-300"}`, onClick: () => setIsAdminMode(false), children: "User Login" }), _jsx("button", { type: "button", className: `flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${isAdminMode
                                    ? "btn-pill-glow text-white"
                                    : "text-slate-400 hover:text-cyan-300"}`, onClick: () => setIsAdminMode(true), children: "Admin Login" })] }), _jsxs("div", { className: "text-center mb-8", children: [_jsx("p", { className: "text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-1", children: "SYNC'26" }), _jsx("h1", { className: "font-outfit text-3xl sm:text-4xl font-black text-white tracking-tight uppercase", children: isAdminMode ? "ADMIN LOGIN" : "USER LOGIN" }), _jsx("p", { className: "text-slate-400 text-xs sm:text-sm font-light mt-2", children: isAdminMode
                                    ? "Enter your administrative credentials to continue."
                                    : "Sign in to access your registered events and pass." })] }), auth.error && (_jsxs("div", { className: "mb-6 bg-red-950/60 border border-red-500/40 text-red-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(AlertCircle, { className: "w-4 h-4 text-red-400 shrink-0" }), _jsx("span", { children: auth.error })] }), _jsx("button", { className: "text-red-400 hover:text-red-200 text-base font-bold px-1 transition-colors cursor-pointer", onClick: () => auth.clearError(), "aria-label": "Close error", children: "\u00D7" })] })), auth.isAuthenticated && auth.user && (_jsxs("div", { className: "mb-6 bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs px-4 py-3 rounded-xl flex items-center justify-between gap-2 shadow-[0_0_15px_rgba(0,240,255,0.2)]", children: [_jsxs("span", { children: ["Logged in as: ", _jsx("strong", { className: "text-white", children: auth.user.email })] }), _jsx("button", { className: "text-cyan-400 hover:text-cyan-200 underline font-semibold transition-colors cursor-pointer", onClick: () => auth.logout(), children: "Logout" })] })), _jsxs("form", { onSubmit: handleLogin, className: "space-y-5", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsxs("label", { htmlFor: "email", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Mail, { className: "w-3.5 h-3.5 text-cyan-400" }), " Email Address"] }), _jsx("input", { id: "email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), required: true, placeholder: "name@example.com", className: "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner" })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsxs("label", { htmlFor: "password", className: "text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80 flex items-center gap-1.5", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-cyan-400" }), " Password"] }) }), _jsx(PasswordInput, { id: "password", value: password, onChange: (e) => setPassword(e.target.value), required: true, placeholder: "Enter your password" }), !isAdminMode && (_jsx("button", { type: "button", className: "text-[11px] text-cyan-400/80 hover:text-cyan-300 transition-colors cursor-pointer", onClick: () => navigate("/forgot-password"), children: "Forgot Password?" }))] }), _jsx("button", { type: "submit", disabled: auth.isLoading, className: "btn-pill-glow w-full py-3.5 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2", children: auth.isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-4 h-4 animate-spin text-cyan-300" }), _jsx("span", { children: "LOGGING IN..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "LOGIN" }), _jsx(ArrowRight, { className: "w-4 h-4 text-cyan-300" })] })) })] }), !isAdminMode && (_jsx("div", { className: "mt-8 pt-6 border-t border-cyan-500/15 text-center", children: _jsxs("p", { className: "text-xs text-slate-400", children: ["Don't have an account?", " ", _jsx("button", { type: "button", className: "text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer ml-1", onClick: () => navigate("/register"), children: "Register now \u2192" })] }) }))] })] }));
};
export default LoginPage;
