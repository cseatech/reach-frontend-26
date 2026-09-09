import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Calendar, Clock, Users,
  Award, CheckCircle, BookOpen, Star, Layers,
  Phone, ExternalLink, Sparkles, ChevronRight,
  ShieldCheck, Share2, Info
} from 'lucide-react';
import workshopsData from '../data/workshops.json';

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

interface WorkshopDetailPageProps {
  onBack?: () => void;
}

export const WorkshopDetailPage: React.FC<WorkshopDetailPageProps> = ({ onBack }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const workshop = workshops.find((w) => w.id === id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/workshops');
      window.scrollTo(0, 0);
    }
  };

  if (!workshop) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto font-inter text-center">
        <div className="aquatic-card p-10 sm:p-14 rounded-3xl border border-rose-500/30 shadow-[0_0_50px_rgba(244,63,94,0.15)] space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(244,63,94,0.3)]">
            <Info className="w-8 h-8" />
          </div>
          <h1 className="font-outfit text-3xl sm:text-4xl font-black text-white uppercase">
            Workshop Not Found
          </h1>
          <p className="text-slate-300 text-sm max-w-md mx-auto leading-relaxed">
            The workshop you requested does not exist or may have been moved.
          </p>
          <div className="pt-4">
            <button
              onClick={() => { navigate('/workshops'); window.scrollTo(0, 0); }}
              className="btn-pill-glow px-8 py-3 rounded-full text-xs font-outfit font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Workshops</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCyan = workshop.color === 'cyan';

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${workshop.title} | CSEA SYNC 2026`,
        text: `Check out this workshop: ${workshop.title}`,
        url: window.location.href,
      }).catch(() => { });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Workshop link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-inter">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={handleBack}
          className="btn-pill-outline px-5 py-2.5 rounded-full text-xs font-bold font-outfit tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          <span>BACK TO WORKSHOPS</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleShare}
            className="p-2.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 hover:text-white hover:border-cyan-400 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.1)]"
            title="Share Workshop"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <span
            className="text-[11px] font-mono font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full border"
            style={{
              background: isCyan ? 'rgba(0,240,255,0.15)' : 'rgba(0,119,190,0.2)',
              borderColor: isCyan ? 'rgba(0,240,255,0.4)' : 'rgba(0,180,216,0.4)',
              color: isCyan ? '#00f0ff' : '#38bdf8',
            }}
          >
            {workshop.badge}
          </span>
        </div>
      </div>

      {/* Hero Banner Card */}
      <div className="relative rounded-3xl overflow-hidden border border-cyan-500/30 aquatic-card mb-10 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
        <div className="relative h-64 sm:h-80 md:h-96 w-full overflow-hidden">
          <img
            src={workshop.image}
            alt={workshop.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#020814] via-[#020814]/70 to-[#020814]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#020814]/80 via-transparent to-transparent" />

          {/* Hero Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 md:p-12 flex flex-col justify-end">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-[11px] font-mono text-cyan-400 mb-3 w-fit shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>{workshop.category}</span>
            </div>

            <h1 className="font-outfit text-2xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight mb-3 aquatic-glow-text">
              {workshop.title}
            </h1>

            <p className="text-sm sm:text-base text-cyan-100/90 font-light max-w-3xl leading-relaxed">
              {workshop.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Details & Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column (2 Cols) - In-depth Info */}
        <div className="lg:col-span-2 space-y-8">

          {/* About Section */}
          <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-widest">
              <BookOpen className="w-4 h-4" />
              <span>About This Workshop</span>
            </div>
            <p className="text-sm sm:text-base text-slate-200 font-light leading-relaxed">
              {workshop.description}
            </p>
          </div>

          {/* Curriculum & Lab Modules */}
          <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/20 space-y-5">
            <div className="flex items-center justify-between border-b border-cyan-500/15 pb-4">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-widest">
                <Layers className="w-4 h-4" />
                <span>Curriculum &amp; Lab Modules</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {workshop.topics.length} Interactive Modules
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {workshop.topics.map((topic, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/15 hover:border-cyan-400/40 transition-colors group"
                >
                  <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center group-hover:bg-cyan-400 group-hover:text-black transition-colors">
                    {i + 1}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-200 leading-snug">
                    {topic}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Perks & Benefits */}
          <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-widest">
              <Star className="w-4 h-4" />
              <span>Perks &amp; Certification</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {workshop.perks.map((perk, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-500/25 text-cyan-100"
                >
                  <Award className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-medium">{perk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Prerequisites */}
          <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2 text-slate-400 font-mono text-xs font-bold uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Prerequisites &amp; Requirements</span>
            </div>

            <ul className="space-y-2.5">
              {workshop.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                  <CheckCircle className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Coordinators Contact Cards */}
          <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2 text-slate-400 font-mono text-xs font-bold uppercase tracking-widest">
              <Phone className="w-4 h-4 text-cyan-400" />
              <span>Student Coordinators</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {workshop.coordinators.map((c) => (
                <a
                  key={c.name}
                  href={`tel:${c.phone}`}
                  className="flex items-center justify-between p-4 rounded-2xl border border-cyan-500/20 bg-cyan-950/30 hover:border-cyan-400 hover:bg-cyan-950/50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {c.name}
                      </p>
                      <p className="text-xs font-mono text-slate-400">{c.phone}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (1 Col) - Sticky Sidebar */}
        <div className="space-y-6">

          {/* Quick Info / Booking Card */}
          <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/30 shadow-[0_0_40px_rgba(0,240,255,0.15)] sticky top-28 space-y-6">

            {/* Fee & Seats */}
            <div className="flex items-center justify-between pb-6 border-b border-cyan-500/20">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  Registration Fee
                </span>
                <span className="font-outfit text-3xl font-black text-white">
                  {workshop.fee}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  Availability
                </span>
                <span className="text-xs font-mono font-bold text-cyan-400 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 inline-block">
                  {workshop.seats}
                </span>
              </div>
            </div>

            {/* Logistics Grid */}
            <div className="space-y-3">
              {[
                { icon: Calendar, label: workshop.date, sub: 'Date' },
                { icon: Clock, label: workshop.time, sub: 'Time' },
                { icon: MapPin, label: workshop.venue, sub: 'Venue' },
                { icon: Users, label: workshop.seats, sub: 'Capacity' },
              ].map(({ icon: Icon, label, sub }) => (
                <div
                  key={sub}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-cyan-950/30 border border-cyan-500/15"
                >
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {sub}
                    </p>
                    <p className="text-xs font-bold text-white truncate">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Instructor Card */}
            <div className="p-4 rounded-2xl border border-cyan-500/20 bg-cyan-950/40 flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black flex-shrink-0"
                style={{
                  background: isCyan ? 'rgba(0,240,255,0.15)' : 'rgba(0,119,190,0.2)',
                  color: isCyan ? '#00f0ff' : '#38bdf8',
                }}
              >
                {workshop.instructor[0]}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block">
                  Lead Instructor
                </span>
                <p className="text-xs sm:text-sm font-bold text-white truncate">
                  {workshop.instructor}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {workshop.instructorRole}
                </p>
              </div>
            </div>

            {/* Main Action Register Button with Google Form redirect */}
            <a
              href={workshop.formLink}
              target="_blank"
              rel="noreferrer"
              className="w-full py-4 rounded-2xl font-outfit font-extrabold text-sm tracking-wider uppercase text-black cursor-pointer transition-all hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg"
              style={{
                background: isCyan
                  ? 'linear-gradient(135deg, #00f0ff 0%, #0077be 100%)'
                  : 'linear-gradient(135deg, #00b4d8 0%, #0077be 100%)',
                boxShadow: isCyan
                  ? '0 0 30px rgba(0,240,255,0.5)'
                  : '0 0 30px rgba(0,180,216,0.5)',
              }}
            >
              <span>REGISTER FOR {workshop.fee}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

        </div>

      </div>
    </div>
  );
};
