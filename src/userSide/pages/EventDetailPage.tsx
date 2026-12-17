// NOT USED IN REACH, coz only few events are there.

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Users,
    Trophy,
    MapPin,
    Clock,
    Calendar,
    LogIn,
    Phone,
    ExternalLink,
} from 'lucide-react';
import { fetchEventDetails } from '../../services/eventsApi';
import type { EventItem } from '../../services/eventsApi';
import { useAuth } from '../../context/AuthContext';
import preEventsData from '../data/preEvents.json';
import { EventImage } from '../components/events/EventImage';

interface PreEventItem extends EventItem {
    start_date: string;
    end_date: string;
    venue: string;
    gform_link?: string;
}

// ── Helpers ────────────────────────────────────────────────────

/** Convert HH:MM:SS → 12-hour format: "9:30 AM" */
function formatTime(t: string | null | undefined): string {
    if (!t) return '—';
    const [hStr, mStr] = t.split(':');
    let h = Number(hStr);
    const m = Number(mStr);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatDate(d: string | null | undefined): string {
    if (!d) return '—';
    const [year, month, day] = d.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[Number(month) - 1]} ${year}`;
}

function calcDuration(start: string | null | undefined, end: string | null | undefined): string {
    if (!start || !end) return '—';
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const totalMins = (eh * 60 + em) - (sh * 60 + sm);
    if (totalMins <= 0) return '—';
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
}

function categoryLabel(type: string): string {
    const t = type?.toLowerCase();
    if (t === 'tech') return 'Technical';
    if (t === 'non-tech') return 'Non-Technical';
    return type;
}

export const EventDetailPage: React.FC = () => {
    const { event_id } = useParams<{ event_id: string }>();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [event, setEvent] = useState<EventItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!event_id) return;
        setLoading(true);
        const numId = Number(event_id);
        // Pre-events (id >= 1001) are stored locally — no API call needed
        if (numId >= 1001) {
            const found = (preEventsData as unknown as PreEventItem[]).find((e) => e.event_id === numId);
            if (found) {
                setEvent(found);
            } else {
                setError('Pre-event not found.');
            }
            setLoading(false);
        } else {
            fetchEventDetails(event_id)
                .then((data) => {
                    setEvent(data);
                })
                .catch((err) => setError(err.message || 'Failed to load event.'))
                .finally(() => setLoading(false));
        }
    }, [event_id]);

    const isPreEvent = event ? (event as PreEventItem).start_date !== undefined : false;
    const preEvent = isPreEvent ? (event as PreEventItem) : null;

    const contactEntries = event?.contact
        ? Object.entries(event.contact as Record<string, string>)
        : [];

    return (
        <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl w-full mx-auto font-inter flex flex-col space-y-8">

            {/* Back Button */}
            <button
                onClick={() => navigate('/events')}
                className="self-start btn-pill-outline px-5 py-2.5 rounded-full text-xs font-bold font-outfit tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:border-cyan-400 hover:text-white transition-all"
            >
                <ArrowLeft className="w-4 h-4 text-cyan-400" />
                <span>BACK TO EVENTS</span>
            </button>

            {loading && (
                <div className="py-32 text-center text-cyan-400 font-mono text-sm animate-pulse">
                    Loading event details...
                </div>
            )}

            {error && (
                <div className="py-32 text-center text-rose-400 font-mono text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && event && (
                <div className="space-y-10">

                    {/* ── Hero Banner Image ─────────────────────────── */}
                    <div className="relative w-full h-56 sm:h-72 rounded-3xl overflow-hidden border border-cyan-500/20 shadow-[0_0_40px_rgba(0,240,255,0.15)]">
                        <EventImage
                            eventName={event.event_name}
                            className="w-full h-full object-cover"
                        />
                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#020814] via-[#020814]/40 to-transparent" />

                        {/* Category + Prize overlaid at bottom-left */}
                        <div className="absolute bottom-5 left-6 space-y-2">
                            <span className="px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-widest backdrop-blur-sm">
                                {categoryLabel(event.event_type)}
                            </span>
                        </div>
                    </div>

                    {/* ── Hero Title + Stats Row ───────────────────── */}
                    <div className="space-y-5">
                        {/* Event Name */}
                        <h1 className="font-outfit text-3xl sm:text-5xl font-black text-white uppercase tracking-tight leading-none aquatic-glow-text">
                            {event.event_name}
                        </h1>
                        <div className="w-16 sm:w-24 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" />

                        {/* Prize + Team Size — prominent stat cards */}
                        <div className="flex flex-wrap justify-center sm:justify-start gap-3 sm:gap-4 pt-1">
                            {event.prize && (
                                <div className="flex items-center gap-2 sm:gap-3 px-4 py-3 sm:px-6 sm:py-4 rounded-2xl bg-amber-950/50 border border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
                                    <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400 flex-shrink-0" />
                                    <div>
                                        <p className="text-[9px] sm:text-[10px] font-mono text-amber-500/80 uppercase tracking-widest">Prize Pool</p>
                                        <p className="font-outfit text-lg sm:text-2xl font-black text-amber-300 leading-none mt-0.5">
                                            ₹{event.prize}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-2 sm:gap-3 px-4 py-3 sm:px-6 sm:py-4 rounded-2xl aquatic-card border border-cyan-500/30">
                                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400 flex-shrink-0" />
                                <div>
                                    <p className="text-[9px] sm:text-[10px] font-mono text-slate-400 uppercase tracking-widest">Team Size</p>
                                    <p className="font-outfit text-lg sm:text-2xl font-black text-white leading-none mt-0.5">
                                        Up to {event.max_team_size ?? 1}
                                        <span className="text-slate-400 text-sm sm:text-base font-medium ml-1">
                                            {(event.max_team_size ?? 1) === 1 ? 'person' : 'members'}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Description ──────────────────────────────── */}
                    <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/20 space-y-3">
                        <h2 className="font-outfit text-xs font-bold text-cyan-400 uppercase tracking-widest">
                            About the Event
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light">
                            {event.description || 'Detailed specifications will be available on-site.'}
                        </p>
                    </div>

                    {/* ── Rounds (regular events only) ─────────────── */}
                    {!isPreEvent && event.rounds && event.rounds.length > 0 && (
                        <div className="space-y-4">
                            <h2 className="font-outfit text-xs font-bold text-cyan-400 uppercase tracking-widest">
                                Round Schedule
                            </h2>

                            <div className="space-y-4">
                                {event.rounds.map((r, idx) => {
                                    const duration = calcDuration(r.start_time, r.end_time);
                                    return (
                                        <div
                                            key={r.round_num ?? idx}
                                            className="aquatic-card rounded-2xl border border-cyan-500/20 overflow-hidden"
                                        >
                                            {/* Round header */}
                                            <div className="px-6 py-3 bg-cyan-950/60 border-b border-cyan-500/20">
                                                <span className="font-outfit font-black text-white text-sm uppercase tracking-wider">
                                                    Round {r.round_num ?? idx + 1}
                                                </span>
                                            </div>

                                            {/* Round details grid */}
                                            <div className="px-4 sm:px-6 py-4 sm:py-5 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                                                {/* Date */}
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                                                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Date</span>
                                                    </div>
                                                    <p className="text-white text-sm font-mono font-bold">
                                                        {formatDate(r.date)}
                                                    </p>
                                                </div>

                                                {/* Venue */}
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                                                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Venue</span>
                                                    </div>
                                                    <p className="text-white text-sm font-mono font-bold">
                                                        {r.venue || '—'}
                                                    </p>
                                                </div>

                                                {/* Time */}
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                                                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Time</span>
                                                    </div>
                                                    <p className="text-white text-sm font-mono font-bold">
                                                        {formatTime(r.start_time)}
                                                        {r.end_time ? <span className="text-slate-300"> – {formatTime(r.end_time)}</span> : null}
                                                    </p>
                                                </div>

                                                {/* Duration */}
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5 text-cyan-400 opacity-60" />
                                                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Duration</span>
                                                    </div>
                                                    <p className="text-white text-sm font-mono font-bold">
                                                        {duration}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ── Pre-event date & venue block ──────────────── */}
                    {isPreEvent && preEvent && (
                        <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/20 space-y-4">
                            <h2 className="font-outfit text-xs font-bold text-cyan-400 uppercase tracking-widest">Event Details</h2>
                            <div className="flex flex-wrap items-center justify-around gap-4 text-center">
                                <div className="space-y-1">
                                    <div className="flex items-center justify-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Date</span>
                                    </div>
                                    <p className="text-white text-sm font-mono font-bold">
                                        {preEvent.start_date === preEvent.end_date
                                            ? formatDate(preEvent.start_date)
                                            : `${formatDate(preEvent.start_date)} – ${formatDate(preEvent.end_date)}`
                                        }
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center justify-center gap-1.5">
                                        <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Venue</span>
                                    </div>
                                    <p className="text-white text-sm font-mono font-bold">{preEvent.venue}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Contacts ─────────────────────────────────── */}
                    {contactEntries.length > 0 && (
                        <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/20 space-y-3">
                            <h2 className="font-outfit text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center justify-center sm:justify-start gap-2">
                                <Phone className="w-3.5 h-3.5" />
                                Contacts
                            </h2>
                            <div className="text-slate-300 text-xs sm:text-sm font-mono leading-relaxed break-words flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-0">
                                {contactEntries.map(([name, value], i) => (
                                    <div key={name} className="flex items-center justify-center  sm:justify-start">
                                        <span className="text-white font-semibold">{name}:</span>
                                        <span className="text-slate-400 ml-1.5">{value}</span>
                                        {i < contactEntries.length - 1 && (
                                            <span className="hidden sm:inline text-cyan-600 mx-2">|</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ── Pre-event Google Form Registration Button ── */}
                    {isPreEvent && (preEvent?.gform_link || (event as PreEventItem)?.gform_link) && (
                        <div className="pt-4 flex justify-center w-full">
                            <a
                                href={preEvent?.gform_link || (event as PreEventItem)?.gform_link}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full sm:w-auto text-center btn-pill-glow px-6 sm:px-12 py-3.5 sm:py-4 rounded-full font-outfit font-extrabold text-xs sm:text-sm tracking-wider uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_0_35px_rgba(0,240,255,0.5)] hover:scale-105 transition-all text-black"
                                style={{
                                    background: 'linear-gradient(135deg, #00f0ff 0%, #0077be 100%)',
                                }}
                            >
                                <ExternalLink className="w-4 h-4 stroke-[2.5]" />
                                <span>REGISTER VIA GOOGLE FORM</span>
                            </a>
                        </div>
                    )}

                    {/* ── CTA for unauthenticated users ────────────── */}
                    {!isAuthenticated && !isPreEvent && (
                        <div className="pt-4 flex justify-center">
                            <button
                                onClick={() => navigate('/login')}
                                className="btn-pill-glow px-8 py-3.5 rounded-full font-outfit font-extrabold text-xs tracking-wider uppercase inline-flex items-center gap-2.5 cursor-pointer shadow-[0_0_30px_rgba(0,240,255,0.5)] hover:scale-105 transition-all text-black"
                            >
                                <LogIn className="w-4 h-4 stroke-[2.5]" />
                                <span>LOGIN TO REGISTER</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
