import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  Shield,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ChevronDown,
  Download,
} from 'lucide-react';
import { fetchAdminAssignedEvents } from '../../../services/eventsApi';
import type { EventItem } from '../../../services/eventsApi';
import { useAuth } from '../../../context/AuthContext';
import { QrScannerModal } from './QrScannerModal';
import { TeamUpSection } from './TeamUpSection';
import { Round1Section } from './Round1Section';
import { Round2Section } from './Round2Section';
import { groupParticipantsByTeam, isMobileDevice } from './eventAdminHelpers';
import { useEventBoard } from './useEventBoard';

type AdminSection = 'team-up' | 'round1' | 'round2';

export const AdminEventView: React.FC = () => {
  const { user } = useAuth();
  const [assignedEvents, setAssignedEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const board = useEventBoard();
  const [activeSection, setActiveSection] = useState<AdminSection>('team-up');
  const [isViewingEvent, setIsViewingEvent] = useState(false);

  const loadAssignedEvents = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminAssignedEvents();
      const list = data.assigned_events || [];
      setAssignedEvents(list);
    } catch {
      // Ignored; empty list state handles display
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAssignedEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-8 font-inter">
      {/* QR Scanner Modal */}
      {board.scannerTarget && (
        <QrScannerModal
          onScan={board.handleQrScan}
          onClose={() => board.setScannerTarget(null)}
        />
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
            onClick={() => void loadAssignedEvents()}
            className="btn-pill-outline px-4 py-2.5 rounded-full text-xs font-bold font-outfit uppercase flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-cyan-400" />
            <div className="sm:hidden block">Refresh</div>
          </button>
        </div>
      </div>

      {isViewingEvent && board.selectedEvent && (
        <div className="sticky top-0 z-50 -mx-4 bg-[#020d20]/95 px-4 py-2 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <button
            type="button"
            onClick={() => setIsViewingEvent(false)}
            className="mb-2 inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/80 px-3 py-2 text-xs font-outfit font-bold uppercase text-cyan-300 transition-colors hover:border-cyan-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to events
          </button>

          {/* {!loading && assignedEvents.length > 0 && (
            <div className="relative mb-2 lg:hidden">
              <select
                value={board.selectedEvent?.event_id || ''}
                onChange={(e) => {
                  const ev = assignedEvents.find(
                    (item) => String(item.event_id) === e.target.value,
                  );
                  if (ev) void board.selectBoardEvent(ev);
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
          )} */}

          {board.selectedEvent && (
            <div className="flex items-center gap-1 rounded-2xl border border-cyan-500/40 bg-cyan-950 p-1">
              {([
                ['team-up', 'TEAM UP'],
                ['round1', 'ROUND 1'],
                ['round2', 'ROUND 2'],
              ] as const).map(([section, label]) => (
                <button
                  key={section}
                  type="button"
                  aria-pressed={activeSection === section}
                  onClick={() => setActiveSection(section)}
                  className={`flex-1 rounded-xl px-2 py-2 text-[10px] font-outfit font-bold uppercase transition-all cursor-pointer sm:px-4 sm:text-xs ${
                    activeSection === section
                      ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.3)]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-8">
        {!isViewingEvent && (
          <div className="space-y-4">
            <h3 className="font-outfit text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span>MY EVENTS ({assignedEvents.length})</span>
            </h3>

            {loading ? (
              <div className="py-12 text-center text-cyan-400 font-mono text-xs">
                Loading Assigned Events...
              </div>
            ) : assignedEvents.length === 0 ? (
              <div className="aquatic-card p-6 rounded-2xl text-center text-slate-400 font-mono text-xs">
                No events assigned to your admin account yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {assignedEvents.map((ev) => {
                  const isSelected = board.selectedEvent?.event_id === ev.event_id;
                  return (
                    <button
                      key={ev.event_id}
                      type="button"
                      onClick={() => {
                        setIsViewingEvent(true);
                        void board.selectBoardEvent(ev);
                      }}
                      className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-950/90 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.25)]'
                          : 'aquatic-card border-cyan-500/20 hover:border-cyan-400/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
                          {ev.event_type}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Max Team: {ev.max_team_size || 1}
                        </span>
                      </div>
                      <h4 className="font-outfit font-bold text-white text-base">
                        {ev.event_name}
                      </h4>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isViewingEvent && board.selectedEvent && (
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

              <div className={activeSection === 'team-up' ? '' : 'hidden'}>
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
              </div>

              <div className={activeSection === 'round1' ? '' : 'hidden'}>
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
