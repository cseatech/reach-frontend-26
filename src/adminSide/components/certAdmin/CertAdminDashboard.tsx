import { useState, useEffect, useMemo } from "react";
import type { FormEvent } from "react";
import {
  Award,
  UserPlus,
  Calendar,
  FileText,
  Download,
  RefreshCw,
  Search,
  X,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Shield,
  Filter,
  ArrowRight,
} from "lucide-react";
import {
  fetchEvents,
  insertWinner,
  fetchWinners,
  adminDownloadCertificate,
} from "../../services/certAdminApi";
import type {
  EventItem,
  WinnerItem,
  InsertWinnerPayload,
} from "../../services/certAdminApi";

interface CertAdminDashboardProps {
  token: string;
  onLogout?: () => void;
}

export default function CertAdminDashboard({
  token,
  onLogout,
}: CertAdminDashboardProps) {
  // Data state
  const [eventsList, setEventsList] = useState<EventItem[]>([]);
  const [winnersList, setWinnersList] = useState<WinnerItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState<boolean>(true);
  const [loadingWinners, setLoadingWinners] = useState<boolean>(true);

  // Tab state: 'insert' is first by default
  const [activeTab, setActiveTab] = useState<"insert" | "records">("insert");

  // Insert Winner Form State
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [cseaCode, setCseaCode] = useState<string>("");
  const [position, setPosition] = useState<string>("1");
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Notifications (matching AdminEventView alert format)
  const [actionMessage, setActionMessage] = useState<{
    type: "success" | "error";
    text: string;
    targetEventName?: string;
  } | null>(null);

  // Records Tab: Event Filter & Search
  const [selectedFilterEventName, setSelectedFilterEventName] =
    useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [positionFilter, setPositionFilter] = useState<string>("ALL");

  // Certificate Download State
  const [downloadingCert, setDownloadingCert] = useState<string>("");

  // Auto-dismiss alert after 6 seconds
  useEffect(() => {
    if (!actionMessage) return;
    const t = setTimeout(() => setActionMessage(null), 6000);
    return () => clearTimeout(t);
  }, [actionMessage]);

  const checkAuthFailure = (err: any): boolean => {
    if (
      err?.status === 401 ||
      err?.status === 403 ||
      (typeof err?.message === "string" &&
        (err.message.toLowerCase().includes("token") ||
          err.message.toLowerCase().includes("unauthorized") ||
          err.message.toLowerCase().includes("authentication") ||
          err.message.toLowerCase().includes("401")))
    ) {
      onLogout?.();
      return true;
    }
    return false;
  };

  // Load Data on Mount
  useEffect(() => {
    if (
      !token ||
      token.trim() === "" ||
      token === "undefined" ||
      token === "null"
    ) {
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
    } catch (err: any) {
      if (!checkAuthFailure(err)) {
        setActionMessage({
          type: "error",
          text: err.message || "Failed to load event catalog.",
        });
      }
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
        setActionMessage({
          type: "error",
          text: err.message || "Failed to fetch registered winners.",
        });
      }
    } finally {
      setLoadingWinners(false);
    }
  };

  // Insert Winner Handler
  const handleInsertWinner = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setActionMessage(null);

    const formattedCode = cseaCode.trim().toUpperCase();

    if (!formattedCode) {
      setActionMessage({
        type: "error",
        text: "Please enter a valid CSEA Code (e.g. CS1001).",
      });
      return;
    }

    if (!/^[A-Z]{2}\d{4}$/.test(formattedCode)) {
      setActionMessage({
        type: "error",
        text: "CSEA code must match format AA0000 (2 letters followed by 4 numbers, e.g. CS1001).",
      });
      return;
    }

    if (!selectedEventId) {
      setActionMessage({
        type: "error",
        text: "Please select a target event.",
      });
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
        setActionMessage({
          type: "success",
          text: `Winner recorded successfully! ${winnerData.full_name} (${winnerData.csea_code}) assigned Rank ${winnerData.position} for "${winnerData.event_name}".`,
          targetEventName: winnerData.event_name,
        });
        setCseaCode("");
        await loadWinners();
      }
    } catch (err: any) {
      if (!checkAuthFailure(err)) {
        setActionMessage({
          type: "error",
          text:
            err.message ||
            "Failed to record winner. Please check input details.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Winner count map per event name
  const winnersCountByEvent = useMemo(() => {
    const counts: Record<string, number> = {};
    winnersList.forEach((w) => {
      counts[w.event_name] = (counts[w.event_name] || 0) + 1;
    });
    return counts;
  }, [winnersList]);

  // Filtered Winners for Table
  const filteredWinners = useMemo(() => {
    return winnersList.filter((w) => {
      // Event filter
      const matchesEvent =
        selectedFilterEventName === "ALL" ||
        w.event_name === selectedFilterEventName;

      // Position filter
      const matchesPosition =
        positionFilter === "ALL" || String(w.position) === positionFilter;

      // Search query
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === "" ||
        (w.full_name && w.full_name.toLowerCase().includes(q)) ||
        (w.csea_code && w.csea_code.toLowerCase().includes(q)) ||
        (w.event_name && w.event_name.toLowerCase().includes(q)) ||
        (w.register_number && w.register_number.toLowerCase().includes(q)) ||
        (w.email && w.email.toLowerCase().includes(q)) ||
        (w.phone && w.phone.toLowerCase().includes(q));

      return matchesEvent && matchesPosition && matchesSearch;
    });
  }, [winnersList, selectedFilterEventName, positionFilter, searchQuery]);

  // Certificate Download
  const handleDownloadCertificate = async (winner: WinnerItem) => {
    const key = `${winner.csea_code}-${winner.event_name}`;
    setDownloadingCert(key);

    const matchedEvent = eventsList.find(
      (ev) => ev.event_name === winner.event_name,
    );
    if (!matchedEvent) {
      setActionMessage({
        type: "error",
        text: `Could not resolve event ID for "${winner.event_name}". Refresh events and try again.`,
      });
      setDownloadingCert("");
      return;
    }

    try {
      const blob = await adminDownloadCertificate(
        token,
        winner.csea_code,
        matchedEvent.event_id,
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Certificate_${winner.csea_code}_${winner.event_name.replace(/\s+/g, "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      if (!checkAuthFailure(err)) {
        setActionMessage({
          type: "error",
          text: err.message || "Failed to download certificate PDF.",
        });
      }
    } finally {
      setDownloadingCert("");
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  // CSV Export
  const exportCSV = () => {
    if (filteredWinners.length === 0) return;
    const rows = filteredWinners.map((w) => ({
      "Full Name": w.full_name ?? "",
      "CSEA Code": w.csea_code ?? "",
      "Roll No.": w.register_number ?? "",
      Email: w.email ?? "",
      Phone: w.phone ?? "",
      Event: w.event_name ?? "",
      Position: w.position ?? "",
      "Date Awarded": formatDate(w.awarded_at),
    }));

    const headers = Object.keys(rows[0]);
    const escape = (v: any) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [
      headers.map(escape).join(","),
      ...rows.map((r) => headers.map((h) => escape((r as any)[h])).join(",")),
    ].join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const label =
      selectedFilterEventName === "ALL"
        ? "All_Events"
        : selectedFilterEventName.replace(/\s+/g, "_");
    const a = document.createElement("a");
    a.href = url;
    a.download = `Winners_${label}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const selectedEventObj = useMemo(
    () =>
      eventsList.find((ev) => String(ev.event_id) === String(selectedEventId)),
    [eventsList, selectedEventId],
  );

  return (
    <div className="space-y-6 sm:space-y-8 font-inter">
      {/* Top Header matching AdminEventView */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-cyan-500/30">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-xs font-mono font-semibold shadow-[0_0_15px_rgba(0,240,255,0.2)] mb-2">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>CERTIFICATE CONTROL DASHBOARD</span>
          </div>
          <h2 className="font-outfit text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
            WINNERS &amp; CERTIFICATE MANAGEMENT
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1.5 font-normal">
            Record event winners, manage rank assignments &amp; generate
            official certificates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => {
              loadEvents();
              loadWinners();
            }}
            disabled={loadingEvents || loadingWinners}
            className="btn-pill-outline px-4 py-2.5 rounded-full text-xs font-bold font-outfit uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:shadow-[0_0_20px_rgba(0,240,255,0.35)]"
            title="Refresh database records"
          >
            <RefreshCw
              className={`w-4 h-4 text-cyan-400 ${
                loadingEvents || loadingWinners ? "animate-spin" : ""
              }`}
            />
            <span>REFRESH</span>
          </button>
        </div>
      </div>

      {/* Action Notification Alert matching AdminEventView */}
      {actionMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] transition-all ${
            actionMessage.type === "success"
              ? "bg-emerald-950/90 border-emerald-400 text-emerald-300"
              : "bg-rose-950/90 border-rose-400 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            {actionMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            )}
            <span className="font-semibold">{actionMessage.text}</span>
            {actionMessage.targetEventName && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFilterEventName(actionMessage.targetEventName!);
                  setActiveTab("records");
                  setActionMessage(null);
                }}
                className="ml-2 font-bold text-cyan-300 hover:text-white inline-flex items-center gap-1 cursor-pointer bg-cyan-500/20 px-2 py-0.5 rounded border border-cyan-400/40"
              >
                <span>View in Records</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className="font-bold opacity-80 hover:opacity-100 ml-3 text-xs uppercase cursor-pointer"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Tabs Navigation Bar (Tab 1: INSERT WINNERS, Tab 2: WINNER RECORDS) */}
      <div className="flex items-center gap-2 p-1.5 bg-[#03152d]/90 rounded-2xl border border-cyan-500/40 w-full sm:w-auto shadow-[0_0_20px_rgba(0,10,30,0.5)]">
        <button
          onClick={() => setActiveTab("insert")}
          className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs sm:text-sm font-outfit uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "insert"
              ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(0,240,255,0.45)] font-extrabold"
              : "text-cyan-100 hover:text-white hover:bg-cyan-500/15 font-bold"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>INSERT NEW WINNER</span>
        </button>
        <button
          onClick={() => setActiveTab("records")}
          className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs sm:text-sm font-outfit uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "records"
              ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(0,240,255,0.45)] font-extrabold"
              : "text-cyan-100 hover:text-white hover:bg-cyan-500/15 font-bold"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>WINNER RECORDS ({winnersList.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: INSERT NEW WINNER (Active by default, First Tab)                   */}
      {/* ========================================================================= */}
      {activeTab === "insert" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Main Form Card (Left / 7 cols) */}
          <div className="lg:col-span-7">
            <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6 relative overflow-hidden shadow-[0_10px_35px_rgba(0,10,30,0.6)]">
              {/* Accent top glow */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" />

              <div className="border-b border-cyan-500/20 pb-4">
                <h3 className="font-outfit text-xl sm:text-2xl font-extrabold text-white uppercase">
                  RECORD EVENT WINNER
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Select the target event, enter participant CSEA code, and
                  assign the awarded rank.
                </p>
              </div>

              <form onSubmit={handleInsertWinner} className="space-y-5">
                {/* 1. Target Event */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="event-select"
                    className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 block"
                  >
                    Target Event
                  </label>
                  {loadingEvents ? (
                    <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-xs text-slate-300 flex items-center gap-2 font-mono">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                      <span>Loading event catalog...</span>
                    </div>
                  ) : eventsList.length === 0 ? (
                    <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 font-mono">
                      No events found in the database.
                    </div>
                  ) : (
                    <select
                      id="event-select"
                      value={selectedEventId}
                      onChange={(e) => setSelectedEventId(e.target.value)}
                      required
                      className="w-full text-xs sm:text-sm bg-[#020b18] border border-cyan-500/40 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all font-inter cursor-pointer"
                    >
                      {eventsList.map((ev) => (
                        <option key={ev.event_id} value={ev.event_id}>
                          {ev.event_name} (ID: {ev.event_id}){" "}
                          {ev.event_type ? `[${ev.event_type}]` : ""}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* 2. CSEA Code */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="csea-code"
                    className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 block"
                  >
                    Participant CSEA Code
                  </label>
                  <div className="relative">
                    <input
                      id="csea-code"
                      type="text"
                      value={cseaCode}
                      onChange={(e) =>
                        setCseaCode(e.target.value.toUpperCase())
                      }
                      placeholder="e.g. CS1001"
                      maxLength={6}
                      required
                      className="w-full pl-4 pr-16 py-3 bg-[#020b18] border border-cyan-500/40 rounded-xl text-xs sm:text-sm font-mono text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all"
                    />
                  </div>
                </div>

                {/* 3. Winning Position (Rank) */}
                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 block">
                    Awarded Position
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {/* Rank 1 */}
                    <label
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                        position === "1"
                          ? "border-amber-400 bg-amber-500/15 shadow-[0_0_15px_rgba(245,158,11,0.25)] text-white"
                          : "bg-[#020b18] border-cyan-500/25 text-slate-300 hover:border-amber-400/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="position"
                        value="1"
                        checked={position === "1"}
                        onChange={(e) => setPosition(e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex flex-col items-center w-full">
                        <div className="font-outfit font-bold text-xs uppercase text-amber-300">
                          1st Place
                        </div>
                      </div>
                    </label>

                    {/* Rank 2 */}
                    <label
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                        position === "2"
                          ? "border-slate-300 bg-slate-300/15 shadow-[0_0_15px_rgba(203,213,225,0.2)] text-white"
                          : "bg-[#020b18] border-cyan-500/25 text-slate-300 hover:border-slate-300/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="position"
                        value="2"
                        checked={position === "2"}
                        onChange={(e) => setPosition(e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex flex-col items-center w-full">
                        <div className="font-outfit font-bold text-xs uppercase text-slate-200">
                          2nd Place
                        </div>
                      </div>
                    </label>

                    {/* Rank 3 */}
                    <label
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                        position === "3"
                          ? "border-orange-400 bg-orange-500/15 shadow-[0_0_15px_rgba(249,115,22,0.25)] text-white"
                          : "bg-[#020b18] border-cyan-500/25 text-slate-300 hover:border-orange-400/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="position"
                        value="3"
                        checked={position === "3"}
                        onChange={(e) => setPosition(e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex flex-col items-center w-full">
                        <div className="font-outfit font-bold text-xs uppercase text-orange-300">
                          3rd Place
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || loadingEvents}
                  className="btn-pill-outline w-full py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-outfit font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                      <span>Recording Winner to Database...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 text-cyan-300" />
                      <span>INSERT WINNER RECORD</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column / Live Event Context (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Target Event Summary Card */}
            <div className="aquatic-card rounded-3xl p-6 sm:p-7 border border-cyan-500/30 space-y-4 shadow-[0_10px_35px_rgba(0,10,30,0.6)]">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                  SELECTED EVENT SPECS
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.15)]">
                  ID: {selectedEventId || "—"}
                </span>
              </div>

              {selectedEventObj ? (
                <div className="space-y-3 font-mono text-xs">
                  <div>
                    <span className="text-slate-300 text-xs uppercase block font-semibold">
                      Event Name
                    </span>
                    <h4 className="font-outfit text-xl font-extrabold text-white uppercase mt-0.5">
                      {selectedEventObj.event_name}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/30">
                      <span className="text-slate-300 text-xs block">
                        Category
                      </span>
                      <span className="text-cyan-300 font-bold uppercase text-xs">
                        {selectedEventObj.event_type || "General"}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/30">
                      <span className="text-slate-300 text-xs block">
                        Max Team Size
                      </span>
                      <span className="text-cyan-300 font-bold text-xs">
                        {selectedEventObj.max_team_size || 1} Member(s)
                      </span>
                    </div>
                  </div>

                  {selectedEventObj.description && (
                    <div className="pt-2 text-slate-300 text-xs leading-relaxed font-sans">
                      {selectedEventObj.description}
                    </div>
                  )}

                  <div className="pt-3 border-t border-cyan-500/20">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFilterEventName(selectedEventObj.event_name);
                        setActiveTab("records");
                      }}
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-outfit font-bold uppercase flex items-center justify-center gap-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-300 hover:text-white transition-all cursor-pointer shadow-[0_0_12px_rgba(0,240,255,0.15)]"
                    >
                      <Award className="w-3.5 h-3.5 text-cyan-400" />
                      <span>
                        View "{selectedEventObj.event_name}" Records (
                        {winnersCountByEvent[selectedEventObj.event_name] || 0})
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-slate-300 font-mono text-xs">
                  Select an event from the form to view details.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: WINNER RECORDS (With Event-Wise Filtering, No Stats Anywhere)       */}
      {/* ========================================================================= */}
      {activeTab === "records" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Left Column: Event-Wise Filtering Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-outfit text-sm font-extrabold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <span>FILTER BY EVENT ({eventsList.length})</span>
              </h3>
              {selectedFilterEventName !== "ALL" && (
                <button
                  onClick={() => setSelectedFilterEventName("ALL")}
                  className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-white border border-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.15)] transition-all cursor-pointer"
                >
                  SHOW ALL
                </button>
              )}
            </div>

            {loadingEvents ? (
              <div className="py-8 text-center text-cyan-400 font-mono text-xs">
                Loading Events...
              </div>
            ) : eventsList.length === 0 ? (
              <div className="aquatic-card p-6 rounded-2xl text-center text-slate-300 font-mono text-xs">
                No events found.
              </div>
            ) : (
              <>
                {/* Mobile Dropdown */}
                <div className="lg:hidden">
                  <select
                    value={selectedFilterEventName}
                    onChange={(e) => setSelectedFilterEventName(e.target.value)}
                    className="w-full px-4 py-3 bg-[#03162f] border border-cyan-500/40 rounded-2xl text-sm font-outfit font-bold text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">
                      All Events ({winnersList.length} Winners)
                    </option>
                    {eventsList.map((ev) => (
                      <option key={ev.event_id} value={ev.event_name}>
                        {ev.event_name} (
                        {winnersCountByEvent[ev.event_name] || 0} Winners)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Desktop Card List */}
                <div className="hidden lg:block space-y-2.5 max-h-[750px] overflow-y-auto custom-scrollbar pr-1">
                  {/* All Events Card */}
                  <div
                    onClick={() => setSelectedFilterEventName("ALL")}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedFilterEventName === "ALL"
                        ? "bg-gradient-to-r from-cyan-950/95 via-[#041d3b] to-cyan-950/95 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.35)]"
                        : "bg-[#03162f]/90 border-cyan-500/30 hover:border-cyan-400/60 hover:bg-[#052044]"
                    }`}
                  >
                    <div>
                      <h4 className="font-outfit font-extrabold text-white text-sm uppercase tracking-wide">
                        All Events
                      </h4>
                      <span className="text-xs font-mono text-slate-300 block mt-0.5">
                        Entire symposium record
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                      {winnersList.length} Winners
                    </span>
                  </div>

                  {/* Individual Event Cards */}
                  {eventsList.map((ev) => {
                    const isSelected =
                      selectedFilterEventName === ev.event_name;
                    const count = winnersCountByEvent[ev.event_name] || 0;
                    return (
                      <div
                        key={ev.event_id}
                        onClick={() =>
                          setSelectedFilterEventName(ev.event_name)
                        }
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? "bg-gradient-to-r from-cyan-950/95 via-[#041d3b] to-cyan-950/95 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.35)]"
                            : "bg-[#03162f]/90 border-cyan-500/30 hover:border-cyan-400/60 hover:bg-[#052044]"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[11px] font-mono text-cyan-300 uppercase font-bold">
                              {ev.event_type || "Event"}
                            </span>
                            <span className="text-slate-400 text-xs">•</span>
                            <span className="text-[11px] font-mono text-slate-300 font-medium">
                              ID: {ev.event_id}
                            </span>
                          </div>
                          <h4 className="font-outfit font-extrabold text-white text-base truncate">
                            {ev.event_name}
                          </h4>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold shrink-0 ${
                            count > 0
                              ? "bg-amber-500/20 border border-amber-400/60 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                              : "bg-cyan-950/80 border border-cyan-500/30 text-slate-400"
                          }`}
                        >
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Right Column: Records Table & Controls (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="aquatic-card rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6 shadow-[0_10px_35px_rgba(0,10,30,0.6)]">
              {/* Header with Active Filter & Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-cyan-500/20 pb-4 gap-4">
                <div>
                  <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                    WINNERS ROSTER
                  </span>
                  <h3 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white uppercase mt-0.5">
                    {selectedFilterEventName === "ALL"
                      ? "ALL WINNERS RECORDS"
                      : selectedFilterEventName}
                  </h3>
                  <span className="inline-block font-mono text-xs text-slate-300 mt-1">
                    Showing {filteredWinners.length} of {winnersList.length}{" "}
                    recorded winner(s)
                  </span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={exportCSV}
                    disabled={filteredWinners.length === 0}
                    className="px-4 py-2.5 rounded-2xl text-xs font-outfit font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 hover:border-cyan-400 text-cyan-300 hover:text-white shadow-[0_0_15px_rgba(0,240,255,0.2)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                    title="Export currently filtered winners to CSV"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>EXPORT CSV ({filteredWinners.length})</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="bg-[#03162f]/90 p-4 rounded-2xl border border-cyan-500/30 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-outfit font-extrabold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>SEARCH &amp; FILTER WINNERS</span>
                  </span>
                  {(searchQuery || positionFilter !== "ALL") && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setPositionFilter("ALL");
                      }}
                      className="text-xs font-mono text-cyan-300 hover:text-white underline cursor-pointer"
                    >
                      CLEAR FILTERS
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  {/* Search Input */}
                  <div className="sm:col-span-8 relative min-w-0">
                    <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search participant name, CSEA code, roll no, email..."
                      className="w-full pl-9 pr-8 py-2.5 bg-[#020b18] border border-cyan-500/40 rounded-xl text-xs font-mono text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:shadow-[0_0_15px_rgba(0,240,255,0.2)] min-w-0"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2.5 top-2.5 text-slate-300 hover:text-white text-sm"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Rank / Position Filter */}
                  <div className="sm:col-span-4">
                    <select
                      value={positionFilter}
                      onChange={(e) => setPositionFilter(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#020b18] border border-cyan-500/40 rounded-xl text-xs font-mono text-cyan-200 focus:border-cyan-400 focus:outline-none cursor-pointer"
                    >
                      <option value="ALL">All Ranks (1, 2, 3)</option>
                      <option value="1">1st Place Only</option>
                      <option value="2">2nd Place Only</option>
                      <option value="3">3rd Place Only</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Records Table */}
              <div className="overflow-x-auto max-h-[750px] overflow-y-auto custom-scrollbar rounded-2xl border border-cyan-500/30 bg-[#020d20]/90 shadow-[0_10px_30px_rgba(0,10,30,0.5)]">
                {loadingWinners ? (
                  <div className="py-16 text-center text-xs text-slate-300 font-mono space-y-2">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
                    <p>Fetching winner records from database...</p>
                  </div>
                ) : filteredWinners.length === 0 ? (
                  <div className="py-16 text-center text-xs text-slate-300 font-mono space-y-2">
                    <FileText className="w-8 h-8 text-slate-400 mx-auto opacity-70" />
                    <h4 className="text-sm font-bold text-white font-outfit uppercase">
                      No Records Found
                    </h4>
                    <p>
                      {searchQuery ||
                      positionFilter !== "ALL" ||
                      selectedFilterEventName !== "ALL"
                        ? "No records match your active search and filter criteria."
                        : 'No winners have been recorded yet. Use the "Insert New Winner" tab to add one.'}
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-[#03152d] text-cyan-300 text-xs uppercase tracking-wider border-b border-cyan-500/30 font-bold sticky top-0 z-10">
                      <tr>
                        <th className="py-3.5 px-4">Rank</th>
                        <th className="py-3.5 px-4">Participant</th>
                        <th className="py-3.5 px-4">CSEA Code</th>
                        <th className="py-3.5 px-4">Roll No</th>
                        <th className="py-3.5 px-4">Event</th>
                        <th className="py-3.5 px-4">Awarded</th>
                        <th className="py-3.5 px-4 text-center">Certificate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cyan-500/15">
                      {filteredWinners.map((winner, idx) => {
                        const certKey = `${winner.csea_code}-${winner.event_name}`;
                        const isDownloading = downloadingCert === certKey;
                        const pos = Number(winner.position);

                        return (
                          <tr
                            key={`${winner.csea_code}-${winner.event_name}-${idx}`}
                            className="hover:bg-cyan-900/30 transition-colors"
                          >
                            {/* Rank Badge */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {pos === 1 ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-400/60 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]">
                                  1st Place
                                </span>
                              ) : pos === 2 ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-300/20 border border-slate-300/60 text-slate-100 shadow-[0_0_12px_rgba(203,213,225,0.2)]">
                                  2nd Place
                                </span>
                              ) : pos === 3 ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-500/20 border border-orange-400/60 text-orange-300 shadow-[0_0_12px_rgba(249,115,22,0.25)]">
                                  3rd Place
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 border border-cyan-400/50 text-cyan-300">
                                  Rank {pos}
                                </span>
                              )}
                            </td>

                            {/* Participant Name & Contact */}
                            <td className="py-3.5 px-4 min-w-[170px]">
                              <div className="font-outfit font-extrabold text-white text-sm">
                                {winner.full_name}
                              </div>
                              <div className="text-xs text-slate-300 mt-0.5">
                                {winner.email || winner.phone || "—"}
                              </div>
                            </td>

                            {/* CSEA Code */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 font-bold text-xs shadow-[0_0_8px_rgba(0,240,255,0.15)]">
                                {winner.csea_code}
                              </span>
                            </td>

                            {/* Roll No */}
                            <td className="py-3.5 px-4 whitespace-nowrap text-slate-200 font-semibold text-xs">
                              {winner.register_number || "—"}
                            </td>

                            {/* Event */}
                            <td className="py-3.5 px-4 min-w-[140px]">
                              <span className="text-white font-outfit font-bold text-xs block">
                                {winner.event_name}
                              </span>
                            </td>

                            {/* Awarded Date */}
                            <td className="py-3.5 px-4 whitespace-nowrap text-slate-300 text-xs">
                              {formatDate(winner.awarded_at)}
                            </td>

                            {/* Certificate Download Action */}
                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadCertificate(winner)
                                }
                                disabled={isDownloading || loadingEvents}
                                className="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/50 hover:border-cyan-400 text-cyan-300 hover:text-white transition-all cursor-pointer font-outfit text-xs font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-50 shadow-[0_0_12px_rgba(0,240,255,0.15)]"
                                title={`Download certificate for ${winner.full_name}`}
                              >
                                {isDownloading ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                                    <span>Generating...</span>
                                  </>
                                ) : (
                                  <>
                                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                                    <span>Download</span>
                                  </>
                                )}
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
      )}
    </div>
  );
}
