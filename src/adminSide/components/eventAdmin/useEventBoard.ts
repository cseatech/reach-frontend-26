import { useState, useEffect, useCallback } from 'react';
import {
  fetchEventParticipants,
  fetchR2Participants,
  addEventParticipants,
  fetchParticipantProfile,
  fetchEventMarks,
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
  // Action Message Banner
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Team Up Checklist & Search States
  const [candidateCseaInput, setCandidateCseaInput] = useState<string>('');
  const [searchedCandidates, setSearchedCandidates] = useState<ParticipantUser[]>([]);
  const [candidateLoading, setCandidateLoading] = useState<boolean>(false);
  const [selectedChecklistCodes, setSelectedChecklistCodes] = useState<string[]>([]);
  const [teamUpLoading, setTeamUpLoading] = useState<boolean>(false);

  // QR Scanner state
  const [scannerTarget, setScannerTarget] = useState<'teamup' | null>(null);

  // Marks & Sort State
  const [teamMarks, setTeamMarks] = useState<Record<number, number | null>>({});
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
      setActionMessage(null);
      setSelectedChecklistCodes([]);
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
    setCandidateCseaInput(scannedCode);
    void triggerCandidateSearch(scannedCode);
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

  const r2TeamsMap = groupParticipantsByTeam(r2Participants);
  const r2TeamNos = new Set(Object.keys(r2TeamsMap).map(Number));

  return {
    selectedEvent,
    participants,
    rosterLoading,
    r2Participants,
    r2Loading,
    r2Error,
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
    setTeamMarks,
    r2TeamNos,
    selectBoardEvent,
    refreshR2Participants,
    handleExportCsv,
    handleQrScan,
    handleSearchStudent,
    toggleChecklistCode,
    handleTeamUp,
  };
}
