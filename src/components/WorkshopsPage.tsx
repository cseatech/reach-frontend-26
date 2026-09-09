import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Calendar, Clock, Users,
  Award, ChevronRight
} from 'lucide-react';
import workshopsData from '../data/workshops.json';

interface WorkshopsPageProps {
  onBackToHome: () => void;
}

interface WorkshopItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  fee: string;
  instructor: string;
  instructorRole: string;
  date: string;
  time: string;
  venue: string;
  seats: string;
  image: string;
  category: string;
  color: string;
  formLink: string;
  description: string;
  topics: string[];
  perks: string[];
  requirements: string[];
  coordinators: { name: string; phone: string }[];
}

const workshops = workshopsData as WorkshopItem[];

export const WorkshopsPage: React.FC<WorkshopsPageProps> = ({ onBackToHome }) => {
  const navigate = useNavigate();

  const handleSelectWorkshop = (id: string) => {
    navigate(`/workshops/${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen font-inter">
      {/* Page Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24">

        {/* Back Button (Hidden on Laptop / Desktop view) */}
        <div className="mb-10 lg:hidden">
          <button
            onClick={onBackToHome}
            className="btn-pill-outline px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>BACK TO HOME</span>
          </button>
        </div>

        {/* Hero Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-mono text-cyan-400 mb-6 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>ABYSSOPELAGIC ZONE [3000M – 6000M] · WORKSHOPS</span>
          </div>

          <h1 className="font-outfit text-5xl sm:text-7xl font-black text-white tracking-tight uppercase mb-4 aquatic-glow-text">
            WORKSHOPS
          </h1>
          <div className="w-28 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 mx-auto rounded-full mb-6" />
          <p className="text-slate-300 text-sm sm:text-base font-light max-w-2xl mx-auto leading-relaxed">
            Master next-generation tech skills led by <span className="text-cyan-400 font-semibold">CEG Alumni</span>, Industry Leads &amp; Senior Researchers.
            Verified certificates, hands-on labs, and direct mentorship included.
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 mb-16 max-w-2xl mx-auto">
          {[
            { label: 'Workshops', value: `${workshops.length}+` },
            { label: 'Total Seats', value: '110+' },
            { label: 'Hours of Lab', value: '12+' },
          ].map(({ label, value }) => (
            <div key={label} className="text-center aquatic-card rounded-2xl py-4 px-2 border border-cyan-500/20">
              <p className="font-outfit text-2xl sm:text-3xl font-black text-cyan-400">{value}</p>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Workshop Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {workshops.map((ws) => {
            const isCyan = ws.color === 'cyan';
            return (
              <div
                key={ws.id}
                className="group relative rounded-3xl overflow-hidden border border-cyan-500/20 aquatic-card aquatic-card-hover cursor-pointer flex flex-col"
                onClick={() => handleSelectWorkshop(ws.id)}
              >
                {/* Workshop Image */}
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={ws.image}
                    alt={ws.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020814] via-[#020814]/30 to-transparent" />

                  {/* Category badge top-right */}
                  <div className="absolute top-4 right-4">
                    <span
                      className="text-[10px] font-mono font-bold px-3 py-1 rounded-full border"
                      style={{
                        background: isCyan ? 'rgba(0,240,255,0.15)' : 'rgba(0,119,190,0.2)',
                        borderColor: isCyan ? 'rgba(0,240,255,0.35)' : 'rgba(0,180,216,0.35)',
                        color: isCyan ? '#00f0ff' : '#38bdf8',
                      }}
                    >
                      {ws.category}
                    </span>
                  </div>

                  {/* Badge top-left */}
                  <div className="absolute top-4 left-4">
                    <span
                      className="text-[10px] font-mono font-bold px-3 py-1 rounded-full"
                      style={{
                        background: 'rgba(0,0,0,0.6)',
                        color: isCyan ? '#00f0ff' : '#38bdf8',
                        border: '1px solid rgba(255,255,255,0.15)'
                      }}
                    >
                      {ws.badge}
                    </span>
                  </div>

                  {/* Fee pill */}
                  <div className="absolute bottom-4 right-4">
                    <span className="text-sm font-black text-white bg-black/70 px-3 py-1 rounded-full border border-white/20">
                      {ws.fee}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 sm:p-8 flex flex-col flex-1">
                  {/* Title */}
                  <h2
                    className="font-outfit text-xl sm:text-2xl font-extrabold text-white group-hover:text-cyan-300 transition-colors mb-1 leading-tight"
                  >
                    {ws.title}
                  </h2>
                  <p className="text-xs text-slate-400 mb-5 leading-relaxed">{ws.subtitle}</p>

                  {/* Instructor */}
                  <div className="flex items-center gap-3 mb-5 p-3 rounded-xl border border-cyan-500/20 bg-cyan-950/30">
                    <div
                      className="w-9 h-9 rounded-xl text-sm font-black flex items-center justify-center flex-shrink-0"
                      style={{ background: isCyan ? 'rgba(0,240,255,0.12)' : 'rgba(0,119,190,0.2)', color: isCyan ? '#00f0ff' : '#38bdf8' }}
                    >
                      {ws.instructor[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{ws.instructor}</p>
                      <p className="text-[11px] text-slate-400 truncate">{ws.instructorRole}</p>
                    </div>
                  </div>

                  {/* Meta Row */}
                  <div className="grid grid-cols-2 gap-2 mb-5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-cyan-950/30 border border-cyan-500/15 rounded-xl px-3 py-2">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="truncate">{ws.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-cyan-950/30 border border-cyan-500/15 rounded-xl px-3 py-2">
                      <Clock className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="truncate">{ws.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-cyan-950/30 border border-cyan-500/15 rounded-xl px-3 py-2">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="truncate">{ws.venue}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-cyan-950/30 border border-cyan-500/15 rounded-xl px-3 py-2">
                      <Users className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="truncate">{ws.seats}</span>
                    </div>
                  </div>

                  {/* Topics preview */}
                  <div className="mb-6 flex-1">
                    <p className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest mb-2">Key Topics:</p>
                    <ul className="space-y-1">
                      {ws.topics.slice(0, 3).map((topic, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <span className="text-cyan-400 flex-shrink-0 mt-0.5">▸</span>
                          {topic}
                        </li>
                      ))}
                      {ws.topics.length > 3 && (
                        <li className="text-[11px] text-slate-500 italic pl-4">+{ws.topics.length - 3} more modules…</li>
                      )}
                    </ul>
                  </div>

                  {/* Perks pills */}
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {ws.perks.map((perk) => (
                      <span key={perk} className="flex items-center gap-1 text-[10px] font-mono text-cyan-200 bg-cyan-950/40 border border-cyan-500/25 px-2 py-1 rounded-full">
                        <Award className="w-2.5 h-2.5 text-cyan-400 flex-shrink-0" />
                        {perk}
                      </span>
                    ))}
                  </div>

                  {/* CTA button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleSelectWorkshop(ws.id); }}
                    className="w-full py-3.5 rounded-2xl font-outfit font-extrabold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer text-black"
                    style={{
                      background: isCyan
                        ? 'linear-gradient(135deg, #00f0ff 0%, #0077be 100%)'
                        : 'linear-gradient(135deg, #00b4d8 0%, #0077be 100%)',
                      boxShadow: isCyan
                        ? '0 0 25px rgba(0,240,255,0.4)'
                        : '0 0 25px rgba(0,180,216,0.4)',
                    }}
                  >
                    <span>VIEW DETAILS &amp; REGISTER</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
