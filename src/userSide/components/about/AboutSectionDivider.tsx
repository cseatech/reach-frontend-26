import type { CSSProperties } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import './AboutSectionDivider.css';

export interface AboutSectionDividerProps {
  /** Controls the one-time Tailwind entrance reveal (scaleX + opacity). */
  revealed?: boolean;
  /** Gates continuous ambient glow/sparks (keep false during 1.0s AboutBurnTransition). */
  active?: boolean;
  /** Optional animation phase offset (in seconds) so multiple dividers don't pulse in lockstep. */
  phaseOffsetSec?: number;
  className?: string;
}

const AboutSectionDivider = ({
  revealed = true,
  active = true,
  phaseOffsetSec = 0,
  className = '',
}: AboutSectionDividerProps) => {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '100px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisChange = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const isRunning = active && revealed && inView && tabVisible;

  const railGradId = `divider-rail-${uid}`;
  const coreGlowId = `divider-core-${uid}`;
  const diamondGradId = `divider-diamond-${uid}`;

  return (
    <div
      ref={rootRef}
      role="separator"
      aria-hidden="true"
      className={`about-divider relative mx-auto my-7 sm:my-9 lg:my-11 w-full max-w-[960px] px-4 select-none pointer-events-none transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:duration-200 ${
        revealed ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-75'
      } ${isRunning ? 'about-divider--running' : 'about-divider--paused'} ${className}`}
      style={
        {
          '--divider-phase': `${-Math.abs(phaseOffsetSec)}s`,
        } as CSSProperties
      }
    >
      <div className="about-divider__track relative flex items-center justify-center h-10 sm:h-12">
        {/* Soft ambient warm radial backdrop behind centerpiece */}
        <div className="about-divider__aura" />

        {/* Left & Right Tapered Forged Rails + Outward Molten Light Pulses */}
        <div className="about-divider__rail about-divider__rail--left">
          <span className="about-divider__pulse about-divider__pulse--left" />
        </div>
        <div className="about-divider__rail about-divider__rail--right">
          <span className="about-divider__pulse about-divider__pulse--right" />
        </div>

        {/* Crisp Inline SVG Forged Filigree & Faceted Ember Centerpiece */}
        <svg
          viewBox="0 0 260 44"
          className="about-divider__emblem relative z-10 w-[190px] sm:w-[240px] h-auto overflow-visible"
        >
          <defs>
            <linearGradient id={railGradId} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#8C4A2F" stopOpacity="0" />
              <stop offset="28%" stopColor="#8C4A2F" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#F2A93C" stopOpacity="1" />
              <stop offset="72%" stopColor="#8C4A2F" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#8C4A2F" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={diamondGradId} x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F7EFE6" />
              <stop offset="32%" stopColor="#F5C84C" />
              <stop offset="70%" stopColor="#F2A93C" />
              <stop offset="100%" stopColor="#D8402C" />
            </linearGradient>

            <radialGradient id={coreGlowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F7EFE6" stopOpacity="0.95" />
              <stop offset="35%" stopColor="#F5C84C" stopOpacity="0.72" />
              <stop offset="72%" stopColor="#D8402C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#D8402C" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle double forged spear brackets flanking the centerpiece */}
          <path
            d="M8 22 L92 22 L106 16 L112 22 L106 28 L92 22"
            fill="none"
            stroke={`url(#${railGradId})`}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M252 22 L168 22 L154 16 L148 22 L154 28 L168 22"
            fill="none"
            stroke={`url(#${railGradId})`}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />

          {/* Tiny flanking ember chevrons / forged rivets */}
          <path
            d="M72 17 L78 22 L72 27"
            fill="none"
            stroke="#F2A93C"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <path
            d="M188 17 L182 22 L188 27"
            fill="none"
            stroke="#F2A93C"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <circle cx="52" cy="22" r="1.8" fill="#D8402C" opacity="0.85" />
          <circle cx="208" cy="22" r="1.8" fill="#D8402C" opacity="0.85" />

          {/* Breathing radial magma halo behind central diamond */}
          <circle
            cx="130"
            cy="22"
            r="17"
            fill={`url(#${coreGlowId})`}
            className="about-divider__core-halo"
          />

          {/* Outer forged Charred-Clay & Rust-Copper frame diamond */}
          <polygon
            points="130,6 146,22 130,38 114,22"
            fill="#2B1B14"
            stroke="#F2A93C"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Inner faceted molten ember diamond */}
          <polygon
            points="130,12 140,22 130,32 120,22"
            fill={`url(#${diamondGradId})`}
            className="about-divider__core-gem"
          />

          {/* Warm Bone pinpoint highlight */}
          <polygon
            points="130,17 134.5,22 130,27 125.5,22"
            fill="#F7EFE6"
            opacity="0.88"
            className="about-divider__core-spark"
          />
        </svg>

        {/* 4 Subtle GPU-Composited Rising Ember Flecks */}
        <span className="about-divider__ember about-divider__ember--1" />
        <span className="about-divider__ember about-divider__ember--2" />
        <span className="about-divider__ember about-divider__ember--3" />
        <span className="about-divider__ember about-divider__ember--4" />
      </div>
    </div>
  );
};

export default AboutSectionDivider;
