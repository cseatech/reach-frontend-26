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

  // Notifications (matching AdminEventPage alert format)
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
    <div className="space-y-6 sm:space-y-8 font-admin">
      {/* Top Header matching AdminEventPage */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#262626]">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-950/30 border border-amber-500/40 text-amber-200 text-xs font-admin font-semibold mb-2">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>CERTIFICATE CONTROL DASHBOARD</span>
          </div>
          <h2 className="font-admin text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight">
            WINNERS &amp; CERTIFICATE MANAGEMENT
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1.5 font-normal">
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
            className="min-h-11 bg-black hover:bg-white border border-[#404040] hover:border-white text-neutral-200 hover:text-black px-4 py-2.5 text-xs font-bold font-admin uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:bg-black disabled:border-[#262626] disabled:text-neutral-600 disabled:cursor-not-allowed transition-colors"
            title="Refresh database records"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                loadingEvents || loadingWinners ? "animate-spin" : ""
              }`}
            />
            <span>REFRESH</span>
          </button>
        </div>
      </div>

      {/* Action Notification Alert matching AdminEventPage */}
      {actionMessage && (
        <div
          className={`p-4 border text-xs font-admin flex items-center justify-between transition-colors ${
            actionMessage.type === "success"
              ? "bg-black border-white border-l-4 border-l-white text-white"
              : "bg-red-950/30 border-red-500/50 border-l-4 border-l-red-500 text-red-200"
          }`}
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            {actionMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-white" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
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
                className="ml-2 font-bold bg-amber-400 hover:bg-amber-300 text-black inline-flex items-center gap-1 cursor-pointer px-2 py-0.5 border border-amber-300 transition-colors"
              >
                <span>View in Records</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className={`font-bold ml-3 text-xs uppercase cursor-pointer ${
              actionMessage.type === "success"
                ? "text-neutral-300 hover:text-white"
                : "text-red-300 hover:text-white"
            }`}
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Tabs Navigation Bar (Tab 1: INSERT WINNERS, Tab 2: WINNER RECORDS) */}
      <div className="flex items-center gap-2 p-1.5 bg-black border border-amber-500/30 w-full sm:w-auto">
        <button
          onClick={() => setActiveTab("insert")}
          className={`flex-1 sm:flex-none min-h-11 px-5 py-2.5 text-xs sm:text-sm font-admin uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "insert"
              ? "bg-amber-400 text-black font-extrabold border border-amber-300"
              : "text-amber-200/80 hover:text-amber-100 hover:bg-amber-950/30 font-bold border border-[#111111]"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>INSERT NEW WINNER</span>
        </button>
        <button
          onClick={() => setActiveTab("records")}
          className={`flex-1 sm:flex-none min-h-11 px-5 py-2.5 text-xs sm:text-sm font-admin uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "records"
              ? "bg-amber-400 text-black font-extrabold border border-amber-300"
              : "text-amber-200/80 hover:text-amber-100 hover:bg-amber-950/30 font-bold border border-[#111111]"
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
            <div className="bg-black p-6 sm:p-8 border border-[#2e2e2e] border-t-2 border-t-amber-400 space-y-6 relative overflow-hidden">
              <div className="border-b border-[#262626] pb-4">
                <h3 className="font-admin text-xl sm:text-2xl font-extrabold text-white uppercase">
                  RECORD EVENT WINNER
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Select the target event, enter participant CSEA code, and
                  assign the awarded rank.
                </p>
              </div>

              <form onSubmit={handleInsertWinner} className="space-y-5">
                {/* 1. Target Event */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="event-select"
                    className="text-xs font-admin font-bold uppercase tracking-wider text-neutral-200 block"
                  >
                    Target Event
                  </label>
                  {loadingEvents ? (
                    <div className="p-3 bg-black border border-[#333333] text-xs text-neutral-300 flex items-center gap-2 font-admin">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                      <span>Loading event catalog...</span>
                    </div>
                  ) : eventsList.length === 0 ? (
                    <div className="p-3 bg-red-950/30 border border-red-500/50 text-xs text-red-200 font-admin">
                      No events found in the database.
                    </div>
                  ) : (
                    <select
                      id="event-select"
                      value={selectedEventId}
                      onChange={(e) => setSelectedEventId(e.target.value)}
                      required
                      className="w-full text-xs sm:text-sm bg-[#0a0a0a] border border-[#404040] px-4 py-3 text-white focus:outline-none focus:border-white transition-colors font-admin cursor-pointer"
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
                    className="text-xs font-admin font-bold uppercase tracking-wider text-neutral-200 block"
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
                      className="w-full pl-4 pr-16 py-3 bg-[#0a0a0a] border border-[#404040] text-xs sm:text-sm font-admin text-white placeholder:text-neutral-500 focus:outline-none focus:border-white transition-colors"
                    />
                  </div>
                </div>

                {/* 3. Winning Position (Rank) */}
                <div className="space-y-2">
                  <label className="text-xs font-admin font-bold uppercase tracking-wider text-neutral-200 block">
                    Awarded Position
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {/* Rank 1 */}
                    <label
                      className={`p-3 border cursor-pointer transition-colors flex items-center gap-3 ${
                        position === "1"
                          ? "border-amber-300 bg-amber-400 text-black"
                          : "bg-[#0a0a0a] border-[#333333] text-amber-200/70 hover:border-amber-400/60 hover:text-amber-200"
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
                        <div className="font-admin font-bold text-xs uppercase">
                          1st Place
                        </div>
                      </div>
                    </label>

                    {/* Rank 2 */}
                    <label
                      className={`p-3 border cursor-pointer transition-colors flex items-center gap-3 ${
                        position === "2"
                          ? "border-amber-400 bg-amber-500/30 text-amber-100"
                          : "bg-[#0a0a0a] border-[#333333] text-amber-200/70 hover:border-amber-400/60 hover:text-amber-200"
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
                        <div className="font-admin font-bold text-xs uppercase">
                          2nd Place
                        </div>
                      </div>
                    </label>

                    {/* Rank 3 */}
                    <label
                      className={`p-3 border cursor-pointer transition-colors flex items-center gap-3 ${
                        position === "3"
                          ? "border-amber-500 bg-amber-950/60 text-amber-300"
                          : "bg-[#0a0a0a] border-[#333333] text-amber-200/70 hover:border-amber-400/60 hover:text-amber-200"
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
                        <div className="font-admin font-bold text-xs uppercase">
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
                  className="w-full min-h-11 py-3.5 px-6 bg-amber-400 hover:bg-amber-300 border border-amber-300 text-black text-xs sm:text-sm font-admin font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:bg-neutral-800 disabled:border-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Recording Winner to Database...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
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
            <div className="bg-black p-6 sm:p-7 border border-[#2e2e2e] space-y-4">
              <div className="flex items-center justify-between border-b border-[#262626] pb-3">
                <span className="text-[10px] font-admin text-neutral-400 uppercase tracking-widest block font-bold">
                  SELECTED EVENT SPECS
                </span>
                <span className="px-2.5 py-1 text-xs font-admin font-bold bg-black border border-[#404040] text-neutral-200">
                  ID: {selectedEventId || "—"}
                </span>
              </div>

              {selectedEventObj ? (
                <div className="space-y-3 font-admin text-xs">
                  <div>
                    <span className="text-neutral-400 text-xs uppercase block font-semibold">
                      Event Name
                    </span>
                    <h4 className="font-admin text-xl font-extrabold text-white uppercase mt-0.5">
                      {selectedEventObj.event_name}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="p-3 bg-black border border-[#2e2e2e]">
                      <span className="text-neutral-400 text-xs block">
                        Category
                      </span>
                      <span className="text-white font-bold uppercase text-xs">
                        {selectedEventObj.event_type || "General"}
                      </span>
                    </div>
                    <div className="p-3 bg-black border border-[#2e2e2e]">
                      <span className="text-neutral-400 text-xs block">
                        Max Team Size
                      </span>
                      <span className="text-white font-bold text-xs">
                        {selectedEventObj.max_team_size || 1} Member(s)
                      </span>
                    </div>
                  </div>

                  {selectedEventObj.description && (
                    <div className="pt-2 text-neutral-300 text-xs leading-relaxed font-sans">
                      {selectedEventObj.description}
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#262626]">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFilterEventName(selectedEventObj.event_name);
                        setActiveTab("records");
                      }}
                      className="w-full min-h-11 py-2.5 px-4 text-xs font-admin font-bold uppercase tracking-wider flex items-center justify-center gap-2 bg-amber-950/30 hover:bg-amber-400 border border-amber-500/40 hover:border-amber-300 text-amber-200 hover:text-black transition-colors cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>
                        View "{selectedEventObj.event_name}" Records (
                        {winnersCountByEvent[selectedEventObj.event_name] || 0})
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-neutral-400 font-admin text-xs">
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
              <h3 className="font-admin text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-neutral-300" />
                <span>FILTER BY EVENT ({eventsList.length})</span>
              </h3>
              {selectedFilterEventName !== "ALL" && (
                <button
                  onClick={() => setSelectedFilterEventName("ALL")}
                  className="px-3 py-1 text-xs font-admin font-bold bg-black hover:bg-white text-neutral-200 hover:text-black border border-[#404040] hover:border-white transition-colors cursor-pointer"
                >
                  SHOW ALL
                </button>
              )}
            </div>

            {loadingEvents ? (
              <div className="py-8 text-center text-neutral-400 font-admin text-xs">
                Loading Events...
              </div>
            ) : eventsList.length === 0 ? (
              <div className="bg-black border border-[#2e2e2e] p-6 text-center text-neutral-400 font-admin text-xs">
                No events found.
              </div>
            ) : (
              <>
                {/* Mobile Dropdown */}
                <div className="lg:hidden">
                  <select
                    value={selectedFilterEventName}
                    onChange={(e) => setSelectedFilterEventName(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#404040] text-sm font-admin font-bold text-white focus:border-white focus:outline-none cursor-pointer"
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
                <div className="hidden lg:block space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
                  {/* All Events Card */}
                  <div
                    onClick={() => setSelectedFilterEventName("ALL")}
                    className={`p-4 border transition-colors cursor-pointer flex items-center justify-between ${
                      selectedFilterEventName === "ALL"
                        ? "bg-amber-950/20 border-amber-400"
                        : "bg-black border-[#262626] hover:border-amber-500/50 hover:bg-black"
                    }`}
                  >
                    <div>
                      <h4 className="font-admin font-extrabold text-white text-sm uppercase tracking-wide">
                        All Events
                      </h4>
                      <span className="text-xs font-admin text-neutral-400 block mt-0.5">
                        Entire symposium record
                      </span>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-admin font-bold bg-amber-400 border border-amber-300 text-black">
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
                        className={`p-4 border transition-colors cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? "bg-amber-950/20 border-amber-400"
                            : "bg-black border-[#262626] hover:border-amber-500/50 hover:bg-black"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[11px] font-admin text-neutral-300 uppercase font-bold">
                              {ev.event_type || "Event"}
                            </span>
                            <span className="text-neutral-600 text-xs">•</span>
                            <span className="text-[11px] font-admin text-neutral-400 font-medium">
                              ID: {ev.event_id}
                            </span>
                          </div>
                          <h4 className="font-admin font-extrabold text-white text-base truncate">
                            {ev.event_name}
                          </h4>
                        </div>
                        <span
                          className={`px-2.5 py-1 text-xs font-admin font-bold shrink-0 border ${
                            count > 0
                              ? "bg-amber-400 border-amber-300 text-black"
                              : "bg-black border-[#333333] text-neutral-400"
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
            <div className="bg-black p-6 sm:p-8 border border-[#2e2e2e] space-y-6">
              {/* Header with Active Filter & Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#262626] pb-4 gap-4">
                <div>
                  <span className="text-xs font-admin text-neutral-400 uppercase tracking-widest block font-bold">
                    WINNERS ROSTER
                  </span>
                  <h3 className="font-admin text-2xl sm:text-3xl font-extrabold text-white uppercase mt-0.5">
                    {selectedFilterEventName === "ALL"
                      ? "ALL WINNERS RECORDS"
                      : selectedFilterEventName}
                  </h3>
                  <span className="inline-block font-admin text-xs text-neutral-400 mt-1">
                    Showing {filteredWinners.length} of {winnersList.length}{" "}
                    recorded winner(s)
                  </span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={exportCSV}
                    disabled={filteredWinners.length === 0}
                    className="min-h-11 px-4 py-2.5 text-xs font-admin font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 bg-black hover:bg-white border border-[#404040] hover:border-white text-neutral-200 hover:text-black disabled:bg-black disabled:border-[#262626] disabled:text-neutral-600 disabled:cursor-not-allowed whitespace-nowrap"
                    title="Export currently filtered winners to CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>EXPORT CSV ({filteredWinners.length})</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="bg-black p-4 border border-[#2e2e2e] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-admin font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="w-4 h-4 text-neutral-300 shrink-0" />
                    <span>SEARCH &amp; FILTER WINNERS</span>
                  </span>
                  {(searchQuery || positionFilter !== "ALL") && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setPositionFilter("ALL");
                      }}
                      className="text-xs font-admin text-neutral-300 hover:text-white underline cursor-pointer"
                    >
                      CLEAR FILTERS
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  {/* Search Input */}
                  <div className="sm:col-span-8 relative min-w-0">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search participant name, CSEA code, roll no, email..."
                      className="w-full pl-9 pr-10 py-2.5 bg-[#0a0a0a] border border-[#404040] text-xs font-admin text-white placeholder:text-neutral-500 focus:border-white focus:outline-none min-w-0"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-2.5 text-red-400 hover:text-red-300 text-sm cursor-pointer"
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
                      className="w-full px-3 py-2.5 bg-[#0a0a0a] border border-[#404040] text-xs font-admin text-neutral-100 focus:border-white focus:outline-none cursor-pointer"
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
              <div className="overflow-x-auto max-h-[750px] overflow-y-auto border border-[#2e2e2e] bg-[#0a0a0a]">
                {loadingWinners ? (
                  <div className="py-16 text-center text-xs text-neutral-400 font-admin space-y-2">
                    <Loader2 className="w-6 h-6 animate-spin text-white mx-auto" />
                    <p>Fetching winner records from database...</p>
                  </div>
                ) : filteredWinners.length === 0 ? (
                  <div className="py-16 text-center text-xs text-neutral-400 font-admin space-y-2">
                    <FileText className="w-8 h-8 text-neutral-500 mx-auto" />
                    <h4 className="text-sm font-bold text-white font-admin uppercase">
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
                  <table className="w-full text-left text-xs font-admin">
                    <thead className="bg-black text-neutral-200 text-xs uppercase tracking-wider border-b border-[#333333] font-bold sticky top-0 z-10">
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
                    <tbody className="divide-y divide-[#262626]">
                      {filteredWinners.map((winner, idx) => {
                        const certKey = `${winner.csea_code}-${winner.event_name}`;
                        const isDownloading = downloadingCert === certKey;
                        const pos = Number(winner.position);

                        return (
                          <tr
                            key={`${winner.csea_code}-${winner.event_name}-${idx}`}
                            className="hover:bg-black transition-colors"
                          >
                            {/* Rank Badge */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {pos === 1 ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-amber-400 border border-amber-300 text-black">
                                  1st Place
                                </span>
                              ) : pos === 2 ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-amber-500/25 border border-amber-400/70 text-amber-200">
                                  2nd Place
                                </span>
                              ) : pos === 3 ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-amber-950/60 border border-amber-500/50 text-amber-300">
                                  3rd Place
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-amber-950/30 border border-amber-700/50 text-amber-300">
                                  Rank {pos}
                                </span>
                              )}
                            </td>

                            {/* Participant Name & Contact */}
                            <td className="py-3.5 px-4 min-w-[170px]">
                              <div className="font-admin font-extrabold text-white text-sm">
                                {winner.full_name}
                              </div>
                              <div className="text-xs text-neutral-400 mt-0.5">
                                {winner.email || winner.phone || "—"}
                              </div>
                            </td>

                            {/* CSEA Code */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="px-2.5 py-1 bg-black border border-[#404040] text-neutral-100 font-bold text-xs">
                                {winner.csea_code}
                              </span>
                            </td>

                            {/* Roll No */}
                            <td className="py-3.5 px-4 whitespace-nowrap text-neutral-200 font-semibold text-xs">
                              {winner.register_number || "—"}
                            </td>

                            {/* Event */}
                            <td className="py-3.5 px-4 min-w-[140px]">
                              <span className="text-white font-admin font-bold text-xs block">
                                {winner.event_name}
                              </span>
                            </td>

                            {/* Awarded Date */}
                            <td className="py-3.5 px-4 whitespace-nowrap text-neutral-400 text-xs">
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
                                className="min-h-11 px-3.5 py-1.5 bg-black hover:bg-white border border-[#404040] hover:border-white text-neutral-200 hover:text-black transition-colors cursor-pointer font-admin text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 disabled:bg-black disabled:border-[#262626] disabled:text-neutral-600 disabled:cursor-not-allowed"
                                title={`Download certificate for ${winner.full_name}`}
                              >
                                {isDownloading ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Generating...</span>
                                  </>
                                ) : (
                                  <>
                                    <Download className="w-3.5 h-3.5" />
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
