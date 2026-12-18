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
    return <div className="py-12 text-center text-cyan-400 font-mono text-xs">Checking session...</div>;
  }
  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="space-y-8 font-inter">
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
      <div className="aquatic-card p-6 sm:p-8 rounded-3xl border border-cyan-500/30 shadow-[0_0_40px_rgba(0,240,255,0.15)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-slate-400 text-xs sm:text-sm">
              Logged in as <span className="text-cyan-300 font-semibold">{user?.name || 'Admin'}</span>
            </p>
          </div>
          <button
            onClick={() => void loadAssignedEvents()}
            className="btn-pill-outline px-4 py-2.5 rounded-full text-xs font-bold font-outfit uppercase flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-cyan-400" />
            <div className="sm:hidden block">Refresh</div>
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {loading ? (
          <div className="py-12 text-center text-cyan-400 font-mono text-xs">Loading Event...</div>
        ) : loadError ? (
          <div role="alert" className="aquatic-card rounded-2xl p-6 text-center text-rose-300 font-mono text-xs">
            {loadError}
          </div>
        ) : !board.selectedEvent ? (
          <div role="alert" className="aquatic-card rounded-2xl p-6 text-center text-slate-400 font-mono text-xs">
            Event not found or not assigned to your admin account.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6">
              {/* Event Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-cyan-500/20 pb-4 gap-4">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block">
                    EVENT CONTROL BOARD
                  </span>
                  <h3 className="font-outfit text-xl sm:text-3xl font-extrabold text-white uppercase">
                    {board.selectedEvent.event_name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <span className="font-outfit text-sm sm:text-base font-extrabold text-white">
                      TEAMS ({Object.keys(groupParticipantsByTeam(board.participants)).length})
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-950/70 border border-amber-500/40 text-amber-300">
                      R2 TEAMS ({Object.keys(groupParticipantsByTeam(board.r2Participants)).length})
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={board.handleExportCsv}
                    disabled={board.rosterLoading || board.participants.length === 0}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-2xl text-[11px] sm:text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:shadow-[0_0_20px_rgba(0,240,255,0.35)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                    title={
                      board.participants.length === 0
                        ? 'No participants to export'
                        : `Export all ${board.participants.length} registered participants to CSV`
                    }
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>EXPORT CSV ({board.participants.length})</span>
                  </button>
                </div>
              </div>

              {/* Action Notification Alert */}
              {board.actionMessage && (
                <div
                  className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] ${
                    board.actionMessage.type === 'success'
                      ? 'bg-emerald-950/80 border-emerald-400 text-emerald-400'
                      : 'bg-rose-950/80 border-rose-400 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {board.actionMessage.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                    )}
                    <span>{board.actionMessage.text}</span>
                  </div>
                  <button
                    onClick={() => board.setActionMessage(null)}
                    className="font-bold opacity-80 hover:opacity-100"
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
