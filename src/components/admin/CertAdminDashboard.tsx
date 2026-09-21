import { useState, useEffect, useMemo } from 'react';
import type { FormEvent } from 'react';
import {
  Award,
  PlusCircle,
  FileText,
  Download,
  RefreshCw,
  Search,
  X,
  AlertCircle,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import {
  fetchEvents,
  insertWinner,
  fetchWinners,
  adminDownloadCertificate,
} from '../../services/certAdminApi';
import type {
  EventItem,
  WinnerItem,
  InsertWinnerPayload,
} from '../../services/certAdminApi';

interface CertAdminDashboardProps {
  token: string;
  onLogout?: () => void;
}

export default function CertAdminDashboard({ token, onLogout }: CertAdminDashboardProps) {
  // State for events & winners data
  const [eventsList, setEventsList] = useState<EventItem[]>([]);
  const [winnersList, setWinnersList] = useState<WinnerItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState<boolean>(true);
  const [loadingWinners, setLoadingWinners] = useState<boolean>(true);

  // Form State
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [cseaCode, setCseaCode] = useState<string>('');
  const [position, setPosition] = useState<string>('1');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Alert & Feedback State
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Table Filters State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterEventId, setFilterEventId] = useState<string>('ALL');

  // Certificate download state
  const [downloadingCert, setDownloadingCert] = useState<string>(''); // key: `${csea_code}-${event_name}`
  const [certError, setCertError] = useState<string>('');

  const checkAuthFailure = (err: any): boolean => {
    if (
      err?.status === 401 ||
      err?.status === 403 ||
      (typeof err?.message === 'string' &&
        (err.message.toLowerCase().includes('token') ||
          err.message.toLowerCase().includes('unauthorized') ||
          err.message.toLowerCase().includes('authentication') ||
          err.message.toLowerCase().includes('401')))
    ) {
      if (onLogout) {
        onLogout();
        return true;
      }
    }
    return false;
  };

  // Load Events & Winners on Mount
  useEffect(() => {
    if (!token || token.trim() === '' || token === 'undefined' || token === 'null') {
      onLogout?.();
      return;
    }
    loadEvents();
    loadWinners();
  }, [token]);

  const loadEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await fetchEvents();
      if (res.success && Array.isArray(res.data)) {
        setEventsList(res.data);
        if (res.data.length > 0 && !selectedEventId) {
          setSelectedEventId(String(res.data[0].event_id));
        }
      }
    } catch (err) {
    } finally {
      setLoadingEvents(false);
    }
  };

  const loadWinners = async () => {
    setLoadingWinners(true);
    try {
      const res = await fetchWinners(token);
      if (res.success && Array.isArray(res.data)) {
        setWinnersList(res.data);
      }
    } catch (err: any) {
      if (!checkAuthFailure(err)) {
        setErrorMessage(err.message || 'Failed to load winners verification list.');
      }
    } finally {
      setLoadingWinners(false);
    }
  };

  const handleInsertWinner = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    const formattedCode = cseaCode.trim().toUpperCase();

    if (!formattedCode) {
      setErrorMessage('Please enter a valid CSEA Code (e.g. CS1234).');
      return;
    }

    if (!/^[A-Z]{2}\d{4}$/.test(formattedCode)) {
      setErrorMessage('CSEA code must match format AA0000 (2 letters followed by 4 numbers, e.g., CS1234).');
      return;
    }

    if (!selectedEventId) {
      setErrorMessage('Please select an event.');
      return;
    }

    setSubmitting(true);

    try {
      const payload: InsertWinnerPayload = {
        csea_code: formattedCode,
        event_id: Number(selectedEventId),
        position: Number(position),
      };

      const res = await insertWinner(token, payload);
      if (res.success && res.data) {
        const winnerData = res.data;
        setSuccessMessage(
          `Winner recorded successfully! ${winnerData.full_name} (${winnerData.csea_code}) added as Position ${winnerData.position} for ${winnerData.event_name}.`
        );
        setCseaCode('');
        await loadWinners();
      }
    } catch (err: any) {
      if (!checkAuthFailure(err)) {
        setErrorMessage(err.message || 'Failed to insert winner. Please check input details.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered Winners for Table
  const filteredWinners = useMemo(() => {
    return winnersList.filter((w) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        (w.full_name && w.full_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (w.csea_code && w.csea_code.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (w.event_name && w.event_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (w.register_number && w.register_number.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (w.email && w.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (w.phone && w.phone.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesEvent = filterEventId === 'ALL' || w.event_name === filterEventId;

      return matchesSearch && matchesEvent;
    });
  }, [winnersList, searchQuery, filterEventId]);

  // Stats dynamically calculated from filteredWinners
  const stats = useMemo(() => {
    const total = filteredWinners.length;
    const pos1 = filteredWinners.filter((w) => Number(w.position) === 1).length;
    const pos2 = filteredWinners.filter((w) => Number(w.position) === 2).length;
    const pos3 = filteredWinners.filter((w) => Number(w.position) === 3).length;
    const uniqueEvents = new Set(filteredWinners.map((w) => w.event_name)).size;
    return { total, pos1, pos2, pos3, uniqueEvents };
  }, [filteredWinners]);

  const getPositionBadge = (pos: number | string) => {
    const num = Number(pos);
    if (num === 1) return <span className="pos-badge pos-1">🥇 1st Place</span>;
    if (num === 2) return <span className="pos-badge pos-2">🥈 2nd Place</span>;
    if (num === 3) return <span className="pos-badge pos-3">🥉 3rd Place</span>;
    return <span className="pos-badge pos-other">Position {pos}</span>;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  // Certificate Download
  const handleDownloadCertificate = async (winner: WinnerItem) => {
    const key = `${winner.csea_code}-${winner.event_name}`;
    setDownloadingCert(key);
    setCertError('');

    const matchedEvent = eventsList.find((ev) => ev.event_name === winner.event_name);
    if (!matchedEvent) {
      setCertError(`Could not resolve event ID for "${winner.event_name}". Refresh events and try again.`);
      setDownloadingCert('');
      return;
    }

    try {
      const blob = await adminDownloadCertificate(token, winner.csea_code, matchedEvent.event_id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificate_${winner.csea_code}_${winner.event_name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      if (!checkAuthFailure(err)) {
        setCertError(err.message || 'Failed to download certificate.');
      }
    } finally {
      setDownloadingCert('');
    }
  };

  // Export Helpers
  const buildExportRows = () => {
    return filteredWinners.map((w) => ({
      'Full Name': w.full_name ?? '',
      'CSEA Code': w.csea_code ?? '',
      'Roll No.': w.register_number ?? '',
      'Email': w.email ?? '',
      'Phone': w.phone ?? '',
      'Event': w.event_name ?? '',
      'Position': w.position ?? '',
      'Date Awarded': formatDate(w.awarded_at),
    }));
  };

  const exportCSV = () => {
    const rows = buildExportRows();
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const escape = (v: any) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [
      headers.map(escape).join(','),
      ...rows.map((r) => headers.map((h) => escape((r as any)[h])).join(',')),
    ].join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const label = filterEventId === 'ALL' ? 'All_Events' : filterEventId.replace(/\s+/g, '_');
    const a = document.createElement('a');
    a.href = url;
    a.download = `Winners_${label}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dashboard-container space-y-5 sm:space-y-6">
      {/* Stats Summary Cards */}
      <div className="stats-grid grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="stat-card p-3 sm:p-4 rounded-2xl flex items-center gap-3">
          <div className="stat-icon total-icon shrink-0">
            <Award className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" />
          </div>
          <div className="stat-info min-w-0">
            <span className="stat-value text-xl sm:text-2xl font-extrabold">{stats.total}</span>
            <span className="stat-label text-[10px] sm:text-xs block truncate">
              {filterEventId === 'ALL' ? 'Total Winners Recorded' : 'Winners (Filtered)'}
            </span>
          </div>
        </div>

        <div className="stat-card p-3 sm:p-4 rounded-2xl flex items-center gap-3">
          <div className="stat-icon gold-icon shrink-0"><span>🥇</span></div>
          <div className="stat-info min-w-0">
            <span className="stat-value text-xl sm:text-2xl font-extrabold">{stats.pos1}</span>
            <span className="stat-label text-[10px] sm:text-xs block truncate">1st Place Winners</span>
          </div>
        </div>

        <div className="stat-card p-3 sm:p-4 rounded-2xl flex items-center gap-3">
          <div className="stat-icon silver-icon shrink-0"><span>🥈</span></div>
          <div className="stat-info min-w-0">
            <span className="stat-value text-xl sm:text-2xl font-extrabold">{stats.pos2}</span>
            <span className="stat-label text-[10px] sm:text-xs block truncate">2nd Place Winners</span>
          </div>
        </div>

        <div className="stat-card p-3 sm:p-4 rounded-2xl flex items-center gap-3">
          <div className="stat-icon bronze-icon shrink-0"><span>🥉</span></div>
          <div className="stat-info min-w-0">
            <span className="stat-value text-xl sm:text-2xl font-extrabold">{stats.pos3}</span>
            <span className="stat-label text-[10px] sm:text-xs block truncate">3rd Place Winners</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left Column: Insert Winner Form */}
        <div className="card insert-winner-card lg:col-span-4 p-4 sm:p-6 rounded-2xl space-y-4">
          <div className="card-header mb-3 sm:mb-4">
            <div className="card-title-group flex items-center gap-2 text-cyan-400">
              <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <h3 className="text-base sm:text-lg font-bold text-white">Insert Winner Record</h3>
            </div>
            <span className="subtitle text-xs text-slate-400">Select event, CSEA code, &amp; award rank</span>
          </div>

          {successMessage && (
            <div className="alert alert-success text-xs p-3 rounded-xl flex items-start gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-cyan-400 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="alert alert-error text-xs p-3 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleInsertWinner} className="winner-form space-y-4">
            <div className="form-group space-y-1">
              <label htmlFor="event-select" className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80">Target Event</label>
              {loadingEvents ? (
                <div className="form-control-skeleton text-xs p-2.5 rounded-xl">Loading event catalog...</div>
              ) : eventsList.length === 0 ? (
                <div className="form-control-skeleton warning text-xs p-2.5 rounded-xl">No events found in database</div>
              ) : (
                <select
                  id="event-select"
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  required
                  className="w-full text-xs sm:text-sm bg-[#020d20] border border-cyan-500/30 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-cyan-400"
                >
                  {eventsList.map((ev) => (
                    <option key={ev.event_id} value={ev.event_id}>
                      {ev.event_name} (ID: {ev.event_id}) {ev.event_type ? `[${ev.event_type}]` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group space-y-1">
              <label htmlFor="csea-code" className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80">Participant CSEA Code</label>
              <input
                id="csea-code"
                type="text"
                value={cseaCode}
                onChange={(e) => setCseaCode(e.target.value.toUpperCase())}
                placeholder="e.g. CS1001"
                maxLength={6}
                required
                className="w-full text-xs sm:text-sm bg-[#020d20] border border-cyan-500/30 rounded-xl px-3 py-2.5 text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <span className="field-hint text-[11px] text-slate-400">Format: AA0000 (e.g. CS1001)</span>
            </div>

            <div className="form-group space-y-1">
              <label className="text-xs font-mono font-medium uppercase tracking-wider text-cyan-300/80">Winning Position</label>
              <div className="position-radio-group flex flex-col gap-2">
                <label className={`radio-pill ${position === '1' ? 'active pos-1-pill' : ''} text-xs p-2.5 rounded-xl cursor-pointer flex items-center gap-2 border border-cyan-500/20`}>
                  <input type="radio" name="position" value="1" checked={position === '1'} onChange={(e) => setPosition(e.target.value)} />
                  <span>🥇 1st Place (Rank 1)</span>
                </label>
                <label className={`radio-pill ${position === '2' ? 'active pos-2-pill' : ''} text-xs p-2.5 rounded-xl cursor-pointer flex items-center gap-2 border border-cyan-500/20`}>
                  <input type="radio" name="position" value="2" checked={position === '2'} onChange={(e) => setPosition(e.target.value)} />
                  <span>🥈 2nd Place (Rank 2)</span>
                </label>
                <label className={`radio-pill ${position === '3' ? 'active pos-3-pill' : ''} text-xs p-2.5 rounded-xl cursor-pointer flex items-center gap-2 border border-cyan-500/20`}>
                  <input type="radio" name="position" value="3" checked={position === '3'} onChange={(e) => setPosition(e.target.value)} />
                  <span>🥉 3rd Place (Rank 3)</span>
                </label>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3 rounded-xl font-bold tracking-wider text-xs uppercase flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.35)] transition-all" disabled={submitting || loadingEvents}>
              {submitting ? (
                <span className="spinner-container">
                  <Loader2 className="w-4 h-4 animate-spin" /> Recording Winner...
                </span>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  <span>Insert Winner Record</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Winners Table */}
        <div className="card winners-table-card lg:col-span-8 p-4 sm:p-6 rounded-2xl space-y-4">
          <div className="card-header table-header flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">Winners Records</h3>
              <p className="subtitle text-xs text-slate-400">
                {filterEventId === 'ALL'
                  ? 'All events — showing all recorded winners'
                  : `Filtered by: ${filterEventId}`}
              </p>
            </div>
            <div className="table-header-actions flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                className="btn-secondary flex-1 sm:flex-none justify-center px-3 py-1.5 text-xs font-semibold rounded-full"
                onClick={exportCSV}
                disabled={filteredWinners.length === 0}
                title={`Export ${filterEventId === 'ALL' ? 'all' : filterEventId} winners as CSV`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                className="btn-secondary flex-1 sm:flex-none justify-center px-3 py-1.5 text-xs font-semibold rounded-full"
                onClick={loadWinners}
                disabled={loadingWinners}
                title="Refresh winners list"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingWinners ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {certError && (
            <div className="alert alert-error text-xs p-3 rounded-xl flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{certError}</span>
              </div>
              <button type="button" onClick={() => setCertError('')}>
                <X className="w-4 h-4 text-rose-400" />
              </button>
            </div>
          )}

          {/* Table Toolbar & Search */}
          <div className="table-toolbar flex flex-col sm:flex-row gap-3 w-full">
            <div className="search-input-wrapper flex-1 w-full relative min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, CSEA code, roll no, email, or event..."
                className="w-full pl-9 pr-8 py-2 text-xs bg-[#020d20] border border-cyan-500/30 rounded-full text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              {searchQuery && (
                <button type="button" className="btn-clear-search absolute right-2.5 top-1.5 text-slate-400 hover:text-white" onClick={() => setSearchQuery('')}>
                  &times;
                </button>
              )}
            </div>

            <div className="event-filter-wrapper w-full sm:w-auto min-w-[160px]">
              <select
                value={filterEventId}
                onChange={(e) => setFilterEventId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#020d20] border border-cyan-500/30 rounded-full text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="ALL">All Events ({winnersList.length})</option>
                {Array.from(new Set(winnersList.map((w) => w.event_name))).map((eventName) => (
                  <option key={eventName} value={eventName}>
                    {eventName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table Body */}
          <div className="table-responsive w-full overflow-x-auto">
            {loadingWinners ? (
              <div className="table-loading-state py-8 text-center text-xs text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mx-auto mb-2" />
                <p>Fetching inserted winners from database...</p>
              </div>
            ) : filteredWinners.length === 0 ? (
              <div className="table-empty-state py-8 text-center text-xs text-slate-400">
                <FileText className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white">No Winners Found</h4>
                <p className="mt-1">
                  {searchQuery || filterEventId !== 'ALL'
                    ? 'No records match your active search filter.'
                    : 'No winners have been recorded yet. Use the form to insert a winner.'}
                </p>
              </div>
            ) : (
              <table className="winners-table w-full text-left">
                <thead>
                  <tr>
                    <th>Participant Name</th>
                    <th>CSEA Code</th>
                    <th>Roll No.</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Event</th>
                    <th>Position</th>
                    <th>Date Awarded</th>
                    <th>Certificate</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWinners.map((winner, idx) => {
                    const certKey = `${winner.csea_code}-${winner.event_name}`;
                    const isDownloading = downloadingCert === certKey;
                    return (
                      <tr key={`${winner.csea_code}-${winner.event_name}-${idx}`}>
                        <td data-label="Name">
                          <div className="participant-info">
                            <span className="participant-name">{winner.full_name}</span>
                          </div>
                        </td>
                        <td data-label="CSEA Code">
                          <code className="csea-code-badge">{winner.csea_code}</code>
                        </td>
                        <td data-label="Roll No.">
                          <span className="roll-no">{winner.register_number ?? '—'}</span>
                        </td>
                        <td data-label="Email">
                          <span className="email-cell truncate max-w-[150px] inline-block" title={winner.email ?? ''}>
                            {winner.email ? (
                              <a href={`mailto:${winner.email}`} style={{ color: 'inherit', textDecoration: 'underline dotted' }}>
                                {winner.email}
                              </a>
                            ) : '—'}
                          </span>
                        </td>
                        <td data-label="Phone">
                          <span className="phone-cell">{winner.phone ?? '—'}</span>
                        </td>
                        <td data-label="Event">
                          <span className="event-tag">{winner.event_name}</span>
                        </td>
                        <td data-label="Position">{getPositionBadge(winner.position)}</td>
                        <td data-label="Date Awarded" className="date-cell">{formatDate(winner.awarded_at)}</td>
                        <td data-label="Certificate">
                          <button
                            type="button"
                            className="btn-cert-download text-xs"
                            disabled={isDownloading || loadingEvents}
                            onClick={() => handleDownloadCertificate(winner)}
                            title={`Download certificate for ${winner.full_name}`}
                          >
                            {isDownloading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                            <span>{isDownloading ? 'Downloading…' : 'Download'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
