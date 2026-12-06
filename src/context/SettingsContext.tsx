import React, { createContext, useContext, useEffect, useState } from 'react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';
import type { AppSettings, LanguageCode, ThemePreference, TextSizePref } from '../types/drrm';

const STORAGE_KEY = 'govserve_drrm_settings_v2';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
  privacy: {
    useRegisteredHomeAddress: true,
  },
  accessibility: {
    textSize: 'normal',
    reducedMotion: false,
    highContrast: false,
  },
  hapticsEnabled: true,
};

interface SettingsContextValue {
  settings: AppSettings;
  resolvedDark: boolean;
  setTheme: (theme: ThemePreference) => void;
  setLanguage: (lang: LanguageCode) => void;
  setUseRegisteredHomeAddress: (val: boolean) => void;
  setTextSize: (size: TextSizePref) => void;
  setReducedMotion: (val: boolean) => void;
  setHighContrast: (val: boolean) => void;
  setHapticsEnabled: (val: boolean) => void;
  triggerHaptic: () => void;
  t: (en: string, fil: string) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function loadStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      privacy: { ...DEFAULT_SETTINGS.privacy, ...(parsed.privacy || {}) },
      accessibility: { ...DEFAULT_SETTINGS.accessibility, ...(parsed.accessibility || {}) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(loadStoredSettings);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedDark =
    settings.theme === 'dark' || (settings.theme === 'system' && systemDark);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      localStorage.setItem('govserve_drrm_theme', settings.theme);
    } catch {
      // ignore storage errors
    }
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedDark);
    root.style.colorScheme = resolvedDark ? 'dark' : 'light';
    root.setAttribute('data-text-scale', settings.accessibility.textSize);
    root.setAttribute('data-motion', settings.accessibility.reducedMotion ? 'reduced' : 'full');
    root.setAttribute('data-contrast', settings.accessibility.highContrast ? 'high' : 'normal');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolvedDark ? '#060D1C' : '#EEF4FD');
  }, [settings, resolvedDark]);

  const triggerHaptic = () => {
    if (!settings.hapticsEnabled || settings.accessibility.reducedMotion) return;
    if (Capacitor.isNativePlatform()) {
      Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    }
  };

  const t = (en: string, fil: string) => (settings.language === 'fil' ? fil : en);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        resolvedDark,
        setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
        setLanguage: (language) => setSettings((s) => ({ ...s, language })),
        setUseRegisteredHomeAddress: (useRegisteredHomeAddress) =>
          setSettings((s) => ({ ...s, privacy: { ...s.privacy, useRegisteredHomeAddress } })),
        setTextSize: (textSize) =>
          setSettings((s) => ({ ...s, accessibility: { ...s.accessibility, textSize } })),
        setReducedMotion: (reducedMotion) =>
          setSettings((s) => ({ ...s, accessibility: { ...s.accessibility, reducedMotion } })),
        setHighContrast: (highContrast) =>
          setSettings((s) => ({ ...s, accessibility: { ...s.accessibility, highContrast } })),
        setHapticsEnabled: (hapticsEnabled) => setSettings((s) => ({ ...s, hapticsEnabled })),
        triggerHaptic,
        t,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
