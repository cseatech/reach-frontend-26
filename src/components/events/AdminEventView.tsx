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
    Filter,
    QrCode,
    ChevronDown,
    Download,
} from 'lucide-react';
import {
    fetchAdminAssignedEvents,
    fetchEventParticipants,
    removeEventParticipant,
    removeEventTeam,
    addEventParticipants,
    fetchParticipantProfile,
} from '../../services/eventsApi';
import { exportParticipantsToCsv } from '../../utils/csvExport';
import type {
    EventItem,
    ParticipantUser,
} from '../../services/eventsApi';
import { useAuth } from '../../context/AuthContext';
import { QrScannerModal } from './QrScannerModal';

// ── Mobile detection (once) ──────────────────────────────────────
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// ── Main Component ───────────────────────────────────────────────
export const AdminEventView: React.FC = () => {
    const { user } = useAuth();
    const [assignedEvents, setAssignedEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    const [participants, setParticipants] = useState<ParticipantUser[]>([]);
    const [rosterLoading, setRosterLoading] = useState<boolean>(false);

    // 4 Distinct Search Query States for Roster Filtering
    const [searchCseaQuery, setSearchCseaQuery] = useState<string>('');
    const [searchRollQuery, setSearchRollQuery] = useState<string>('');
    const [searchNameQuery, setSearchNameQuery] = useState<string>('');
    const [searchTeamQuery, setSearchTeamQuery] = useState<string>('');

    // Active Admin Sub-Tab: 'roster' | 'teamup'
    const [adminTab, setAdminTab] = useState<'roster' | 'teamup'>('roster');

    // Single Participant removal inputs / states
    const [removeCseaInput, setRemoveCseaInput] = useState<string>('');
    const [removeTeamNoInput, setRemoveTeamNoInput] = useState<string>('');
    const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Checklist & Team-up Search States
    const [candidateCseaInput, setCandidateCseaInput] = useState<string>('');
    const [searchedCandidates, setSearchedCandidates] = useState<ParticipantUser[]>([]);
    const [candidateLoading, setCandidateLoading] = useState<boolean>(false);
    const [selectedChecklistCodes, setSelectedChecklistCodes] = useState<string[]>([]);
    const [teamUpLoading, setTeamUpLoading] = useState<boolean>(false);

    // QR Scanner state: null=closed, 'roster'=filter CSEA, 'teamup'=candidate CSEA
    const [scannerTarget, setScannerTarget] = useState<'roster' | 'teamup' | null>(null);

    // Team Shortlisting & CSV Export States
    const [selectedShortlistTeams, setSelectedShortlistTeams] = useState<number[]>([]);
    // const [isShortlistModalOpen, setIsShortlistModalOpen] = useState<boolean>(false);
    // const [shortlistSearchQuery, setShortlistSearchQuery] = useState<string>('');

    // Auto-dismiss actionMessage after 5 seconds
    useEffect(() => {
        if (!actionMessage) return;
        const t = setTimeout(() => setActionMessage(null), 5000);
        return () => clearTimeout(t);
    }, [actionMessage]);

    useEffect(() => {
        loadAssignedEvents();
    }, []);

    const loadAssignedEvents = async () => {
        setLoading(true);
        try {
            const data = await fetchAdminAssignedEvents();
            setAssignedEvents(data.assigned_events || []);
            if (data.assigned_events && data.assigned_events.length > 0) {
                handleSelectEvent(data.assigned_events[0]);
            }
        } catch (err) {
        } finally {
            setLoading(false);
        }
    };

    const handleSelectEvent = async (event: EventItem) => {
        setSelectedEvent(event);
        setRosterLoading(true);
        setActionMessage(null);
        setSelectedChecklistCodes([]);
        setSelectedShortlistTeams([]);
        // setIsShortlistModalOpen(false);
        // setShortlistSearchQuery('');
        try {
            const data = await fetchEventParticipants(event.event_id);
            setParticipants(data.participants || []);
        } catch (err) {
        } finally {
            setRosterLoading(false);
        }
    };

    // ── Export CSV Handler ─────────────────────────────────────────
    const handleExportCsv = () => {
        if (!selectedEvent) return;
        if (participants.length === 0) {
            setActionMessage({ type: 'error', text: 'No registered participants to export.' });
            return;
        }

        try {
            exportParticipantsToCsv(selectedEvent.event_name, participants);
            setActionMessage({
                type: 'success',
                text: `Exported ${participants.length} participant(s) for "${selectedEvent.event_name}" to CSV successfully.`,
            });
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Failed to export CSV. Please try again.',
            });
        }
    };

    // ── QR scan handlers ─────────────────────────────────────────
    const handleQrScan = (scannedCode: string) => {
        if (scannerTarget === 'roster') {
            setSearchCseaQuery(scannedCode);
        } else if (scannerTarget === 'teamup') {
            setCandidateCseaInput(scannedCode);
            triggerCandidateSearch(scannedCode);
        }
        setScannerTarget(null);
    };

    const formatCseaCode = (raw: string): string => {
        const trimmed = raw.trim();
        if (!trimmed) return '';
        // If it starts with letter(s) or has prefix/letters, uppercase them (or simply uppercase the full code format e.g. cs1234 -> CS1234
        return trimmed.toUpperCase();
    };

    const triggerCandidateSearch = async (cseaCode: string) => {
        const code = formatCseaCode(cseaCode);
        if (!code) return;
        setCandidateLoading(true);
        setActionMessage(null);
        try {
            const profile = await fetchParticipantProfile(code);
            if (!searchedCandidates.some((c) => c.csea_code === profile.csea_code)) {
                setSearchedCandidates((prev) => [profile, ...prev]);
            }
            setCandidateCseaInput('');
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Student not found.' });
        } finally {
            setCandidateLoading(false);
        }
    };

    // ── Removal Handlers ─────────────────────────────────────────
    const handleRemoveParticipantByCsea = async (codeToRemove: string) => {
        if (!selectedEvent) return;
        const code = formatCseaCode(codeToRemove);
        if (!window.confirm(`Are you sure you want to remove participant ${code}?`)) return;
        setActionMessage(null);
        try {
            const res = await removeEventParticipant(selectedEvent.event_id, code);
            if (res.success) {
                setActionMessage({ type: 'success', text: res.message || `Participant ${code} removed.` });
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
            const res = await removeEventTeam(selectedEvent.event_id, teamNo);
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

    // ── Team Up Handlers ─────────────────────────────────────────
    const handleSearchStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        await triggerCandidateSearch(candidateCseaInput);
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
            const res = await addEventParticipants(selectedEvent.event_id, selectedChecklistCodes);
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
            setSearchedCandidates(searchedCandidates.filter((c) => !selectedChecklistCodes.includes(c.csea_code)));
            setSelectedChecklistCodes([]);
            setCandidateCseaInput('');
        }
    };

    // ── Filtering ────────────────────────────────────────────────
    const getFilteredParticipants = (): ParticipantUser[] => {
        const cseaQ = searchCseaQuery.trim().toLowerCase();
        const rollQ = searchRollQuery.trim().toLowerCase();
        const nameQ = searchNameQuery.trim().toLowerCase();
        const rawTeamQ = searchTeamQuery.trim();
        const teamQ = rawTeamQ.toLowerCase().replace(/^(team\s*#?\s*|#\s*)/i, '').trim();

        if (!cseaQ && !rollQ && !nameQ && !teamQ) return participants;

        const cseaMatches: ParticipantUser[] = [];
        const rollMatches: ParticipantUser[] = [];
        const nameMatches: ParticipantUser[] = [];
        const teamMatches: ParticipantUser[] = [];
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
        if (teamQ) {
            participants.forEach((p) => {
                const tNoStr = p.team_no !== undefined && p.team_no !== null ? String(p.team_no) : '';
                if (!seenCodes.has(p.csea_code) && tNoStr.toLowerCase().includes(teamQ)) {
                    teamMatches.push(p);
                    seenCodes.add(p.csea_code);
                }
            });
        }
        return [...cseaMatches, ...rollMatches, ...nameMatches, ...teamMatches];
    };

    const filteredParticipants = getFilteredParticipants();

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
        setSearchTeamQuery('');
    };

    // ── Team Shortlisting Logic ──────────────────────────────────
    const allTeamsMap: { [teamNo: number]: ParticipantUser[] } = {};
    participants.forEach((p) => {
        const tNo = p.team_no || 0;
        if (!allTeamsMap[tNo]) allTeamsMap[tNo] = [];
        allTeamsMap[tNo].push(p);
    });

    const shortlistedParticipantsCount = participants.filter((p) =>
        selectedShortlistTeams.includes(p.team_no || 0)
    ).length;

    const toggleSelectTeam = (teamNo: number) => {
        setSelectedShortlistTeams((prev) =>
            prev.includes(teamNo) ? prev.filter((t) => t !== teamNo) : [...prev, teamNo]
        );
    };

    // const handleSelectAllTeams = () => {
    //     const allNos = Object.keys(allTeamsMap).map(Number);
    //     setSelectedShortlistTeams(allNos);
    // };

    // const handleClearShortlistTeams = () => {
    //     setSelectedShortlistTeams([]);
    // };

    const handleDownloadShortlistCsv = () => {
        if (!selectedEvent) return;
        if (selectedShortlistTeams.length === 0) {
            setActionMessage({
                type: 'error',
                text: 'Please select at least 1 team to download the shortlist CSV.',
            });
            return;
        }

        const shortlistedParticipants = participants.filter((p) =>
            selectedShortlistTeams.includes(p.team_no || 0)
        );

        if (shortlistedParticipants.length === 0) {
            setActionMessage({
                type: 'error',
                text: 'No participants found for the selected teams.',
            });
            return;
        }

        try {
            exportParticipantsToCsv(
                selectedEvent.event_name,
                shortlistedParticipants,
                `shortlisted_${selectedShortlistTeams.length}_teams`
            );
            setActionMessage({
                type: 'success',
                text: `Exported CSV for ${selectedShortlistTeams.length} shortlisted team(s) (${shortlistedParticipants.length} participant(s)) successfully.`,
            });
            setSelectedShortlistTeams([]);
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Failed to export shortlisted teams CSV.',
            });
        }
    };

    // const modalFilteredTeamNumbers = Object.keys(allTeamsMap)
    //     .map(Number)
    //     .sort((a, b) => a - b)
    //     .filter((tNo) => {
    //         if (!shortlistSearchQuery.trim()) return true;
    //         const q = shortlistSearchQuery.trim().toLowerCase();
    //         if (String(tNo).includes(q) || `team #${tNo}`.toLowerCase().includes(q) || `team ${tNo}`.toLowerCase().includes(q)) {
    //             return true;
    //         }
    //         const members = allTeamsMap[tNo] || [];
    //         return members.some(
    //             (m) =>
    //                 m.full_name.toLowerCase().includes(q) ||
    //                 m.csea_code.toLowerCase().includes(q) ||
    //                 m.register_number.toLowerCase().includes(q)
    //         );
    //     });

    return (
        <div className="space-y-8 font-inter">
            {/* QR Scanner Modal */}
            {scannerTarget && (
                <QrScannerModal
                    onScan={handleQrScan}
                    onClose={() => setScannerTarget(null)}
                />
            )}

            {/* Shortlist Teams Modal
            {isShortlistModalOpen && selectedEvent && (
                <div
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
                    onClick={() => setIsShortlistModalOpen(false)}
                >
                    <div
                        className="aquatic-card w-full max-w-2xl max-h-[90vh] rounded-3xl border border-cyan-500/40 p-5 sm:p-6 flex flex-col space-y-4 shadow-[0_0_50px_rgba(0,240,255,0.25)] overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header }
                        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-400 text-cyan-300">
                                    <CheckSquare className="w-5 h-5 text-cyan-400" />
                                </div>
                                <div>
                                    <h3 className="font-outfit text-base sm:text-lg font-extrabold text-white uppercase tracking-wider">
                                        SHORTLIST TEAMS FOR CSV EXPORT
                                    </h3>
                                    <p className="text-slate-400 text-xs font-mono">
                                        {selectedEvent.event_name} • {selectedShortlistTeams.length} of {Object.keys(allTeamsMap).length} Teams Selected
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsShortlistModalOpen(false)}
                                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-cyan-950 transition-all cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {Filter and Quick Actions Bar }
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                            <div className="relative flex-1">
                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-2.5" />
                                <input
                                    type="text"
                                    value={shortlistSearchQuery}
                                    onChange={(e) => setShortlistSearchQuery(e.target.value)}
                                    placeholder="Filter teams by team # or student name..."
                                    className="w-full pl-9 pr-3 py-1.5 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleSelectAllTeams}
                                    className="px-3 py-1.5 rounded-xl text-[11px] font-mono text-cyan-300 bg-cyan-950/80 border border-cyan-500/30 hover:border-cyan-400 hover:text-white cursor-pointer"
                                >
                                    Select All
                                </button>
                                <button
                                    type="button"
                                    onClick={handleClearShortlistTeams}
                                    disabled={selectedShortlistTeams.length === 0}
                                    className="px-3 py-1.5 rounded-xl text-[11px] font-mono text-rose-300 bg-rose-950/50 border border-rose-500/30 hover:border-rose-400 hover:text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Deselect All
                                </button>
                            </div>
                        </div>

                        {/* Teams Checklist }
                        <div className="flex-1 overflow-y-auto pr-1 space-y-2 max-h-[50vh]">
                            {modalFilteredTeamNumbers.length === 0 ? (
                                <div className="py-8 text-center text-slate-400 font-mono text-xs bg-cyan-950/30 rounded-2xl">
                                    No teams match your filter.
                                </div>
                            ) : (
                                modalFilteredTeamNumbers.map((tNo) => {
                                    const members = allTeamsMap[tNo] || [];
                                    const isChecked = selectedShortlistTeams.includes(tNo);
                                    return (
                                        <div
                                            key={tNo}
                                            onClick={() => toggleSelectTeam(tNo)}
                                            className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono cursor-pointer transition-all ${
                                                isChecked
                                                    ? 'bg-cyan-950/90 border-cyan-400 text-white shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                                                    : 'bg-cyan-950/20 border-cyan-500/20 text-slate-300 hover:border-cyan-400/40'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                {isChecked ? (
                                                    <CheckSquare className="w-4 h-4 text-cyan-400 shrink-0" />
                                                ) : (
                                                    <Square className="w-4 h-4 text-slate-500 shrink-0" />
                                                )}
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-white">Team #{tNo}</span>
                                                        <span className="text-[10px] text-cyan-400">({members.length} member{members.length !== 1 ? 's' : ''})</span>
                                                    </div>
                                                    <div className="text-[11px] text-slate-400 truncate">
                                                        {members.map((m) => `${m.full_name} (${m.csea_code})`).join(' • ')}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ml-2 ${
                                                isChecked ? 'bg-cyan-400 text-black' : 'bg-slate-800 text-slate-400'
                                            }`}>
                                                {isChecked ? 'SELECTED' : 'UNCHECKED'}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Modal Footer }
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-cyan-500/20">
                            <div className="text-xs font-mono text-cyan-300 text-center sm:text-left">
                                <span className="font-bold text-white">{selectedShortlistTeams.length}</span> team(s) selected ({shortlistedParticipantsCount} participant(s))
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <button
                                    type="button"
                                    onClick={() => setIsShortlistModalOpen(false)}
                                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-mono text-slate-400 hover:text-white bg-cyan-950/50 border border-cyan-500/30 cursor-pointer"
                                >
                                    Close
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleDownloadShortlistCsv();
                                    }}
                                    disabled={selectedShortlistTeams.length === 0}
                                    className="flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.45)] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>DOWNLOAD CSV ({shortlistedParticipantsCount})</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )} */}

            {/* Header Banner */}
            <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/30 shadow-[0_0_40px_rgba(0,240,255,0.15)]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-400/50 text-cyan-300 text-xs font-mono">
                            <Shield className="w-3.5 h-3.5 text-cyan-400" />
                            <span>EVENT ADMIN CONTROL DASHBOARD</span>
                        </div>
                        <h2 className="font-outfit text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
                            EVENT MANAGEMENT &amp; ROSTER
                        </h2>
                        <p className="text-slate-400 text-xs sm:text-sm">
                            Logged in as <span className="text-cyan-300 font-semibold">{user?.name || 'Admin'}</span>
                        </p>
                    </div>
                    <button
                        onClick={loadAssignedEvents}
                        className="btn-pill-outline px-4 py-2.5 rounded-full text-xs font-bold font-outfit uppercase flex items-center gap-2 cursor-pointer"
                    >
                        <RefreshCw className="w-4 h-4 text-cyan-400" />
                        <div className='sm:hidden block'>Refresh</div>
                    </button>
                </div>
            </div>


            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Event List */}
                <div className="lg:col-span-4 space-y-4">
                    <h3 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-cyan-400" />
                        <span>{user?.privileged ? 'ALL EVENTS' : 'MY EVENTS'} ({assignedEvents.length})</span>
                    </h3>

                    {loading ? (
                        <div className="py-12 text-center text-cyan-400 font-mono text-xs">Loading Assigned Events...</div>
                    ) : assignedEvents.length === 0 ? (
                        <div className="aquatic-card p-6 rounded-2xl text-center text-slate-400 font-mono text-xs">
                            No events assigned to your admin account yet.
                        </div>
                    ) : (
                        <>
                            {/* Mobile: Dropdown select */}
                            <div className="lg:hidden">
                                <div className="relative">
                                    <select
                                        value={selectedEvent?.event_id || ''}
                                        onChange={(e) => {
                                            const ev = assignedEvents.find((ev) => String(ev.event_id) === e.target.value);
                                            if (ev) handleSelectEvent(ev);
                                        }}
                                        className="w-full appearance-none px-4 py-3 pr-10 bg-cyan-950/90 border border-cyan-500/40 rounded-2xl text-sm font-outfit font-bold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                                    >
                                        {assignedEvents.map((ev) => (
                                            <option key={ev.event_id} value={ev.event_id}>
                                                {ev.event_name} ({ev.event_type})
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-cyan-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            {/* Desktop: Card list */}
                            <div className="hidden lg:block space-y-3">
                                {assignedEvents.map((ev) => {
                                    const isSelected = selectedEvent?.event_id === ev.event_id;
                                    return (
                                        <div
                                            key={ev.event_id}
                                            onClick={() => handleSelectEvent(ev)}
                                            className={`p-4 rounded-2xl border transition-all cursor-pointer ${isSelected
                                                ? 'bg-cyan-950/90 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.25)]'
                                                : 'aquatic-card border-cyan-500/20 hover:border-cyan-400/50'}`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">{ev.event_type}</span>
                                                <span className="text-[10px] font-mono text-slate-400">Max Team: {ev.max_team_size || 1}</span>
                                            </div>
                                            <h4 className="font-outfit font-bold text-white text-base">{ev.event_name}</h4>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>

                {/* Right Column: Event Controls */}
                <div className="lg:col-span-8 space-y-6">
                    {!selectedEvent ? (
                        <div className="aquatic-card rounded-3xl p-12 text-center text-slate-400 font-mono text-sm">
                            Select an event from the left list to manage participants and team-ups.
                        </div>
                    ) : (
                        <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6">
                            {/* Event Header */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-cyan-500/20 pb-4 gap-4">
                                <div>
                                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block">EVENT CONTROL BOARD</span>
                                    <h3 className="font-outfit text-xl sm:text-3xl font-extrabold text-white uppercase">{selectedEvent.event_name}</h3>
                                    <span className=" inline font-outfit text-sm sm:text-l font-extrabold text-white">TEAMS ({Object.keys(teamsMap).length})</span>

                                </div>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                                    <button
                                        onClick={handleExportCsv}
                                        disabled={rosterLoading || participants.length === 0}
                                        className="px-4 py-2.5 rounded-2xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:shadow-[0_0_20px_rgba(0,240,255,0.35)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                                        title={participants.length === 0 ? 'No participants to export' : `Export all ${participants.length} registered participants to CSV`}
                                    >
                                        <Download className="w-3.5 h-3.5 text-cyan-400" />
                                        <span>EXPORT CSV ({participants.length})</span>
                                    </button>

                                    <div className="flex items-center gap-2 p-1 bg-cyan-950 rounded-2xl border border-cyan-500/30 w-full sm:w-auto">
                                        <button
                                            onClick={() => setAdminTab('roster')}
                                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${adminTab === 'roster'
                                                ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                                : 'text-slate-300 hover:text-white'}`}
                                        >
                                            <Users className="w-3.5 h-3.5" />
                                            <span className="hidden sm:inline">PARTICIPANTS ({participants.length})</span>
                                            <span className="sm:hidden">ROSTER ({participants.length})</span>
                                        </button>
                                        <button
                                            onClick={() => setAdminTab('teamup')}
                                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${adminTab === 'teamup'
                                                ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                                                : 'text-slate-300 hover:text-white'}`}
                                        >
                                            <UserPlus className="w-3.5 h-3.5" />
                                            <span className="hidden sm:inline">CHECKLIST &amp; TEAM UP</span>
                                            <span className="sm:hidden">TEAM UP</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Action Notification Alert */}
                            {actionMessage && (
                            <div
                                className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] ${actionMessage.type === 'success'
                                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-400'
                                : 'bg-rose-950/80 border-rose-400 text-rose-200'}`}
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

                            {/* TAB 1: ROSTER */}
                            {adminTab === 'roster' && (
                                <div className="space-y-6">
                                    {/* Manual Removal Actions (Commented Out) */}
                                    {false && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {/* Remove participant */}
                                            <div className="bg-cyan-950/60 p-4 rounded-2xl border border-rose-500/30 space-y-2 overflow-hidden">
                                                <label className="text-[11px] font-mono text-rose-300 font-bold block flex items-center gap-1.5 flex-wrap">
                                                    <X className="w-4 h-4 text-rose-400 font-bold stroke-[3] shrink-0" />
                                                    <span className="break-words">REMOVE PARTICIPANT BY CSEA CODE</span>
                                                </label>
                                                <div className="flex flex-col sm:flex-row gap-2">
                                                    <input
                                                        type="text"
                                                        value={removeCseaInput}
                                                        onChange={(e) => setRemoveCseaInput(e.target.value)}
                                                        placeholder="e.g. AB0000"
                                                        className="flex-1 min-w-0 px-3 py-2 bg-[#020d20] border border-rose-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-rose-400"
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            if (removeCseaInput.trim()) {
                                                                handleRemoveParticipantByCsea(removeCseaInput.trim());
                                                                setRemoveCseaInput('');
                                                            }
                                                        }}
                                                        className="w-full sm:w-auto px-4 py-2 bg-rose-900/80 hover:bg-rose-700 text-white text-xs font-outfit font-bold rounded-xl cursor-pointer transition-all shrink-0 whitespace-nowrap"
                                                    >
                                                        REMOVE
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Delete team */}
                                            <div className="bg-cyan-950/60 p-4 rounded-2xl border border-amber-500/30 space-y-2 overflow-hidden">
                                                <label className="text-[11px] font-mono text-amber-300 font-bold block flex items-center gap-1.5 flex-wrap">
                                                    <Trash2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                                    <span className="break-words">DELETE TEAM BY TEAM NUMBER</span>
                                                </label>
                                                <div className="flex flex-col sm:flex-row gap-2">
                                                    <input
                                                        type="number"
                                                        value={removeTeamNoInput}
                                                        onChange={(e) => setRemoveTeamNoInput(e.target.value)}
                                                        placeholder="e.g. 101"
                                                        className="flex-1 min-w-0 px-3 py-2 bg-[#020d20] border border-amber-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-400"
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            if (removeTeamNoInput.trim()) {
                                                                handleRemoveTeamByNo(removeTeamNoInput.trim());
                                                                setRemoveTeamNoInput('');
                                                            }
                                                        }}
                                                        className="w-full sm:w-auto px-4 py-2 bg-amber-800/80 hover:bg-amber-600 text-white text-xs font-outfit font-bold rounded-xl cursor-pointer transition-all shrink-0 whitespace-nowrap"
                                                    >
                                                        DELETE TEAM
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Shortlist & Multi-Team Export Section */}
                                    <div className="bg-gradient-to-r from-cyan-950/70 via-[#031b33] to-cyan-950/70 p-4 sm:p-5 rounded-2xl border border-cyan-500/40 shadow-[0_0_30px_rgba(0,240,255,0.12)] space-y-4">
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-400/40 text-cyan-300">
                                                    <CheckSquare className="w-5 h-5 text-cyan-400" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-outfit text-sm font-bold text-white uppercase tracking-wider">
                                                            SHORTLIST
                                                        </h4>
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950 border border-cyan-400/40 text-cyan-300">
                                                            {selectedShortlistTeams.length} / {Object.keys(allTeamsMap).length} TEAMS
                                                        </span>
                                                    </div>
                                                    <p className="text-slate-400 text-xs mt-0.5">
                                                        {selectedShortlistTeams.length === 0
                                                            ? 'Select multiple teams below to shortlist.'
                                                            : `${selectedShortlistTeams.length} team(s) selected (${shortlistedParticipantsCount} participant(s)) ready to export.`}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                                                {/* <button
                                                    type="button"
                                                    onClick={() => setIsShortlistModalOpen(true)}
                                                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 hover:text-white shadow-[0_0_15px_rgba(0,240,255,0.15)]"
                                                    title="Open Team Shortlist Modal"
                                                >
                                                    <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                                                    <span>SHORTLIST TEAMS</span>
                                                </button> */}

                                                <button
                                                    type="button"
                                                    onClick={handleDownloadShortlistCsv}
                                                    disabled={selectedShortlistTeams.length === 0}
                                                    className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
                                                        selectedShortlistTeams.length > 0
                                                            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.45)]'
                                                            : 'bg-cyan-950/40 border border-cyan-500/20 text-slate-500 opacity-60 cursor-not-allowed'
                                                    }`}
                                                    title={
                                                        selectedShortlistTeams.length === 0
                                                            ? 'Select at least one team to download CSV'
                                                            : `Download CSV for ${selectedShortlistTeams.length} shortlisted team(s)`
                                                    }
                                                >
                                                    <Download className="w-3.5 h-3.5" />
                                                    <span>DOWNLOAD SHORTLISTED {selectedShortlistTeams.length > 0 ? `(${shortlistedParticipantsCount})` : ''}</span>
                                                </button>
{/* 
                                                {selectedShortlistTeams.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={handleClearShortlistTeams}
                                                        className="px-2.5 py-2 rounded-xl text-xs font-mono text-rose-400 hover:text-rose-200 hover:bg-rose-950/40 border border-rose-500/30 transition-all cursor-pointer"
                                                        title="Clear selected teams"
                                                    >
                                                        CLEAR
                                                    </button>
                                                )} */}
                                            </div>
                                        </div>

                                        {/* Quick Team Chips Carousel/Grid */}
                                        {/* {Object.keys(allTeamsMap).length > 0 && (
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                                                    <span>QUICK SELECT TEAMS:</span>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={handleSelectAllTeams}
                                                            className="text-cyan-400 hover:text-white underline cursor-pointer text-[10px]"
                                                        >
                                                            Select All
                                                        </button>
                                                        {selectedShortlistTeams.length > 0 && (
                                                            <>
                                                                <span>•</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={handleClearShortlistTeams}
                                                                    className="text-slate-400 hover:text-rose-300 underline cursor-pointer text-[10px]"
                                                                >
                                                                    Deselect All
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1">
                                                    {Object.keys(allTeamsMap).map((tNoStr) => {
                                                        const tNo = Number(tNoStr);
                                                        const isSelected = selectedShortlistTeams.includes(tNo);
                                                        const memberCount = allTeamsMap[tNo]?.length || 0;
                                                        return (
                                                            <button
                                                                key={tNo}
                                                                type="button"
                                                                onClick={() => toggleSelectTeam(tNo)}
                                                                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                                                                    isSelected
                                                                        ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.35)]'
                                                                        : 'bg-[#020d20] text-slate-300 border-cyan-500/30 hover:border-cyan-400/60 hover:text-white'
                                                                }`}
                                                            >
                                                                {isSelected ? (
                                                                    <CheckSquare className="w-3.5 h-3.5 text-black" />
                                                                ) : (
                                                                    <Square className="w-3.5 h-3.5 text-slate-500" />
                                                                )}
                                                                <span>Team #{tNo}</span>
                                                                <span className={`text-[10px] ${isSelected ? 'text-black/80' : 'text-slate-400'}`}>
                                                                    ({memberCount})
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )} */}
                                    </div>

                                    {/* Search section with QR scan on CSEA field */}
                                    <div className="bg-cyan-950/40 p-4 rounded-2xl border border-cyan-500/30 space-y-3 overflow-hidden">
                                        <div className="flex items-center justify-between flex-wrap gap-2">
                                            <span className="text-xs font-outfit font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                                                <Filter className="w-4 h-4 text-cyan-400 shrink-0" />
                                                <span className="hidden sm:inline">SEARCH PARTICIPANTS (CSEA CODE ➤ ROLL NO ➤ NAME ➤ TEAM NO)</span>
                                                <span className="sm:hidden">SEARCH PARTICIPANTS</span>
                                            </span>
                                            {(searchCseaQuery || searchRollQuery || searchNameQuery || searchTeamQuery) && (
                                                <button
                                                    onClick={clearRosterSearches}
                                                    className="text-[11px] font-mono text-cyan-400 hover:text-white underline cursor-pointer"
                                                >
                                                    CLEAR FILTERS
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {/* CSEA Code + optional QR button */}
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div className="relative flex-1 min-w-0">
                                                    <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                                    <input
                                                        type="text"
                                                        value={searchCseaQuery}
                                                        onChange={(e) => setSearchCseaQuery(e.target.value)}
                                                        placeholder="Search CSEA Code (e.g. AB0000)..."
                                                        className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                                    />
                                                </div>
                                                {isMobile && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setScannerTarget('roster')}
                                                        title="Scan QR Code"
                                                        className="flex-shrink-0 p-2 rounded-xl bg-cyan-900/60 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-800 hover:text-white transition-all cursor-pointer"
                                                    >
                                                        <QrCode className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>

                                            {/* Roll No */}
                                            <div className="relative min-w-0">
                                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchRollQuery}
                                                    onChange={(e) => setSearchRollQuery(e.target.value)}
                                                    placeholder="Search Roll No / Reg No..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                                />
                                            </div>

                                            {/* Name */}
                                            <div className="relative min-w-0">
                                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchNameQuery}
                                                    onChange={(e) => setSearchNameQuery(e.target.value)}
                                                    placeholder="Search Student Name..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                                />
                                            </div>

                                            {/* Team Number */}
                                            <div className="relative min-w-0">
                                                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={searchTeamQuery}
                                                    onChange={(e) => setSearchTeamQuery(e.target.value)}
                                                    placeholder="Search Team Number (e.g. 1, 101)..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:border-cyan-400 focus:outline-none placeholder:text-slate-500 min-w-0"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Roster cards */}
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
                                                    <div key={tNo} className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/25 space-y-3">
                                                        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                                                            <div className="flex items-center gap-2.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => toggleSelectTeam(Number(tNo))}
                                                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                                                                        selectedShortlistTeams.includes(Number(tNo))
                                                                            ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                                                                            : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/30 hover:border-cyan-400 hover:text-white'
                                                                    }`}
                                                                    title={selectedShortlistTeams.includes(Number(tNo)) ? 'Remove from shortlist' : 'Add to shortlist'}
                                                                >
                                                                    {selectedShortlistTeams.includes(Number(tNo)) ? (
                                                                        <CheckSquare className="w-3.5 h-3.5 text-black" />
                                                                    ) : (
                                                                        <Square className="w-3.5 h-3.5 text-cyan-400" />
                                                                    )}
                                                                    {/* <span>{selectedShortlistTeams.includes(Number(tNo)) ? 'SHORTLISTED' : 'SHORTLIST'}</span> */}
                                                                </button>
                                                                <span className="font-mono text-xs font-bold text-cyan-300">
                                                                    TEAM #{tNo} ({teamMembers.length} member(s))
                                                                </span>
                                                            </div>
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
                                                                        <div className="text-slate-400 text-[10px]">{p.department} ({p.year}) • {p.phone}</div>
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

                            {/* TAB 2: TEAM UP */}
                            {adminTab === 'teamup' && (
                                <div className="space-y-6">
                                    <div className="p-4 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 space-y-3">
                                        <h4 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                                            <Search className="w-4 h-4 text-cyan-400" />
                                            <span className="hidden sm:inline">SEARCH NON-PARTICIPATED STUDENT BY CSEA CODE</span>
                                            <span className="sm:hidden">SEARCH BY CSEA CODE</span>
                                        </h4>
                                        <form onSubmit={handleSearchStudent} className="flex flex-col sm:flex-row gap-3">
                                            <div className="flex items-center gap-2 flex-1">
                                                <div className="relative flex-1">
                                                    <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3" />
                                                    <input
                                                        type="text"
                                                        value={candidateCseaInput}
                                                        onChange={(e) => setCandidateCseaInput(e.target.value)}
                                                        placeholder="e.g. AB0000"
                                                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#020d20] border border-cyan-500/40 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-400 placeholder:text-slate-500"
                                                    />
                                                </div>
                                                {isMobile && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setScannerTarget('teamup')}
                                                        title="Scan QR Code"
                                                        className="flex-shrink-0 p-2.5 rounded-xl bg-cyan-900/60 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-800 hover:text-white transition-all cursor-pointer"
                                                    >
                                                        <QrCode className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={candidateLoading || !candidateCseaInput.trim()}
                                                className="btn-pill-glow px-6 py-2.5 rounded-xl text-xs font-outfit font-bold uppercase cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                            >
                                                {candidateLoading ? 'SEARCHING...' : 'SEARCH & ADD TO CHECKLIST'}
                                            </button>
                                        </form>
                                    </div>

                                    {/* Checklist */}
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <h4 className="font-outfit text-xs font-bold text-slate-300 uppercase tracking-wider">
                                                CHECKLIST ({searchedCandidates.length})
                                            </h4>
                                            <span className="text-xs font-mono text-cyan-400">
                                                Selected: {selectedChecklistCodes.length} / Max allowed: {selectedEvent.max_team_size || 1}
                                            </span>
                                        </div>

                                        {searchedCandidates.length === 0 ? (
                                            <div className="p-8 text-center text-slate-400 font-mono text-xs aquatic-card rounded-2xl">
                                                Enter a student&apos;s CSEA Code above to find and add them to your team formation checklist.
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
                                                                : 'bg-cyan-950/30 border-cyan-500/20 text-slate-300 hover:border-cyan-400/40'}`}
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
                                                                    <span className="text-slate-400 text-[10px] block">{c.department} • {c.college}</span>
                                                                </div>
                                                            </div>
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isChecked ? 'bg-cyan-400 text-black' : 'bg-slate-800 text-slate-400'}`}>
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
                                            <span>{teamUpLoading ? 'CREATING TEAM...' : `TEAM UP (${selectedChecklistCodes.length} SELECTED)`}</span>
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
