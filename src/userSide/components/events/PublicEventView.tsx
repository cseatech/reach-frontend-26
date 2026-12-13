import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Sparkles,
  Trophy,
  Users,
  LogIn,
  Calendar,
  MapPin,
  Clock,
  Phone,
  ChevronDown,
} from "lucide-react";
import { fetchAllEvents } from "../../../services/eventsApi";
import type { EventItem } from "../../../services/eventsApi";
import { EventImage } from "./EventImage";
import ScrollStack, { ScrollStackItem } from "../ScrollStack";


/** Convert HH:MM:SS -> 12-hour format: "9:30 AM" */
function formatTime(t: string | null | undefined): string {
  if (!t) return "—";
  const [hStr, mStr] = t.split(":");
  let h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return t;
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

function formatDate(d: string | null | undefined): string {
  if (!d) return "—";
  const [year, month, day] = d.split("-");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const monthName = months[Number(month) - 1];
  if (!year || !monthName || !day) return d;
  return `${day} ${monthName} ${year}`;
}

function calcDuration(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  if (!start || !end) return "—";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return "—";
  const totalMins = eh * 60 + em - (sh * 60 + sm);
  if (totalMins <= 0) return "—";
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function categoryLabel(type: string): string {
  const t = type?.toLowerCase().trim();
  if (t === "tech" || t === "technical") return "Technical";
  if (t === "non-tech" || t === "non-technical") return "Non-Technical";
  return type || "Event";
}

function getEventTypeBadgeStyle(type: string): React.CSSProperties {
  const t = type.toLowerCase().trim();
  if (t === "non-tech" || t === "non-technical") {
    return {
      color: "var(--color-accent)",
    };
  }
  return {
    color: "var(--color-secondary)",
  };
}

interface EventScheduleBlockProps {
  ev: EventItem;
}

const EventScheduleBlock: React.FC<EventScheduleBlockProps> = ({ ev }) => {
  const rounds = Array.isArray(ev.rounds) ? ev.rounds : [];

  return (
    <div className="space-y-2">
      <h3
        className="text-[11px] uppercase tracking-widest font-bold"
        style={{
          fontFamily: "var(--font-mono)",
          color: "var(--color-secondary)",
        }}
      >
        Round Schedule
      </h3>
      {rounds.length === 0 ? (
        <div
          className="rounded-none p-3.5 text-xs"
          style={{
            backgroundColor: "var(--color-base)",
            border: "1px solid var(--border-default)",
            fontFamily: "var(--font-mono)",
            color: "var(--text-secondary)",
          }}
        >
          Round schedule and venue details will be announced soon.
        </div>
      ) : (
        <div className="space-y-1">
          {rounds.map((r, idx) => {
            
            return (
              <div
                key={r.round_num ?? idx}
                className="rounded-none overflow-hidden flex flex-row items-center justify-evenly"
                style={{
                  backgroundColor: "var(--color-base)",
                  border: "1px solid var(--border-default)",
                }}
              >
                  <div
                    className="px-3.5 py-1 flex items-center justify-between"
                  >
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--color-light)",
                      }}
                    >
                      Round {r.round_num ?? idx + 1}
                    </span>
                  </div>
                
                  <div className="space-y-1 min-w-0 flex items-center justify-between">
                    <p
                      className="text-xs sm:text-sm font-bold break-words"
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--color-light)",
                      }}
                    >
                      {formatDate(r.date)}
                    </p>
                  </div>

                  <div className="space-y-1 min-w-0 flex items-center justify-between">
                    <p
                      className="text-xs sm:text-sm font-bold break-words"
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--color-light)",
                      }}
                    >
                      {r.venue || "—"}
                    </p>
                  </div>

                  <div className="space-y-1 min-w-0 flex items-center justify-between">
                    <p
                      className="text-xs sm:text-sm font-bold break-words"
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--color-light)",
                        textAlign: "right"
                      }}
                    >
                      {formatTime(r.start_time)}
                      {r.end_time ? (
                        <span style={{ color: "var(--text-secondary)" }}>
                          {" "}
                          – {formatTime(r.end_time)}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface EventContactsBlockProps {
  contactEntries: [string, string][];
}

const EventContactsBlock: React.FC<EventContactsBlockProps> = ({
  contactEntries,
}) => {
  if (contactEntries.length === 0) return null;
  return (
    <div
      className="rounded-none p-3.5 space-y-2"
      style={{
        backgroundColor: "var(--color-base)",
        border: "1px solid var(--border-default)",
      }}
    >
      <div className="flex items-center gap-1.5">
        <Phone
          className="w-3.5 h-3.5 shrink-0"
          style={{ color: "var(--color-secondary)" }}
        />
        <span
          className="text-[11px] uppercase tracking-widest font-bold"
          style={{
            fontFamily: "var(--font-mono)",
            color: "var(--color-secondary)",
          }}
        >
          Contacts
        </span>
      </div>
      <div
        className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {contactEntries.map(([name, value]) => (
          <div key={name} className="flex items-center gap-1.5 min-w-0">
            <span className="font-bold" style={{ color: "var(--color-light)" }}>
              {name}:
            </span>
            <a
              href={`tel:${value}`}
              className="hover:underline break-all"
              style={{ color: "var(--text-secondary)" }}
            >
              {value}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

interface EventStackCardProps {
  ev: EventItem;
  index: number;
}

const EventStackCard: React.FC<EventStackCardProps> = ({ ev, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const contactEntries: [string, string][] = ev.contact
    ? Object.entries(ev.contact as Record<string, string>)
    : [];
  const teamSize = ev.max_team_size ?? 1;
  const panelId = `event-details-${ev.event_id}`;

  return (
    <article
      className="h-full p-4 sm:p-6 lg:p-8"
      style={{ fontFamily: "var(--font-body)" }}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-8 h-full items-stretch">
        {/* Left Column: Large Clean Event Image (no text overlay) */}
        <div className="md:col-span-5 flex min-w-0">
          <div
            className="w-full h-56 sm:h-64 md:h-full md:min-h-[360px] rounded-none overflow-hidden"
            style={{
              backgroundColor: "var(--color-base)",
              border: "1px solid var(--border-default)",
            }}
          >
            <EventImage
              key={ev.event_name}
              eventName={ev.event_name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Column: Badges, Large Name, Stats, Description, Rounds, Contacts */}
        <div className="md:col-span-7 flex flex-col justify-between gap-4 min-w-0 md:overflow-y-auto custom-scrollbar md:pr-1">
          <div className="space-y-4">
            {/* Meta Row (moved out of image) */}
            <div className="flex items-center justify-between gap-3">
              <span
                className="rounded-none text-[12px] font-bold uppercase tracking-wider"
                style={{
                  ...getEventTypeBadgeStyle(ev.event_type),
                  fontFamily: "var(--font-mono)",
                }}
              >
                {categoryLabel(ev.event_type)}
              </span>
              <span
                className="rounded-none text-[18px]"
                style={{
                  color: "var(--text-on-light)",
                  fontFamily: "var(--font-display)",
                }}
              >
                {index + 1}
              </span>
            </div>

            {/* Large Visible Event Name */}
            <div>
              <h2
                className="font-bold tracking-tight leading-[1.08] break-words"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.75rem, 3.2vw, 2.75rem)",
                  color: "var(--color-base)",
                }}
              >
                {ev.event_name}
              </h2>
              <div
                className="w-16 h-1 rounded-none mt-2.5"
                style={{ backgroundColor: "var(--color-primary)" }}
              />
            </div>

            {/* Prize Pool + Team Size */}
            <div className="grid grid-cols-2 gap-3">
              {ev.prize ? (
                <div
                  className="rounded-none p-3 flex items-center gap-2.5 min-w-0"
                  style={{
                    backgroundColor: "var(--color-base)",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  <Trophy
                    className="w-4 h-4 shrink-0"
                    style={{ color: "var(--color-accent)" }}
                  />
                  <div className="min-w-0">
                    <p
                      className="text-[10px] uppercase tracking-wider"
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      Prize Pool
                    </p>
                    <p
                      className="text-sm sm:text-base font-bold truncate"
                      style={{
                        fontFamily: "var(--font-display)",
                        color: "var(--color-accent)",
                      }}
                    >
                      ₹{ev.prize}
                    </p>
                  </div>
                </div>
              ) : null}

              <div
                className={`rounded-none p-3 flex items-center gap-2.5 min-w-0 ${ev.prize ? "" : "col-span-2"}`}
                style={{
                  backgroundColor: "var(--color-base)",
                  border: "1px solid var(--border-default)",
                }}
              >
                <Users
                  className="w-4 h-4 shrink-0"
                  style={{ color: "var(--color-secondary)" }}
                />
                <div className="min-w-0">
                  <p
                    className="text-[10px] uppercase tracking-wider"
                    style={{
                      fontFamily: "var(--font-mono)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Team Size
                  </p>
                  <p
                    className="text-sm sm:text-base font-bold truncate"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: "var(--color-light)",
                    }}
                  >
                    Up to {teamSize} {teamSize === 1 ? "person" : "members"}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile concise preview (full description is inside More details accordion) */}
            <p
              className="md:hidden text-[15px] leading-relaxed line-clamp-3"
              style={{ color: "var(--text-secondary)" }}
            >
              {ev.description ||
                "Detailed specifications will be available on-site."}
            </p>

            {/* Desktop: All details visible (Description + Rounds + Contacts) */}
            <div className="hidden md:flex flex-col gap-3.5">
              <div
                className="rounded-none p-4 space-y-1.5"
                style={{
                  backgroundColor: "var(--color-base)",
                  border: "1px solid var(--border-default)",
                }}
              >
                <h3
                  className="text-[11px] uppercase tracking-widest font-bold"
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: "var(--color-secondary)",
                  }}
                >
                  About the Event
                </h3>
                <p
                  className="text-sm lg:text-[15px] leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {ev.description ||
                    "Detailed specifications will be available on-site."}
                </p>
              </div>

              <EventScheduleBlock ev={ev} />
              <EventContactsBlock contactEntries={contactEntries} />
            </div>

            {/* Mobile: More details accordion */}
            <div className="md:hidden flex flex-col gap-3">
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => setIsExpanded((prev) => !prev)}
                className="min-h-[44px] w-full px-4 py-3 rounded-none flex items-center justify-between text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: "var(--color-base)",
                  border: `1px solid ${isExpanded ? "var(--color-primary)" : "var(--border-default)"}`,
                  color: "var(--color-light)",
                  fontFamily: "var(--font-display)",
                }}
              >
                <span>More details</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                  style={{ color: "var(--color-secondary)" }}
                />
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    id={panelId}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { height: 0, opacity: 0 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { height: "auto", opacity: 1 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.25,
                      ease: "easeInOut",
                    }}
                    className="overflow-hidden"
                  >
                    <div className="pt-1 space-y-3">
                      <div
                        className="rounded-none p-3.5 space-y-1.5"
                        style={{
                          backgroundColor: "var(--color-base)",
                          border: "1px solid var(--border-default)",
                        }}
                      >
                        <h3
                          className="text-[11px] uppercase tracking-widest font-bold"
                          style={{
                            fontFamily: "var(--font-mono)",
                            color: "var(--color-secondary)",
                          }}
                        >
                          About the Event
                        </h3>
                        <p
                          className="text-[15px] leading-relaxed"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {ev.description ||
                            "Detailed specifications will be available on-site."}
                        </p>
                      </div>

                      <EventScheduleBlock ev={ev} />
                      <EventContactsBlock contactEntries={contactEntries} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

interface PublicEventViewProps {
  isLoggedIn?: boolean;
}

export const PublicEventView: React.FC<PublicEventViewProps> = ({
  isLoggedIn = false,
}) => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const loadEvents = async () => {
      setLoading(true);
      try {
        const data = await fetchAllEvents();
        if (active) setEvents(data);
      } catch (err) {
        console.error("Failed to fetch events:", err);
        if (active) setEvents([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadEvents();
    return () => {
      active = false;
    };
  }, []);

  const stackEvents = events;

  return (
    <div
      className="space-y-10"
      style={{ fontFamily: "var(--font-body)", color: "var(--text-primary)" }}
    >
      <ScrollStack
        itemDistance={120}
        itemStackDistance={15}
        stackPosition="12%"
        itemScale={0.08}
        baseScale={0.85}
        dimAmount={0.12}
        useWindowScroll={true}
        holdDistance={80}
        className="[&>div]:px-0"
      >
        {/* Hero Header Card */}
        <ScrollStackItem
          itemClassName="reach-stack-card h-[75vh] sm:min-h-[56vh] !p-6 sm:!p-10 !rounded-none flex flex-col justify-center"
        >
          <div className="text-center mb-8 sm:mb-10">
            <h1
              className="font-bold tracking-tight uppercase mb-4"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2.25rem, 6vw, 4.5rem)",
                color: "var(--color-base)",
              }}
            >
              Events
            </h1>
            <div
              className="w-24 h-1 mx-auto rounded-none mb-5"
              style={{ backgroundColor: "var(--color-primary)" }}
            />
            <p
              className="text-[15px] sm:text-base max-w-2xl mx-auto leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Explore technical battles, non-technical showdowns, and flagship
              competitions. Compete with top minds, win cash prizes, and earn
              verified recognition from CSEA-CEG.
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-2xl mx-auto w-full">
            {[
              { label: "Featured Events", value: `${stackEvents.length}` },
              { label: "Event Tracks", value: "2" },
              { label: "Prize Pool", value: "₹25K+" },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="text-center rounded-none py-3 px-2 sm:py-4 sm:px-3"
                style={{
                  backgroundColor: "var(--color-base)",
                  border: "1px solid var(--border-default)",
                }}
              >
                <p
                  className="text-xl sm:text-3xl font-bold"
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--color-secondary)",
                  }}
                >
                  {value}
                </p>
                <p
                  className="text-[9px] sm:text-[10px] uppercase tracking-widest mt-1"
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {label}
                </p>
              </div>
            ))}
          </div>
        </ScrollStackItem>

        {/* 5 Event Detail Cards in ScrollStack */}
        <ScrollStack
          itemDistance={140}
          itemStackDistance={0}
          stackPosition="12%"
          itemScale={0}
          baseScale={0.95}
          dimAmount={0.12}
          rotationAmount={1.5}
          useWindowScroll={true}
          holdDistance={120}
          className="[&>div]:px-0"
        >
          {loading ? (
            <ScrollStackItem
              itemClassName="reach-stack-card min-h-[75vh] !p-8 !rounded-none flex items-center justify-center"
              style={{ boxShadow: undefined }}
            >
              <p
                className="text-sm uppercase tracking-widest animate-pulse"
                style={{
                  fontSize: '1.2rem',
                  fontFamily: "var(--font-mono)",
                  color: "var(--color-secondary)",
                }}
              >
                Loading Events...
              </p>
            </ScrollStackItem>
          ) : stackEvents.length === 0 ? (
            <ScrollStackItem
              itemClassName="reach-stack-card min-h-[75vh] !p-8 !rounded-none flex items-center justify-center"
              style={{ boxShadow: undefined }}
            >
              <p
                className="text-sm text-center"
                style={{
                  fontSize: '1rem',
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-secondary)",
                }}
              >
                No events available right now. Please check back soon.
              </p>
            </ScrollStackItem>
          ) : (
            stackEvents.map((ev, index) => (
              <ScrollStackItem
                key={ev.event_id}
                itemClassName="reach-stack-card !h-auto md:!h-[75vh] !p-0 !rounded-none overflow-hidden"
                style={{ boxShadow: undefined }}
              >
                <EventStackCard ev={ev} index={index} />
              </ScrollStackItem>
            ))
          )}
        </ScrollStack>
      </ScrollStack>

      {/* CTA for unauthenticated users */}
      {!isLoggedIn && (
        <div
          className="reach-stack-card p-6 sm:p-10 rounded-none text-center space-y-4 relative overflow-hidden"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--color-support)",
          }}
        >
          {/* <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-none text-xs uppercase"
            style={{
              backgroundColor: "var(--color-base)",
              border: "1px solid var(--border-default)",
              color: "var(--color-accent)",
              fontFamily: "var(--font-mono)",
            }}
          >
            <Sparkles
              className="w-3.5 h-3.5"
              style={{ color: "var(--color-secondary)" }}
            />
            <span>Ready to compete in REACH&apos;26?</span>
          </div> */}

          <h3
            className="text-2xl sm:text-4xl font-bold tracking-tight"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-base)",
            }}
          >
            Register now for exclusive tracks
          </h3>

          <p
            className="text-[15px] sm:text-base max-w-xl mx-auto leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Log in to your account to register for technical and
            non-technical events, form teams, and track your participation.
          </p>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="min-h-[44px] px-7 py-3 rounded-none font-bold text-xs tracking-wider uppercase inline-flex items-center gap-2.5 cursor-pointer transition-opacity hover:opacity-95"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--color-light)",
                boxShadow: "var(--shadow-ember)",
                fontFamily: "var(--font-display)",
              }}
            >
              <LogIn className="w-4 h-4" />
              <span>Login to Register</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
