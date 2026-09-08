import React, { useState, useEffect } from 'react';
import {
    Search,
    UserCheck,
    ChevronRight,
    Sparkles,
    Trophy,
    Users,
    MapPin,
    Clock,
    X,
    BookOpen,
    LogIn,
} from 'lucide-react';
import {
    fetchAllEvents,
    fetchEventDetails,
    fetchParticipantEvents,
} from '../../api/eventsApi';
import type {
    EventItem,
    ParticipantEventsResponse,
} from '../../api/eventsApi';

interface PublicEventViewProps {
    onOpenAuth?: () => void;
    isLoggedIn?: boolean;
}

export const PublicEventView: React.FC<PublicEventViewProps> = ({ onOpenAuth, isLoggedIn = false }) => {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [filterType, setFilterType] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Selected event modal details
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
    const [eventDetail, setEventDetail] = useState<EventItem | null>(null);
    const [detailLoading, setDetailLoading] = useState<boolean>(false);

    // Participant CSEA code lookup
    const [cseaInput, setCseaInput] = useState<string>('');
    const [participantData, setParticipantData] = useState<ParticipantEventsResponse | null>(null);
    const [participantLoading, setParticipantLoading] = useState<boolean>(false);
    const [participantError, setParticipantError] = useState<string | null>(null);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        setLoading(true);
        const data = await fetchAllEvents();
        setEvents(data);
        setLoading(false);
    };

    const handleOpenEventDetail = async (eventId: number) => {
        setSelectedEventId(eventId);
        setDetailLoading(true);
        try {
            console.log("in open handler", eventId);

            const data = await fetchEventDetails(eventId);
            console.log(data);
            setEventDetail(data);

        } catch (err: any) {
            console.error(err);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleLookupParticipant = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!cseaInput.trim()) return;
        setParticipantLoading(true);
        setParticipantError(null);
        try {
            const data = await fetchParticipantEvents(cseaInput.trim());
            setParticipantData(data);
        } catch (err: any) {
            setParticipantError(err.message || 'Could not find profile for this CSEA code.');
            setParticipantData(null);
        } finally {
            setParticipantLoading(false);
        }
    };

    const filteredEvents = events.filter((ev) => {
        const matchesFilter = filterType === 'all' || ev.event_type.toLowerCase() === filterType.toLowerCase();
        const matchesSearch =
            ev.event_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (ev.description && ev.description.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesFilter && matchesSearch;
    });

    return (
        <div className="space-y-12 font-inter">
            {/* Hero Header matching WorkshopsPage style */}
            <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-mono text-cyan-400 mb-6 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span>MESOPELAGIC ZONE [200M – 1000M] · EVENTS</span>
                </div>

                <h1 className="font-outfit text-5xl sm:text-7xl font-black text-white tracking-tight uppercase mb-4 aquatic-glow-text">
                    EVENTS
                </h1>
                <div className="w-28 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 mx-auto rounded-full mb-6" />
                <p className="text-slate-300 text-sm sm:text-base font-light max-w-2xl mx-auto leading-relaxed">
                    Explore cutting-edge technical battles, non-technical showdowns, and flagship competitions.
                    Compete with top minds, win cash prizes, and earn verified recognition from CSEA-CEG.
                </p>
            </div>

            {/* Stats Bar matching WorkshopsPage style */}
            <div className="grid grid-cols-3 gap-4 mb-12 max-w-2xl mx-auto">
                {[
                    { label: 'Total Events', value: `${events.length > 0 ? events.length : 12}+` },
                    { label: 'Event Tracks', value: '3 Tracks' },
                    { label: 'Prize Pool', value: '₹50K+' },
                ].map(({ label, value }) => (
                    <div key={label} className="text-center aquatic-card rounded-2xl py-4 px-2 border border-cyan-500/20 shadow-[0_4px_20px_rgba(0,10,30,0.5)]">
                        <p className="font-outfit text-2xl sm:text-3xl font-black text-cyan-400">{value}</p>
                        <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">{label}</p>
                    </div>
                ))}
            </div>

            {/* CSEA Code Participant Lookup Card (Only for Logged-In Users) */}
            {isLoggedIn && (
                <div className="max-w-xl mx-auto mb-10 bg-cyan-950/60 p-4 sm:p-5 rounded-2xl border border-cyan-500/40 shadow-[0_0_25px_rgba(0,240,255,0.12)]">
                    <h4 className="font-outfit text-xs font-bold text-cyan-300 uppercase tracking-wider mb-2.5 flex items-center justify-center gap-2">
                        <UserCheck className="w-4 h-4 text-cyan-400" />
                        <span>CHECK MY REGISTERED EVENTS</span>
                    </h4>
                    <form onSubmit={handleLookupParticipant} className="flex gap-2">
                        <input
                            type="text"
                            value={cseaInput}
                            onChange={(e) => setCseaInput(e.target.value)}
                            placeholder="Enter CSEA Code (e.g. CSEA-2026-001)"
                            className="flex-1 px-3.5 py-2.5 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 shadow-inner"
                        />
                        <button
                            type="submit"
                            disabled={participantLoading}
                            className="btn-pill-glow px-5 py-2.5 rounded-xl text-xs font-bold font-outfit uppercase cursor-pointer hover:scale-105 transition-all flex items-center justify-center"
                        >
                            {participantLoading ? '...' : 'LOOKUP'}
                        </button>
                    </form>
                </div>
            )}

            {/* Participant Profile Modal / Result Panel */}
            {participantData && (
                <div className="aquatic-card p-6 sm:p-8 rounded-3xl border-2 border-cyan-400 shadow-[0_0_50px_rgba(0,240,255,0.25)] relative">
                    <button
                        onClick={() => setParticipantData(null)}
                        className="absolute top-6 right-6 p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-slate-300 hover:text-white cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.3)]">
                            <UserCheck className="w-6 h-6" />
                        </div>
                        <div>
                            <span className="text-[10px] font-mono text-cyan-400 tracking-widest block uppercase">
                                PARTICIPANT VERIFIED PROFILE
                            </span>
                            <h3 className="font-outfit text-xl sm:text-2xl font-bold text-white">
                                {participantData.participant.full_name}
                            </h3>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-cyan-950/50 p-4 rounded-2xl border border-cyan-500/30 font-mono text-xs mb-6">
                        <div>
                            <span className="text-slate-400 text-[10px] block">CSEA CODE</span>
                            <span className="text-cyan-300 font-bold text-sm block">{participantData.participant.csea_code}</span>
                        </div>
                        <div>
                            <span className="text-slate-400 text-[10px] block">REGISTER NUMBER</span>
                            <span className="text-white font-bold block">{participantData.participant.register_number}</span>
                        </div>
                        <div>
                            <span className="text-slate-400 text-[10px] block">DEPARTMENT / YEAR</span>
                            <span className="text-cyan-200 block">{participantData.participant.department} ({participantData.participant.year})</span>
                        </div>
                        <div>
                            <span className="text-slate-400 text-[10px] block">COLLEGE</span>
                            <span className="text-slate-200 block truncate">{participantData.participant.college}</span>
                        </div>
                    </div>

                    <h4 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                        REGISTERED EVENTS ({participantData.registered_events.length})
                    </h4>

                    {participantData.registered_events.length === 0 ? (
                        <p className="text-slate-400 text-xs italic">No events registered yet.</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {participantData.registered_events.map((ev) => (
                                <div
                                    key={ev.event_id}
                                    onClick={() => handleOpenEventDetail(ev.event_id)}
                                    className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 hover:border-cyan-400 transition-all cursor-pointer flex items-center justify-between group"
                                >
                                    <div>
                                        <span className="text-[10px] font-mono text-cyan-400 uppercase">{ev.event_type}</span>
                                        <h5 className="font-outfit font-bold text-white text-base group-hover:text-cyan-300 transition-colors">
                                            {ev.event_name}
                                        </h5>
                                        {ev.prize && (
                                            <span className="text-xs text-amber-400 font-mono font-semibold flex items-center gap-1 mt-1">
                                                <Trophy className="w-3.5 h-3.5" /> Prize: {ev.prize}
                                            </span>
                                        )}
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {participantError && (
                <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center justify-between">
                    <span>{participantError}</span>
                    <button onClick={() => setParticipantError(null)} className="text-rose-400 hover:text-white">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Filter Tabs & Search Filter */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Category Tabs */}
                <div className="flex items-center gap-2 p-1 bg-cyan-950/80 rounded-2xl border border-cyan-500/30 w-full sm:w-auto">
                    {['all', 'technical', 'non-technical', 'flagship'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setFilterType(tab)}
                            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${filterType === tab
                                ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            {tab.replace('-', ' ')}
                        </button>
                    ))}
                </div>

                {/* Filter Search input */}
                <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search event name..."
                        className="w-full pl-10 pr-4 py-2 bg-cyan-950/40 border border-cyan-500/30 rounded-2xl text-xs font-inter text-white focus:border-cyan-400 focus:outline-none"
                    />
                </div>
            </div>

            {/* Event Cards Grid */}
            {loading ? (
                <div className="text-center py-16 text-cyan-400 font-mono text-sm">Loading Events...</div>
            ) : filteredEvents.length === 0 ? (
                <div className="text-center py-16 text-slate-400 font-mono text-sm aquatic-card rounded-3xl">
                    No events found matching your search criteria.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredEvents.map((ev) => (
                        <div
                            key={ev.event_id}
                            onClick={() => handleOpenEventDetail(ev.event_id)}
                            className="aquatic-card aquatic-card-hover rounded-3xl p-6 border border-cyan-500/20 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="px-3 py-1 rounded-full bg-cyan-950 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-wider">
                                        {ev.event_type}
                                    </span>
                                    <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                                        <Users className="w-3.5 h-3.5 text-cyan-400" /> Max: {ev.max_team_size || 1}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="font-outfit text-xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-2">
                                        {ev.event_name}
                                    </h3>
                                    <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed">
                                        {ev.description || 'No description available for this event.'}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-cyan-500/15 flex items-center justify-between">
                                <div>
                                    {ev.prize && (
                                        <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1">
                                            <Trophy className="w-3.5 h-3.5" /> {ev.prize}
                                        </span>
                                    )}
                                </div>
                                <button className="text-xs font-outfit font-bold text-cyan-400 group-hover:text-white flex items-center gap-1 uppercase tracking-wider">
                                    <span>DETAILS</span>
                                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* PROMINENT BOTTOM CTA FOR UNAUTHENTICATED USERS */}
            {(!isLoggedIn || onOpenAuth) && (
                <div className="aquatic-card p-8 sm:p-10 rounded-3xl border-2 border-cyan-400/60 text-center space-y-4 shadow-[0_0_50px_rgba(0,240,255,0.25)] relative overflow-hidden">
                    <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950 border border-cyan-400/50 text-cyan-300 text-xs font-mono uppercase">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>READY TO COMPETE IN SYNC &apos;26?</span>
                    </div>

                    <h3 className="font-outfit text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
                        REGISTER NOW FOR EXCLUSIVE SYMPOSIUM TRACKS
                    </h3>

                    <p className="text-slate-300 text-xs sm:text-sm font-mono max-w-xl mx-auto leading-relaxed">
                        Log in to your CSEA SYNC account to register for technical, non-technical, and flagship events, form teams, and track your participation.
                    </p>

                    <div className="pt-2 flex justify-center">
                        <button
                            onClick={onOpenAuth}
                            className="btn-pill-glow px-8 py-3.5 rounded-full font-outfit font-extrabold text-xs tracking-wider uppercase inline-flex items-center gap-2.5 cursor-pointer shadow-[0_0_30px_rgba(0,240,255,0.5)] hover:scale-105 transition-all text-black"
                        >
                            <LogIn className="w-4 h-4 stroke-[2.5]" />
                            <span>LOGIN TO REGISTER FOR EVENTS</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Event Details Drawer/Modal */}
            {selectedEventId && (
                <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-inter">
                    <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto aquatic-card rounded-3xl p-6 sm:p-8 border-2 border-cyan-400 shadow-[0_0_60px_rgba(0,240,255,0.35)] text-slate-100">
                        <button
                            onClick={() => {
                                setSelectedEventId(null);
                                setEventDetail(null);
                            }}
                            className="absolute top-6 right-6 p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-slate-300 hover:text-white cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {detailLoading || !eventDetail ? (
                            <div className="py-20 text-center text-cyan-400 font-mono text-sm">
                                Fetching Event #{selectedEventId} details...
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div>
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-xs font-mono uppercase mb-3">
                                        <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                                        <span>EVENT ID #{eventDetail.event_id} • {eventDetail.event_type}</span>
                                    </div>
                                    <h3 className="font-outfit text-3xl font-black text-white uppercase tracking-tight">
                                        {eventDetail.event_name}
                                    </h3>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs bg-cyan-950/50 p-4 rounded-2xl border border-cyan-500/30">
                                    <div>
                                        <span className="text-slate-400 text-[10px] block">PRIZE POOL</span>
                                        <span className="text-amber-400 font-bold text-sm">{eventDetail.prize || 'N/A'}</span>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 text-[10px] block">TEAM SIZE</span>
                                        <span className="text-white font-bold text-sm">Up to {eventDetail.max_team_size || 1} Person(s)</span>
                                    </div>
                                    <div className="col-span-2 sm:col-span-1">
                                        <span className="text-slate-400 text-[10px] block">CONTACT</span>
                                        {
                                            Object.keys(eventDetail.contact).map((key, _) =>
                                                <span className="text-cyan-300 text-xs truncate block">{key} : {eventDetail.contact[key]}</span>
                                            )
                                        }
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider mb-2">
                                        ABOUT THE CHALLENGE
                                    </h4>
                                    <p className="text-slate-300 text-sm leading-relaxed font-light">
                                        {eventDetail.description || 'Detailed specifications available on-site.'}
                                    </p>
                                </div>

                                {/* Event Rounds */}
                                {eventDetail.rounds && eventDetail.rounds.length > 0 && (
                                    <div>
                                        <h4 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                                            EVENT ROUNDS SCHEDULE
                                        </h4>
                                        <div className="space-y-3">
                                            {eventDetail.rounds.map((r, idx) => (
                                                <div key={idx} className="p-4 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 space-y-1">
                                                    <div className="flex items-center justify-between text-xs font-mono">
                                                        <span className="text-cyan-400 font-bold uppercase">
                                                            {r.title || `Round ${r.round_number || idx + 1}`}
                                                        </span>
                                                        {r.timing && (
                                                            <span className="text-slate-400 flex items-center gap-1">
                                                                <Clock className="w-3.5 h-3.5 text-cyan-400" /> {r.timing}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {r.venue && (
                                                        <p className="text-xs text-slate-300 flex items-center gap-1 font-mono">
                                                            <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Venue: {r.venue}
                                                        </p>
                                                    )}
                                                    {r.description && (
                                                        <p className="text-xs text-slate-400 font-light mt-1">{r.description}</p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 border-t border-cyan-500/20 flex items-center justify-between">
                                    {onOpenAuth && (
                                        <button
                                            onClick={() => {
                                                setSelectedEventId(null);
                                                setEventDetail(null);
                                                onOpenAuth();
                                            }}
                                            className="btn-pill-glow px-5 py-2.5 rounded-full text-xs font-outfit font-extrabold uppercase flex items-center gap-2 cursor-pointer text-black"
                                        >
                                            <LogIn className="w-4 h-4" />
                                            <span>LOGIN TO REGISTER</span>
                                        </button>
                                    )}
                                    <button
                                        onClick={() => {
                                            setSelectedEventId(null);
                                            setEventDetail(null);
                                        }}
                                        className="btn-pill-outline px-6 py-2.5 rounded-full font-outfit font-bold text-xs uppercase cursor-pointer ml-auto"
                                    >
                                        CLOSE
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
