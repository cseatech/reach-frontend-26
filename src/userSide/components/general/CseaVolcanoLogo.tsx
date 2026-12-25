import { useId } from 'react';
import './CseaVolcanoLogo.css';

export interface CseaVolcanoLogoProps {
  className?: string;
  /** 'parchment' uses dark espresso strokes (#1C0C06); 'dark' uses Warm Bone (#F7EFE6). */
  tone?: 'parchment' | 'dark';
}

const CseaVolcanoLogo = ({
  className = '',
  tone = 'parchment',
}: CseaVolcanoLogoProps) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const lavaGradId = `cseaLavaGrad-${uid}`;
  const craterGlowId = `cseaCraterGlow-${uid}`;
  const coneClipId = `cseaVolcanoConeClip-${uid}`;

  const strokeColor = tone === 'parchment' ? '#1C0C06' : '#F7EFE6';
  const coneFill = tone === 'parchment' ? '#2B1B14' : '#3A2319';

  return (
    <svg
      viewBox="0 0 420 270"
      role="img"
      aria-label="CSEA logo with erupting volcano"
      className={`csea-volcano-logo ${className}`.trim()}
    >
      <defs>
        <linearGradient id={lavaGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F7EFE6" />
          <stop offset="22%" stopColor="#F5C84C" />
          <stop offset="60%" stopColor="#F2A93C" />
          <stop offset="100%" stopColor="#D8402C" />
        </linearGradient>

        <radialGradient id={craterGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F7EFE6" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#F5C84C" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#D8402C" stopOpacity="0" />
        </radialGradient>

        <clipPath id={coneClipId}>
          <path d="M236 105 L249 108 L262 105 L292 145 L206 145 Z" />
        </clipPath>
      </defs>

      {/* Outer Cloud Arch */}
      <path
        d="M72 145 C72 117 97 104 123 111 C138 52 204 34 257 44 C308 54 333 90 335 122 C376 125 398 158 394 195 C390 225 365 242 336 242"
        fill="none"
        stroke={strokeColor}
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* C + S + Top Bar of E */}
      <path
        d="M112 162 L74 162 C44 162 28 182 28 202 C28 224 44 242 74 242 L176 242 C194 242 204 231 204 218 C204 205 194 196 176 196 L154 196 C138 196 128 188 128 178 C128 168 138 162 154 162 L292 162"
        fill="none"
        stroke={strokeColor}
        strokeWidth="18"
        strokeLinecap="butt"
        strokeLinejoin="round"
      />

      {/* Middle & Bottom Bars of E */}
      <path
        d="M292 188 L224 188 L224 212 L292 212"
        fill="none"
        stroke={strokeColor}
        strokeWidth="18"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <line
        x1="215"
        y1="234"
        x2="292"
        y2="234"
        stroke={strokeColor}
        strokeWidth="18"
      />

      {/* Cursor Arrow Forming 'A' */}
      <path
        d="M312 156 L372 208 L345 215 L355 242 L334 249 L323 222 L306 239 Z"
        fill={strokeColor}
        stroke={strokeColor}
        strokeWidth="4"
        strokeLinejoin="round"
      />

      {/* Rising Smooth Volcanic Eruption Plume & Arcing Embers */}
      <g className="csea-volcano__plume">
        <path
          d="M248 104 C240 88 256 76 245 60"
          fill="none"
          stroke={strokeColor}
          strokeWidth="4.2"
          strokeLinecap="round"
          className="csea-volcano__wisp csea-volcano__wisp--1"
        />
        <path
          d="M254 103 C263 89 249 77 261 64"
          fill="none"
          stroke="#D8402C"
          strokeWidth="3.2"
          strokeLinecap="round"
          className="csea-volcano__wisp csea-volcano__wisp--2"
        />
        <circle cx="244" cy="96" r="2.8" fill="#F5C84C" className="csea-volcano__ember csea-volcano__ember--1" />
        <circle cx="252" cy="95" r="2.4" fill="#F2A93C" className="csea-volcano__ember csea-volcano__ember--2" />
        <circle cx="249" cy="94" r="2.1" fill="#F7EFE6" className="csea-volcano__ember csea-volcano__ember--3" />
        <circle cx="257" cy="97" r="2.5" fill="#D8402C" className="csea-volcano__ember csea-volcano__ember--4" />
      </g>

      {/* Pulsing Crater Glow */}
      <ellipse
        cx="249"
        cy="106"
        rx="20"
        ry="9"
        fill={`url(#${craterGlowId})`}
        className="csea-volcano__crater-glow"
      />

      {/* Volcano Cone Replacing the Green Mount */}
      <path
        d="M236 105 L249 109 L262 105 L292 145 L206 145 Z"
        fill={coneFill}
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Slow, Smoothly Flowing Lava Streams Clipped to Cone */}
      <g clipPath={`url(#${coneClipId})`}>
        {/* Crater Lip Pool */}
        <path
          d="M235 105 Q249 113 263 105 Q256 116 249 114 Q242 116 235 105 Z"
          fill={`url(#${lavaGradId})`}
          className="csea-volcano__crater-lip"
        />

        {/* Base Warm Static Under-Channels */}
        <path
          d="M245 108 C240 120 243 128 232 137 C227 141 224 144 221 146"
          fill="none"
          stroke="#8C4A2F"
          strokeWidth="6.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M254 108 C258 119 257 126 266 134 C270 138 273 142 276 146"
          fill="none"
          stroke="#8C4A2F"
          strokeWidth="5.2"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Animated Viscous Slow-Flowing Molten Streams */}
        <path
          d="M245 108 C240 120 243 128 232 137 C227 141 224 144 221 146"
          fill="none"
          stroke={`url(#${lavaGradId})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          className="csea-volcano__lava csea-volcano__lava--left"
        />
        <path
          d="M254 108 C258 119 257 126 266 134 C270 138 273 142 276 146"
          fill="none"
          stroke={`url(#${lavaGradId})`}
          strokeWidth="4.2"
          strokeLinecap="round"
          className="csea-volcano__lava csea-volcano__lava--right"
        />
        <path
          d="M249 110 C250 119 247 125 251 134"
          fill="none"
          stroke={`url(#${lavaGradId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          className="csea-volcano__lava csea-volcano__lava--center"
        />
      </g>
    </svg>
  );
};

export default CseaVolcanoLogo;
