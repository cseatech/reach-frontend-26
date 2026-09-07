import React, { useState, useEffect } from 'react';
import {
    Calendar,
    Users,
    Search,
    X,
    Trash2,
    UserPlus,
    CheckSquare,
    Square,
    Shield,
    AlertTriangle,
    CheckCircle2,
    RefreshCw,
    Trophy,
    Filter,
} from 'lucide-react';
import {
    fetchAdminAssignedEvents,
    fetchEventParticipants,
    removeEventParticipant,
    removeEventTeam,
    addEventParticipants,
    fetchParticipantProfile,
} from '../../api/eventsApi';
import type {
    EventItem,
    ParticipantUser,
} from '../../api/eventsApi';
import { useAuth } from '../../context/AuthContext';

export const AdminEventView: React.FC = () => {
    const { user } = useAuth();
    const [assignedEvents, setAssignedEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    // Participant list state for selected event
    const [participants, setParticipants] = useState<ParticipantUser[]>([]);
    const [rosterLoading, setRosterLoading] = useState<boolean>(false);

    // 3 Distinct Search Query States for Roster Filtering
    const [searchCseaQuery, setSearchCseaQuery] = useState<string>('');
    const [searchRollQuery, setSearchRollQuery] = useState<string>('');
    const [searchNameQuery, setSearchNameQuery] = useState<string>('');

    // Active Admin Sub-Tab: 'roster' | 'teamup'
    const [adminTab, setAdminTab] = useState<'roster' | 'teamup'>('roster');

    // Single Participant removal inputs / states
    const [removeCseaInput, setRemoveCseaInput] = useState<string>('');
    const [removeTeamNoInput, setRemoveTeamNoInput] = useState<string>('');
    const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Checklist & Team-up Search States (3 Distinct Search Bars for Team Up)
    const [candidateCseaInput, setCandidateCseaInput] = useState<string>('');
    const [candidateRollInput, setCandidateRollInput] = useState<string>('');
    const [candidateNameInput, setCandidateNameInput] = useState<string>('');
    const [searchedCandidates, setSearchedCandidates] = useState<ParticipantUser[]>([]);
    const [candidateLoading, setCandidateLoading] = useState<boolean>(false);
    const [selectedChecklistCodes, setSelectedChecklistCodes] = useState<string[]>([]);
    const [teamUpLoading, setTeamUpLoading] = useState<boolean>(false);

    useEffect(() => {
        loadAssignedEvents();
    }, []);

    const loadAssignedEvents = async () => {
        setLoading(true);
        try {
            const data = await fetchAdminAssignedEvents(user?.token);
            setAssignedEvents(data.assigned_events || []);
            if (data.assigned_events && data.assigned_events.length > 0) {
                handleSelectEvent(data.assigned_events[0]);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectEvent = async (event: EventItem) => {
        setSelectedEvent(event);
        setRosterLoading(true);
        setActionMessage(null);
        setSelectedChecklistCodes([]);
        try {
            const data = await fetchEventParticipants(event.event_id, user?.token);
            setParticipants(data.participants || []);
        } catch (err) {
            console.error(err);
        } finally {
            setRosterLoading(false);
        }
    };

    // ── 1. Participant & Team Removal Handlers ─────────────────
    const handleRemoveParticipantByCsea = async (codeToRemove: string) => {
        if (!selectedEvent) return;
        if (!window.confirm(`Are you sure you want to remove participant ${codeToRemove}?`)) return;

        setActionMessage(null);
        try {
            const res = await removeEventParticipant(selectedEvent.event_id, codeToRemove, user?.token);
            if (res.success) {
                setActionMessage({ type: 'success', text: res.message || `Participant ${codeToRemove} removed.` });
                handleSelectEvent(selectedEvent);
            } else {
                setActionMessage({ type: 'error', text: res.message || 'Failed to remove participant.' });
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Error removing participant.' });
        }
    };

    const handleRemoveTeamByNo = async (teamNo: number | string) => {
        if (!selectedEvent) return;
        if (!window.confirm(`Are you sure you want to remove entire Team #${teamNo}?`)) return;

        setActionMessage(null);
        try {
            const res = await removeEventTeam(selectedEvent.event_id, teamNo, user?.token);
            if (res.success) {
                setActionMessage({ type: 'success', text: res.message || `Team #${teamNo} removed.` });
                handleSelectEvent(selectedEvent);
            } else {
                setActionMessage({ type: 'error', text: res.message || 'Failed to remove team.' });
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Error removing team.' });
        }
    };

    // ── 2. Checklist & Team Up Handlers ────────────────────────
    const handleSearchStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        const query = candidateCseaInput.trim() || candidateRollInput.trim() || candidateNameInput.trim();
        if (!query) {
            setActionMessage({ type: 'error', text: 'Please enter a CSEA Code, Roll No, or Name to search.' });
            return;
        }
        setCandidateLoading(true);
        setActionMessage(null);
        try {
            const profile = await fetchParticipantProfile(query, user?.token);
            if (!searchedCandidates.some((c) => c.csea_code === profile.csea_code)) {
                setSearchedCandidates((prev) => [profile, ...prev]);
            }
            setCandidateCseaInput('');
            setCandidateRollInput('');
            setCandidateNameInput('');
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Student not found.' });
        } finally {
            setCandidateLoading(false);
        }
    };

    const toggleChecklistCode = (cseaCode: string) => {
        setSelectedChecklistCodes((prev) =>
            prev.includes(cseaCode) ? prev.filter((c) => c !== cseaCode) : [...prev, cseaCode]
        );
    };

    const handleTeamUp = async () => {
        if (!selectedEvent) return;
        if (selectedChecklistCodes.length === 0) {
            setActionMessage({ type: 'error', text: 'Please select at least 1 student from the checklist to team up.' });
            return;
        }

        const maxAllowed = selectedEvent.max_team_size || 1;
        if (selectedChecklistCodes.length > maxAllowed) {
            setActionMessage({
                type: 'error',
                text: `Team size (${selectedChecklistCodes.length}) exceeds event maximum allowed (${maxAllowed}).`,
            });
            return;
        }

        setTeamUpLoading(true);
        setActionMessage(null);
        try {
            const res = await addEventParticipants(selectedEvent.event_id, selectedChecklistCodes, user?.token);
            if (res.success) {
                setActionMessage({
                    type: 'success',
                    text: `Success! Team Up created for CSEA codes: ${selectedChecklistCodes.join(', ')}`,
                });
                setSelectedChecklistCodes([]);
                handleSelectEvent(selectedEvent);
                setAdminTab('roster');
            } else {
                setActionMessage({ type: 'error', text: res.message || 'Failed to team up.' });
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Error teaming up students.' });
        } finally {
            setTeamUpLoading(false);
        }
    };

    // UNION Search & Prioritized Ordering Logic:
    // 1. CSEA Code matches first
    // 2. Roll No matches second
    // 3. Name matches third
    const getFilteredParticipants = (): ParticipantUser[] => {
        const cseaQ = searchCseaQuery.trim().toLowerCase();
        const rollQ = searchRollQuery.trim().toLowerCase();
        const nameQ = searchNameQuery.trim().toLowerCase();

        if (!cseaQ && !rollQ && !nameQ) return participants;

        const cseaMatches: ParticipantUser[] = [];
        const rollMatches: ParticipantUser[] = [];
        const nameMatches: ParticipantUser[] = [];
        const seenCodes = new Set<string>();

        if (cseaQ) {
            participants.forEach((p) => {
                if (p.csea_code.toLowerCase().includes(cseaQ)) {
                    cseaMatches.push(p);
                    seenCodes.add(p.csea_code);
                }
            });
        }

        if (rollQ) {
            participants.forEach((p) => {
                if (!seenCodes.has(p.csea_code) && p.register_number.toLowerCase().includes(rollQ)) {
                    rollMatches.push(p);
                    seenCodes.add(p.csea_code);
                }
            });
        }

        if (nameQ) {
            participants.forEach((p) => {
                if (!seenCodes.has(p.csea_code) && p.full_name.toLowerCase().includes(nameQ)) {
                    nameMatches.push(p);
                    seenCodes.add(p.csea_code);
                }
            });
        }

        return [...cseaMatches, ...rollMatches, ...nameMatches];
    };

    const filteredParticipants = getFilteredParticipants();

    // Group participants by team_no for team view
    const teamsMap: { [teamNo: number]: ParticipantUser[] } = {};
    filteredParticipants.forEach((p) => {
        const tNo = p.team_no || 0;
        if (!teamsMap[tNo]) teamsMap[tNo] = [];
        teamsMap[tNo].push(p);
    });

    const clearRosterSearches = () => {
        setSearchCseaQuery('');
        setSearchRollQuery('');
        setSearchNameQuery('');
    };

    return (
        <div className="space-y-8 font-inter">
            {/* Header Banner */}
            <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/30 shadow-[0_0_40px_rgba(0,240,255,0.15)]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-400/50 text-cyan-300 text-xs font-mono">
                            <Shield className="w-3.5 h-3.5 text-cyan-400" />
                            <span>EVENT ADMIN CONTROL DASHBOARD</span>
                        </div>
                        <h2 className="font-outfit text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
                            EVENT MANAGEMENT & ROSTER
                        </h2>
                        <p className="text-slate-400 text-xs sm:text-sm">
                            Logged in as <span className="text-cyan-300 font-semibold">{user?.name || 'Admin'}</span>
                        </p>
                    </div>

                    <button
                        onClick={loadAssignedEvents}
                        className="btn-pill-outline px-4 py-2.5 rounded-full text-xs font-bold font-outfit uppercase flex items-center gap-2 cursor-pointer"
                    >
                        <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                        <span>REFRESH DATA</span>
                    </button>
                </div>
            </div>

            {/* Action Notification Alert */}
            {actionMessage && (
                <div
                    className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] ${actionMessage.type === 'success'
                        ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                        : 'bg-rose-950/80 border-rose-400 text-rose-200'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        {actionMessage.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                            <AlertTriangle className="w-4 h-4 text-rose-400" />
                        )}
                        <span>{actionMessage.text}</span>
                    </div>
                    <button onClick={() => setActionMessage(null)} className="font-bold opacity-80 hover:opacity-100">
                        DISMISS
                    </button>
                </div>
            )}

            {/* Main Grid: Left Event Selector List, Right Event Control Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Assigned Events List */}
                <div className="lg:col-span-4 space-y-4">
                    <h3 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-cyan-400" />
                        <span>MY ASSIGNED EVENTS ({assignedEvents.length})</span>
                    </h3>

                    {loading ? (
                        <div className="py-12 text-center text-cyan-400 font-mono text-xs">Loading Assigned Events...</div>
                    ) : assignedEvents.length === 0 ? (
                        <div className="aquatic-card p-6 rounded-2xl text-center text-slate-400 font-mono text-xs">
                            No events assigned to your admin account yet.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {assignedEvents.map((ev) => {
                                const isSelected = selectedEvent?.event_id === ev.event_id;
                                return (
                                    <div
                                        key={ev.event_id}
                                        onClick={() => handleSelectEvent(ev)}
                                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${isSelected
                                            ? 'bg-cyan-950/90 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.25)]'
                                            : 'aquatic-card border-cyan-500/20 hover:border-cyan-400/50'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
                                                #{ev.event_id} • {ev.event_type}
                                            </span>
                                            <span className="text-[10px] font-mono text-slate-400">Max Team: {ev.max_team_size || 1}</span>
                                        </div>
                                        <h4 className="font-outfit font-bold text-white text-base">{ev.event_name}</h4>
                                        {ev.prize && (
                                            <span className="text-[11px] font-mono text-amber-400 flex items-center gap-1 mt-1">
                                                <Trophy className="w-3 h-3" /> {ev.prize}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Right Column: Selected Event Detail & Controls */}
                <div className="lg:col-span-8 space-y-6">
                    {!selectedEvent ? (
                        <div className="aquatic-card rounded-3xl p-12 text-center text-slate-400 font-mono text-sm">
                            Select an event from the left list to manage participants and team-ups.
                        </div>
                    ) : (
                        <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6">
                            {/* Event Header Banner */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-cyan-500/20 pb-4 gap-4">
                                <div>
                                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block">
                                        EVENT ID #{selectedEvent.event_id} CONTROL BOARD
                                    </span>
                                    <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white uppercase">
                                        {selectedEvent.event_name}
                                    </h3>
                                </div>

                                {/* Sub Tab Switcher */}
                                <div className="flex items-center gap-2 p-1 bg-cyan-950 rounded-2xl border border-cyan-500/30">
                                    <button
                                        onClick={() => setAdminTab('roster')}
                                        className={`px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 ${adminTab === 'roster'
                                            ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                            : 'text-slate-300 hover:text-white'
                                            }`}
                                    >
                                        <Users className="w-3.5 h-3.5" />
                                        <span>PARTICIPANTS ({participants.length})</span>
                                    </button>

                                    <button
                                        onClick={() => setAdminTab('teamup')}
                                        className={`px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 ${adminTab === 'teamup'
                                            ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                            : 'text-slate-300 hover:text-white'
                                            }`}
                                    >
                                        <UserPlus className="w-3.5 h-3.5" />
                                        <span>CHECKLIST & TEAM UP</span>
                                    </button>
                                </div>
                            </div>

                            {/* TAB 1: PARTICIPANTS ROSTER & DELETIONS */}
                            {adminTab === 'roster' && (
                                <div className="space-y-6">
                                    {/* Quick Action Tools Bar */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Remove single participant box */}
                                        <div className="bg-cyan-950/60 p-4 rounded-2xl border border-rose-500/30 space-y-2">
                                            <label className="text-[11px] font-mono text-rose-300 font-bold block flex items-center gap-1.5">
                                                <X className="w-4 h-4 text-rose-400 font-bold stroke-[3]" />
                                                <span>REMOVE PARTICIPANT BY CSEA CODE</span>
                                            </label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={removeCseaInput}
                                                    onChange={(e) => setRemoveCseaInput(e.target.value)}
                                                    placeholder="e.g. CSEA-2026-001"
                                                    className="flex-1 px-3 py-2 bg-[#020d20] border border-rose-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-rose-400"
                                                />
                                                <button
                                                    onClick={() => {
                                                        if (removeCseaInput.trim()) {
                                                            handleRemoveParticipantByCsea(removeCseaInput.trim());
                                                            setRemoveCseaInput('');
                                                        }
                                                    }}
                                                    className="px-4 py-2 bg-rose-900/80 hover:bg-rose-700 text-white text-xs font-outfit font-bold rounded-xl cursor-pointer transition-all"
                                                >
                                                    REMOVE
                                                </button>
                                            </div>
                                        </div>

                                        {/* Delete Team by Team No box */}
                                        <div className="bg-cyan-950/60 p-4 rounded-2xl border border-amber-500/30 space-y-2">
                                            <label className="text-[11px] font-mono text-amber-300 font-bold block flex items-center gap-1.5">
                                                <Trash2 className="w-3.5 h-3.5 text-amber-400" />
                                                <span>DELETE TEAM BY TEAM NUMBER</span>
                                            </label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="number"
                                                    value={removeTeamNoInput}
                                                    onChange={(e) => setRemoveTeamNoInput(e.target.value)}
                                                    placeholder="e.g. 101"
                                                    className="flex-1 px-3 py-2 bg-[#020d20] border border-amber-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-400"
                                                />
                                                <button
                                                    onClick={() => {
                                                        if (removeTeamNoInput.trim()) {
                                                            handleRemoveTeamByNo(removeTeamNoInput.trim());
                                                            setRemoveTeamNoInput('');
                                                        }
                                                    }}
                                                    className="px-4 py-2 bg-amber-800/80 hover:bg-amber-600 text-white text-xs font-outfit font-bold rounded-xl cursor-pointer transition-all"
                                                >
                                                    DELETE TEAM
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* ── TRIPLE SEARCH BARS SECTION (UNION LOGIC) ──────────────── */}
                                    <div className="bg-cyan-950/40 p-4 rounded-2xl border border-cyan-500/30 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-outfit font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                                                <Filter className="w-4 h-4 text-cyan-400" />
                                                <span>SEARCH PARTICIPANTS (UNION SEARCH: CSEA CODE ➔ ROLL NO ➔ NAME)</span>
                                            </span>
                                            {(searchCseaQuery || searchRollQuery || searchNameQuery) && (
                                                <button
                                                    onClick={clearRosterSearches}
                                                    className="text-[11px] font-mono text-cyan-400 hover:text-white underline cursor-pointer"
                                                >
                                                    CLEAR FILTERS
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                            {/* Search Bar 1: CSEA Code */}
                                            <div className="relative">
                                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchCseaQuery}
                                                    onChange={(e) => setSearchCseaQuery(e.target.value)}
                                                    placeholder="1st: Search CSEA Code..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500"
                                                />
                                            </div>

                                            {/* Search Bar 2: Roll No / Register No */}
                                            <div className="relative">
                                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchRollQuery}
                                                    onChange={(e) => setSearchRollQuery(e.target.value)}
                                                    placeholder="2nd: Search Roll No / Reg No..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500"
                                                />
                                            </div>

                                            {/* Search Bar 3: Name */}
                                            <div className="relative">
                                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchNameQuery}
                                                    onChange={(e) => setSearchNameQuery(e.target.value)}
                                                    placeholder="3rd: Search Student Name..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Participants Roster Table / Cards */}
                                    {rosterLoading ? (
                                        <div className="py-12 text-center text-cyan-400 font-mono text-xs">Loading Roster...</div>
                                    ) : filteredParticipants.length === 0 ? (
                                        <div className="py-12 text-center text-slate-400 font-mono text-xs bg-cyan-950/40 rounded-2xl">
                                            No participants found matching your criteria.
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {Object.keys(teamsMap).map((tNo) => {
                                                const teamMembers = teamsMap[Number(tNo)];
                                                if (teamMembers.length === 0) return null;

                                                return (
                                                    <div
                                                        key={tNo}
                                                        className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/25 space-y-3"
                                                    >
                                                        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                                                            <span className="font-mono text-xs font-bold text-cyan-300">
                                                                TEAM #{tNo} ({teamMembers.length} member(s))
                                                            </span>
                                                            <button
                                                                onClick={() => handleRemoveTeamByNo(tNo)}
                                                                className="text-[11px] font-mono text-rose-400 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" /> Remove Team #{tNo}
                                                            </button>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            {teamMembers.map((p) => (
                                                                <div
                                                                    key={p.csea_code}
                                                                    className="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/20 flex items-center justify-between text-xs font-mono"
                                                                >
                                                                    <div>
                                                                        <div className="font-bold text-white text-sm">{p.full_name}</div>
                                                                        <div className="text-cyan-400 text-[11px]">{p.csea_code} • Roll: {p.register_number}</div>
                                                                        <div className="text-slate-400 text-[10px]">
                                                                            {p.department} ({p.year}) • {p.email}
                                                                        </div>
                                                                    </div>

                                                                    <button
                                                                        onClick={() => handleRemoveParticipantByCsea(p.csea_code)}
                                                                        className="p-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-400 hover:text-white cursor-pointer ml-2 transition-all shadow-[0_0_15px_rgba(244,63,94,0.5)] hover:shadow-[0_0_22px_rgba(244,63,94,0.9)] flex items-center justify-center"
                                                                        title={`Remove ${p.csea_code}`}
                                                                    >
                                                                        <X className="w-4 h-4 stroke-[3]" />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* TAB 2: NON-PARTICIPATED STUDENTS SEARCH & CHECKLIST TEAM UP */}
                            {adminTab === 'teamup' && (
                                <div className="space-y-6">
                                    {/* ── TRIPLE SEARCH BARS FOR TEAM UP CANDIDATES ── */}
                                    <div className="p-4 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 space-y-3">
                                        <h4 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                                            <Search className="w-4 h-4 text-cyan-400" />
                                            <span>SEARCH NON-PARTICIPATED STUDENT BY ANY CRITERIA</span>
                                        </h4>
                                        <form onSubmit={handleSearchStudent} className="space-y-3">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <input
                                                    type="text"
                                                    value={candidateCseaInput}
                                                    onChange={(e) => setCandidateCseaInput(e.target.value)}
                                                    placeholder="CSEA Code (e.g. CSEA-2026-005)"
                                                    className="px-3.5 py-2 bg-[#020d20] border border-cyan-500/40 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                                                />
                                                <input
                                                    type="text"
                                                    value={candidateRollInput}
                                                    onChange={(e) => setCandidateRollInput(e.target.value)}
                                                    placeholder="Roll No / Reg No"
                                                    className="px-3.5 py-2 bg-[#020d20] border border-cyan-500/40 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                                                />
                                                <input
                                                    type="text"
                                                    value={candidateNameInput}
                                                    onChange={(e) => setCandidateNameInput(e.target.value)}
                                                    placeholder="Student Name"
                                                    className="px-3.5 py-2 bg-[#020d20] border border-cyan-500/40 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                                                />
                                            </div>
                                            <div className="flex justify-end">
                                                <button
                                                    type="submit"
                                                    disabled={candidateLoading}
                                                    className="btn-pill-glow px-6 py-2.5 rounded-xl text-xs font-outfit font-bold uppercase cursor-pointer"
                                                >
                                                    {candidateLoading ? 'SEARCHING...' : 'SEARCH & ADD TO CHECKLIST'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>

                                    {/* Checklist Table */}
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <h4 className="font-outfit text-xs font-bold text-slate-300 uppercase tracking-wider">
                                                CHECKLIST OF CANDIDATES ({searchedCandidates.length})
                                            </h4>
                                            <span className="text-xs font-mono text-cyan-400">
                                                Selected: {selectedChecklistCodes.length} / Max allowed: {selectedEvent.max_team_size || 1}
                                            </span>
                                        </div>

                                        {searchedCandidates.length === 0 ? (
                                            <div className="p-8 text-center text-slate-400 font-mono text-xs aquatic-card rounded-2xl">
                                                Use any of the search bars above to add candidates to your team formation checklist.
                                            </div>
                                        ) : (
                                            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                                                {searchedCandidates.map((c) => {
                                                    const isChecked = selectedChecklistCodes.includes(c.csea_code);
                                                    return (
                                                        <div
                                                            key={c.csea_code}
                                                            onClick={() => toggleChecklistCode(c.csea_code)}
                                                            className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-mono cursor-pointer transition-all ${isChecked
                                                                ? 'bg-cyan-950 border-cyan-400 text-white shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                                                                : 'bg-cyan-950/30 border-cyan-500/20 text-slate-300 hover:border-cyan-400/40'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                {isChecked ? (
                                                                    <CheckSquare className="w-5 h-5 text-cyan-400" />
                                                                ) : (
                                                                    <Square className="w-5 h-5 text-slate-500" />
                                                                )}
                                                                <div>
                                                                    <span className="font-bold text-white">{c.full_name}</span>
                                                                    <span className="text-cyan-400 text-[11px] ml-2 font-mono">({c.csea_code}) • Roll: {c.register_number}</span>
                                                                    <span className="text-slate-400 text-[10px] block">
                                                                        {c.department} • {c.college}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <span
                                                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${isChecked ? 'bg-cyan-400 text-black' : 'bg-slate-800 text-slate-400'
                                                                    }`}
                                                            >
                                                                {isChecked ? 'SELECTED' : 'UNCHECKED'}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    {/* Team Up Button */}
                                    <div className="pt-4 border-t border-cyan-500/20 flex justify-end">
                                        <button
                                            onClick={handleTeamUp}
                                            disabled={teamUpLoading || selectedChecklistCodes.length === 0}
                                            className="btn-pill-glow px-8 py-3 rounded-full font-outfit font-extrabold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer shadow-[0_0_25px_rgba(0,240,255,0.4)] disabled:opacity-50"
                                        >
                                            <UserPlus className="w-4 h-4 text-cyan-300" />
                                            <span>
                                                {teamUpLoading ? 'CREATING TEAM...' : `TEAM UP (${selectedChecklistCodes.length} SELECTED)`}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
