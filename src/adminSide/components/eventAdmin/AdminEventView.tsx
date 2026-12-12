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
    Star,
    ArrowUpDown,
    Award,
    Plus,
    Trophy,
    Pencil,
    Check,
} from 'lucide-react';
import {
    fetchAdminAssignedEvents,
    fetchEventParticipants,
    fetchR2Participants,
    addR2Team,
    removeR2Team,
    removeEventParticipant,
    removeEventTeam,
    addEventParticipants,
    fetchParticipantProfile,
    fetchEventMarks,
    upsertTeamMarks,
    fetchEventWinners,
    addWinnerTeam,
    removeWinnerTeam,
} from '../../../services/eventsApi';
import type { TeamMark, EventWinnerRecord } from '../../../services/eventsApi';
import { exportParticipantsToCsv } from '../../utils/csvExport';
import type {
    EventItem,
    ParticipantUser,
} from '../../../services/eventsApi';
import { useAuth } from '../../../context/AuthContext';
import { QrScannerModal } from './QrScannerModal';

// ── Mobile detection (once) ──────────────────────────────────────
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// ── Shared Grouping Helper ───────────────────────────────────────
function groupParticipantsByTeam(list: ParticipantUser[]): { [teamNo: number]: ParticipantUser[] } {
    const map: { [teamNo: number]: ParticipantUser[] } = {};
    list.forEach((p) => {
        const tNo = p.team_no || 0;
        if (!map[tNo]) map[tNo] = [];
        map[tNo].push(p);
    });
    return map;
}

const WINNER_POSITION_OPTIONS = [
    { value: 1, label: '1st Place' },
    { value: 2, label: '2nd Place' },
    { value: 3, label: '3rd Place' },
] as const;

function getPositionLabel(position: number): string {
    const found = WINNER_POSITION_OPTIONS.find((opt) => opt.value === position);
    return found ? found.label : `Position #${position}`;
}

function getPositionBadgeClass(position: number): string {
    if (position === 1) {
        return 'bg-amber-500/20 border-amber-400/60 text-amber-300';
    }
    if (position === 2) {
        return 'bg-slate-400/20 border-slate-300/50 text-slate-200';
    }
    return 'bg-orange-500/20 border-orange-400/60 text-orange-300';
}

interface WinnerTeamGroup {
    key: string;
    team_no: number | null;
    position: number;
    awarded_at: string | null;
    members: EventWinnerRecord[];
}

function groupWinnersByTeam(list: EventWinnerRecord[]): WinnerTeamGroup[] {
    const map = new Map<string, WinnerTeamGroup>();
    list.forEach((w) => {
        const key = w.team_no !== null && w.team_no !== undefined
            ? `team-${w.team_no}`
            : `individual-${w.csea_code || w.register_number}`;
        const existing = map.get(key);
        if (existing) {
            existing.members.push(w);
        } else {
            map.set(key, {
                key,
                team_no: w.team_no ?? null,
                position: w.position,
                awarded_at: w.awarded_at,
                members: [w],
            });
        }
    });

    return Array.from(map.values()).sort((a, b) => {
        if (a.position !== b.position) return a.position - b.position;
        return (a.team_no ?? Number.MAX_SAFE_INTEGER) - (b.team_no ?? Number.MAX_SAFE_INTEGER);
    });
}

