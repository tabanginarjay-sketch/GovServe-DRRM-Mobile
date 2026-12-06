import React from 'react';
import {
  Sun,
  Moon,
  Smartphone,
  Globe,
  Lock,
  Fingerprint,
  ShieldCheck,
  MapPin,
  Eye,
  Info,
  HelpCircle,
  FileText,
  LogOut,
} from 'lucide-react';
import { toast } from 'sonner';
import { CITIZEN_PROFILE } from '../data/demoDrrmData';
import { DisasterHeader } from '../components/DisasterHeader';
import { StickyScrollShell } from '../components/StickyScrollShell';
import { useSettings } from '../context/SettingsContext';
import type { ThemePreference, TextSizePref } from '../types/drrm';

interface ProfileSettingsScreenProps {
  onLogout: () => void;
}

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors cursor-pointer ${
      checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
    }`}
  >
    <span
      className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const ProfileSettingsScreen: React.FC<ProfileSettingsScreenProps> = ({ onLogout }) => {
  const {
    settings,
    setTheme,
    setLanguage,
    setUseRegisteredHomeAddress,
    setTextSize,
    setReducedMotion,
    setHighContrast,
    setHapticsEnabled,
    triggerHaptic,
    t,
  } = useSettings();

  return (
    <StickyScrollShell
      title={t('Profile & Settings', 'Profile at Settings')}
      subtitle="Citizen Account & Preferences"
      onOpenProfile={() => {}}
      className="bg-[var(--bg-page)]"
    >
      <DisasterHeader
        title={t('Profile & Settings', 'Profile at Mga Setting')}
        subtitle={t(
          'Citizen account, appearance, privacy & accessibility',
          'Account ng mamamayan, tema, privacy at accessibility'
        )}
        onOpenProfile={() => {}}
      />

      <div className="px-4 -mt-4 relative z-20 space-y-4">
        {/* Citizen Account Card */}
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm flex items-center gap-3.5">
          <div className="h-13 w-13 rounded-2xl bg-gradient-to-br from-[#0B1E46] to-[#2563EB] text-white font-heading font-extrabold text-lg flex items-center justify-center shrink-0 shadow">
            {CITIZEN_PROFILE.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="font-heading font-extrabold text-sm truncate">
                {CITIZEN_PROFILE.fullName}
              </p>
              <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-sky-300 text-[9.5px] font-extrabold">
                {CITIZEN_PROFILE.role}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] truncate">{CITIZEN_PROFILE.email}</p>
            <p className="text-[10.5px] text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3 text-blue-600 shrink-0" />
              {CITIZEN_PROFILE.registeredAddress}, {CITIZEN_PROFILE.city}
            </p>
          </div>
        </div>

        {/* 1. APPEARANCE */}
        <section className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            {t('Appearance', 'Hitsura')}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: t('Light', 'Maliwanag'), icon: Sun },
                { id: 'dark', label: t('Dark', 'Madilim'), icon: Moon },
                { id: 'system', label: t('Device', 'Device'), icon: Smartphone },
              ] as Array<{ id: ThemePreference; label: string; icon: React.FC<{ className?: string }> }>
            ).map((opt) => {
              const Icon = opt.icon;
              const active = settings.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic();
                    setTheme(opt.id);
                  }}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-[var(--bg-surface-2)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. LANGUAGE */}
        <section className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-blue-600" />
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {t('Language', 'Wika')}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'en' as const, label: 'English (EN)' },
              { id: 'fil' as const, label: 'Filipino (PH)' },
            ].map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setLanguage(lang.id);
                }}
                className={`h-10 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                  settings.language === lang.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-[var(--bg-surface-2)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </section>

        {/* 3. PRIVACY */}
        <section className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-600" />
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {t('Privacy', 'Privacy')}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold">
                {t('Use Registered Address for Evacuation Assistance', 'Gamitin ang Address para sa Evacuation Assistance')}
              </p>
              <p className="text-[10.5px] text-[var(--text-muted)]">
                Pre-fills your barangay for shelter recommendations; never exposed publicly.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.privacy.useRegisteredHomeAddress}
              onChange={() => {
                triggerHaptic();
                setUseRegisteredHomeAddress(!settings.privacy.useRegisteredHomeAddress);
              }}
              label="Use registered address"
            />
          </div>
        </section>

        {/* 4. SECURITY (Honest UI Placeholders) */}
        <section className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                {t('Security', 'Seguridad')}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-2)] text-[9.5px] font-bold text-[var(--text-muted)]">
              Backend Pending
            </span>
          </div>
          {[
            { icon: Lock, title: 'MPIN / App PIN', desc: 'Connects to GovServe Citizen Auth backend' },
            { icon: Fingerprint, title: 'Biometric Login', desc: 'Requires native Keystore + backend challenge' },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.title}
                type="button"
                onClick={() => toast.info(`${row.title}: ${row.desc}`)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/70 text-left cursor-pointer"
              >
                <Icon className="h-4 w-4 text-blue-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold">{row.title}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">{row.desc}</p>
                </div>
              </button>
            );
          })}
        </section>

        {/* 5. ACCESSIBILITY */}
        <section className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-blue-600" />
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {t('Accessibility', 'Accessibility')}
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-semibold">{t('Text Size', 'Laki ng Teksto')}</span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'normal', label: 'Normal' },
                  { id: 'large', label: 'Large' },
                  { id: 'xl', label: 'XL' },
                ] as Array<{ id: TextSizePref; label: string }>
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic();
                    setTextSize(sz.id);
                  }}
                  className={`h-9 rounded-xl border text-xs font-bold cursor-pointer ${
                    settings.accessibility.textSize === sz.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold">{t('Reduced Motion', 'Bawasan ang Galaw')}</span>
            <ToggleSwitch
              checked={settings.accessibility.reducedMotion}
              onChange={() => setReducedMotion(!settings.accessibility.reducedMotion)}
              label="Reduced Motion"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold">{t('High Contrast', 'High Contrast')}</span>
            <ToggleSwitch
              checked={settings.accessibility.highContrast}
              onChange={() => setHighContrast(!settings.accessibility.highContrast)}
              label="High Contrast"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold">{t('Haptic Feedback', 'Haptic Feedback')}</span>
            <ToggleSwitch
              checked={settings.hapticsEnabled}
              onChange={() => setHapticsEnabled(!settings.hapticsEnabled)}
              label="Haptic Feedback"
            />
          </div>
        </section>

        {/* 6. ABOUT & SIGN OUT */}
        <section className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-600" />
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {t('About GovServe DRRM', 'Tungkol sa App')}
            </p>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            GovServe DRRM Citizen Mobile v2.0.0 — Aligned with drrm.govserve.online/citizen.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => toast.info('Aligned with RA 10173 (Data Privacy Act of 2012).')}
              className="h-9 rounded-xl bg-[var(--bg-surface-2)] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-blue-600" /> Terms &amp; Privacy
            </button>
            <button
              type="button"
              onClick={() => toast.info('Need help? Call QC Helpline 122 or email support@govserve.online')}
              className="h-9 rounded-xl bg-[var(--bg-surface-2)] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-blue-600" /> Help &amp; Support
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              onLogout();
            }}
            className="w-full py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>{t('Sign Out', 'Mag-log out')}</span>
          </button>
        </section>
      </div>
    </StickyScrollShell>
  );
};
