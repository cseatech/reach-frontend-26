import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Layers,
  Search,
  RefreshCw,
  Download,
  ArrowUpDown,
  User,
  ChevronDown,
} from 'lucide-react';
import {
  fetchSuperAdminStats,
} from '../../services/eventsApi';
import type {
  SuperAdminStatsResponse,
} from '../../services/eventsApi';
import AdminNav from '../components/eventAdmin/AdminNav';

export const SuperAdminStatsPAge: React.FC = () => {
  const [statsData, setStatsData] = useState<SuperAdminStatsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'Tech' | 'Non-Tech'>('all');
  const [sortBy, setSortBy] = useState<'participants' | 'teams' | 'rounds' | 'name'>('participants');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSuperAdminStats();
      setStatsData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const summary = statsData?.summary;
  const events = statsData?.events || [];

  // Filter & sort events
  const filteredEvents = useMemo(() => {
    let result = [...events];

    if (typeFilter !== 'all') {
      result = result.filter((e) => {
        const t = (e.event_type || '').toLowerCase();
        if (typeFilter === 'Tech') {
          return t.includes('tech') && !t.includes('non');
        }
        return t.includes('non');
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((e) => e.event_name.toLowerCase().includes(q));
    }

    result.sort((a, b) => {
      let diff = 0;
      if (sortBy === 'participants') diff = a.participation_count - b.participation_count;
      else if (sortBy === 'teams') diff = a.team_count - b.team_count;
      else if (sortBy === 'rounds') diff = a.rounds_count - b.rounds_count;
      else if (sortBy === 'name') diff = a.event_name.localeCompare(b.event_name);

      return sortOrder === 'desc' ? -diff : diff;
    });

    return result;
  }, [events, typeFilter, searchQuery, sortBy, sortOrder]);

  const maxParticipation = useMemo(() => {
    if (events.length === 0) return 1;
    return Math.max(...events.map((e) => e.participation_count), 1);
  }, [events]);

  const handleExportCSV = () => {
    if (!events.length) return;

    const summaryRows = [
      ['SYSTEM OVERVIEW STATISTICS'],
      ['Total Event Enrollments', summary?.total_participations ?? 0],
      ['Unique Participants', summary?.total_unique_participants ?? 0],
      ['Registered Users', summary?.total_users_registered ?? 0],
      ['Total Teams Formed', summary?.total_teams ?? 0],
      ['Total Events', summary?.total_events ?? 0],
      ['Total Rounds Scheduled', summary?.total_rounds ?? 0],
      [],
      ['EVENT-WISE STATISTICS'],
    ];

    const headers = [
      'Event ID',
      'Event Name',
      'Type',
      'Max Team Size',
      'Participants Count',
      'Teams Count',
      'Rounds Count',
      'Assigned Admins',
    ];

    const rows = events.map((e) => [
      e.event_id,
      `"${e.event_name.replace(/"/g, '""')}"`,
      e.event_type,
      e.max_team_size || 1,
      e.participation_count,
      e.team_count,
      e.rounds_count,
      e.admin_count,
    ]);

    const allLines = [
      ...summaryRows.map((r) => r.join(',')),
      headers.join(','),
      ...rows.map((r) => r.join(',')),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + allLines.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sync26_superadmin_events_stats_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 font-inter">
      <AdminNav backTo="/superadmin/home"/>
      {/* ── KPI Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Total Participations */}
        <div className="aquatic-card p-5 rounded-2xl relative overflow-hidden group hover:border-cyan-400/50 transition-all shadow-[0_0_20px_rgba(0,240,255,0.06)]">
          <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-cyan-500/20 transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-1.5">
              <Users className="w-4 h-4 text-cyan-400" />
              PARTICIPATIONS
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-white font-outfit tracking-tight">
              {loading ? (
                <div className="h-9 w-20 bg-cyan-950 animate-pulse rounded" />
              ) : (
                summary?.total_participations?.toLocaleString() ?? 0
              )}
            </span>
            <span className="text-xs text-slate-400 font-mono">enrollments</span>
          </div>
          <div className="mt-3 pt-3 border-t border-cyan-500/15 flex items-center justify-between text-xs text-slate-400">
            <span>Tech: <strong className="text-cyan-300 font-mono">{summary?.tech_participations ?? 0}</strong></span>
            <span>Non-Tech: <strong className="text-purple-300 font-mono">{summary?.non_tech_participations ?? 0}</strong></span>
          </div>
        </div>

        {/* Card 2: Total Teams */}
        <div className="aquatic-card p-5 rounded-2xl relative overflow-hidden group hover:border-indigo-400/50 transition-all shadow-[0_0_20px_rgba(99,102,241,0.06)]">
          <div className="absolute top-0 right-0 w-28 h-28 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-indigo-500/20 transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-400" />
              TEAMS FORMED
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-white font-outfit tracking-tight">
              {loading ? (
                <div className="h-9 w-20 bg-indigo-950 animate-pulse rounded" />
              ) : (
                summary?.total_teams?.toLocaleString() ?? 0
              )}
            </span>
            <span className="text-xs text-slate-400 font-mono">teams registered</span>
          </div>
          <div className="mt-3 pt-3 border-t border-indigo-500/15 flex items-center justify-between text-xs text-slate-400">
            <span>Tech Teams: <strong className="text-indigo-300 font-mono">{summary?.tech_teams ?? 0}</strong></span>
            <span>Non-Tech: <strong className="text-purple-300 font-mono">{summary?.non_tech_teams ?? 0}</strong></span>
          </div>
        </div>

        {/* Card 3: Total Unique Users */}
        <div className="aquatic-card p-5 rounded-2xl relative overflow-hidden group hover:border-amber-400/50 transition-all shadow-[0_0_20px_rgba(245,158,11,0.06)]">
          <div className="absolute top-0 right-0 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-amber-500/20 transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
              <User className="w-4 h-4 text-amber-400" />
              Users
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-white font-outfit tracking-tight">
              {loading ? (
                <div className="h-9 w-20 bg-amber-950 animate-pulse rounded" />
              ) : (
                summary ? summary.total_unique_participants : 0
              )}
            </span>
            <span className="text-xs text-slate-400 font-mono">unique participants</span>
          </div>
          <div className="mt-3 pt-3 border-t border-amber-500/15 flex items-center justify-between text-xs text-slate-400">
            <span>Registered Users: <strong className="text-amber-300 font-mono">{summary?.total_users_registered ?? 0}</strong></span>
          </div>
        </div>
      </div>

      {/* ── Toolbar & Actions ── */}
      <div className="aquatic-card p-4 sm:p-5 rounded-2xl border border-cyan-500/25 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="text-xs font-outfit font-bold uppercase text-cyan-300 tracking-wider">
          EVENT-WISE STATISTICS ({events.length} EVENTS)
        </div>

        {/* Actions (Refresh, Export) */}
        <div className="flex items-center gap-2">
          <button
            onClick={loadStats}
            disabled={loading}
            className="btn-pill-outline px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 hover:text-white transition-all cursor-pointer disabled:opacity-50"
            title="Refresh Statistics"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
            <span>REFRESH</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={loading || events.length === 0}
            className="btn-pill-outline px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 hover:border-emerald-400 hover:text-emerald-300 transition-all cursor-pointer disabled:opacity-50"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>EXPORT CSV</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs font-mono flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadStats} className="underline hover:text-white">
            Retry
          </button>
        </div>
      )}

      {/* ── Search, Filter, Sort Controls ── */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search event name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-blue-950/70 border border-blue-500/30 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 transition-all"
            />
          </div>

          {/* Type Filter Buttons */}
          <div className="lg:col-span-4 flex items-center gap-1.5 bg-blue-950/70 p-1 rounded-xl border border-blue-500/30">
            <button
              onClick={() => setTypeFilter('all')}
              className={`flex-1 py-1.5 text-[11px] font-mono uppercase font-bold rounded-lg transition-all ${typeFilter === 'all'
                ? 'bg-blue-600/60 text-cyan-300 border border-cyan-400/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              All ({events.length})
            </button>
            <button
              onClick={() => setTypeFilter('Tech')}
              className={`flex-1 py-1.5 text-[11px] font-mono uppercase font-bold rounded-lg transition-all ${typeFilter === 'Tech'
                ? 'bg-cyan-600/60 text-cyan-200 border border-cyan-400/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              Tech ({summary?.tech_events_count ?? 0})
            </button>
            <button
              onClick={() => setTypeFilter('Non-Tech')}
              className={`flex-1 py-1.5 text-[11px] font-mono uppercase font-bold rounded-lg transition-all ${typeFilter === 'Non-Tech'
                ? 'bg-purple-600/60 text-purple-200 border border-purple-400/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              Non-Tech ({summary?.non_tech_events_count ?? 0})
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="lg:col-span-3 flex items-center gap-2">
            <div className="relative flex-1">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full appearance-none px-3 py-2.5 bg-blue-950/70 border border-blue-500/30 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer font-mono"
              >
                <option value="participants">Sort: Participation Count</option>
                <option value="teams">Sort: Team Count</option>
                <option value="rounds">Sort: Rounds Count</option>
                <option value="name">Sort: Event Name</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="p-2.5 bg-blue-950/70 border border-blue-500/30 rounded-xl text-cyan-400 hover:border-cyan-400 hover:text-white transition-all cursor-pointer"
              title={`Order: ${sortOrder.toUpperCase()}`}
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aquatic-card p-5 rounded-2xl animate-pulse flex items-center justify-between">
                <div className="h-6 w-48 bg-cyan-950 rounded" />
                <div className="h-6 w-24 bg-cyan-950 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Event Statistics Table / Cards */}
        {!loading && filteredEvents.length === 0 && (
          <div className="aquatic-card p-12 text-center rounded-2xl border border-cyan-500/20 text-slate-400 font-mono text-xs">
            No events found matching your criteria.
          </div>
        )}

        {!loading && filteredEvents.length > 0 && (
          <div className="space-y-4">
            {filteredEvents.map((ev) => {
              const percent = Math.round((ev.participation_count / maxParticipation) * 100);
              const isTech =
                (ev.event_type || '').toLowerCase().includes('tech') &&
                !(ev.event_type || '').toLowerCase().includes('non');

              return (
                <div
                  key={ev.event_id}
                  className="aquatic-card rounded-2xl border border-cyan-500/20 hover:border-cyan-400/50 transition-all overflow-hidden p-4 sm:p-5 space-y-3"
                >
                  {/* Header Row */}
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    {/* Left: Event Info & Type */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 ${isTech
                          ? 'bg-cyan-950 border border-cyan-400/40 text-cyan-300'
                          : 'bg-purple-950 border border-purple-400/40 text-purple-300'
                          }`}
                      >
                        #{ev.event_id}
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-2">
                          <h4 className="font-outfit font-extrabold text-white text-base sm:text-lg tracking-tight truncate">
                            {ev.event_name}
                          </h4>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase font-bold shrink-0 ${isTech
                              ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/40'
                              : 'bg-purple-950/80 text-purple-300 border border-purple-500/40'
                              }`}
                          >
                            {ev.event_type}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-3">
                          <span>Max Team Size: <strong className="text-slate-200">{ev.max_team_size || 1}</strong></span>
                          <span>•</span>
                          <span>Rounds: <strong className="text-amber-300">{ev.rounds_count}</strong></span>
                          <span>•</span>
                          <span>Admins: <strong className="text-blue-300">{ev.admin_count}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Big Numbers */}
                    <div className="flex items-center gap-4 sm:gap-6 w-full md:w-auto justify-between md:justify-end">
                      {/* Participants Count */}
                      <div className="text-right">
                        <div className="text-xl sm:text-2xl font-outfit font-extrabold text-cyan-300 flex items-center justify-end gap-1.5">
                          <Users className="w-4 h-4 text-cyan-400" />
                          <span>{ev.participation_count}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 uppercase">
                          Participants
                        </span>
                      </div>

                      {/* Team Count */}
                      <div className="text-right">
                        <div className="text-xl sm:text-2xl font-outfit font-extrabold text-indigo-300 flex items-center justify-end gap-1.5">
                          <Layers className="w-4 h-4 text-indigo-400" />
                          <span>{ev.team_count}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 uppercase">
                          Teams
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Participation Ratio Bar */}
                  <div>
                    <div className="w-full bg-blue-950/80 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-linear-to-r from-cyan-400 to-blue-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
