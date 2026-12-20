import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
} from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import {
  fetchAllEvents,
  fetchEventWinners,
  removeR2Team,
} from '../../services/eventsApi';
import type { EventItem, EventWinnerRecord } from '../../services/eventsApi';
import { QrScannerModal } from '../components/eventAdmin/QrScannerModal';
import { Round1Section } from '../components/eventAdmin/Round1Section';
import { Round2Section } from '../components/eventAdmin/Round2Section';
import { TeamUpSection } from '../components/eventAdmin/TeamUpSection';
import { WinnersSection } from '../components/eventAdmin/WinnersSection';
import {
  groupParticipantsByTeam,
  groupWinnersByTeam,
  isMobileDevice,
} from '../components/eventAdmin/eventAdminHelpers';
import { useEventBoard } from '../components/eventAdmin/useEventBoard';
import { useAuth } from '../../context/AuthContext';
import { SuperAdminAdminAssignment } from '../components/eventAdmin/SuperAdminAdminAssignment';
import AdminNav from '../components/eventAdmin/AdminNav';

interface SuperAdminAdminFeaturesProps {
  active?: boolean;
}

type ParticipantSection = 'assignment' | 'round1' | 'round2' | 'winners';

export const SuperAdminEventPage: React.FC<SuperAdminAdminFeaturesProps> = ({ active = true }) => {
  const { user, isInitialized } = useAuth();
  const { eventName } = useParams<{ eventName: string }>();
  const board = useEventBoard();
  const { selectBoardEvent } = board;
  const selectedBoardEventId = board.selectedEvent?.event_id;
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [r2ActionTeamNo, setR2ActionTeamNo] = useState<number | string | null>(null);
  const [eventWinners, setEventWinners] = useState<EventWinnerRecord[]>([]);
  const [winnersLoading, setWinnersLoading] = useState<boolean>(false);
  const [winnersError, setWinnersError] = useState<string | null>(null);
  const [winnerActionTeamNo, setWinnerActionTeamNo] = useState<number | string | null>(null);
  const [activeSection, setActiveSection] = useState<ParticipantSection>('round1');

  const hasUserId = user?.id != null || user?.user_id != null;
  const hasAdminId = user?.admin_id != null || user?.adminId != null;
  const isSuperAdmin = !hasUserId && hasAdminId && user?.privileged === true;
  const selectedEvent = events.find((event) => event.event_name === eventName) ?? null;

  useEffect(() => {
    if (!isInitialized || !isSuperAdmin) return;
    let activeRequest = true;
    setEventsLoading(true);
    setEventsError(null);

    void fetchAllEvents()
      .then((data) => {
        if (activeRequest) setEvents(data);
      })
      .catch((err: unknown) => {
        if (activeRequest) {
          setEvents([]);
          setEventsError(err instanceof Error ? err.message : 'Failed to load events.');
        }
      })
      .finally(() => {
        if (activeRequest) setEventsLoading(false);
      });

    return () => {
      activeRequest = false;
    };
  }, [isInitialized, isSuperAdmin]);

  const refreshEventWinners = useCallback(async (eventId: number | string) => {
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
  }, []);

  useEffect(() => {
    if (
      active &&
      selectedEvent &&
      selectedBoardEventId !== selectedEvent.event_id
    ) {
      setR2ActionTeamNo(null);
      setWinnerActionTeamNo(null);
      void selectBoardEvent(selectedEvent, refreshEventWinners);
    }
  }, [active, selectedEvent, selectedBoardEventId, selectBoardEvent, refreshEventWinners]);

  const handleRemoveR2Team = async (teamNo: number | string) => {
    if (!board.selectedEvent || r2ActionTeamNo !== null) return;
    if (winnersLoading || winnersError) {
      board.setActionMessage({
        type: 'error',
        text: 'Cannot remove a Round 2 team until the winners list has loaded successfully.',
      });
      return;
    }
    if (
      eventWinners.some(
        (winner) =>
          winner.team_no !== null &&
          winner.team_no !== undefined &&
          Number(winner.team_no) === Number(teamNo),
      )
    ) {
      board.setActionMessage({
        type: 'error',
        text: `Team #${teamNo} is in the winners list and cannot be removed from Round 2.`,
      });
      return;
    }
    if (!window.confirm(`Are you sure you want to remove Team #${teamNo} from Round 2?`)) return;

    setR2ActionTeamNo(teamNo);
    board.setActionMessage(null);
    try {
      const response = await removeR2Team(board.selectedEvent.event_id, teamNo);
      if (response.success) {
        await board.refreshR2Participants(board.selectedEvent.event_id);
        board.setActionMessage({
          type: 'success',
          text: response.message || `Team #${teamNo} removed from Round 2.`,
        });
      } else {
        board.setActionMessage({
          type: 'error',
          text: response.message || 'Failed to remove team from Round 2.',
        });
      }
    } catch (err: any) {
      board.setActionMessage({
        type: 'error',
        text: err?.message || 'Error removing team from Round 2.',
      });
    } finally {
      setR2ActionTeamNo(null);
    }
  };

  const winnerTeamGroups = groupWinnersByTeam(eventWinners);
  const winnerTeamNos = new Set(
    winnerTeamGroups.flatMap((group) => (group.team_no === null ? [] : [group.team_no])),
  );
  const teamCount = Object.keys(groupParticipantsByTeam(board.participants)).length;
  const r2TeamCount = Object.keys(groupParticipantsByTeam(board.r2Participants)).length;

  if (!isInitialized) {
    return <div className="py-12 text-center text-neutral-400 font-admin text-xs">Checking session...</div>;
  }
  if (!isSuperAdmin) return <Navigate to="/admin/login" replace />;
  if (eventsLoading) {
    return <div className="py-12 text-center text-neutral-400 font-admin text-xs">Loading Event...</div>;
  }
  if (eventsError) {
    return (
      <div role="alert" className="bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 p-6 text-center text-red-200 font-admin text-xs">
        {eventsError}
      </div>
    );
  }
  if (!selectedEvent) {
    return (
      <div role="alert" className="bg-red-950/20 border border-red-500/40 p-6 text-center text-red-200 font-admin text-xs">
        Event not found.
      </div>
    );
  }
  if (!board.selectedEvent || board.selectedEvent.event_id !== selectedEvent.event_id) {
    return <div className="py-12 text-center text-neutral-400 font-admin text-xs">Loading Event...</div>;
  }

  return (
    <div className="space-y-8">
      <AdminNav<ParticipantSection>
        backTo="/superadmin/events"
        sections={[
          { key: 'assignment', label: 'ASSIGNMENT' },
          { key: 'round1', label: 'TEAM UP + ROUND 1' },
          { key: 'round2', label: 'ROUND 2' },
          { key: 'winners', label: 'WINNERS' },
        ]}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      {board.scannerTarget && (
        <QrScannerModal
          onScan={board.handleQrScan}
          onClose={() => board.setScannerTarget(null)}
        />
      )}

      <div className="space-y-8">
        {board.selectedEvent && (
          <div className="space-y-6">
            <div className="bg-black p-6 sm:p-8 border border-[#2e2e2e] space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#262626] pb-4 gap-4">
                <div>
                  <span className="text-[10px] font-admin text-neutral-400 uppercase tracking-widest block">
                    EVENT CONTROL BOARD
                  </span>
                  <h3 className="font-admin text-xl sm:text-3xl font-extrabold text-white uppercase">
                    {board.selectedEvent.event_name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <span className="font-admin text-sm sm:text-base font-extrabold text-white">
                      TEAMS ({teamCount})
                    </span>
                    <span className="px-2.5 py-0.5 text-[11px] font-admin font-bold bg-violet-950/50 border border-violet-500/60 text-violet-200">
                      R2 TEAMS ({r2TeamCount})
                    </span>
                    <span className="px-2.5 py-0.5 text-[11px] font-admin font-bold bg-amber-400 border border-amber-300 text-black">
                      WINNERS ({winnerTeamGroups.length})
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={board.handleExportCsv}
                    disabled={board.rosterLoading || board.participants.length === 0}
                    className="w-full sm:w-auto min-h-11 px-4 py-2.5 text-[11px] sm:text-xs font-admin font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 bg-black hover:bg-white border border-[#404040] hover:border-white text-neutral-200 hover:text-black disabled:bg-black disabled:border-[#262626] disabled:text-neutral-600 disabled:cursor-not-allowed whitespace-nowrap"
                    title={
                      board.participants.length === 0
                        ? 'No participants to export'
                        : `Export all ${board.participants.length} registered participants to CSV`
                    }
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>EXPORT CSV ({board.participants.length})</span>
                  </button>
                </div>
              </div>

              {board.actionMessage && (
                <div
                  className={`p-4 border text-xs font-admin flex items-center justify-between ${
                    board.actionMessage.type === 'success'
                      ? 'bg-black border-white border-l-4 border-l-white text-white'
                      : 'bg-red-950/30 border-red-500/50 border-l-4 border-l-red-500 text-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {board.actionMessage.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span>{board.actionMessage.text}</span>
                  </div>
                  <button
                    onClick={() => board.setActionMessage(null)}
                    className={`font-bold uppercase cursor-pointer ${
                      board.actionMessage.type === 'success'
                        ? 'text-neutral-300 hover:text-white'
                        : 'text-red-300 hover:text-white'
                    }`}
                  >
                    DISMISS
                  </button>
                </div>
              )}

              {activeSection === 'assignment' && <SuperAdminAdminAssignment />}

              <div className={activeSection === 'round1' ? '' : 'hidden'}>
                <TeamUpSection
                  maxTeamSize={board.selectedEvent.max_team_size || 1}
                  candidateCseaInput={board.candidateCseaInput}
                  onCandidateCseaInputChange={board.setCandidateCseaInput}
                  onSearchStudent={(e) => void board.handleSearchStudent(e)}
                  candidateLoading={board.candidateLoading}
                  searchedCandidates={board.searchedCandidates}
                  selectedChecklistCodes={board.selectedChecklistCodes}
                  onToggleChecklistCode={board.toggleChecklistCode}
                  onTeamUp={() => void board.handleTeamUp(refreshEventWinners)}
                  teamUpLoading={board.teamUpLoading}
                  isMobile={isMobileDevice}
                  onOpenQrScanner={() => board.setScannerTarget('teamup')}
                />
                <Round1Section
                  eventId={board.selectedEvent.event_id}
                  participants={board.participants}
                  r2TeamNos={board.r2TeamNos}
                  winnerTeamNos={winnerTeamNos}
                  teamMarks={board.teamMarks}
                  rosterLoading={board.rosterLoading}
                  isMobile={isMobileDevice}
                  onMarkSaved={(teamNo, marks) =>
                    board.setTeamMarks((previous) => ({ ...previous, [teamNo]: marks }))
                  }
                  onActionMessage={board.setActionMessage}
                  onReloadRoster={async () => {
                    if (board.selectedEvent) {
                      await board.selectBoardEvent(board.selectedEvent, refreshEventWinners);
                    }
                  }}
                  r2ActionTeamNo={r2ActionTeamNo}
                  onSetR2ActionTeamNo={setR2ActionTeamNo}
                  onRefreshR2Participants={board.refreshR2Participants}
                  onRemoveR2Team={(teamNo) => void handleRemoveR2Team(teamNo)}
                />
              </div>

              <div className={activeSection === 'round2' ? '' : 'hidden'}>
                <Round2Section
                  eventId={board.selectedEvent.event_id}
                  eventName={board.selectedEvent.event_name}
                  r2Participants={board.r2Participants}
                  eventWinners={eventWinners}
                  teamMarks={board.teamMarks}
                  r2Loading={board.r2Loading}
                  r2Error={board.r2Error}
                  winnersLoading={winnersLoading}
                  winnersError={winnersError}
                  r2ActionTeamNo={r2ActionTeamNo}
                  onRemoveR2Team={(teamNo) => void handleRemoveR2Team(teamNo)}
                  winnerActionTeamNo={winnerActionTeamNo}
                  onSetWinnerActionTeamNo={setWinnerActionTeamNo}
                  onRefreshWinners={refreshEventWinners}
                  onActionMessage={board.setActionMessage}
                />
              </div>

              <div className={activeSection === 'winners' ? '' : 'hidden'}>
                <WinnersSection
                  eventId={board.selectedEvent.event_id}
                  eventWinners={eventWinners}
                  teamMarks={board.teamMarks}
                  winnersLoading={winnersLoading}
                  winnersError={winnersError}
                  winnerActionTeamNo={winnerActionTeamNo}
                  onSetWinnerActionTeamNo={setWinnerActionTeamNo}
                  onActionMessage={board.setActionMessage}
                  onRefreshWinners={refreshEventWinners}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
