import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Download,
} from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import { fetchAdminAssignedEvents } from '../../services/eventsApi';
import type { EventItem } from '../../services/eventsApi';
import { useAuth } from '../../context/AuthContext';
import { QrScannerModal } from '../components/eventAdmin/QrScannerModal';
import { TeamUpSection } from '../components/eventAdmin/TeamUpSection';
import { Round1Section } from '../components/eventAdmin/Round1Section';
import { Round2Section } from '../components/eventAdmin/Round2Section';
import { groupParticipantsByTeam, isMobileDevice } from '../components/eventAdmin/eventAdminHelpers';
import { useEventBoard } from '../components/eventAdmin/useEventBoard';
import AdminNav from '../components/eventAdmin/AdminNav';

type AdminSection =  'round1' | 'round2';

export const AdminEventPage: React.FC = () => {
  const auth = useAuth();
  const { user } = auth;
  const { eventName } = useParams<{ eventName: string }>();
  const [assignedEvents, setAssignedEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const board = useEventBoard();
  const { selectBoardEvent } = board;
  const [activeSection, setActiveSection] = useState<AdminSection>('round1');
  const hasUserId = user?.id != null || user?.user_id != null;
  const hasAdminId = user?.admin_id != null || user?.adminId != null;
  const isAdmin = !hasUserId && hasAdminId && user?.privileged !== true;

  const loadAssignedEvents = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchAdminAssignedEvents();
      const list = data.assigned_events || [];
      setAssignedEvents(list);
    } catch (err) {
      setAssignedEvents([]);
      setLoadError(err instanceof Error ? err.message : 'Failed to load assigned events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!auth.isInitialized || !isAdmin) return;
    void loadAssignedEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isInitialized, isAdmin]);

  useEffect(() => {
    if (loading || !eventName) return;
    const event = assignedEvents.find((item) => item.event_name === eventName);
    if (event) void selectBoardEvent(event);
  }, [loading, assignedEvents, eventName, selectBoardEvent]);

  if (!auth.isInitialized) {
    return <div className="py-12 text-center text-neutral-400 font-admin text-xs">Checking session...</div>;
  }
  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="space-y-8 font-admin">
      {/* QR Scanner Modal */}
      {board.scannerTarget && (
        <QrScannerModal
          onScan={board.handleQrScan}
          onClose={() => board.setScannerTarget(null)}
        />
      )}

      <AdminNav<AdminSection>
        backTo="/admin/events"
        sections={[
          { key: 'round1', label: 'ROUND 1' },
          { key: 'round2', label: 'ROUND 2' },
        ]}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />

      {/* Header Banner */}
      <div className="bg-black p-6 sm:p-8 border border-[#2e2e2e]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-neutral-400 text-xs sm:text-sm">
              Logged in as <span className="text-white font-semibold">{user?.name || 'Admin'}</span>
            </p>
          </div>
          <button
            onClick={() => void loadAssignedEvents()}
            className="min-h-11 bg-black hover:bg-white border border-[#404040] hover:border-white text-neutral-200 hover:text-black px-4 py-2.5 text-xs font-bold font-admin uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <div className="sm:hidden block">Refresh</div>
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {loading ? (
          <div className="py-12 text-center text-neutral-400 font-admin text-xs">Loading Event...</div>
        ) : loadError ? (
          <div role="alert" className="bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 p-6 text-center text-red-200 font-admin text-xs">
            {loadError}
          </div>
        ) : !board.selectedEvent ? (
          <div role="alert" className="bg-red-950/20 border border-red-500/40 p-6 text-center text-red-200 font-admin text-xs">
            Event not found or not assigned to your admin account.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-black p-6 sm:p-8 border border-[#2e2e2e] space-y-6">
              {/* Event Header */}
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
                      TEAMS ({Object.keys(groupParticipantsByTeam(board.participants)).length})
                    </span>
                    <span className="px-2.5 py-0.5 text-[11px] font-admin font-bold bg-violet-950/50 border border-violet-500/60 text-violet-200">
                      R2 TEAMS ({Object.keys(groupParticipantsByTeam(board.r2Participants)).length})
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

              {/* Action Notification Alert */}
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
                  onTeamUp={() => void board.handleTeamUp()}
                  teamUpLoading={board.teamUpLoading}
                  isMobile={isMobileDevice}
                  onOpenQrScanner={() => board.setScannerTarget('teamup')}
                />
                <Round1Section
                  eventId={board.selectedEvent.event_id}
                  participants={board.participants}
                  r2TeamNos={board.r2TeamNos}
                  teamMarks={board.teamMarks}
                  rosterLoading={board.rosterLoading}
                  isMobile={isMobileDevice}
                  onMarkSaved={(teamNo, marks) =>
                    board.setTeamMarks((previous) => ({ ...previous, [teamNo]: marks }))
                  }
                  onActionMessage={board.setActionMessage}
                  onReloadRoster={async () => {
                    if (board.selectedEvent) await board.selectBoardEvent(board.selectedEvent);
                  }}
                />
              </div>

              <div className={activeSection === 'round2' ? '' : 'hidden'}>
                <Round2Section
                  eventId={board.selectedEvent.event_id}
                  eventName={board.selectedEvent.event_name}
                  r2Participants={board.r2Participants}
                  teamMarks={board.teamMarks}
                  r2Loading={board.r2Loading}
                  r2Error={board.r2Error}
                  onActionMessage={board.setActionMessage}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
