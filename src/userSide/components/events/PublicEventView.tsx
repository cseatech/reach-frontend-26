import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    ChevronRight,
    Sparkles,
    Trophy,
    Users,
    LogIn,
    ExternalLink,
} from 'lucide-react';
import {
    fetchAllEvents,
} from '../../../services/eventsApi';
import type {
    EventItem,
} from '../../../services/eventsApi';
import preEventsData from '../../data/preEvents.json';
import { EventImage } from './EventImage';
import ScrollStack, { ScrollStackItem } from '../ScrollStack';

// Pre-event item extends EventItem with extra date/venue fields
interface PreEventItem extends Omit<EventItem, 'rounds'> {
    start_date: string;
    end_date: string;
    venue: string;
    gform_link?: string;
    isPreEvent: true;
}

// Cast the imported JSON
const PRE_EVENTS: PreEventItem[] = (preEventsData as any[]).map((e) => ({ ...e, isPreEvent: true as const }));

const getEventTypeBadgeStyle = (type: string) => {
    const t = type.toLowerCase().trim();
    if (t === 'non-tech' || t === 'non-technical') {
        // Coral: vibrant warm coral / rose badge
        return 'bg-[#ff6b6b]/15 border-[#ff6b6b]/60 text-[#ff7979] shadow-[0_0_14px_rgba(255,107,107,0.35)]';
    }
    if (t === 'pre-event' || t === 'pre-events') {
        // Cyan: vibrant cyan badge
        return 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.2)]';
    }
    // Default & Tech: Deep navy blue badge
    return 'bg-blue-950/70 border-blue-500/40 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.2)]';
};

interface PublicEventViewProps {
    isLoggedIn?: boolean;
}

