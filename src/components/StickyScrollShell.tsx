import React, { useState } from 'react';
import { CITIZEN_PROFILE } from '../data/demoDrrmData';
import { useSettings } from '../context/SettingsContext';

interface StickyScrollShellProps {
  title: string;
  subtitle?: string;
  onOpenProfile: () => void;
  className?: string;
  children: React.ReactNode;
}

/**
 * Zero-jitter scroll wrapper with a compact floating GovServe DRRM sticky header
 * (no notification bell per requirement).
 */
export const StickyScrollShell: React.FC<StickyScrollShellProps> = ({
  title,
  subtitle,
  onOpenProfile,
  className = '',
  children,
}) => {
  const { triggerHaptic } = useSettings();
  const [scrolled, setScrolled] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    if (y > 135 && !scrolled) setScrolled(true);
    else if (y < 100 && scrolled) setScrolled(false);
  };

  return (
    <div className={`relative flex flex-col flex-1 min-h-0 overflow-hidden ${className}`}>
      <div
        aria-hidden={!scrolled}
        className={`absolute top-0 inset-x-0 z-30 bg-[#08193B]/96 backdrop-blur-md text-white pt-[calc(var(--app-safe-top)+8px)] pb-2.5 px-4 border-b border-blue-400/20 shadow-md flex items-center justify-between gap-2 transition-all duration-200 ${
          scrolled
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-7.5 w-7.5 rounded-full bg-white p-0.5 shrink-0">
            <img
              src="/logo-system.webp"
              alt="GovServe"
              className="h-full w-full object-contain rounded-full"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-extrabold text-sm leading-none truncate">
                {title}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-blue-500/30 text-[8.5px] font-extrabold text-sky-200 uppercase shrink-0">
                DRRM
              </span>
            </div>
            {subtitle && (
              <p className="text-[10px] text-sky-200/85 font-semibold truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic();
            onOpenProfile();
          }}
          aria-label="Open Profile"
          className="h-8 w-8 rounded-full bg-blue-600 ring-2 ring-sky-300/60 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 cursor-pointer"
        >
          {CITIZEN_PROFILE.initials}
        </button>
      </div>

      <div
        onScroll={handleScroll}
        className="flex flex-col flex-1 min-h-0 overflow-y-auto no-scrollbar pb-6"
      >
        {children}
      </div>
    </div>
  );
};
