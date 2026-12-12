import { useState, useEffect, useCallback } from 'react';
import {
    fetchEventParticipants,
    fetchR2Participants,
    removeEventParticipant,
    removeEventTeam,
    addEventParticipants,
    fetchParticipantProfile,
    fetchEventMarks,
    upsertTeamMarks,
} from '../../../services/eventsApi';
import type { EventItem, ParticipantUser, TeamMark } from '../../../services/eventsApi';
import { exportParticipantsToCsv } from '../../utils/csvExport';
import { groupParticipantsByTeam } from './eventAdminHelpers';

function formatCseaCode(raw: string): string {
    return raw.trim().toUpperCase();
}

export function useEventBoard() {
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
    const [participants, setParticipants] = useState<ParticipantUser[]>([]);
    const [rosterLoading, setRosterLoading] = useState<boolean>(false);

    // Round 2 (R2) read states
    const [r2Participants, setR2Participants] = useState<ParticipantUser[]>([]);
    const [r2Loading, setR2Loading] = useState<boolean>(false);
    const [r2Error, setR2Error] = useState<string | null>(null);
    const [r1Expanded, setR1Expanded] = useState<boolean>(true);
    const [r2Expanded, setR2Expanded] = useState<boolean>(true);
    const [r2SearchQuery, setR2SearchQuery] = useState<string>('');

    // Roster Search Queries
    const [searchCseaQuery, setSearchCseaQuery] = useState<string>('');
    const [searchRollQuery, setSearchRollQuery] = useState<string>('');
    const [searchNameQuery, setSearchNameQuery] = useState<string>('');
    const [searchTeamQuery, setSearchTeamQuery] = useState<string>('');

    // Action Message Banner
    const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Team Up Checklist & Search States
    const [candidateCseaInput, setCandidateCseaInput] = useState<string>('');
    const [searchedCandidates, setSearchedCandidates] = useState<ParticipantUser[]>([]);
    const [candidateLoading, setCandidateLoading] = useState<boolean>(false);
    const [selectedChecklistCodes, setSelectedChecklistCodes] = useState<string[]>([]);
    const [teamUpLoading, setTeamUpLoading] = useState<boolean>(false);

    // QR Scanner state
    const [scannerTarget, setScannerTarget] = useState<'roster' | 'teamup' | null>(null);

    // Marks & Sort State
    const [teamMarks, setTeamMarks] = useState<Record<number, number | null>>({});
    const [markModalTeamNo, setMarkModalTeamNo] = useState<number | null>(null);
    const [markInput, setMarkInput] = useState<string>('');
    const [markSaving, setMarkSaving] = useState<boolean>(false);
    const [sortedByMarks, setSortedByMarks] = useState<boolean>(false);
    const [teamOrder, setTeamOrder] = useState<number[]>([]);

    useEffect(() => {
        if (!actionMessage) return;
        const t = setTimeout(() => setActionMessage(null), 5000);
        return () => clearTimeout(t);
    }, [actionMessage]);

    const refreshR2Participants = useCallback(async (eventId: number | string) => {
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
    }, []);

    const selectBoardEvent = useCallback(
        async (event: EventItem, onAfterSelect?: (eventId: number) => Promise<void>) => {
            setSelectedEvent(event);
            setRosterLoading(true);
            setR2Loading(true);
            setR2Error(null);
            setR2SearchQuery('');
            setActionMessage(null);
            setSelectedChecklistCodes([]);
            setSortedByMarks(false);
            setTeamOrder([]);
            try {
                const [participantsData, marksData, r2Result] = await Promise.all([
                    fetchEventParticipants(event.event_id),
                    fetchEventMarks(event.event_id).catch(() => ({ marks: [] })),
                    fetchR2Participants(event.event_id)
                        .then((data) => ({ data, error: null as string | null }))
                        .catch((err: any) => ({
                            data: { participants: [] as ParticipantUser[] },
                            error: err?.message || null,
                        })),
                    onAfterSelect ? onAfterSelect(event.event_id) : Promise.resolve(),
                ]);
                setParticipants(participantsData.participants || []);
                setR2Participants(r2Result.data?.participants || []);
                setR2Error(r2Result.error);
                const marksMap: Record<number, number | null> = {};
                (marksData.marks || []).forEach((m: TeamMark) => {
                    marksMap[m.team_no] = m.marks !== null ? parseFloat(m.marks as string) : null;
                });
                setTeamMarks(marksMap);
            } catch {
                // Handled gracefully via loading flags
            } finally {
                setRosterLoading(false);
                setR2Loading(false);
            }
        },
        [],
    );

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

    const handleQrScan = (scannedCode: string) => {
        if (scannerTarget === 'roster') {
            setSearchCseaQuery(scannedCode);
        } else if (scannerTarget === 'teamup') {
            setCandidateCseaInput(scannedCode);
            void triggerCandidateSearch(scannedCode);
        }
        setScannerTarget(null);
    };

    const handleSearchStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        await triggerCandidateSearch(candidateCseaInput);
    };

    const toggleChecklistCode = (cseaCode: string) => {
        setSelectedChecklistCodes((prev) =>
            prev.includes(cseaCode) ? prev.filter((c) => c !== cseaCode) : [...prev, cseaCode],
        );
    };

    const handleTeamUp = async (onRefreshExtra?: (eventId: number) => Promise<void>) => {
        if (!selectedEvent) return;
        if (selectedChecklistCodes.length === 0) {
            setActionMessage({
                type: 'error',
                text: 'Please select at least 1 student from the checklist to team up.',
            });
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
                const createdCodes = [...selectedChecklistCodes];
                setSelectedChecklistCodes([]);
                await selectBoardEvent(selectedEvent, onRefreshExtra);
                setActionMessage({
                    type: 'success',
                    text: `Success! Team Up created for CSEA codes: ${createdCodes.join(', ')}`,
                });
            } else {
                setActionMessage({ type: 'error', text: res.message || 'Failed to team up.' });
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Error teaming up students.' });
        } finally {
            setTeamUpLoading(false);
            setSearchedCandidates((prev) => prev.filter((c) => !selectedChecklistCodes.includes(c.csea_code)));
            setSelectedChecklistCodes([]);
            setCandidateCseaInput('');
        }
    };

    const handleRemoveParticipantByCsea = async (
        codeToRemove: string,
        onRefreshExtra?: (eventId: number) => Promise<void>,
    ) => {
        if (!selectedEvent) return;
        const code = formatCseaCode(codeToRemove);
        if (!window.confirm(`Are you sure you want to remove participant ${code}?`)) return;
        setActionMessage(null);
        try {
            const res = await removeEventParticipant(selectedEvent.event_id, code);
            if (res.success) {
                await selectBoardEvent(selectedEvent, onRefreshExtra);
                setActionMessage({
                    type: 'success',
                    text: res.message || `Participant ${code} removed.`,
                });
            } else {
                setActionMessage({ type: 'error', text: res.message || 'Failed to remove participant.' });
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Error removing participant.' });
        }
    };

    const handleRemoveTeamByNo = async (
        teamNo: number | string,
        onRefreshExtra?: (eventId: number) => Promise<void>,
    ) => {
        if (!selectedEvent) return;
        if (!window.confirm(`Are you sure you want to remove entire Team #${teamNo}?`)) return;
        setActionMessage(null);
        try {
            const res = await removeEventTeam(selectedEvent.event_id, teamNo);
            if (res.success) {
                await selectBoardEvent(selectedEvent, onRefreshExtra);
                setActionMessage({ type: 'success', text: res.message || `Team #${teamNo} removed.` });
            } else {
                setActionMessage({ type: 'error', text: res.message || 'Failed to remove team.' });
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Error removing team.' });
        }
    };

    // Filtering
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

    const clearRosterSearches = () => {
        setSearchCseaQuery('');
        setSearchRollQuery('');
        setSearchNameQuery('');
        setSearchTeamQuery('');
    };

    // Marks Modal Handlers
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
                setActionMessage({
                    type: 'success',
                    text: `Marks for Team #${markModalTeamNo} updated to ${parsed}.`,
                });
                closeMarkModal();
            }
        } catch (err: any) {
            setActionMessage({ type: 'error', text: err.message || 'Failed to save marks.' });
        } finally {
            setMarkSaving(false);
        }
    };

    const handleSortByMarks = () => {
        const allTeamNos = Object.keys(teamsMap).map(Number);
        const sorted = [...allTeamNos].sort((a, b) => {
            const ma = teamMarks[a] ?? -Infinity;
            const mb = teamMarks[b] ?? -Infinity;
            return mb - ma;
        });
        setTeamOrder(sorted);
        setSortedByMarks(true);
    };

    return {
        selectedEvent,
        participants,
        rosterLoading,
        r2Participants,
        r2Loading,
        r2Error,
        r1Expanded,
        setR1Expanded,
        r2Expanded,
        setR2Expanded,
        r2SearchQuery,
        setR2SearchQuery,
        searchCseaQuery,
        setSearchCseaQuery,
        searchRollQuery,
        setSearchRollQuery,
        searchNameQuery,
        setSearchNameQuery,
        searchTeamQuery,
        setSearchTeamQuery,
        actionMessage,
        setActionMessage,
        candidateCseaInput,
        setCandidateCseaInput,
        searchedCandidates,
        candidateLoading,
        selectedChecklistCodes,
        teamUpLoading,
        scannerTarget,
        setScannerTarget,
        teamMarks,
        markModalTeamNo,
        markInput,
        setMarkInput,
        markSaving,
        sortedByMarks,
        teamOrder,
        filteredParticipants,
        teamsMap,
        r2TeamsMap,
        r2TeamNos,
        filteredR2Participants,
        filteredR2TeamsMap,
        selectBoardEvent,
        refreshR2Participants,
        handleExportCsv,
        handleExportR2Csv,
        handleQrScan,
        handleSearchStudent,
        toggleChecklistCode,
        handleTeamUp,
        handleRemoveParticipantByCsea,
        handleRemoveTeamByNo,
        clearRosterSearches,
        openMarkModal,
        closeMarkModal,
        handleSaveMark,
        handleSortByMarks,
    };
}
