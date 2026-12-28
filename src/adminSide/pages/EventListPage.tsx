import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchAdminAssignedEvents } from '../../services/eventsApi';
import type { EventItem } from '../../services/eventsApi';
import AdminNav from '../components/eventAdmin/AdminNav';
import { filterEventsByNameAndType, type EventTypeFilter } from '../components/eventAdmin/eventAdminHelpers';

export default function EventList() {
  const auth = useAuth();
  const { user } = auth;
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<EventTypeFilter>('all');

  const hasUserId = user?.id != null || user?.user_id != null;
  const hasAdminId = user?.admin_id != null || user?.adminId != null;
  const isAdmin = !hasUserId && hasAdminId && user?.privileged !== true;
  const filteredEvents = useMemo(
    () => filterEventsByNameAndType(events, searchQuery, typeFilter),
    [events, searchQuery, typeFilter],
  );

  useEffect(() => {
    if (!auth.isInitialized || !isAdmin) return;
    let active = true;
    setLoading(true);
    setError(null);

    void fetchAdminAssignedEvents()
      .then((data) => {
        if (active) setEvents(data.assigned_events || []);
      })
      .catch((err: unknown) => {
        if (active) {
          setEvents([]);
          setError(err instanceof Error ? err.message : 'Failed to load assigned events.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [auth.isInitialized, isAdmin]);

  if (!auth.isInitialized) {
    return <div className="py-12 text-center text-neutral-400 font-admin text-xs">Checking session...</div>;
  }

  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-admin flex flex-col space-y-8">
      <AdminNav />

      <div className="space-y-6">
        <h2 className="font-admin text-lg font-bold text-white uppercase tracking-wider">
          MY EVENTS ({events.length})
        </h2>

        {loading ? (
          <div className="py-12 text-center text-neutral-400 font-admin text-xs">Loading Events...</div>
        ) : error ? (
          <div role="alert" className="bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 p-6 text-center text-red-200 font-admin text-xs">
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-[#1c1c1c] border border-[#2e2e2e] p-6 text-center text-neutral-400 font-admin text-xs">
            No events assigned to your admin account yet.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="search"
                  aria-label="Search events"
                  placeholder="Search event name..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="w-full border border-[#404040] bg-[#0a0a0a] py-2.5 pl-10 pr-4 text-xs text-white placeholder-neutral-500 transition-colors focus:border-white focus:outline-none"
                />
              </label>
              <div role="group" aria-label="Filter events by type" className="flex items-center gap-1 border border-[#333333] bg-[#1c1c1c] p-1">
                {([
                  ['all', 'ALL'],
                  ['technical', 'TECH'],
                  ['non-technical', 'NON-TECH'],
                ] as const).map(([filter, label]) => (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={typeFilter === filter}
                    onClick={() => setTypeFilter(filter)}
                    className={`flex-1 min-h-9 py-1.5 text-[11px] font-admin font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      typeFilter === filter
                        ? 'border border-white bg-white text-black'
                        : 'border border-[#111111] text-neutral-400 hover:text-white hover:bg-[#1f1f1f]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="bg-[#1c1c1c] border border-[#2e2e2e] p-6 text-center text-neutral-400 font-admin text-xs">
                No events match your search and filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event) => (
                  <Link
                    key={event.event_id}
                    to={`/admin/events/${encodeURIComponent(event.event_name)}`}
                    className="bg-[#1c1c1c] w-full border border-[#2e2e2e] p-4 text-left transition-colors hover:border-white hover:bg-[#1c1c1c]"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[10px] font-admin font-bold uppercase text-neutral-300">
                        {event.event_type}
                      </span>
                      <span className="text-[10px] font-admin text-neutral-400">
                        Max Team: {event.max_team_size || 1}
                      </span>
                    </div>
                    <h3 className="font-admin text-base font-bold text-white">{event.event_name}</h3>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
