import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Filter,
  RefreshCw,
  Search,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import {
  assignEventAdmin,
  fetchAllEvents,
  fetchAllSystemAdmins,
  fetchEventAdmins,
  removeEventAdmin,
} from '../../../services/eventsApi';
import type { AdminUser, EventItem } from '../../../services/eventsApi';

export const SuperAdminAdminAssignment: React.FC = () => {
  const { eventName } = useParams<{ eventName: string }>();
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [eventLoading, setEventLoading] = useState(true);
  const [eventError, setEventError] = useState<string | null>(null);
  const [allSystemAdmins, setAllSystemAdmins] = useState<AdminUser[]>([]);
  const [assignedAdmins, setAssignedAdmins] = useState<AdminUser[]>([]);
  const [loadedEventId, setLoadedEventId] = useState<number | null>(null);
  const [actionLoadingAdminId, setActionLoadingAdminId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchAdminQuery, setSearchAdminQuery] = useState('');

  useEffect(() => {
    let active = true;
    setEventLoading(true);
    setEventError(null);
    setSelectedEvent(null);

    void fetchAllEvents()
      .then((events) => {
        if (!active) return;
        const event = events.find((item) => item.event_name === eventName) ?? null;
        setSelectedEvent(event);
        if (!event) setEventError('Event not found.');
      })
      .catch((err: unknown) => {
        if (active) {
          setEventError(err instanceof Error ? err.message : 'Failed to load event.');
        }
      })
      .finally(() => {
        if (active) setEventLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventName]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    void fetchAllSystemAdmins()
      .then(setAllSystemAdmins)
      .catch(() => {
        // Ignored
      });
  }, []);

  const fetchAssignedAdmins = useCallback(async (eventId: number) => {
    const response = await fetchEventAdmins(eventId);
    return response.admins || [];
  }, []);

  const selectedEventId = selectedEvent?.event_id;
  const adminsLoading = selectedEventId !== undefined && loadedEventId !== selectedEventId;
  useEffect(() => {
    if (selectedEventId !== undefined) {
      void fetchAssignedAdmins(selectedEventId)
        .then(setAssignedAdmins)
        .catch(() => {
          // Ignored
        })
        .finally(() => setLoadedEventId(selectedEventId));
    }
  }, [selectedEventId, fetchAssignedAdmins]);

  const loadAssignedAdmins = async (eventId: number) => {
    try {
      setAssignedAdmins(await fetchAssignedAdmins(eventId));
    } catch {
      // Ignored
    } finally {
      setLoadedEventId(eventId);
    }
  };

  const handleAssignAdmin = async (adminId: number) => {
    if (!selectedEvent || actionLoadingAdminId !== null) return;
    setActionLoadingAdminId(adminId);
    setMessage(null);
    try {
      const response = await assignEventAdmin(selectedEvent.event_id, adminId);
      if (response.success) {
        setMessage({ type: 'success', text: response.message || 'Admin assigned successfully.' });
        setLoadedEventId(null);
        await loadAssignedAdmins(selectedEvent.event_id);
      } else {
        setMessage({ type: 'error', text: response.message || 'Failed to assign admin.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error assigning admin.' });
    } finally {
      setActionLoadingAdminId(null);
    }
  };

  const handleRemoveAdmin = async (adminId: number) => {
    if (!selectedEvent || actionLoadingAdminId !== null) return;
    if (!window.confirm('Are you sure you want to revoke admin access for this event?')) return;

    setActionLoadingAdminId(adminId);
    setMessage(null);
    try {
      const response = await removeEventAdmin(selectedEvent.event_id, adminId);
      if (response.success) {
        setMessage({ type: 'success', text: response.message || 'Admin access revoked.' });
        setLoadedEventId(null);
        await loadAssignedAdmins(selectedEvent.event_id);
      } else {
        setMessage({ type: 'error', text: response.message || 'Failed to remove admin.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error removing admin.' });
    } finally {
      setActionLoadingAdminId(null);
    }
  };

  const filterAdmins = (admins: AdminUser[]) => {
    const query = searchAdminQuery.trim().toLowerCase();
    if (!query) return admins;
    return admins.filter((admin) =>
      (admin.name || '').toLowerCase().includes(query) ||
      (admin.email || '').toLowerCase().includes(query),
    );
  };

  const filteredAssignedAdmins = filterAdmins(assignedAdmins.filter((admin) => !admin.privileged));
  const assignedAdminIds = assignedAdmins.map((admin) => admin.admin_id);
  const unassignedAdmins = allSystemAdmins.filter(
    (admin) => !admin.privileged && !assignedAdminIds.includes(admin.admin_id),
  );
  const filteredUnassignedAdmins = filterAdmins(unassignedAdmins);

  if (eventLoading) {
    return <div className="py-8 text-center text-neutral-400 font-admin text-xs">Loading Event...</div>;
  }
  if (eventError || !selectedEvent) {
    return (
      <div role="alert" className="bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 p-12 text-center text-red-200 font-admin text-sm">
        {eventError || 'Event not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#0b0b0b] p-6 sm:p-8 border border-[#2e2e2e] space-y-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#262626] pb-4 gap-3">
                <div>
                  <span className="text-[10px] font-admin text-neutral-400 tracking-widest block uppercase">
                    SUPERADMIN EVENT CONTROL
                  </span>
                  <h3 className="font-admin text-2xl sm:text-3xl font-extrabold text-white uppercase">
                    {selectedEvent.event_name}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setLoadedEventId(null);
                    void loadAssignedAdmins(selectedEvent.event_id);
                  }}
                  className="min-h-11 bg-[#060708] hover:bg-white border border-[#404040] hover:border-white text-neutral-200 hover:text-black px-4 py-2.5 text-xs font-bold font-admin uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
                  title="Refresh admins"
                >
                  <RefreshCw className="w-4 h-4" />
                  <div className="sm:hidden block">Refresh</div>
                </button>
              </div>

              {message && (
                <div
                  className={`p-4 border text-xs font-admin flex items-center justify-between ${
                    message.type === 'success'
                      ? 'bg-[#1c1c1c] border-white border-l-4 border-l-white text-white'
                      : 'bg-red-950/30 border-red-500/50 border-l-4 border-l-red-500 text-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {message.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span>{message.text}</span>
                  </div>
                  <button
                    onClick={() => setMessage(null)}
                    className={`font-bold uppercase cursor-pointer ${
                      message.type === 'success'
                        ? 'text-neutral-300 hover:text-white'
                        : 'text-red-300 hover:text-white'
                    }`}
                  >
                    DISMISS
                  </button>
                </div>
              )}

              <div className="bg-[#080808] p-4 border border-[#2e2e2e] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-admin font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="w-4 h-4 text-neutral-300" />
                    <span>SEARCH ADMINS BY NAME</span>
                  </span>
                  {searchAdminQuery && (
                    <button
                      onClick={() => setSearchAdminQuery('')}
                      className="text-[11px] font-admin text-neutral-300 hover:text-white underline cursor-pointer"
                    >
                      CLEAR FILTER
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchAdminQuery}
                    onChange={(e) => setSearchAdminQuery(e.target.value)}
                    placeholder="Search admin by name or email..."
                    className="w-full pl-10 pr-3 py-2.5 bg-[#000000] border border-[#404040] text-xs font-admin text-white focus:border-white focus:outline-none placeholder:text-neutral-500"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-admin text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-neutral-300" />
                    <span>ASSIGNED ADMINS ({filteredAssignedAdmins.length})</span>
                  </h4>
                </div>
                {adminsLoading ? (
                  <div className="py-8 text-center text-neutral-400 font-admin text-xs">
                    Loading Assigned Admins...
                  </div>
                ) : filteredAssignedAdmins.length === 0 ? (
                  <div className="p-6 bg-[#080808] border border-[#262626] text-center text-neutral-400 font-admin text-xs">
                    No assigned admins found matching your criteria.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredAssignedAdmins.map((admin) => (
                      <div
                        key={admin.admin_id}
                        className="p-4 bg-[#090707] border border-[#333333] flex items-center justify-between space-x-3"
                      >
                        <div className="space-y-1">
                          <div className="font-admin font-bold text-white text-sm flex items-center gap-1.5">
                            {admin.name}
                            {admin.privileged && (
                              <span className="text-[9px] font-admin bg-white text-black px-1.5 py-0.5 font-extrabold">
                                SUPER
                              </span>
                            )}
                          </div>
                          <div className="text-neutral-300 text-xs font-admin">{admin.email}</div>
                          <div className="text-neutral-400 text-[10px] font-admin">
                            {admin.position || 'Admin'}{admin.domain ? ` | ${admin.domain}` : ''}
                          </div>
                        </div>
                        <button
                          disabled={actionLoadingAdminId !== null}
                          onClick={() => void handleRemoveAdmin(admin.admin_id)}
                          className={`min-h-11 px-3 py-2 border font-admin text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1 shrink-0 ${
                            actionLoadingAdminId !== null
                              ? 'bg-[#1c1c1c] border-[#262626] text-neutral-600 cursor-not-allowed'
                              : 'bg-red-950/30 border-red-500/50 text-red-300 hover:bg-red-600 hover:border-red-400 hover:text-white cursor-pointer'
                          }`}
                        >
                          {actionLoadingAdminId === admin.admin_id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <UserMinus className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {actionLoadingAdminId === admin.admin_id ? 'REMOVING...' : 'REMOVE'}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-6 border-t border-[#262626]">
                <h4 className="font-admin text-sm font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-white" />
                  <span>UNASSIGNED SYSTEM ADMINS ({filteredUnassignedAdmins.length})</span>
                </h4>
                {filteredUnassignedAdmins.length === 0 ? (
                  <div className="p-6 bg-[#1c1c1c] border border-[#262626] text-center text-neutral-400 font-admin text-xs">
                    No unassigned system admins found matching your criteria.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredUnassignedAdmins.map((admin) => (
                      <div
                        key={admin.admin_id}
                        className="p-4 bg-[#090707] border border-[#262626] flex items-center justify-between space-x-3"
                      >
                        <div className="space-y-1">
                          <div className="font-admin font-bold text-white text-sm">{admin.name}</div>
                          <div className="text-neutral-300 text-xs font-admin">{admin.email}</div>
                          <div className="text-neutral-400 text-[10px] font-admin">
                            {admin.position || 'Admin'}{admin.domain ? ` | ${admin.domain}` : ''}
                          </div>
                        </div>
                        <button
                          disabled={actionLoadingAdminId !== null}
                          onClick={() => void handleAssignAdmin(admin.admin_id)}
                          className={`min-h-11 px-4 py-2 border font-admin text-xs font-extrabold uppercase tracking-wider transition-colors flex items-center gap-1 shrink-0 ${
                            actionLoadingAdminId !== null
                              ? 'bg-neutral-800 border-neutral-700 text-neutral-500 cursor-not-allowed'
                              : 'bg-white border-white text-black hover:bg-neutral-200 cursor-pointer'
                          }`}
                        >
                          {actionLoadingAdminId === admin.admin_id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <UserPlus className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {actionLoadingAdminId === admin.admin_id ? 'ASSIGNING...' : 'ASSIGN'}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
      </div>
    </div>
  );
};