// ── Main Component ───────────────────────────────────────────────
export const AdminEventView: React.FC = () => {
    const { user, role, tokenRole } = useAuth();
    const isSuperAdmin =
        role === 'superadmin' ||
        tokenRole === 'superadmin' ||
        user?.role === 'superadmin' ||
        (user?.role === 'admin' && Boolean(user?.privileged));

    const [assignedEvents, setAssignedEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    const [participants, setParticipants] = useState<ParticipantUser[]>([]);
    const [rosterLoading, setRosterLoading] = useState<boolean>(false);

    // Round 2 (R2) States
    const [r2Participants, setR2Participants] = useState<ParticipantUser[]>([]);
    const [r2Loading, setR2Loading] = useState<boolean>(false);
    const [r2Error, setR2Error] = useState<string | null>(null);
    const [r1Expanded, setR1Expanded] = useState<boolean>(true);
    const [r2Expanded, setR2Expanded] = useState<boolean>(true);
    const [r2SearchQuery, setR2SearchQuery] = useState<string>('');
    const [r2TeamNoInput, setR2TeamNoInput] = useState<string>('');
    const [r2ActionTeamNo, setR2ActionTeamNo] = useState<number | string | null>(null);

    // 4 Distinct Search Query States for Roster Filtering
    const [searchCseaQuery, setSearchCseaQuery] = useState<string>('');
    const [searchRollQuery, setSearchRollQuery] = useState<string>('');
    const [searchNameQuery, setSearchNameQuery] = useState<string>('');
    const [searchTeamQuery, setSearchTeamQuery] = useState<string>('');

    // Active Admin Sub-Tab removed: Team Up and Roster are both rendered sequentially

    // Single Participant removal inputs / states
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

    // Marks State
    const [teamMarks, setTeamMarks] = useState<Record<number, number | null>>({});
    // Mark modal: null=closed, otherwise the team_no being edited
    const [markModalTeamNo, setMarkModalTeamNo] = useState<number | null>(null);
    const [markInput, setMarkInput] = useState<string>('');
    const [markSaving, setMarkSaving] = useState<boolean>(false);
    // Sort state
    const [sortedByMarks, setSortedByMarks] = useState<boolean>(false);
    const [teamOrder, setTeamOrder] = useState<number[]>([]);

    // Winners States (Superadmin only)
    const [eventWinners, setEventWinners] = useState<EventWinnerRecord[]>([]);
    const [winnersLoading, setWinnersLoading] = useState<boolean>(false);
    const [winnersError, setWinnersError] = useState<string | null>(null);
    const [winnersExpanded, setWinnersExpanded] = useState<boolean>(true);
    const [winnerActionTeamNo, setWinnerActionTeamNo] = useState<number | string | null>(null);
    const [r2WinnerPositionDrafts, setR2WinnerPositionDrafts] = useState<Record<number, number>>({});
    const [editingWinnerTeamNo, setEditingWinnerTeamNo] = useState<number | null>(null);
    const [editWinnerPosition, setEditWinnerPosition] = useState<number>(1);
    const [winnerSelectTeamNo, setWinnerSelectTeamNo] = useState<string>('');
    const [winnerSelectPosition, setWinnerSelectPosition] = useState<number>(1);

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

    const refreshR2Participants = async (eventId: number | string) => {
        setR2Loading(true);
        setR2Error(null);
        try {
            const r2Data = await fetchR2Participants(eventId);
            setR2Participants(r2Data.participants || []);
        } catch (err: any) {
            setR2Participants([]);
            setR2Error(err?.message || 'Failed to load Round 2 participants.');
        } finally {
            setR2Loading(false);
        }
    };

    const refreshEventWinners = async (eventId: number | string) => {
        if (!isSuperAdmin) return;
        setWinnersLoading(true);
        setWinnersError(null);
        try {
            const winnersData = await fetchEventWinners(eventId);
            setEventWinners(winnersData.winners || []);
        } catch (err: any) {
            setEventWinners([]);
            setWinnersError(err?.message || 'Failed to load winners.');
        } finally {
            setWinnersLoading(false);
        }
    };

    const handleSelectEvent = async (event: EventItem) => {
        setSelectedEvent(event);
        setRosterLoading(true);
        setR2Loading(true);
        setR2Error(null);
        setR2SearchQuery('');
        setR2TeamNoInput('');
        setR2ActionTeamNo(null);
        setWinnersLoading(isSuperAdmin);
        setWinnersError(null);
        setWinnerActionTeamNo(null);
        setR2WinnerPositionDrafts({});
        setEditingWinnerTeamNo(null);
        setWinnerSelectTeamNo('');
        setWinnerSelectPosition(1);
        setActionMessage(null);
        setSelectedChecklistCodes([]);
        setSelectedShortlistTeams([]);
        setSortedByMarks(false);
        setTeamOrder([]);
        try {
            const [participantsData, marksData, r2Result, winnersResult] = await Promise.all([
                fetchEventParticipants(event.event_id),
                fetchEventMarks(event.event_id).catch(() => ({ marks: [] })),
                fetchR2Participants(event.event_id)
                    .then((data) => ({ data, error: null as string | null }))
                    .catch((err: any) => ({ data: { participants: [] as ParticipantUser[] }, error: err?.message || null })),
                isSuperAdmin
                    ? fetchEventWinners(event.event_id)
                          .then((data) => ({ data, error: null as string | null }))
                          .catch((err: any) => ({ data: { winners: [] as EventWinnerRecord[] }, error: err?.message || null }))
                    : Promise.resolve({ data: { winners: [] as EventWinnerRecord[] }, error: null as string | null }),
            ]);
            setParticipants(participantsData.participants || []);
            setR2Participants(r2Result.data?.participants || []);
            setR2Error(r2Result.error);
            setEventWinners(winnersResult.data?.winners || []);
            setWinnersError(winnersResult.error);
            // Build teamMarks map
            const marksMap: Record<number, number | null> = {};
            (marksData.marks || []).forEach((m: TeamMark) => {
                marksMap[m.team_no] = m.marks !== null ? parseFloat(m.marks as string) : null;
            });
            setTeamMarks(marksMap);
        } catch (err) {
        } finally {
            setRosterLoading(false);
            setR2Loading(false);
            setWinnersLoading(false);
        }
    };

    // ── Export CSV Handlers ────────────────────────────────────────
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

    const handleExportR2Csv = () => {
        if (!selectedEvent) return;
        if (r2Participants.length === 0) {
            setActionMessage({ type: 'error', text: 'No Round 2 participants to export.' });
            return;
        }

        try {
            exportParticipantsToCsv(selectedEvent.event_name, r2Participants, 'round2');
            setActionMessage({
                type: 'success',
                text: `Exported ${r2Participants.length} Round 2 participant(s) for "${selectedEvent.event_name}" to CSV successfully.`,
            });
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Failed to export Round 2 CSV.',
            });
        }
    };

    // ── Round 2 (R2) Add / Remove Handlers (Superadmin only) ───────
    const handleAddR2Team = async (teamNoInput: number | string) => {
        if (!selectedEvent || !isSuperAdmin || r2ActionTeamNo !== null) return;
        const trimmed = String(teamNoInput).trim();
        const parsedTeamNo = Number(trimmed);
        if (!trimmed || !Number.isInteger(parsedTeamNo) || parsedTeamNo <= 0) {
            setActionMessage({ type: 'error', text: 'Please enter a valid positive team number.' });
            return;
        }

        setR2ActionTeamNo(parsedTeamNo);
        setActionMessage(null);
        try {
            const res = await addR2Team(selectedEvent.event_id, parsedTeamNo);
            if (res.success) {
                await refreshR2Participants(selectedEvent.event_id);
                setR2TeamNoInput('');
                setActionMessage({
                    type: 'success',
                    text: res.message || `Team #${parsedTeamNo} added to Round 2.`,
                });
            } else {
                setActionMessage({
                    type: 'error',
                    text: res.message || 'Failed to add team to Round 2.',
                });
            }
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Error adding team to Round 2.',
            });
        } finally {
            setR2ActionTeamNo(null);
        }
    };

    const handleRemoveR2Team = async (teamNo: number | string) => {
        if (!selectedEvent || !isSuperAdmin || r2ActionTeamNo !== null) return;
        if (!window.confirm(`Are you sure you want to remove Team #${teamNo} from Round 2?`)) return;

        setR2ActionTeamNo(teamNo);
        setActionMessage(null);
        try {
            const res = await removeR2Team(selectedEvent.event_id, teamNo);
            if (res.success) {
                await refreshR2Participants(selectedEvent.event_id);
                setActionMessage({
                    type: 'success',
                    text: res.message || `Team #${teamNo} removed from Round 2.`,
                });
            } else {
                setActionMessage({
                    type: 'error',
                    text: res.message || 'Failed to remove team from Round 2.',
                });
            }
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Error removing team from Round 2.',
            });
        } finally {
            setR2ActionTeamNo(null);
        }
    };

    // ── Winners Handlers (Superadmin only) ─────────────────────────
    const handleAddWinnerTeam = async (teamNoInput: number | string, positionInput: number) => {
        if (!selectedEvent || !isSuperAdmin || winnerActionTeamNo !== null) return;
        const parsedTeamNo = Number(String(teamNoInput).trim());
        const parsedPos = Number(positionInput);
        if (!Number.isInteger(parsedTeamNo) || parsedTeamNo <= 0) {
            setActionMessage({ type: 'error', text: 'Please select a valid Round 2 team.' });
            return;
        }
        if (![1, 2, 3].includes(parsedPos)) {
            setActionMessage({ type: 'error', text: 'Please select a valid winner position (1st - 3rd).' });
            return;
        }

        setWinnerActionTeamNo(parsedTeamNo);
        setActionMessage(null);
        try {
            const res = await addWinnerTeam(selectedEvent.event_id, parsedTeamNo, parsedPos);
            if (res.success) {
                await refreshEventWinners(selectedEvent.event_id);
                if (String(winnerSelectTeamNo) === String(parsedTeamNo)) {
                    setWinnerSelectTeamNo('');
                }
                setActionMessage({
                    type: 'success',
                    text: res.message || `Team #${parsedTeamNo} added as ${getPositionLabel(parsedPos)} winner.`,
                });
            } else {
                setActionMessage({
                    type: 'error',
                    text: res.message || 'Failed to add winner team.',
                });
            }
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Error adding winner team.',
            });
        } finally {
            setWinnerActionTeamNo(null);
        }
    };

    const startEditWinner = (teamNo: number, currentPosition: number) => {
        setEditingWinnerTeamNo(teamNo);
        setEditWinnerPosition(currentPosition);
    };

    const cancelEditWinner = () => {
        setEditingWinnerTeamNo(null);
    };

    const handleUpdateWinnerPosition = async (teamNo: number, newPosition: number) => {
        if (!selectedEvent || !isSuperAdmin || winnerActionTeamNo !== null) return;
        const currentPos = winnerPositionByTeam.get(teamNo);
        if (currentPos === newPosition) {
            setEditingWinnerTeamNo(null);
            return;
        }
        if (![1, 2, 3].includes(newPosition)) {
            setActionMessage({ type: 'error', text: 'Please select a valid winner position (1st - 3rd).' });
            return;
        }

        setWinnerActionTeamNo(teamNo);
        setActionMessage(null);
        try {
            await removeWinnerTeam(selectedEvent.event_id, teamNo);
            try {
                await addWinnerTeam(selectedEvent.event_id, teamNo, newPosition);
            } catch (addErr) {
                await refreshEventWinners(selectedEvent.event_id);
                throw addErr;
            }
            await refreshEventWinners(selectedEvent.event_id);
            setEditingWinnerTeamNo(null);
            setActionMessage({
                type: 'success',
                text: `Team #${teamNo} winner position updated to ${getPositionLabel(newPosition)}.`,
            });
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Failed to update winner position.',
            });
        } finally {
            setWinnerActionTeamNo(null);
        }
    };

    const handleRemoveWinnerTeam = async (teamNo: number) => {
        if (!selectedEvent || !isSuperAdmin || winnerActionTeamNo !== null) return;
        if (!window.confirm(`Are you sure you want to remove Team #${teamNo} from Winners?`)) return;

        setWinnerActionTeamNo(teamNo);
        setActionMessage(null);
        try {
            const res = await removeWinnerTeam(selectedEvent.event_id, teamNo);
            if (res.success) {
                await refreshEventWinners(selectedEvent.event_id);
                if (editingWinnerTeamNo === teamNo) {
                    setEditingWinnerTeamNo(null);
                }
                setActionMessage({
                    type: 'success',
                    text: res.message || `Team #${teamNo} removed from Winners.`,
                });
            } else {
                setActionMessage({
                    type: 'error',
                    text: res.message || 'Failed to remove winner team.',
                });
            }
        } catch (err: any) {
            setActionMessage({
                type: 'error',
                text: err?.message || 'Error removing winner team.',
            });
        } finally {
            setWinnerActionTeamNo(null);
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
    const teamsMap = groupParticipantsByTeam(filteredParticipants);

    // R2 Filtering & Grouping
    const r2TeamsMap = groupParticipantsByTeam(r2Participants);
    const r2TeamNos = new Set(Object.keys(r2TeamsMap).map(Number));
    const trimmedR2Query = r2SearchQuery.trim().toLowerCase();
    const normalizedR2TeamQuery = trimmedR2Query.replace(/^(team\s*#?\s*|#\s*)/i, '').trim();
    const filteredR2Participants = !trimmedR2Query
        ? r2Participants
        : r2Participants.filter((p) => {
              const tNoStr = p.team_no !== undefined && p.team_no !== null ? String(p.team_no) : '';
              return (
                  p.csea_code.toLowerCase().includes(trimmedR2Query) ||
                  p.register_number.toLowerCase().includes(trimmedR2Query) ||
                  p.full_name.toLowerCase().includes(trimmedR2Query) ||
                  (normalizedR2TeamQuery !== '' && tNoStr.toLowerCase().includes(normalizedR2TeamQuery))
              );
          });
    const filteredR2TeamsMap = groupParticipantsByTeam(filteredR2Participants);

    // Winners Grouping & Eligible Round 2 Teams
    const winnerTeamGroups = groupWinnersByTeam(eventWinners);
    const winnerPositionByTeam = new Map<number, number>();
    winnerTeamGroups.forEach((group) => {
        if (group.team_no !== null) {
            winnerPositionByTeam.set(group.team_no, group.position);
        }
    });
    const eligibleR2TeamNos = Object.keys(r2TeamsMap)
        .map(Number)
        .filter((tNo) => tNo > 0 && !winnerPositionByTeam.has(tNo))
        .sort((a, b) => a - b);

    const clearRosterSearches = () => {
        setSearchCseaQuery('');
        setSearchRollQuery('');
        setSearchNameQuery('');
        setSearchTeamQuery('');
    };

    // ── Marks Handlers ───────────────────────────────────────────
    const openMarkModal = (teamNo: number) => {
        setMarkModalTeamNo(teamNo);
        const existing = teamMarks[teamNo];
        setMarkInput(existing !== undefined && existing !== null ? String(existing) : '');
    };

    const closeMarkModal = () => {
        setMarkModalTeamNo(null);
        setMarkInput('');
    };

    const handleSaveMark = async () => {
        if (!selectedEvent || markModalTeamNo === null) return;
        const parsed = parseFloat(markInput);
        if (isNaN(parsed)) {
            setActionMessage({ type: 'error', text: 'Please enter a valid number for marks.' });
            return;
        }
        setMarkSaving(true);
        try {
            const res = await upsertTeamMarks(selectedEvent.event_id, markModalTeamNo, parsed);
            if (res.success) {
                setTeamMarks((prev) => ({ ...prev, [markModalTeamNo]: parsed }));
                setActionMessage({ type: 'success', text: `Marks for Team #${markModalTeamNo} updated to ${parsed}.` });
                closeMarkModal();
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Failed to save marks.' });
        } finally {
            setMarkSaving(false);
        }
    };

    // ── Sort by Marks ─────────────────────────────────────────────
    const handleSortByMarks = () => {
        const allTeamNos = Object.keys(teamsMap).map(Number);
        const sorted = [...allTeamNos].sort((a, b) => {
            const ma = teamMarks[a] ?? -Infinity;
            const mb = teamMarks[b] ?? -Infinity;
            return mb - ma; // descending
        });
        setTeamOrder(sorted);
        setSortedByMarks(true);
    };

    // ── Team Shortlisting Logic ──────────────────────────────────
    const allTeamsMap = groupParticipantsByTeam(participants);

    const shortlistedParticipantsCount = participants.filter((p) =>
        selectedShortlistTeams.includes(p.team_no || 0)
    ).length;

    const toggleSelectTeam = (teamNo: number) => {
        setSelectedShortlistTeams((prev) =>
            prev.includes(teamNo) ? prev.filter((t) => t !== teamNo) : [...prev, teamNo]
        );
    };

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

    return (
        <div className="space-y-8 font-inter">
            {/* QR Scanner Modal */}
            {scannerTarget && (
                <QrScannerModal
                    onScan={handleQrScan}
                    onClose={() => setScannerTarget(null)}
                />
            )}

            {/* Mark Modal */}
            {markModalTeamNo !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                    <div className="aquatic-card border border-amber-500/40 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-[0_0_40px_rgba(245,158,11,0.25)] space-y-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-[10px] font-mono text-amber-400 uppercase tracking-widest">TEAM #{markModalTeamNo}</div>
                                <h3 className="font-outfit font-extrabold text-white text-lg uppercase tracking-tight">Add / Edit Mark</h3>
                            </div>
                            <button onClick={closeMarkModal} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-cyan-900/60 cursor-pointer transition-all">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-mono text-slate-300 uppercase tracking-wider block">Marks</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={markInput}
                                onChange={(e) => setMarkInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveMark()}
                                placeholder="e.g. 85.50"
                                autoFocus
                                className="w-full px-4 py-3 bg-[#020d20] border border-amber-500/40 rounded-xl text-sm font-mono text-white focus:border-amber-400 focus:outline-none placeholder:text-slate-500"
                            />
                        </div>
                        <div className="flex gap-3 pt-1">
                            <button
                                onClick={closeMarkModal}
                                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-outfit font-bold uppercase text-slate-300 border border-cyan-500/30 hover:border-cyan-400 hover:text-white transition-all cursor-pointer"
                            >
                                CANCEL
                            </button>
                            <button
                                onClick={handleSaveMark}
                                disabled={markSaving || markInput.trim() === ''}
                                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-outfit font-bold uppercase bg-amber-500 hover:bg-amber-400 text-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2"
                            >
                                <Star className="w-3.5 h-3.5" />
                                {markSaving ? 'SAVING...' : 'SAVE MARK'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
                                    <div className="flex flex-wrap items-center gap-3 mt-1">
                                        <span className="font-outfit text-sm sm:text-base font-extrabold text-white">TEAMS ({Object.keys(teamsMap).length})</span>
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-950/70 border border-amber-500/40 text-amber-300">
                                            R2 TEAMS ({Object.keys(r2TeamsMap).length})
                                        </span>
                                        {isSuperAdmin && (
                                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-950/70 border border-emerald-500/40 text-emerald-300">
                                                WINNERS ({winnerTeamGroups.length})
                                            </span>
                                        )}
                                    </div>

                                </div>
                                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                                    <button
                                        onClick={handleExportCsv}
                                        disabled={rosterLoading || participants.length === 0}
                                        className="w-full sm:w-auto px-4 py-2.5 rounded-2xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:shadow-[0_0_20px_rgba(0,240,255,0.35)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                                        title={participants.length === 0 ? 'No participants to export' : `Export all ${participants.length} registered participants to CSV`}
                                    >
                                        <Download className="w-3.5 h-3.5 text-cyan-400" />
                                        <span>EXPORT CSV ({participants.length})</span>
                                    </button>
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

                            {/* SECTION 1: TEAM UP */}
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

                            {/* SECTION 2: ROSTER */}
                            <div className="space-y-6 pt-6 border-t border-cyan-500/20">
                                <button
                                    type="button"
                                    onClick={() => setR1Expanded((prev) => !prev)}
                                    className="flex items-center gap-2 text-left cursor-pointer group"
                                    aria-expanded={r1Expanded}
                                    aria-controls="round-1-participants"
                                >
                                    <Users className="w-4 h-4 text-cyan-400 shrink-0" />
                                    <h4 className="font-outfit text-sm font-bold text-cyan-300 group-hover:text-cyan-200 uppercase tracking-wider">
                                        ROUND 1 (R1) PARTICIPANTS
                                    </h4>
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
                                        {Object.keys(teamsMap).length} TEAMS • {participants.length} PARTICIPANTS
                                    </span>
                                    <ChevronDown
                                        className={`w-4 h-4 text-cyan-400 transition-transform duration-200 ${r1Expanded ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {r1Expanded && <div id="round-1-participants" className="space-y-6">
                                {/* Shortlist & Multi-Team Export Section */}
                                <div className="bg-gradient-to-r from-cyan-950/70 via-[#031b33] to-cyan-950/70 p-4 sm:p-5 rounded-2xl border border-cyan-500/40 space-y-4">
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-outfit text-sm font-bold text-white uppercase tracking-wider">
                                                        SHORTLIST
                                                    </h4>
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950 border border-cyan-400/40 text-cyan-300">
                                                        {selectedShortlistTeams.length} / {Object.keys(allTeamsMap).length} TEAMS
                                                    </span>
                                                </div>
                                                <p className="text-slate-400 text-xs mt-2">
                                                    {selectedShortlistTeams.length === 0
                                                        ? 'Select multiple teams below to shortlist.'
                                                        : `${selectedShortlistTeams.length} team(s) selected (${shortlistedParticipantsCount} participant(s)) ready to export.`}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                                            <button
                                                type="button"
                                                onClick={handleSortByMarks}
                                                className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-amber-950/60 border border-amber-500/40 text-amber-300 hover:bg-amber-900/60 hover:border-amber-400 hover:text-white shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.35)]"
                                                title="Sort teams by marks (descending)"
                                            >
                                                <ArrowUpDown className="w-3.5 h-3.5" />
                                                <span>SORT BY MARKS</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleDownloadShortlistCsv}
                                                disabled={selectedShortlistTeams.length === 0}
                                                className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
                                                    selectedShortlistTeams.length > 0
                                                        ? "btn-pill-glow disabled:opacity-50"
                                                        : 'bg-cyan-950/40 border border-cyan-500/20 text-slate-500 opacity-60 cursor-not-allowed'
                                                }`}
                                                title={
                                                    selectedShortlistTeams.length === 0
                                                        ? 'Select at least one team to download CSV'
                                                        : `Download CSV for ${selectedShortlistTeams.length} shortlisted team(s)`
                                                }
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>DOWNLOAD SHORTLISTED {selectedShortlistTeams.length > 0 ? `(${selectedShortlistTeams.length})` : ''}</span>
                                            </button>
                                        </div>
                                    </div>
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
                                        No participants found matching your filters.
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {(sortedByMarks ? teamOrder : Object.keys(teamsMap).map(Number))
                                            .filter((tNo) => teamsMap[tNo] && teamsMap[tNo].length > 0)
                                            .map((tNoNum) => {
                                            const tNo = String(tNoNum);
                                            const teamMembers = teamsMap[tNoNum];
                                            if (!teamMembers || teamMembers.length === 0) return null;
                                            const currentMark = teamMarks[tNoNum];
                                            return (
                                                <div key={tNo} className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/25 space-y-3">
                                                    <div className="border-b border-cyan-500/20 pb-2">
                                                        {/* Mobile: 2-row. Desktop: single flex row */}
                                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-0">
                                                            {/* Row 1: Shortlist checkbox + Team No + badge (mobile right-end only) */}
                                                            <div className="flex items-center gap-2.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => toggleSelectTeam(tNoNum)}
                                                                    className={`px-1 py-1 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                                                                        selectedShortlistTeams.includes(tNoNum)
                                                                            ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                                                                            : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/30 hover:border-cyan-400 hover:text-white'
                                                                    }`}
                                                                    title={selectedShortlistTeams.includes(tNoNum) ? 'Remove from shortlist' : 'Add to shortlist'}
                                                                >
                                                                    {selectedShortlistTeams.includes(tNoNum) ? (
                                                                        <CheckSquare className="w-3.5 h-3.5 text-black" />
                                                                    ) : (
                                                                        <Square className="w-3.5 h-3.5 text-cyan-400" />
                                                                    )}
                                                                </button>
                                                                <span className="font-mono text-xs font-bold text-cyan-300">
                                                                    TEAM #{tNo}
                                                                </span>
                                                                {r2TeamNos.has(tNoNum) && (
                                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 border border-amber-400/50 text-amber-300">
                                                                        IN R2
                                                                    </span>
                                                                )}
                                                                {/* Badge: mobile only, pushed to the far right of row 1 */}
                                                                {currentMark !== undefined && currentMark !== null && (
                                                                    <span className="ml-auto sm:hidden px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                                        {currentMark} pts
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {/* Row 2 (mobile) / right side (desktop): action buttons */}
                                                            <div className="flex items-center justify-between sm:justify-start gap-3 pl-[calc(0.25rem+0.875rem+0.625rem)] sm:pl-0">
                                                                {/* Badge: desktop only, beside the edit mark button */}
                                                                {currentMark !== undefined && currentMark !== null && (
                                                                    <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                                        {currentMark} pts
                                                                    </span>
                                                                )}
                                                                <button
                                                                    onClick={() => openMarkModal(tNoNum)}
                                                                    className="text-[11px] font-mono text-amber-400 hover:text-amber-200 flex items-center gap-1 cursor-pointer transition-colors"
                                                                    title={`Add or edit mark for Team #${tNo}`}
                                                                >
                                                                    <Star className="w-3.5 h-3.5" />
                                                                    {currentMark !== undefined && currentMark !== null ? 'EDIT MARK' : 'ADD MARK'}
                                                                </button>
                                                                {isSuperAdmin && (
                                                                    r2TeamNos.has(tNoNum) ? (
                                                                        <button
                                                                            type="button"
                                                                            disabled={r2ActionTeamNo !== null}
                                                                            onClick={() => handleRemoveR2Team(tNoNum)}
                                                                            className="text-[11px] font-mono text-amber-300 hover:text-amber-100 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                                            title={`Remove Team #${tNo} from Round 2`}
                                                                        >
                                                                            <Award className="w-3.5 h-3.5" />
                                                                            <span>{r2ActionTeamNo === tNoNum ? 'UPDATING...' : 'REMOVE R2'}</span>
                                                                        </button>
                                                                    ) : (
                                                                        <button
                                                                            type="button"
                                                                            disabled={r2ActionTeamNo !== null}
                                                                            onClick={() => handleAddR2Team(tNoNum)}
                                                                            className="text-[11px] font-mono text-emerald-400 hover:text-emerald-200 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                                            title={`Add Team #${tNo} to Round 2`}
                                                                        >
                                                                            <Plus className="w-3.5 h-3.5" />
                                                                            <span>{r2ActionTeamNo === tNoNum ? 'ADDING...' : 'ADD TO R2'}</span>
                                                                        </button>
                                                                    )
                                                                )}
                                                                <button
                                                                    onClick={() => handleRemoveTeamByNo(tNo)}
                                                                    className="text-[11px] font-mono text-rose-400 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" /> Remove Team #{tNo}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        {teamMembers.map((p) => (
                                                            <div
                                                                key={p.csea_code}
                                                                className="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/20 flex items-center justify-between text-xs font-mono"
                                                            >
                                                                <div>
                                                                    <div className="font-bold text-white text-sm">{p.full_name}</div>
                                                                    <div className="text-cyan-400 text-[11px]">{p.csea_code} • {p.phone}</div>
                                                                    <div className="text-slate-400 text-[10px]">{p.department} ({p.year}) • Roll: {p.register_number}</div>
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
                                </div>}
                            </div>
                            {/* SECTION 3: ROUND 2 (R2) PARTICIPANTS */}
                            <div className="space-y-4 pt-6 border-t border-cyan-500/20">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setR2Expanded((prev) => !prev)}
                                        className="flex items-center gap-2 text-left cursor-pointer group"
                                        aria-expanded={r2Expanded}
                                        aria-controls="round-2-participants"
                                    >
                                        <Award className="w-4 h-4 text-amber-400 shrink-0" />
                                        <h4 className="font-outfit text-sm font-bold text-amber-300 group-hover:text-amber-200 uppercase tracking-wider">
                                            ROUND 2 (R2) PARTICIPANTS
                                        </h4>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                            {Object.keys(r2TeamsMap).length} TEAMS • {r2Participants.length} PARTICIPANTS
                                        </span>
                                        <ChevronDown
                                            className={`w-4 h-4 text-amber-400 transition-transform duration-200 ${r2Expanded ? 'rotate-180' : ''}`}
                                        />
                                    </button>

                                    <div className="flex items-center gap-2">
                                        {r2Participants.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleExportR2Csv}
                                                className="px-3.5 py-2 rounded-xl text-[11px] font-outfit font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 bg-amber-950/60 hover:bg-amber-900/70 border border-amber-500/40 hover:border-amber-400 text-amber-300 hover:text-white"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>EXPORT R2 CSV ({r2Participants.length})</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {r2Expanded && (
                                    <div id="round-2-participants" className="space-y-4 p-4 sm:p-5 rounded-2xl bg-amber-950/15 border border-amber-500/30">
                                        {/* Superadmin: Add Team to R2 by Team Number */}
                                        {isSuperAdmin && (
                                            <form
                                                onSubmit={(e) => {
                                                    e.preventDefault();
                                                    void handleAddR2Team(r2TeamNoInput);
                                                }}
                                                className="flex flex-col sm:flex-row gap-3 p-3.5 rounded-xl bg-[#020d20]/80 border border-amber-500/30"
                                            >
                                                <div className="flex-1">
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        value={r2TeamNoInput}
                                                        onChange={(e) => setR2TeamNoInput(e.target.value)}
                                                        placeholder="Enter Team # to promote to Round 2 (e.g. 12)..."
                                                        className="w-full px-3.5 py-2 bg-[#020d20] border border-amber-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
                                                    />
                                                </div>
                                                <button
                                                    type="submit"
                                                    disabled={r2ActionTeamNo !== null || !r2TeamNoInput.trim()}
                                                    className="px-5 py-2 rounded-xl text-xs font-outfit font-bold uppercase bg-amber-500 hover:bg-amber-400 text-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 whitespace-nowrap shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                                                >
                                                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                                                    <span>{r2ActionTeamNo !== null ? 'UPDATING...' : 'ADD TEAM TO R2'}</span>
                                                </button>
                                            </form>
                                        )}

                                        {/* R2 Search Bar */}
                                        {r2Participants.length > 0 && (
                                            <div className="relative">
                                                <Search className="w-4 h-4 text-amber-400 absolute left-3 top-2.5" />
                                                <input
                                                    type="text"
                                                    value={r2SearchQuery}
                                                    onChange={(e) => setR2SearchQuery(e.target.value)}
                                                    placeholder="Filter Round 2 by CSEA code, name, roll no, or team #..."
                                                    className="w-full pl-9 pr-3 py-2 bg-[#020d20] border border-amber-500/30 rounded-xl text-xs font-mono text-white focus:border-amber-400 focus:outline-none placeholder:text-slate-500"
                                                />
                                            </div>
                                        )}

                                        {/* R2 Team Cards */}
                                        {r2Loading ? (
                                            <div className="py-8 text-center text-amber-400 font-mono text-xs">Loading Round 2 Participants...</div>
                                        ) : r2Error ? (
                                            <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/30 text-center text-rose-300 font-mono text-xs">
                                                {r2Error}
                                            </div>
                                        ) : r2Participants.length === 0 ? (
                                            <div className="py-8 text-center text-slate-400 font-mono text-xs bg-[#020d20]/60 rounded-xl border border-amber-500/15">
                                                {isSuperAdmin
                                                    ? 'No teams in Round 2 yet. Enter a Team # above or click "ADD TO R2" on a team in the roster below.'
                                                    : 'No Round 2 participants have been shortlisted yet.'}
                                            </div>
                                        ) : filteredR2Participants.length === 0 ? (
                                            <div className="py-8 text-center text-slate-400 font-mono text-xs bg-[#020d20]/60 rounded-xl">
                                                No Round 2 participants found matching your filter.
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {Object.keys(filteredR2TeamsMap)
                                                    .map(Number)
                                                    .map((tNoNum) => {
                                                        const tNo = String(tNoNum);
                                                        const members = filteredR2TeamsMap[tNoNum];
                                                        if (!members || members.length === 0) return null;
                                                        const currentMark = teamMarks[tNoNum];
                                                        const isBusy = r2ActionTeamNo === tNoNum || r2ActionTeamNo === tNo;
                                                        return (
                                                            <div key={`r2-${tNo}`} className="p-4 rounded-2xl bg-[#041428]/90 border border-amber-500/30 space-y-3">
                                                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-mono text-[10px] font-bold">
                                                                            R2
                                                                        </span>
                                                                        <span className="font-mono text-xs font-bold text-white">
                                                                            TEAM #{tNo}
                                                                        </span>
                                                                        {currentMark !== undefined && currentMark !== null && (
                                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                                                {currentMark} pts
                                                                            </span>
                                                                        )}
                                                                        {isSuperAdmin && winnerPositionByTeam.has(tNoNum) && (
                                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${getPositionBadgeClass(winnerPositionByTeam.get(tNoNum)!)}`}>
                                                                                WINNER • {getPositionLabel(winnerPositionByTeam.get(tNoNum)!)}
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    {isSuperAdmin && (
                                                                        <div className="flex flex-wrap items-center gap-2">
                                                                            {!winnerPositionByTeam.has(tNoNum) && tNoNum > 0 && (
                                                                                <div className="flex items-center gap-1.5">
                                                                                    <select
                                                                                        value={r2WinnerPositionDrafts[tNoNum] ?? 1}
                                                                                        onChange={(e) =>
                                                                                            setR2WinnerPositionDrafts((prev) => ({
                                                                                                ...prev,
                                                                                                [tNoNum]: Number(e.target.value),
                                                                                            }))
                                                                                        }
                                                                                        disabled={winnerActionTeamNo !== null}
                                                                                        aria-label={`Winner position for Team #${tNo}`}
                                                                                        className="px-2.5 py-1.5 rounded-xl bg-[#020d20] border border-emerald-500/40 text-emerald-200 font-mono text-[11px] focus:outline-none focus:border-emerald-400 cursor-pointer disabled:opacity-50"
                                                                                    >
                                                                                        {WINNER_POSITION_OPTIONS.map((opt) => (
                                                                                            <option key={opt.value} value={opt.value}>
                                                                                                {opt.label}
                                                                                            </option>
                                                                                        ))}
                                                                                    </select>
                                                                                    <button
                                                                                        type="button"
                                                                                        disabled={winnerActionTeamNo !== null}
                                                                                        onClick={() =>
                                                                                            handleAddWinnerTeam(
                                                                                                tNoNum,
                                                                                                r2WinnerPositionDrafts[tNoNum] ?? 1,
                                                                                            )
                                                                                        }
                                                                                        className="px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                    >
                                                                                        <Trophy className="w-3.5 h-3.5 text-emerald-400" />
                                                                                        <span>{winnerActionTeamNo === tNoNum ? 'ADDING...' : 'ADD WINNER'}</span>
                                                                                    </button>
                                                                                </div>
                                                                            )}
                                                                            <button
                                                                                type="button"
                                                                                disabled={r2ActionTeamNo !== null}
                                                                                onClick={() => handleRemoveR2Team(tNoNum)}
                                                                                className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                            >
                                                                                <Trash2 className="w-3.5 h-3.5" />
                                                                                <span>{isBusy ? 'REMOVING...' : 'REMOVE FROM R2'}</span>
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                    {members.map((p) => (
                                                                        <div
                                                                            key={`r2-${p.csea_code}`}
                                                                            className="p-3 rounded-xl bg-cyan-950/60 border border-amber-500/20 text-xs font-mono"
                                                                        >
                                                                            <div className="font-bold text-white text-sm">{p.full_name}</div>
                                                                            <div className="text-amber-300 text-[11px]">{p.csea_code} • {p.phone}</div>
                                                                            <div className="text-slate-400 text-[10px]">{p.department} ({p.year}) • Roll: {p.register_number}</div>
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
                            </div>

                            {/* SECTION 4: WINNERS (Superadmin only) */}
                            {isSuperAdmin && (
                                <div className="space-y-4 pt-6 border-t border-cyan-500/20">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setWinnersExpanded((prev) => !prev)}
                                            className="flex items-center gap-2 text-left cursor-pointer group"
                                            aria-expanded={winnersExpanded}
                                            aria-controls="event-winners-section"
                                        >
                                            <Trophy className="w-4 h-4 text-emerald-400 shrink-0" />
                                            <h4 className="font-outfit text-sm font-bold text-emerald-300 group-hover:text-emerald-200 uppercase tracking-wider">
                                                WINNERS
                                            </h4>
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                                                {winnerTeamGroups.length} TEAMS • {eventWinners.length} WINNERS
                                            </span>
                                            <ChevronDown
                                                className={`w-4 h-4 text-emerald-400 transition-transform duration-200 ${winnersExpanded ? 'rotate-180' : ''}`}
                                            />
                                        </button>
                                    </div>

                                    {winnersExpanded && (
                                        <div id="event-winners-section" className="space-y-4 p-4 sm:p-5 rounded-2xl bg-emerald-950/15 border border-emerald-500/30">
                                            {/* Select Winner Team from Round 2 */}
                                            <form
                                                onSubmit={(e) => {
                                                    e.preventDefault();
                                                    void handleAddWinnerTeam(winnerSelectTeamNo, winnerSelectPosition);
                                                }}
                                                className="space-y-2.5 p-3.5 rounded-xl bg-[#020d20]/80 border border-emerald-500/30"
                                            >
                                                <div className="flex flex-col sm:flex-row gap-3">
                                                    <div className="flex-1">
                                                        <select
                                                            value={winnerSelectTeamNo}
                                                            onChange={(e) => setWinnerSelectTeamNo(e.target.value)}
                                                            disabled={winnerActionTeamNo !== null || eligibleR2TeamNos.length === 0}
                                                            aria-label="Select Round 2 team to add as winner"
                                                            className="w-full px-3.5 py-2 bg-[#020d20] border border-emerald-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-400 cursor-pointer disabled:opacity-50"
                                                        >
                                                            <option value="">
                                                                {eligibleR2TeamNos.length === 0
                                                                    ? 'No eligible Round 2 teams available...'
                                                                    : 'Select a Round 2 Team...'}
                                                            </option>
                                                            {eligibleR2TeamNos.map((tNoNum) => {
                                                                const members = r2TeamsMap[tNoNum] || [];
                                                                const memberNames = members.map((m) => m.full_name).join(', ');
                                                                const mark = teamMarks[tNoNum];
                                                                const markSuffix = mark !== undefined && mark !== null ? ` • ${mark} pts` : '';
                                                                return (
                                                                    <option key={`select-r2-${tNoNum}`} value={tNoNum}>
                                                                        Team #{tNoNum} — {memberNames}{markSuffix}
                                                                    </option>
                                                                );
                                                            })}
                                                        </select>
                                                    </div>
                                                    <div className="sm:w-44">
                                                        <select
                                                            value={winnerSelectPosition}
                                                            onChange={(e) => setWinnerSelectPosition(Number(e.target.value))}
                                                            disabled={winnerActionTeamNo !== null}
                                                            aria-label="Select winner position"
                                                            className="w-full px-3.5 py-2 bg-[#020d20] border border-emerald-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-400 cursor-pointer disabled:opacity-50"
                                                        >
                                                            {WINNER_POSITION_OPTIONS.map((opt) => (
                                                                <option key={opt.value} value={opt.value}>
                                                                    {opt.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <button
                                                        type="submit"
                                                        disabled={winnerActionTeamNo !== null || !winnerSelectTeamNo}
                                                        className="px-5 py-2 rounded-xl text-xs font-outfit font-bold uppercase bg-emerald-500 hover:bg-emerald-400 text-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 whitespace-nowrap shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                                                    >
                                                        <Trophy className="w-3.5 h-3.5" />
                                                        <span>{winnerActionTeamNo !== null ? 'UPDATING...' : 'ADD WINNER'}</span>
                                                    </button>
                                                </div>
                                                <p className="text-[11px] font-mono text-slate-400">
                                                    Select a Round 2 team and assign a position (multiple teams can share the same position).
                                                </p>
                                            </form>

                                            {/* Winners Cards */}
                                            {winnersLoading ? (
                                                <div className="py-8 text-center text-emerald-400 font-mono text-xs">Loading Winners...</div>
                                            ) : winnersError ? (
                                                <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/30 text-center text-rose-300 font-mono text-xs">
                                                    {winnersError}
                                                </div>
                                            ) : winnerTeamGroups.length === 0 ? (
                                                <div className="py-8 text-center text-slate-400 font-mono text-xs bg-[#020d20]/60 rounded-xl border border-emerald-500/15">
                                                    No winners recorded yet. Select a Round 2 team above or use &quot;ADD WINNER&quot; on any Round 2 team card.
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    {winnerTeamGroups.map((group) => {
                                                        const isEditing = group.team_no !== null && editingWinnerTeamNo === group.team_no;
                                                        const isBusy = group.team_no !== null && winnerActionTeamNo === group.team_no;
                                                        const currentMark = group.team_no !== null ? teamMarks[group.team_no] : undefined;
                                                        return (
                                                            <div key={group.key} className="p-4 rounded-2xl bg-[#041428]/90 border border-emerald-500/30 space-y-3">
                                                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 pb-2">
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <span className={`px-2.5 py-0.5 rounded border font-mono text-[10px] font-bold uppercase ${getPositionBadgeClass(group.position)}`}>
                                                                            {getPositionLabel(group.position)}
                                                                        </span>
                                                                        <span className="font-mono text-xs font-bold text-white">
                                                                            {group.team_no !== null ? `TEAM #${group.team_no}` : 'INDIVIDUAL WINNER'}
                                                                        </span>
                                                                        {currentMark !== undefined && currentMark !== null && (
                                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                                                                                {currentMark} pts
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    {group.team_no !== null && (
                                                                        <div className="flex flex-wrap items-center gap-2">
                                                                            {isEditing ? (
                                                                                <>
                                                                                    <select
                                                                                        value={editWinnerPosition}
                                                                                        onChange={(e) => setEditWinnerPosition(Number(e.target.value))}
                                                                                        disabled={winnerActionTeamNo !== null}
                                                                                        aria-label={`Edit position for Team #${group.team_no}`}
                                                                                        className="px-2.5 py-1.5 rounded-xl bg-[#020d20] border border-emerald-400/60 text-emerald-200 font-mono text-[11px] focus:outline-none focus:border-emerald-400 cursor-pointer disabled:opacity-50"
                                                                                    >
                                                                                        {WINNER_POSITION_OPTIONS.map((opt) => (
                                                                                            <option key={opt.value} value={opt.value}>
                                                                                                {opt.label}
                                                                                            </option>
                                                                                        ))}
                                                                                    </select>
                                                                                    <button
                                                                                        type="button"
                                                                                        disabled={winnerActionTeamNo !== null}
                                                                                        onClick={() => handleUpdateWinnerPosition(group.team_no!, editWinnerPosition)}
                                                                                        className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                    >
                                                                                        <Check className="w-3.5 h-3.5" />
                                                                                        <span>{isBusy ? 'SAVING...' : 'SAVE'}</span>
                                                                                    </button>
                                                                                    <button
                                                                                        type="button"
                                                                                        disabled={winnerActionTeamNo !== null}
                                                                                        onClick={cancelEditWinner}
                                                                                        className="px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-600 text-slate-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                                                    >
                                                                                        <X className="w-3.5 h-3.5" />
                                                                                        <span>CANCEL</span>
                                                                                    </button>
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <button
                                                                                        type="button"
                                                                                        disabled={winnerActionTeamNo !== null}
                                                                                        onClick={() => startEditWinner(group.team_no!, group.position)}
                                                                                        className="px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                    >
                                                                                        <Pencil className="w-3.5 h-3.5" />
                                                                                        <span>EDIT POSITION</span>
                                                                                    </button>
                                                                                    <button
                                                                                        type="button"
                                                                                        disabled={winnerActionTeamNo !== null}
                                                                                        onClick={() => handleRemoveWinnerTeam(group.team_no!)}
                                                                                        className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-outfit text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                    >
                                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                                        <span>{isBusy ? 'REMOVING...' : 'REMOVE'}</span>
                                                                                    </button>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                    {group.members.map((w) => (
                                                                        <div
                                                                            key={`winner-${group.key}-${w.csea_code || w.register_number}`}
                                                                            className="p-3 rounded-xl bg-cyan-950/60 border border-emerald-500/20 text-xs font-mono"
                                                                        >
                                                                            <div className="font-bold text-white text-sm">{w.full_name}</div>
                                                                            <div className="text-emerald-300 text-[11px]">
                                                                                {w.csea_code || 'N/A'} • {w.phone}
                                                                            </div>
                                                                            <div className="text-slate-400 text-[10px]">
                                                                                {w.department} ({w.year}) • Roll: {w.register_number}
                                                                            </div>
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
                                </div>
                            )}

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
