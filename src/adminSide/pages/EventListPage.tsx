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
    return <div className="py-12 text-center text-cyan-400 font-mono text-xs">Checking session...</div>;
  }

  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-inter flex flex-col space-y-8">
      <AdminNav />

      <div className="space-y-6">
        <h2 className="font-outfit text-lg font-bold text-cyan-300 uppercase tracking-wider">
          MY EVENTS ({events.length})
        </h2>

        {loading ? (
          <div className="py-12 text-center text-cyan-400 font-mono text-xs">Loading Events...</div>
        ) : error ? (
          <div role="alert" className="aquatic-card rounded-2xl p-6 text-center text-rose-300 font-mono text-xs">
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="aquatic-card rounded-2xl p-6 text-center text-slate-400 font-mono text-xs">
            No events assigned to your admin account yet.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
                <input
                  type="search"
                  aria-label="Search events"
                  placeholder="Search event name..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="w-full rounded-xl border border-cyan-500/30 bg-blue-950/70 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-400 transition-all focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <div role="group" aria-label="Filter events by type" className="flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-blue-950/70 p-1">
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
                    className={`flex-1 rounded-lg py-1.5 text-[11px] font-mono font-bold uppercase transition-all ${
                      typeFilter === filter
                        ? 'border border-cyan-400/40 bg-cyan-600/60 text-cyan-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="aquatic-card rounded-2xl p-6 text-center text-slate-400 font-mono text-xs">
                No events match your search and filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event) => (
                  <Link
                    key={event.event_id}
                    to={`/admin/events/${encodeURIComponent(event.event_name)}`}
                    className="aquatic-card w-full rounded-2xl border border-cyan-500/20 p-4 text-left transition-all hover:border-cyan-400/50"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">
                        {event.event_type}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Max Team: {event.max_team_size || 1}
                      </span>
                    </div>
                    <h3 className="font-outfit text-base font-bold text-white">{event.event_name}</h3>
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
