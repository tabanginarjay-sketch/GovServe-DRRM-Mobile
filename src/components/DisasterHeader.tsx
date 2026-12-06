import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { CITIZEN_PROFILE } from '../data/demoDrrmData';
import { useSettings } from '../context/SettingsContext';

interface DisasterHeaderProps {
  title: string;
  subtitle: string;
  onOpenProfile: () => void;
  rightSlot?: React.ReactNode;
}

export const HeaderMotionBackdrop: React.FC = () => (
  <>
    {/* Warm Fire Ember Glow (top-right) & Flood Glow (bottom-left) */}
    <div
      aria-hidden="true"
      className="drrm-fire-glow pointer-events-none absolute -top-12 -right-8 h-44 w-44 rounded-full"
    />
    <div
      aria-hidden="true"
      className="drrm-wave-glow pointer-events-none absolute -bottom-14 -left-10 h-44 w-44 rounded-full"
    />

    {/* Subtle Animated Rain Streaks across Header */}
    <svg
      aria-hidden="true"
      viewBox="0 0 360 140"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
      fill="none"
    >
      {[55, 115, 175, 240, 295, 340].map((x, idx) => (
        <line
          key={x}
          x1={x}
          y1="0"
          x2={x - 9}
          y2="20"
          stroke="#BAE6FD"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="drrm-rain-drop"
          style={{ animationDelay: `${idx * 0.22}s`, animationDuration: `${0.95 + (idx % 3) * 0.14}s` }}
        />
      ))}
    </svg>

    {/* Subtle Quezon City Skyline + Radar Ring (Right Backdrop) */}
    <svg
      aria-hidden="true"
      viewBox="0 0 220 90"
      className="pointer-events-none absolute right-1 bottom-2 w-48 h-20 opacity-20"
      fill="none"
    >
      <circle cx="170" cy="36" r="18" stroke="#7DD3FC" strokeWidth="1.5" className="drrm-radar-ring" />
      <circle
        cx="170"
        cy="36"
        r="18"
        stroke="#7DD3FC"
        strokeWidth="1.2"
        className="drrm-radar-ring"
        style={{ animationDelay: '1.4s' }}
      />
      <g fill="#93C5FD">
        <rect x="20" y="42" width="18" height="48" rx="2" />
        <rect x="44" y="30" width="22" height="60" rx="2" />
        <path d="M84 90 L92 14 L98 14 L106 90 Z" />
        <rect x="122" y="38" width="26" height="52" rx="2" />
        <rect x="156" y="48" width="38" height="42" rx="2" />
      </g>
    </svg>

    {/* Animated Seismic Pulse Waveform */}
    <svg
      aria-hidden="true"
      viewBox="0 0 360 36"
      className="pointer-events-none absolute right-2 top-12 w-44 h-9 opacity-40"
      fill="none"
    >
      <path
        d="M0 18 L55 18 L70 18 L82 6 L92 31 L104 3 L116 28 L128 14 L142 18 L210 18 L224 10 L234 26 L246 18 L360 18"
        stroke="#FB923C"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="drrm-seismic-line"
      />
    </svg>

    {/* Flowing Bottom Flood Wave Silhouette */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-5 overflow-hidden opacity-25"
    >
      <svg viewBox="0 0 800 32" preserveAspectRatio="none" className="drrm-wave-svg w-[200%] h-full">
        <path
          d="M0 16 Q 50 4, 100 16 T 200 16 T 300 16 T 400 16 T 500 16 T 600 16 T 700 16 T 800 16 L 800 32 L 0 32 Z"
          fill="#93C5FD"
        />
      </svg>
    </div>
  </>
);

/**
 * GovServe Royal Navy Civic Header (Website-aligned — no notification bell per requirement).
 */
export const DisasterHeader: React.FC<DisasterHeaderProps> = ({
  title,
  subtitle,
  onOpenProfile,
  rightSlot,
}) => {
  const { settings, setLanguage, triggerHaptic } = useSettings();

  return (
    <header className="shrink-0 drrm-disaster-header text-white pt-[calc(var(--app-safe-top)+12px)] px-4 pb-8 rounded-b-[28px] shadow-[0_12px_28px_-12px_rgba(7,21,51,0.55)] border-b border-blue-400/20">
      <HeaderMotionBackdrop />

      <div className="relative z-10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0 shadow-md ring-2 ring-sky-300/60">
              <img
                src="/logo-system.webp"
                alt="GovServe"
                className="h-full w-full object-contain rounded-full"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-[15px] leading-none tracking-tight text-white">
                  GovServe
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[9px] font-extrabold uppercase tracking-wider text-sky-200 border border-white/15">
                  DRRM
                </span>
              </div>
              <p className="text-[10.5px] text-sky-200/85 font-semibold mt-0.5 truncate">
                Citizen Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                setLanguage(settings.language === 'en' ? 'fil' : 'en');
              }}
              aria-label="Toggle language"
              className="h-8 px-2.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-[10.5px] font-extrabold text-white transition cursor-pointer"
            >
              {settings.language === 'en' ? 'EN' : 'PH'}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                onOpenProfile();
              }}
              aria-label="Citizen Profile"
              className="h-8.5 w-8.5 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 ring-2 ring-sky-300/70 text-white text-xs font-extrabold flex items-center justify-center cursor-pointer shadow"
            >
              {CITIZEN_PROFILE.initials}
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-heading font-extrabold text-xl leading-tight tracking-tight text-white">
              {title}
            </h1>
            <p className="text-xs text-sky-100/85 mt-0.5">{subtitle}</p>
          </div>
          {rightSlot || (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/12 border border-white/15 text-[10px] font-bold text-sky-100 shrink-0">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              <span>QC</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
