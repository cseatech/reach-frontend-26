import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Calendar, MapPin, Users, ArrowRight, Sparkles } from 'lucide-react';
export const EventHighlightsSection = ({ onExploreEvents, }) => {
    const highlights = [
        {
            icon: _jsx(Calendar, { className: "w-8 h-8 text-cyan-400" }),
            title: 'October 25-26, 2025',
            subtitle: 'Two days of immersive experiences',
        },
        {
            icon: _jsx(MapPin, { className: "w-8 h-8 text-cyan-400" }),
            title: 'CEG, Anna University',
            subtitle: 'Guindy - Chennai, Tamil Nadu',
        },
        {
            icon: _jsx(Users, { className: "w-8 h-8 text-cyan-400" }),
            title: '1500+ Attendees',
            subtitle: 'Industry experts, leaders & innovators',
        },
    ];
    return (_jsxs("section", { id: "event-highlights", className: "relative pt-4 lg:pt-8 pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter scroll-mt-24", children: [_jsx("div", { className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-80 bg-gradient-to-r from-cyan-500/10 via-blue-500/15 to-cyan-500/10 blur-3xl pointer-events-none -z-10 rounded-full" }), _jsxs("div", { className: "text-center max-w-3xl mx-auto mb-16", children: [_jsx("h2", { className: "font-outfit text-4xl sm:text-6xl font-extrabold text-white tracking-tight", children: "EVENT HIGHLIGHTS" }), _jsx("div", { className: "w-24 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 mx-auto mt-4 rounded-full" })] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-14", children: highlights.map((item, idx) => (_jsxs("div", { className: "aquatic-card p-8 sm:p-10 rounded-3xl border border-cyan-500/25 aquatic-card-hover flex flex-col items-center text-center group cursor-pointer", children: [_jsx("div", { className: "w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-cyan-950/80 border border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.35)] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300", children: item.icon }), _jsx("h3", { className: "font-outfit text-xl sm:text-2xl font-bold text-white mb-2 tracking-tight group-hover:text-cyan-300 transition-colors", children: item.title }), _jsx("p", { className: "text-slate-300 text-xs sm:text-sm font-light leading-relaxed max-w-[250px]", children: item.subtitle })] }, idx))) }), _jsxs("div", { className: "flex flex-col items-center justify-center", children: [_jsxs("button", { onClick: onExploreEvents, className: "btn-pill-glow px-9 py-3.5 sm:px-11 sm:py-4 rounded-full font-outfit font-bold text-xs sm:text-sm tracking-wider uppercase flex items-center gap-3 cursor-pointer shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:scale-105 transition-all", children: [_jsx(Sparkles, { className: "w-4 h-4 text-cyan-300" }), _jsx("span", { children: "EXPLORE EVENTS" }), _jsx(ArrowRight, { className: "w-4 h-4 text-cyan-300 group-hover:translate-x-1 transition-transform" })] }), _jsx("p", { className: "text-slate-400 text-xs font-light mt-3 tracking-wider text-center", children: "Click to view full catalogue, rules, prize details & registration" })] })] }));
};
