import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import developersData from '../data/developers.json';
const GithubIcon = ({ className = 'w-4 h-4' }) => (_jsx("svg", { viewBox: "0 0 24 24", className: `${className} fill-none stroke-current stroke-2`, children: _jsx("path", { d: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" }) }));
const LinkedinIcon = ({ className = 'w-4 h-4' }) => (_jsxs("svg", { viewBox: "0 0 24 24", className: `${className} fill-none stroke-current stroke-2`, children: [_jsx("path", { d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" }), _jsx("rect", { x: "2", y: "9", width: "4", height: "12" }), _jsx("circle", { cx: "4", cy: "4", r: "2" })] }));
export const DevelopersSection = () => {
    const developers = developersData;
    const total = developers.length;
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    // Automatic circular movement every 3.5 seconds
    useEffect(() => {
        if (isPaused || total <= 1)
            return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % total);
        }, 3500);
        return () => clearInterval(timer);
    }, [isPaused, total]);
    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % total);
    };
    const handlePrev = () => {
        setCurrentIndex((prev) => (prev - 1 + total) % total);
    };
    // Helper to calculate relative circular offset for 3D carousel
    const getCardStyle = (index) => {
        const diff = (index - currentIndex + total) % total;
        let normalized = diff;
        if (normalized > total / 2) {
            normalized -= total;
        }
        if (normalized === 0) {
            // Center Active Card
            return {
                zIndex: 30,
                opacity: 1,
                scale: 1,
                translateX: '0%',
                rotateY: 0,
                filter: 'blur(0px)',
            };
        }
        else if (normalized === 1 || normalized === -5) {
            // Right 1
            return {
                zIndex: 20,
                opacity: 0.55,
                scale: 0.82,
                translateX: '65%',
                rotateY: -15,
                filter: 'blur(1px)',
            };
        }
        else if (normalized === -1 || normalized === 5) {
            // Left 1
            return {
                zIndex: 20,
                opacity: 0.55,
                scale: 0.82,
                translateX: '-65%',
                rotateY: 15,
                filter: 'blur(1px)',
            };
        }
        else if (normalized === 2 || normalized === -4) {
            // Right 2
            return {
                zIndex: 10,
                opacity: 0.2,
                scale: 0.65,
                translateX: '115%',
                rotateY: -25,
                filter: 'blur(3px)',
            };
        }
        else if (normalized === -2 || normalized === 4) {
            // Left 2
            return {
                zIndex: 10,
                opacity: 0.2,
                scale: 0.65,
                translateX: '-115%',
                rotateY: 25,
                filter: 'blur(3px)',
            };
        }
        else {
            // Back / Hidden
            return {
                zIndex: 0,
                opacity: 0,
                scale: 0.5,
                translateX: '0%',
                rotateY: 0,
                filter: 'blur(5px)',
            };
        }
    };
    return (_jsxs("section", { id: "developers", className: "relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-jakarta select-none scroll-mt-24", onMouseEnter: () => setIsPaused(true), onMouseLeave: () => setIsPaused(false), children: [_jsx("div", { className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-80 bg-gradient-to-r from-cyan-500/10 via-blue-500/15 to-cyan-500/10 blur-3xl pointer-events-none -z-10 rounded-full" }), _jsxs("div", { className: "text-center max-w-2xl mx-auto mb-14", children: [_jsx("h2", { className: "font-outfit text-4xl sm:text-6xl font-extrabold text-white tracking-tight", children: "DEVELOPERS" }), _jsx("div", { className: "w-24 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 mx-auto mt-4 rounded-full" })] }), _jsxs("div", { className: "relative max-w-5xl mx-auto flex items-center justify-center", children: [_jsx("button", { onClick: handlePrev, "aria-label": "Previous Developer", className: "absolute left-1 sm:left-4 z-40 p-3 sm:p-4 rounded-full aquatic-card border border-cyan-400/50 text-cyan-300 hover:text-white hover:border-cyan-400 hover:bg-cyan-950/90 shadow-[0_0_20px_rgba(0,240,255,0.35)] transition-all duration-300 cursor-pointer hover:scale-115 focus:outline-none", children: _jsx(ChevronLeft, { className: "w-5 h-5 sm:w-6 sm:h-6" }) }), _jsx("div", { className: "relative w-full h-[430px] sm:h-[470px] flex items-center justify-center overflow-hidden [perspective:1200px]", children: developers.map((dev, idx) => {
                            const style = getCardStyle(idx);
                            const isCenter = idx === currentIndex;
                            return (_jsxs(motion.div, { animate: style, transition: { duration: 0.6, ease: [0.32, 0.72, 0, 1] }, onClick: () => {
                                    if (!isCenter) {
                                        setCurrentIndex(idx);
                                    }
                                }, className: `absolute w-[290px] sm:w-[340px] aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 shadow-[0_15px_40px_rgba(0,10,30,0.7)] flex flex-col items-center text-center cursor-pointer transition-colors duration-300 ${isCenter
                                    ? 'border-cyan-400/60 shadow-[0_0_40px_rgba(0,240,255,0.3)] bg-[#040f22]/90'
                                    : 'hover:border-cyan-500/50 bg-[#030914]/70'}`, children: [_jsxs("div", { className: "relative w-32 h-32 sm:w-40 sm:h-40 rounded-2xl mb-5 overflow-hidden border-2 border-cyan-400/40 shadow-[0_0_25px_rgba(0,240,255,0.25)] group-hover:border-cyan-400 transition-all duration-300", children: [_jsx("img", { src: dev.image, alt: dev.name, className: "w-full h-full object-cover", loading: "lazy" }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-[#020814]/60 via-transparent to-transparent pointer-events-none" })] }), _jsx("h3", { className: "font-outfit text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-1.5 group-hover:text-cyan-300 transition-colors", children: dev.name }), _jsx("p", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider mb-5", children: dev.role }), _jsxs("div", { className: `flex items-center gap-3 mt-auto transition-opacity duration-300 ${isCenter ? 'opacity-100' : 'opacity-40 pointer-events-none'}`, children: [dev.github && (_jsx("a", { href: dev.github, target: "_blank", rel: "noreferrer", onClick: (e) => e.stopPropagation(), className: "p-2 rounded-xl bg-cyan-950/70 border border-cyan-500/30 text-slate-300 hover:text-cyan-300 hover:border-cyan-400 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.15)]", title: `${dev.name}'s GitHub`, children: _jsx(GithubIcon, { className: "w-4 h-4" }) })), dev.linkedin && (_jsx("a", { href: dev.linkedin, target: "_blank", rel: "noreferrer", onClick: (e) => e.stopPropagation(), className: "p-2 rounded-xl bg-cyan-950/70 border border-cyan-500/30 text-slate-300 hover:text-cyan-300 hover:border-cyan-400 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.15)]", title: `${dev.name}'s LinkedIn`, children: _jsx(LinkedinIcon, { className: "w-4 h-4" }) }))] })] }, dev.id));
                        }) }), _jsx("button", { onClick: handleNext, "aria-label": "Next Developer", className: "absolute right-1 sm:right-4 z-40 p-3 sm:p-4 rounded-full aquatic-card border border-cyan-400/50 text-cyan-300 hover:text-white hover:border-cyan-400 hover:bg-cyan-950/90 shadow-[0_0_20px_rgba(0,240,255,0.35)] transition-all duration-300 cursor-pointer hover:scale-115 focus:outline-none", children: _jsx(ChevronRight, { className: "w-5 h-5 sm:w-6 sm:h-6" }) })] })] }));
};
