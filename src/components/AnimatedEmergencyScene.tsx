import React from 'react';

const RAIN_DROPS = [
  { x: 46, delay: '0s', dur: '0.92s' },
  { x: 96, delay: '0.32s', dur: '1.08s' },
  { x: 148, delay: '0.14s', dur: '0.88s' },
  { x: 204, delay: '0.52s', dur: '1.02s' },
  { x: 262, delay: '0.24s', dur: '0.95s' },
  { x: 318, delay: '0.68s', dur: '1.12s' },
  { x: 374, delay: '0.08s', dur: '0.9s' },
  { x: 428, delay: '0.45s', dur: '1.04s' },
  { x: 484, delay: '0.18s', dur: '0.94s' },
  { x: 540, delay: '0.6s', dur: '1.08s' },
  { x: 594, delay: '0.36s', dur: '0.96s' },
];

/**
 * Live GPU-animated Filipino Quezon City DRRMO Emergency Response Scene:
 * - Continuously falling diagonal rain droplets + road puddle ripples
 * - Alternating flashing red/blue siren beacon on the QC DRRMO rescue ambulance
 * - Drifting storm clouds over Quezon City Memorial Circle skyline
 * - Automatically pauses all animations when Reduced Motion is enabled
 */
export const AnimatedEmergencyScene: React.FC = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 640 280"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block"
      role="img"
      aria-label="Animated Quezon City DRRMO rescue scene in the rain"
    >
      <defs>
        <linearGradient id="esky" x1="0" y1="0" x2="640" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#071533" />
          <stop offset="0.55" stopColor="#123275" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="eroad" x1="0" y1="210" x2="0" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1E293B" />
          <stop offset="1" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="evest" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FB923C" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>

      <rect width="640" height="280" fill="url(#esky)" />

      {/* Drifting Storm Clouds */}
      <g className="drrm-cloud-drift" opacity="0.28" fill="#93C5FD">
        <ellipse cx="130" cy="46" rx="74" ry="22" />
        <ellipse cx="180" cy="42" rx="52" ry="18" />
        <ellipse cx="470" cy="38" rx="86" ry="24" />
        <ellipse cx="535" cy="44" rx="56" ry="18" />
      </g>

      {/* Quezon City Memorial Circle & Urban Skyline */}
      <g fill="#1E40AF" opacity="0.5">
        <rect x="24" y="118" width="54" height="96" rx="4" />
        <rect x="86" y="96" width="44" height="118" rx="4" />
        <path d="M178 214 L193 64 L203 64 L218 214 Z" />
        <path d="M188 214 L198 52 L208 214 Z" fill="#3B82F6" opacity="0.65" />
        <rect x="442" y="102" width="64" height="112" rx="5" />
        <rect x="516" y="128" width="98" height="86" rx="5" />
      </g>

      {/* Wet Barangay Road + Animated Puddle Ripples */}
      <rect y="212" width="640" height="68" fill="url(#eroad)" />
      <line
        x1="28"
        y1="248"
        x2="132"
        y2="248"
        stroke="#FBBF24"
        strokeWidth="3.5"
        strokeDasharray="24 16"
        opacity="0.55"
      />
      <ellipse
        cx="118"
        cy="232"
        rx="18"
        ry="4.5"
        stroke="#7DD3FC"
        strokeWidth="1.6"
        fill="none"
        className="drrm-puddle-ripple"
      />
      <ellipse
        cx="315"
        cy="244"
        rx="22"
        ry="5"
        stroke="#7DD3FC"
        strokeWidth="1.6"
        fill="none"
        className="drrm-puddle-ripple"
        style={{ animationDelay: '0.75s' }}
      />
      <ellipse
        cx="558"
        cy="236"
        rx="16"
        ry="4"
        stroke="#7DD3FC"
        strokeWidth="1.5"
        fill="none"
        className="drrm-puddle-ripple"
        style={{ animationDelay: '1.2s' }}
      />

      {/* QC DRRMO Rescue Ambulance with Flashing Red/Blue Siren */}
      <g transform="translate(362,118)">
        {/* Siren Glow Halos */}
        <circle cx="70" cy="24" r="30" fill="#EF4444" className="drrm-siren-red" opacity="0.35" />
        <circle cx="96" cy="24" r="30" fill="#38BDF8" className="drrm-siren-blue" opacity="0.35" />

        <rect x="0" y="34" width="188" height="70" rx="14" fill="#F8FAFC" />
        <path
          d="M128 34 L166 34 C178 34 188 44 188 56 L188 104 L128 104 Z"
          fill="#E2E8F0"
        />
        <rect x="136" y="45" width="40" height="25" rx="5" fill="#1E3A8A" />
        <rect x="0" y="70" width="188" height="14" fill="#1D4ED8" />
        <rect x="0" y="84" width="188" height="6" fill="#F97316" />

        {/* Flashing Lightbar */}
        <rect x="58" y="22" width="24" height="12" rx="4" fill="#EF4444" className="drrm-siren-red" />
        <rect x="84" y="22" width="24" height="12" rx="4" fill="#38BDF8" className="drrm-siren-blue" />

        {/* Headlight beam */}
        <polygon points="188,78 242,66 242,104 188,92" fill="#FEF08A" opacity="0.22" />

        {/* Medical Cross */}
        <rect x="28" y="46" width="20" height="6" rx="2" fill="#DC2626" />
        <rect x="35" y="39" width="6" height="20" rx="2" fill="#DC2626" />

        {/* Wheels */}
        <circle cx="44" cy="105" r="16" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
        <circle cx="146" cy="105" r="16" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
      </g>

      {/* Filipino DRRMO Responder & Citizen under Umbrella */}
      <g transform="translate(114,96)">
        {/* Responder */}
        <circle cx="52" cy="34" r="16" fill="#C68652" />
        <path d="M35 30 C35 16 69 16 69 30 Z" fill="#1D4ED8" />
        <rect x="34" y="27" width="36" height="5" rx="2.5" fill="#FACC15" />
        <rect x="31" y="52" width="42" height="54" rx="13" fill="#1E3A8A" />
        <rect x="35" y="54" width="34" height="42" rx="8" fill="url(#evest)" />
        <rect x="35" y="70" width="34" height="5.5" fill="#FEF08A" opacity="0.92" />
        <rect x="35" y="81" width="34" height="5.5" fill="#FEF08A" opacity="0.92" />
        <rect x="36" y="102" width="13" height="40" rx="5" fill="#0F172A" />
        <rect x="55" y="102" width="13" height="40" rx="5" fill="#0F172A" />

        {/* Citizen with Umbrella */}
        <path d="M102 42 C118 12 174 12 190 42 Z" fill="#38BDF8" />
        <line x1="146" y1="42" x2="146" y2="92" stroke="#E2E8F0" strokeWidth="3" />
        <circle cx="146" cy="54" r="14" fill="#B97A4B" />
        <path d="M132 52 C132 40 160 40 160 52 C156 47 136 47 132 52 Z" fill="#1E293B" />
        <rect x="128" y="70" width="36" height="44" rx="12" fill="#F8FAFC" />
        <rect x="132" y="110" width="12" height="32" rx="5" fill="#334155" />
        <rect x="148" y="110" width="12" height="32" rx="5" fill="#334155" />
      </g>

      {/* Continuously Falling Rain Overlay */}
      <g stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round">
        {RAIN_DROPS.map((drop, i) => (
          <line
            key={i}
            x1={drop.x}
            y1="0"
            x2={drop.x - 10}
            y2="24"
            className="drrm-rain-drop"
            style={{ animationDelay: drop.delay, animationDuration: drop.dur }}
          />
        ))}
      </g>
    </svg>
  );
};
