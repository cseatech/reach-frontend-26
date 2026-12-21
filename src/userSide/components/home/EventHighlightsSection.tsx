import { useEffect, useRef, useState, type ReactNode } from 'react';
import './ReachHome.css';
import './EventHighlightsSection.css';

interface EventHighlightsSectionProps {
  onExploreEvents: () => void;
}

interface HighlightPass {
  index: string;
  serial: string;
  telemetryLeft: string;
  telemetryRight: string;
  title: string;
  subtitle: string;
  metrics: string;
  progressWidth: string;
  tags: string[];
  statValue: string;
  statLabel: string;
  icon: ReactNode;
}

const HIGHLIGHTS: HighlightPass[] = [
  {
    index: '01',
    serial: 'REACH-26 // 01',
    telemetryLeft: 'OUTREACH SYMPOSIUM // PASS #01',
    telemetryRight: '13.0125° N, 80.2355° E',
    title: 'February 19-21, 2026',
    subtitle: 'Three days of immersive experiences',
    metrics: 'FEB 19-21  ·  72H DURATION  ·  50+ COLLEGES',
    progressWidth: '48%',
    tags: ['3 DAYS', 'THU - SAT', 'CEG CAMPUS'],
    statValue: '3',
    statLabel: 'DAYS',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
      </svg>
    ),
  },
  {
    index: '02',
    serial: 'REACH-26 // 02',
    telemetryLeft: 'VENUE TELEMETRY // PASS #02',
    telemetryRight: '13.0125° N, 80.2355° E',
    title: 'College of Engineering Guindy',
    subtitle: 'CEG - Anna University, Chennai 600028',
    metrics: 'GUINDY  ·  ANNA UNIVERSITY  ·  CHENNAI',
    progressWidth: '70%',
    tags: ['GUINDY', 'CHENNAI', 'EST. 1794'],
    statValue: 'CEG',
    statLabel: 'ARENA',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    index: '03',
    serial: 'REACH-26 // 03',
    telemetryLeft: 'DELEGATE ACCESS // PASS #03',
    telemetryRight: '50+ INSTITUTIONS',
    title: '2000+ Attendees',
    subtitle: 'Industry leaders and innovators',
    metrics: '2000+ MINDS  ·  30+ EVENTS  ·  WORKSHOPS',
    progressWidth: '90%',
    tags: ['50+ COLLEGES', 'INNOVATORS', 'LIVE'],
    statValue: '2000+',
    statLabel: 'MINDS',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

// Outer Notched Ticket Path (760x280) with 4 semicircular notches + clipped corners
const OUTER_TICKET_PATH =
  'M 22 4 H 540 A 18 18 0 0 0 576 4 H 738 L 756 22 V 118 A 22 22 0 0 0 756 162 V 258 L 738 276 H 576 A 18 18 0 0 0 540 276 H 22 L 4 258 V 162 A 22 22 0 0 0 4 118 V 22 Z';

// Inner Double-Line Notched Path (inset by 9px)
const INNER_TICKET_PATH =
  'M 27 13 H 534 A 24 24 0 0 0 582 13 H 733 L 747 27 V 112 A 28 28 0 0 0 747 168 V 253 L 733 267 H 582 A 24 24 0 0 0 534 267 H 27 L 13 253 V 168 A 28 28 0 0 0 13 112 V 27 Z';

export function EventHighlightsSection({ onExploreEvents }: EventHighlightsSectionProps) {
  const [active, setActive] = useState(0);
  const deckRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const accumRef = useRef(0);
  const lockUntilRef = useRef(0);

  activeRef.current = active;

  useEffect(() => {
    const el = deckRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const dy = e.deltaY;
      const curr = activeRef.current;
      const goingDown = dy > 0;

      if ((goingDown && curr >= HIGHLIGHTS.length - 1) || (!goingDown && curr <= 0)) {
        accumRef.current = 0;
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const now = performance.now();
      if (now < lockUntilRef.current) return;

      accumRef.current += dy;
      if (Math.abs(accumRef.current) >= 45) {
        const next = goingDown
          ? Math.min(HIGHLIGHTS.length - 1, curr + 1)
          : Math.max(0, curr - 1);
        accumRef.current = 0;
        lockUntilRef.current = now + 420;
        setActive(next);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <section className="section eh-vip-section" id="events">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '1rem', gap: '0.45rem' }}>
          <h2 className="section-title">EVENT HIGHLIGHTS</h2>
          <p className="eh-vip-subtitle">SCROLL OR CLICK TO STACK</p>
        </div>

        {/* 3-Card Forge-HUD Notched Ticket Stack */}
        <div ref={deckRef} className="eh-vip-stage">
          {HIGHLIGHTS.map((ev, i) => {
            const diff = active - i;
            let transform = 'translate3d(0, 0, 0) scale(1)';
            let opacity = 1;
            let shade = 0;
            let pointerEvents: 'auto' | 'none' = 'auto';

            if (diff > 0) {
              const scale = Math.max(0.86, 1 - diff * 0.06);
              const yOffset = -diff * 18;
              transform = `translate3d(0, ${yOffset}px, 0) scale(${scale.toFixed(3)})`;
              shade = Math.min(0.62, diff * 0.26);
            } else if (diff < 0) {
              transform = 'translate3d(0, 110%, 0) scale(0.95)';
              opacity = 0;
              pointerEvents = 'none';
            }

            const uid = `hud-${ev.index}`;
            const isTop = i === active;

            return (
              <article
                key={ev.index}
                className="eh-vip-card"
                onClick={() => setActive(i)}
                style={{
                  transform,
                  opacity,
                  zIndex: 10 + i,
                  pointerEvents,
                  cursor: diff > 0 ? 'pointer' : 'default',
                }}
              >
                {/* Exact Notched Ticket Frame + Electric Perimeter + Double Border */}
                <svg
                  className="eh-vip-svg-frame"
                  viewBox="0 0 760 280"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#261710" stopOpacity="0.97" />
                      <stop offset="52%" stopColor="#180E0A" stopOpacity="0.98" />
                      <stop offset="100%" stopColor="#23130C" stopOpacity="0.98" />
                    </linearGradient>

                    <radialGradient id={`${uid}-glow-l`} cx="15%" cy="50%" r="44%">
                      <stop offset="0%" stopColor="#F2A93C" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#F2A93C" stopOpacity="0" />
                    </radialGradient>

                    <radialGradient id={`${uid}-glow-r`} cx="88%" cy="74%" r="40%">
                      <stop offset="0%" stopColor="#D8402C" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#D8402C" stopOpacity="0" />
                    </radialGradient>

                    {/* Electric Lightning Displacement Filter Hugging the Notched Path */}
                    <filter id={`${uid}-electric`} x="-10%" y="-15%" width="120%" height="130%">
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.045 0.065"
                        numOctaves="3"
                        seed={i + 3}
                        result="noise"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale="8"
                        xChannelSelector="R"
                        yChannelSelector="G"
                        result="displaced"
                      />
                      <feGaussianBlur in="displaced" stdDeviation="2.2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="displaced" />
                      </feMerge>
                    </filter>

                    <filter id={`${uid}-outer-glow`} x="-8%" y="-12%" width="116%" height="124%">
                      <feGaussianBlur stdDeviation="3.5" result="glow" />
                      <feMerge>
                        <feMergeNode in="glow" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>

                    <clipPath id={`${uid}-clip`}>
                      <path d={OUTER_TICKET_PATH} />
                    </clipPath>
                  </defs>

                  {/* Base Fill + Ambient Glows */}
                  <path d={OUTER_TICKET_PATH} fill={`url(#${uid}-bg)`} />
                  <g clipPath={`url(#${uid}-clip)`}>
                    <rect width="760" height="280" fill={`url(#${uid}-glow-l)`} />
                    <rect width="760" height="280" fill={`url(#${uid}-glow-r)`} />
                    <rect
                      width="760"
                      height="280"
                      fill="#090402"
                      opacity={shade}
                      style={{ transition: 'opacity 0.4s ease' }}
                    />
                  </g>

                  {/* Electric Arcs Hugging Every Notch (active card only) */}
                  {isTop && (
                    <g className="eh-electric-arc">
                      <path
                        d={OUTER_TICKET_PATH}
                        fill="none"
                        stroke="#D8402C"
                        strokeWidth="4"
                        opacity="0.65"
                        filter={`url(#${uid}-electric)`}
                      />
                      <path
                        d={OUTER_TICKET_PATH}
                        fill="none"
                        stroke="#FFF1C9"
                        strokeWidth="1.6"
                        opacity="0.95"
                        filter={`url(#${uid}-electric)`}
                      />
                    </g>
                  )}

                  {/* Crisp Outer Glowing Notched Border */}
                  <path
                    d={OUTER_TICKET_PATH}
                    fill="none"
                    stroke="#F5B544"
                    strokeWidth="2"
                    filter={`url(#${uid}-outer-glow)`}
                  />

                  {/* Inner Double Notched Border */}
                  <path
                    d={INNER_TICKET_PATH}
                    fill="none"
                    stroke="rgba(245, 200, 76, 0.34)"
                    strokeWidth="1.2"
                  />

                  {/* 4 Inner HUD Corner Brackets */}
                  <g stroke="rgba(245, 200, 76, 0.45)" strokeWidth="1.3" fill="none">
                    <path d="M 46 66 V 54 H 58" />
                    <path d="M 526 54 H 538 V 66" />
                    <path d="M 46 218 V 230 H 58" />
                    <path d="M 526 230 H 538 V 218" />
                  </g>

                  {/* Vertical Perforation Line */}
                  <line
                    x1="558"
                    y1="26"
                    x2="558"
                    y2="254"
                    stroke="rgba(242, 169, 60, 0.48)"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                  />
                </svg>

                {/* Left Main HUD Body */}
                <div className="eh-hud-main">
                  <div className="eh-hud-telemetry">
                    <span>{ev.telemetryLeft}</span>
                    <span className="eh-hud-coords">{ev.telemetryRight}</span>
                  </div>

                  <div className="eh-hud-center">
                    {/* Glowing Double-Hexagon Icon */}
                    <div className="eh-hud-hex-wrap">
                      <svg className="eh-hud-hex-svg" viewBox="0 0 84 92" fill="none" aria-hidden="true">
                        <polygon
                          points="42,3 80,24 80,68 42,89 4,68 4,24"
                          fill="rgba(54, 29, 15, 0.72)"
                          stroke="#F5C84C"
                          strokeWidth="2"
                        />
                        <polygon
                          points="42,11 73,28 73,64 42,81 11,64 11,28"
                          fill="none"
                          stroke="rgba(242, 169, 60, 0.48)"
                          strokeWidth="1.2"
                        />
                      </svg>
                      <span className="eh-hud-hex-icon">{ev.icon}</span>
                    </div>

                    {/* Title, Subtitle & 3-Node Timeline Bar */}
                    <div className="eh-hud-copy">
                      <h3 className="eh-hud-title">{ev.title}</h3>
                      <p className="eh-hud-desc">{ev.subtitle}</p>

                      <div className="eh-hud-track" aria-hidden="true">
                        <span className="eh-hud-track-fill" style={{ width: ev.progressWidth }} />
                        <span className="eh-hud-track-start" />
                        <span className="eh-hud-track-mid" style={{ left: ev.progressWidth }} />
                        <span className="eh-hud-track-end" />
                      </div>

                      <div className="eh-hud-metrics">{ev.metrics}</div>
                    </div>
                  </div>

                  <div className="eh-hud-pills">
                    {ev.tags.map((tag) => (
                      <span key={tag} className="eh-hud-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Perforated Stub */}
                <div className="eh-hud-stub">
                  <div className="eh-hud-stat">
                    <span className="eh-hud-stat-val">{ev.statValue}</span>
                    <span className="eh-hud-stat-label">{ev.statLabel}</span>
                  </div>

                  {/* Frameless Glowing QR Matrix */}
                  <div className="eh-hud-qr" aria-hidden="true">
                    <svg viewBox="0 0 36 36" fill="currentColor" width="100%" height="100%">
                      <path d="M2 2h10v10H2V2zm2 2v6h6V4H4zm2 2h2v2H6V6zM24 2h10v10H24V2zm2 2v6h6V4h-6zm2 2h2v2h-2V6zM2 24h10v10H2V24zm2 2v6h6v-6H4zm2 2h2v2H6v-2z" />
                      <rect x="15" y="3" width="3" height="3" />
                      <rect x="19" y="6" width="3" height="3" />
                      <rect x="15" y="10" width="3" height="3" />
                      <rect x="4" y="15" width="3" height="3" />
                      <rect x="9" y="15" width="4" height="3" />
                      <rect x="15" y="15" width="5" height="5" />
                      <rect x="22" y="15" width="3" height="3" />
                      <rect x="27" y="15" width="5" height="3" />
                      <rect x="15" y="22" width="3" height="4" />
                      <rect x="20" y="22" width="4" height="3" />
                      <rect x="26" y="20" width="3" height="5" />
                      <rect x="31" y="20" width="3" height="3" />
                      <rect x="15" y="29" width="5" height="3" />
                      <rect x="22" y="27" width="3" height="5" />
                      <rect x="27" y="28" width="6" height="4" />
                    </svg>
                  </div>

                  <span className="eh-hud-serial" aria-hidden="true">
                    {ev.serial}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Stack Navigation Controls */}
        <div className="eh-vip-controls">
          <button
            type="button"
            className="eh-vip-nav-btn"
            onClick={() => setActive((prev) => Math.max(0, prev - 1))}
            disabled={active === 0}
            aria-label="Previous event highlight"
          >
            &larr;
          </button>

          <div className="eh-vip-dots">
            {HIGHLIGHTS.map((ev, i) => (
              <button
                key={ev.index}
                type="button"
                className={`eh-vip-dot${i === active ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Show ${ev.title}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="eh-vip-nav-btn"
            onClick={() => setActive((prev) => Math.min(HIGHLIGHTS.length - 1, prev + 1))}
            disabled={active === HIGHLIGHTS.length - 1}
            aria-label="Next event highlight"
          >
            &rarr;
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button type="button" className="btn-star-border" onClick={onExploreEvents}>
            <span className="btn-star-border__glow" aria-hidden="true" />
            <span className="btn-star-border__inner">Explore All Events</span>
          </button>
        </div>
      </div>
    </section>
  );
}