export const PublicEventView: React.FC<PublicEventViewProps> = ({ isLoggedIn = false }) => {
    const navigate = useNavigate();
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [filterType, setFilterType] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        setLoading(true);
        const data = await fetchAllEvents();
        setEvents(data);
        setLoading(false);
    };

    // Combine backend events + static pre-events for display
    const allPoolEvents: (EventItem | PreEventItem)[] = [
        ...events,
        ...PRE_EVENTS,
    ];

    const filteredEvents = allPoolEvents.filter((ev) => {
        const matchesFilter = filterType === 'all' || ev.event_type.toLowerCase() === filterType.toLowerCase();
        const matchesSearch =
            ev.event_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (ev.description && ev.description.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesFilter && matchesSearch;
    });

    return (
        <div className="space-y-12 font-inter">
           

            {/* Filter Tabs & Search */}
            {/* <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-1 sm:gap-2 p-1 bg-cyan-950/80 rounded-2xl border border-cyan-500/30 w-full sm:w-auto">
                    {['all', 'tech', 'non-tech', 'pre-event'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setFilterType(tab)}
                            className={`flex-1 sm:flex-none px-2 sm:px-5 py-2.5 rounded-xl text-[10px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer ${filterType === tab
                                ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            {tab.replace("-", " ")}
                        </button>
                    ))}
                </div>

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
            </div> */}

         


            

  <ScrollStack
    itemDistance={200}
    itemStackDistance={15}
    stackPosition={'12%'}
    itemScale={0}
    baseScale={0.95}
    dimAmount={0.12}
    rotationAmount={2}
    useWindowScroll={true}
    holdDistance={80}
  >
    <ScrollStackItem itemClassName='h-[80vh]'>
       {/* Hero Header */}
            <div className="text-center mb-12">
                {/* <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-mono text-cyan-400 mb-6 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span>MESOPELAGIC ZONE [200M – 1000M] · EVENTS</span>
                </div> */}

                <h1 className="font-outfit text-5xl sm:text-7xl font-black text-white tracking-tight uppercase mb-4 aquatic-glow-text">
                    EVENTS
                </h1>
                <div className="w-28 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 mx-auto rounded-full mb-6" />
                <p className="text-slate-300 text-sm sm:text-base font-light max-w-2xl mx-auto leading-relaxed">
                    Explore cutting-edge technical battles, non-technical showdowns, and flagship competitions.
                    Compete with top minds, win cash prizes, and earn verified recognition from CSEA-CEG.
                </p>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-12 max-w-2xl mx-auto">
                {[
                    { label: 'Total Events', value: `15+` },
                    { label: 'Event Tracks', value: '3' },
                    { label: 'Prize Pool', value: '₹25K+' },
                ].map(({ label, value }) => (
                    <div key={label} className="text-center aquatic-card rounded-2xl py-3 px-1.5 sm:py-4 sm:px-2 border border-cyan-500/20 shadow-[0_4px_20px_rgba(0,10,30,0.5)]">
                        <p className="font-outfit text-xl sm:text-3xl font-black text-cyan-400">{value}</p>
                        <p className="text-[9px] sm:text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">{label}</p>
                    </div>
                ))}
            </div>
    </ScrollStackItem>
    <ScrollStackItem itemClassName='h-[80vh]'>
      <h2>Card 2</h2>
      <p>This is the second card in the stack</p>
    </ScrollStackItem>
    <ScrollStackItem itemClassName='h-[80vh]'>
      <h2>Card 3</h2>
      <p>This is the third card in the stack</p>
    </ScrollStackItem>
  </ScrollStack>


   {/* Event Cards Grid */}
            {loading ? (
                <div className="text-center py-16 text-cyan-400 font-mono text-sm">Loading Events...</div>
            ) 
            // : filteredEvents.length === 0 ? (
            //     <div className="text-center py-16 text-slate-400 font-mono text-sm aquatic-card rounded-3xl">
            //         No events found matching your search criteria.
            //     </div>
            //) 
            : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredEvents.map((ev) => {
                        const preItem = ev as PreEventItem;
                        return (
                            <div
                                key={ev.event_id}
                                //onClick={() => navigate(`/events/${ev.event_id}`)}
                                className="aquatic-card aquatic-card-hover rounded-3xl p-6 border border-cyan-500/20 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
                            >
                                {/* Card Header Image */}
                                <div className="relative h-44 -mx-6 -mt-6 mb-4 overflow-hidden rounded-t-3xl border-b border-cyan-500/20">
                                    <EventImage
                                        eventName={ev.event_name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#020814] via-[#020814]/30 to-transparent" />
                                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                                        <span className={`px-3 py-1 rounded-full border text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-md ${getEventTypeBadgeStyle(ev.event_type)}`}>
                                            {ev.event_type.replace('-', ' ')}
                                        </span>
                                        <span className="text-[11px] font-mono font-semibold text-white bg-black/60 px-2.5 py-1 rounded-full border border-white/20 backdrop-blur-md flex items-center gap-1">
                                            <Users className="w-3 h-3 text-cyan-400" /> Max: {ev.max_team_size || 1}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-3 flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className="font-outfit text-xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-2">
                                            {ev.event_name}
                                        </h3>
                                        <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed">
                                            {ev.description || 'No description available for this event.'}
                                        </p>
                                    </div>

                                    {/* Responsive GForm Link for Pre-Events */}
                                    {preItem.gform_link && (
                                        <a
                                            href={preItem.gform_link}
                                            target="_blank"
                                            rel="noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            className="mt-2 w-full py-2.5 px-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900/90 border border-cyan-400/50 text-cyan-300 hover:text-white font-outfit font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)]"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                                            <span>REGISTER VIA GFORM</span>
                                        </a>
                                    )}
                                </div>

                                <div className="mt-5 pt-4 border-t border-cyan-500/15 flex items-center justify-between">
                                    <div>
                                        {ev.prize && (
                                            <span className="text-sm font-mono font-bold text-amber-400 flex items-center gap-1">
                                                <Trophy className="w-3.5 h-3.5" /> ₹{ev.prize}
                                            </span>
                                        )}
                                    </div>
                                    <button className="text-xs font-outfit font-bold text-cyan-400 group-hover:text-white flex items-center gap-1 uppercase tracking-wider">
                                        <span>DETAILS</span>
                                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}


            {/* CTA for unauthenticated users */}
            {!isLoggedIn && (
                <div className="aquatic-card p-8 sm:p-10 rounded-3xl border-2 border-cyan-400/60 text-center space-y-4 shadow-[0_0_50px_rgba(0,240,255,0.25)] relative overflow-hidden">
                    <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950 border border-cyan-400/50 text-cyan-300 text-xs font-mono uppercase">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>READY TO COMPETE IN SYNC&apos;26?</span>
                    </div>

                    <h3 className="font-outfit text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
                        REGISTER NOW FOR EXCLUSIVE SYMPOSIUM TRACKS
                    </h3>

                    <p className="text-slate-300 text-xs sm:text-sm font-mono max-w-xl mx-auto leading-relaxed">
                        Log in to your CSEA SYNC account to register for technical, non-technical, and flagship events, form teams, and track your participation.
                    </p>

                    <div className="pt-2 flex justify-center">
                        <button
                            onClick={() => navigate('/login')}
                            className="btn-pill-glow px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-outfit font-extrabold text-[11px] sm:text-xs tracking-wider uppercase inline-flex items-center gap-2 sm:gap-2.5 cursor-pointer shadow-[0_0_30px_rgba(0,240,255,0.5)] hover:scale-105 transition-all text-black"
                        >
                            <LogIn className="w-4 h-4 stroke-[2.5]" />
                            <span className="hidden sm:inline">LOGIN TO REGISTER FOR EVENTS</span>
                            <span className="sm:hidden">LOGIN TO REGISTER</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
