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
  BarChart3,
  Calendar,
  Zap,
  Shield,
} from 'lucide-react';
import {
  fetchSuperAdminStats,
} from '../../services/eventsApi';
import type {
  SuperAdminStatsResponse,
} from '../../services/eventsApi';
import AdminNav from '../components/eventAdmin/AdminNav';

export const SuperAdminStatsPage: React.FC = () => {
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
  const demographics = statsData?.demographics;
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
      ['REGISTERED USER GENDER DISTRIBUTION'],
      ...(demographics?.gender_distribution ?? []).map(({ gender, count }) => [
        gender,
        count,
      ]),
      [],
      ['TOP 5 DEPARTMENTS'],
      ...(demographics?.top_departments ?? []).map(({ department, count }) => [
        department,
        count,
      ]),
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

  const totalParticipations = summary?.total_participations ?? 0;
  const techPartPercent = totalParticipations > 0
    ? Math.round(((summary?.tech_participations ?? 0) / totalParticipations) * 100)
    : 0;
  const nonTechPartPercent = totalParticipations > 0 ? 100 - techPartPercent : 0;
  const totalTeams = summary?.total_teams ?? 0;
  const techTeamsPercent = totalTeams > 0
    ? Math.round(((summary?.tech_teams ?? 0) / totalTeams) * 100)
    : 0;
  const nonTechTeamsPercent = totalTeams > 0 ? 100 - techTeamsPercent : 0;
  const totalRegisteredUsers = summary?.total_users_registered ?? 0;
  const activeUserPercent = totalRegisteredUsers > 0
    ? Math.min(100, Math.round(((summary?.total_unique_participants ?? 0) / totalRegisteredUsers) * 100))
    : 0;

  const eventColorThemes = [
    {
      border: 'border-l-cyan-400 hover:border-cyan-400',
      idBox: 'bg-cyan-950/60 border-cyan-400 text-cyan-300',
      bar: 'bg-cyan-400',
      percent: 'text-cyan-300',
    },
    {
      border: 'border-l-emerald-400 hover:border-emerald-400',
      idBox: 'bg-emerald-950/60 border-emerald-400 text-emerald-300',
      bar: 'bg-emerald-400',
      percent: 'text-emerald-300',
    },
    {
      border: 'border-l-amber-400 hover:border-amber-400',
      idBox: 'bg-amber-950/60 border-amber-400 text-amber-300',
      bar: 'bg-amber-400',
      percent: 'text-amber-300',
    },
    {
      border: 'border-l-violet-400 hover:border-violet-400',
      idBox: 'bg-violet-950/60 border-violet-400 text-violet-300',
      bar: 'bg-violet-400',
      percent: 'text-violet-300',
    },
    {
      border: 'border-l-fuchsia-400 hover:border-fuchsia-400',
      idBox: 'bg-fuchsia-950/60 border-fuchsia-400 text-fuchsia-300',
      bar: 'bg-fuchsia-400',
      percent: 'text-fuchsia-300',
    },
    {
      border: 'border-l-sky-400 hover:border-sky-400',
      idBox: 'bg-sky-950/60 border-sky-400 text-sky-300',
      bar: 'bg-sky-400',
      percent: 'text-sky-300',
    },
    {
      border: 'border-l-orange-400 hover:border-orange-400',
      idBox: 'bg-orange-950/60 border-orange-400 text-orange-300',
      bar: 'bg-orange-400',
      percent: 'text-orange-300',
    },
    {
      border: 'border-l-teal-400 hover:border-teal-400',
      idBox: 'bg-teal-950/60 border-teal-400 text-teal-300',
      bar: 'bg-teal-400',
      percent: 'text-teal-300',
    },
  ] as const;

  return (
    <div className="flex-1 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-admin flex flex-col space-y-8">
      <AdminNav backTo="/superadmin/home"/>
      {/* ── KPI Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Total Participations */}
        <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-t-2 border-t-cyan-400 p-5 hover:border-cyan-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-admin uppercase tracking-wider text-cyan-300 font-bold flex items-center gap-2">
              <span className="p-1.5 bg-cyan-950/60 border border-cyan-500/40 text-cyan-400">
                <Users className="w-4 h-4" />
              </span>
              PARTICIPATIONS
            </span>
            <span className="px-2 py-0.5 text-[10px] font-admin font-bold bg-cyan-950/50 border border-cyan-500/40 text-cyan-300">
              {techPartPercent}% TECH
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-cyan-300 font-admin tracking-tight">
              {loading ? (
                <div className="h-9 w-20 bg-cyan-950 animate-pulse" />
              ) : (
                summary?.total_participations?.toLocaleString() ?? 0
              )}
            </span>
            <span className="text-xs text-sky-300/80 font-admin">enrollments</span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-[#262626] flex overflow-hidden">
            <div className="h-1.5 bg-cyan-400 transition-all duration-500" style={{ width: `${techPartPercent}%` }} />
            <div className="h-1.5 bg-fuchsia-400 transition-all duration-500" style={{ width: `${nonTechPartPercent}%` }} />
          </div>
          <div className="mt-3 pt-3 border-t border-cyan-500/20 flex items-center justify-between text-xs text-neutral-400">
            <span>Tech: <strong className="text-cyan-300 font-admin">{summary?.tech_participations ?? 0}</strong></span>
            <span>Non-Tech: <strong className="text-fuchsia-300 font-admin">{summary?.non_tech_participations ?? 0}</strong></span>
          </div>
        </div>

        {/* Card 2: Total Teams */}
        <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-t-2 border-t-violet-400 p-5 hover:border-violet-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-admin uppercase tracking-wider text-violet-300 font-bold flex items-center gap-2">
              <span className="p-1.5 bg-violet-950/60 border border-violet-500/40 text-violet-400">
                <Layers className="w-4 h-4" />
              </span>
              TEAMS FORMED
            </span>
            <span className="px-2 py-0.5 text-[10px] font-admin font-bold bg-violet-950/50 border border-violet-500/40 text-violet-300">
              {techTeamsPercent}% TECH
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-violet-300 font-admin tracking-tight">
              {loading ? (
                <div className="h-9 w-20 bg-violet-950 animate-pulse" />
              ) : (
                summary?.total_teams?.toLocaleString() ?? 0
              )}
            </span>
            <span className="text-xs text-indigo-300/80 font-admin">teams registered</span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-[#262626] flex overflow-hidden">
            <div className="h-1.5 bg-indigo-400 transition-all duration-500" style={{ width: `${techTeamsPercent}%` }} />
            <div className="h-1.5 bg-pink-400 transition-all duration-500" style={{ width: `${nonTechTeamsPercent}%` }} />
          </div>
          <div className="mt-3 pt-3 border-t border-violet-500/20 flex items-center justify-between text-xs text-neutral-400">
            <span>Tech Teams: <strong className="text-indigo-300 font-admin">{summary?.tech_teams ?? 0}</strong></span>
            <span>Non-Tech: <strong className="text-pink-300 font-admin">{summary?.non_tech_teams ?? 0}</strong></span>
          </div>
        </div>

        {/* Card 3: Total Unique Users */}
        <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-t-2 border-t-emerald-400 p-5 hover:border-emerald-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-admin uppercase tracking-wider text-emerald-300 font-bold flex items-center gap-2">
              <span className="p-1.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-400">
                <User className="w-4 h-4" />
              </span>
              Individuals
            </span>
            <span className="px-2 py-0.5 text-[10px] font-admin font-bold bg-emerald-950/50 border border-emerald-500/40 text-emerald-300">
              {activeUserPercent}% ACTIVE
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-emerald-300 font-admin tracking-tight">
              {loading ? (
                <div className="h-9 w-20 bg-emerald-950 animate-pulse" />
              ) : (
                summary ? summary.total_unique_participants : 0
              )}
            </span>
            <span className="text-xs text-teal-300/80 font-admin">unique participants</span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-amber-950/50 overflow-hidden">
            <div className="h-1.5 bg-emerald-400 transition-all duration-500" style={{ width: `${activeUserPercent}%` }} />
          </div>
          <div className="mt-3 pt-3 border-t border-emerald-500/20 flex items-center justify-between text-xs text-neutral-400">
            <span>Registered Users: <strong className="text-amber-300 font-admin">{summary?.total_users_registered ?? 0}</strong></span>
            <span>Active: <strong className="text-emerald-300 font-admin">{activeUserPercent}%</strong></span>
          </div>
        </div>
      </div>

      {/* ── Colorful Overview Strip ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-l-4 border-l-sky-400 px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-admin uppercase tracking-wider text-sky-300 block">TOTAL EVENTS</span>
            <span className="text-xl font-admin font-extrabold text-white">{summary?.total_events ?? events.length}</span>
          </div>
          <Calendar className="w-5 h-5 text-sky-400" />
        </div>
        <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-l-4 border-l-cyan-400 px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-admin uppercase tracking-wider text-cyan-300 block">TECH EVENTS</span>
            <span className="text-xl font-admin font-extrabold text-cyan-300">{summary?.tech_events_count ?? 0}</span>
          </div>
          <Zap className="w-5 h-5 text-cyan-400" />
        </div>
        <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-l-4 border-l-fuchsia-400 px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-admin uppercase tracking-wider text-fuchsia-300 block">NON-TECH EVENTS</span>
            <span className="text-xl font-admin font-extrabold text-fuchsia-300">{summary?.non_tech_events_count ?? 0}</span>
          </div>
          <BarChart3 className="w-5 h-5 text-fuchsia-400" />
        </div>
        <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-l-4 border-l-amber-400 px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-admin uppercase tracking-wider text-amber-300 block">TOTAL ROUNDS</span>
            <span className="text-xl font-admin font-extrabold text-amber-300">{summary?.total_rounds ?? 0}</span>
          </div>
          <Shield className="w-5 h-5 text-amber-400" />
        </div>
      </div>

      {/* ── Registered User Demographics ── */}
      <section className="space-y-3" aria-labelledby="demographics-heading">
        <h2
          id="demographics-heading"
          className="text-xs font-admin font-bold uppercase tracking-wider text-amber-300"
        >
          REGISTERED USER DEMOGRAPHICS
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-t-2 border-t-cyan-400 p-5 space-y-3">
            <h3 className="text-xs font-admin font-bold uppercase tracking-wider text-cyan-300">
              GENDER DISTRIBUTION
            </h3>
            {loading ? (
              <p className="text-xs font-admin text-neutral-400">Loading demographics...</p>
            ) : demographics?.gender_distribution?.length ? (
              <div className="space-y-2">
                {demographics.gender_distribution.map(({ gender, count }) => {
                  const percent = totalRegisteredUsers > 0
                    ? Math.round((count / totalRegisteredUsers) * 100)
                    : 0;
                  return (
                    <div key={gender} className="space-y-1">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-admin text-neutral-200">{gender}</span>
                        <span className="font-admin text-cyan-300">
                          {count.toLocaleString()} ({percent}%)
                        </span>
                      </div>
                      <div
                        className="h-1.5 bg-[#262626]"
                        role="progressbar"
                        aria-label={`${gender} registered users`}
                        aria-valuemin={0}
                        aria-valuemax={totalRegisteredUsers}
                        aria-valuenow={count}
                      >
                        <div
                          className="h-full bg-cyan-400"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs font-admin text-neutral-400">No registered user data.</p>
            )}
          </div>

          <div className="bg-[#1c1c1c] border border-[#2e2e2e] border-t-2 border-t-violet-400 p-5 space-y-3">
            <h3 className="text-xs font-admin font-bold uppercase tracking-wider text-violet-300">
              TOP 5 DEPARTMENTS
            </h3>
            {loading ? (
              <p className="text-xs font-admin text-neutral-400">Loading demographics...</p>
            ) : demographics?.top_departments?.length ? (
              <ol className="space-y-2">
                {demographics.top_departments.map(({ department, count }, index) => (
                  <li
                    key={department}
                    className="flex items-center justify-between gap-3 border-b border-[#262626] pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="min-w-0 text-xs font-admin text-neutral-200">
                      <span className="mr-2 text-violet-300">{index + 1}.</span>
                      {department}
                    </span>
                    <span className="shrink-0 text-xs font-admin font-bold text-violet-300">
                      {count.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs font-admin text-neutral-400">No registered user data.</p>
            )}
          </div>
        </div>
      </section>

      {/* ── Toolbar & Actions ── */}
      <div className="bg-[#1c1c1c] p-4 sm:p-5 border border-[#2e2e2e] border-l-4 border-l-amber-400 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="text-xs font-admin font-bold uppercase text-amber-300 tracking-wider flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-amber-400" />
          <span>EVENT-WISE STATISTICS ({events.length} EVENTS)</span>
        </div>

        {/* Actions (Refresh, Export) */}
        <div className="flex items-center gap-2">
          <button
            onClick={loadStats}
            disabled={loading}
            className="min-h-11 bg-sky-950/40 hover:bg-sky-500 border border-sky-500/50 hover:border-sky-400 text-sky-300 hover:text-black px-3.5 py-2 text-xs font-admin font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer disabled:bg-[#1c1c1c] disabled:border-[#262626] disabled:text-neutral-600 disabled:cursor-not-allowed"
            title="Refresh Statistics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>REFRESH</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={loading || events.length === 0}
            className="min-h-11 bg-emerald-400 hover:bg-emerald-300 border border-emerald-300 text-black px-3.5 py-2 text-xs font-admin font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT CSV</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-950/30 border border-red-500/50 border-l-4 border-l-red-500 text-red-200 text-xs font-admin flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadStats} className="underline text-red-300 hover:text-white cursor-pointer">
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
              className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0a] border border-[#404040] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>

          {/* Type Filter Buttons */}
          <div className="lg:col-span-4 flex items-center gap-1 bg-[#1c1c1c] p-1 border border-[#333333]">
            <button
              onClick={() => setTypeFilter('all')}
              className={`flex-1 min-h-9 py-1.5 text-[11px] font-admin uppercase font-bold tracking-wider transition-colors cursor-pointer ${typeFilter === 'all'
                ? 'bg-amber-400 text-black border border-amber-300'
                : 'text-amber-300/80 border border-[#111111] hover:text-amber-200 hover:bg-amber-950/30'
                }`}
            >
              All ({events.length})
            </button>
            <button
              onClick={() => setTypeFilter('Tech')}
              className={`flex-1 min-h-9 py-1.5 text-[11px] font-admin uppercase font-bold tracking-wider transition-colors cursor-pointer ${typeFilter === 'Tech'
                ? 'bg-cyan-400 text-black border border-cyan-300'
                : 'text-cyan-300/80 border border-[#111111] hover:text-cyan-200 hover:bg-cyan-950/30'
                }`}
            >
              Tech ({summary?.tech_events_count ?? 0})
            </button>
            <button
              onClick={() => setTypeFilter('Non-Tech')}
              className={`flex-1 min-h-9 py-1.5 text-[11px] font-admin uppercase font-bold tracking-wider transition-colors cursor-pointer ${typeFilter === 'Non-Tech'
                ? 'bg-fuchsia-400 text-black border border-fuchsia-300'
                : 'text-fuchsia-300/80 border border-[#111111] hover:text-fuchsia-200 hover:bg-fuchsia-950/30'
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
                className="w-full appearance-none px-3 py-2.5 bg-[#0a0a0a] border border-violet-500/40 text-xs text-violet-100 focus:outline-none focus:border-violet-400 cursor-pointer font-admin"
              >
                <option value="participants">Sort: Participation Count</option>
                <option value="teams">Sort: Team Count</option>
                <option value="rounds">Sort: Rounds Count</option>
                <option value="name">Sort: Event Name</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-violet-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="min-h-11 min-w-11 inline-flex items-center justify-center p-2.5 bg-violet-950/40 border border-violet-500/50 text-violet-300 hover:bg-violet-500 hover:border-violet-400 hover:text-white transition-colors cursor-pointer"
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
              <div key={n} className="bg-[#1c1c1c] border border-[#262626] p-5 animate-pulse flex items-center justify-between">
                <div className="h-6 w-48 bg-[#262626]" />
                <div className="h-6 w-24 bg-[#262626]" />
              </div>
            ))}
          </div>
        )}

        {/* Event Statistics Table / Cards */}
        {!loading && filteredEvents.length === 0 && (
          <div className="bg-[#1c1c1c] p-12 text-center border border-[#2e2e2e] text-neutral-400 font-admin text-xs">
            No events found matching your criteria.
          </div>
        )}

        {!loading && filteredEvents.length > 0 && (
          <div className="space-y-4">
            {filteredEvents.map((ev, idx) => {
              const percent = Math.round((ev.participation_count / (summary?.total_participations|| 1) ) * 100);
              const isTech =
                (ev.event_type || '').toLowerCase().includes('tech') &&
                !(ev.event_type || '').toLowerCase().includes('non');
              const theme = eventColorThemes[idx % eventColorThemes.length];

              return (
                <div
                  key={ev.event_id}
                  className={`bg-[#1c1c1c] border border-[#2e2e2e] border-l-4 ${theme.border} transition-colors overflow-hidden p-4 sm:p-5 space-y-3`}
                >
                  {/* Header Row */}
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    {/* Left: Event Info & Type */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 flex items-center justify-center font-admin font-bold text-sm shrink-0 border ${theme.idBox}`}
                      >
                        #{idx + 1}
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-2">
                          <h4 className="font-admin font-extrabold text-white text-base sm:text-lg tracking-tight truncate">
                            {ev.event_name}
                          </h4>
                          <span
                            className={`text-[10px] font-admin px-2 py-0.5 uppercase font-bold shrink-0 border ${isTech
                              ? 'bg-cyan-400 text-black border-cyan-300'
                              : 'bg-fuchsia-950/70 text-fuchsia-300 border-fuchsia-500/50'
                              }`}
                          >
                            {ev.event_type}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 font-admin mt-0.5 flex flex-wrap items-center gap-3">
                          <span>Max Team Size: <strong className="text-sky-300">{ev.max_team_size || 1}</strong></span>
                          <span>•</span>
                          <span>Rounds: <strong className="text-amber-300">{ev.rounds_count}</strong></span>
                          <span>•</span>
                          <span>Admins: <strong className="text-emerald-300">{ev.admin_count}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Big Numbers */}
                    <div className="flex items-center gap-4 sm:gap-6 w-full md:w-auto justify-between md:justify-end">
                      {/* Participants Count */}
                      <div className="text-right">
                        <div className="text-xl sm:text-2xl font-admin font-extrabold text-cyan-300 flex items-center justify-end gap-1.5">
                          <Users className="w-4 h-4 text-cyan-400" />
                          <span>{ev.participation_count}</span>
                        </div>
                        <span className="text-[11px] font-admin text-cyan-400/70 uppercase">
                          Participants
                        </span>
                      </div>

                      {/* Team Count */}
                      <div className="text-right">
                        <div className="text-xl sm:text-2xl font-admin font-extrabold text-violet-300 flex items-center justify-end gap-1.5">
                          <Layers className="w-4 h-4 text-violet-400" />
                          <span>{ev.team_count}</span>
                        </div>
                        <span className="text-[11px] font-admin text-violet-400/70 uppercase">
                          Teams
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Participation Ratio Bar */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-[#262626] h-2 overflow-hidden">
                      <div
                        className={`${theme.bar} h-2 transition-all duration-500`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    {/* <span className={`text-[10px] font-admin font-bold w-9 text-right ${theme.percent}`}>
                      {percent}%
                    </span> */}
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
