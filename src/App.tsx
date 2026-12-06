import React, { useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { Home, Siren, LayoutGrid, ClipboardList, User, ShieldCheck } from 'lucide-react';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import {
  INITIAL_DEMO_DONATIONS,
  INITIAL_DEMO_RELIEF_CLAIMS,
  INITIAL_DEMO_REPORTS,
} from './data/demoDrrmData';
import type { AppTab, CitizenReport, DonationRecord, ReliefClaimItem } from './types/drrm';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ReportScreen } from './screens/ReportScreen';
import { ServicesScreen, type ServiceModalId } from './screens/ServicesScreen';
import { ActivityScreen } from './screens/ActivityScreen';
import { ProfileSettingsScreen } from './screens/ProfileSettingsScreen';
import { DesktopShowcaseFrame } from './components/DesktopShowcaseFrame';

const AppContent: React.FC = () => {
  const { settings, resolvedDark, triggerHaptic, t } = useSettings();
  const [booting, setBooting] = useState(true);
  const [authenticated, setAuthenticated] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [activitySection, setActivitySection] = useState<'reports' | 'claims' | 'donations'>('reports');
  const [serviceModal, setServiceModal] = useState<ServiceModalId | null>(null);

  const [reports, setReports] = useState<CitizenReport[]>(INITIAL_DEMO_REPORTS);
  const [claims, setClaims] = useState<ReliefClaimItem[]>(INITIAL_DEMO_RELIEF_CLAIMS);
  const [donations, setDonations] = useState<DonationRecord[]>(INITIAL_DEMO_DONATIONS);

  useEffect(() => {
    const timer = setTimeout(
      () => setBooting(false),
      settings.accessibility.reducedMotion ? 150 : 500
    );
    return () => clearTimeout(timer);
  }, [settings.accessibility.reducedMotion]);

  // EXACT 5-ITEM NAVIGATION: Home, Report, Services, Activity, Profile
  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'home', label: t('Home', 'Home'), icon: Home },
    { id: 'report', label: t('Report', 'Ulat'), icon: Siren },
    { id: 'services', label: t('Services', 'Serbisyo'), icon: LayoutGrid },
    { id: 'activity', label: t('Activity', 'Aktibidad'), icon: ClipboardList },
    { id: 'profile', label: t('Profile', 'Profile'), icon: User },
  ];

  const handleOpenActivity = (section: 'reports' | 'claims' | 'donations' = 'reports') => {
    setActivitySection(section);
    setActiveTab('activity');
  };

  const handleOpenServices = (modal?: ServiceModalId) => {
    if (modal) setServiceModal(modal);
    setActiveTab('services');
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setActiveTab('home');
    toast.info('Signed out of GovServe Citizen Portal.');
  };

  return (
    <DesktopShowcaseFrame>
      <Toaster position="top-center" theme={resolvedDark ? 'dark' : 'light'} richColors />

      {booting ? (
        <div className="h-full w-full drrm-disaster-header flex flex-col items-center justify-between text-white px-6 pt-[calc(var(--app-safe-top)+24px)] pb-[calc(var(--app-safe-bottom)+32px)] select-none">
          <div className="relative z-10 pt-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/22 text-[10.5px] font-extrabold tracking-wide text-sky-100">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>GovServe · Quezon City</span>
            </span>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center my-auto">
            <div className="h-24 w-24 rounded-full bg-white p-2 shadow-2xl ring-4 ring-sky-300/45 mb-5 flex items-center justify-center">
              <img
                src="/logo-system.webp"
                alt="GovServe"
                className="h-full w-full object-contain rounded-full"
              />
            </div>
            <h1 className="font-heading font-extrabold text-[26px] leading-none tracking-tight">
              GovServe <span className="text-sky-300">DRRM</span>
            </h1>
            <p className="text-[12px] text-sky-100/85 font-semibold mt-2">
              Quezon City Citizen Portal
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-amber-200/95">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              <span>QC DRRMO · Official Citizen App</span>
            </div>
          </div>
        </div>
      ) : !authenticated ? (
        <LoginScreen
          onLoginSuccess={() => {
            setAuthenticated(true);
            setActiveTab('home');
          }}
        />
      ) : (
        <div className="h-full w-full flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)] overflow-hidden relative">
          <main className="flex-1 flex flex-col min-h-0 min-w-0 relative overflow-hidden">
            {activeTab === 'home' && (
              <HomeScreen
                reports={reports}
                claims={claims}
                donations={donations}
                onOpenReport={() => setActiveTab('report')}
                onOpenActivity={handleOpenActivity}
                onOpenServices={handleOpenServices}
                onOpenProfile={() => setActiveTab('profile')}
              />
            )}
            {activeTab === 'report' && (
              <ReportScreen
                onOpenProfile={() => setActiveTab('profile')}
                onSubmitReport={(rep) => setReports((prev) => [rep, ...prev])}
                onViewReportLogs={() => handleOpenActivity('reports')}
              />
            )}
            {activeTab === 'services' && (
              <ServicesScreen
                initialModal={serviceModal}
                onClearInitialModal={() => setServiceModal(null)}
                donations={donations}
                claims={claims}
                onAddDonation={(d) => setDonations((prev) => [d, ...prev])}
                onAddClaim={(c) => setClaims((prev) => [c, ...prev])}
                onOpenProfile={() => setActiveTab('profile')}
                onOpenActivity={handleOpenActivity}
              />
            )}
            {activeTab === 'activity' && (
              <ActivityScreen
                key={activitySection}
                initialSection={activitySection}
                reports={reports}
                claims={claims}
                donations={donations}
                onOpenProfile={() => setActiveTab('profile')}
                onOpenReport={() => setActiveTab('report')}
                onOpenDonate={() => handleOpenServices('donate')}
                onOpenRelief={() => handleOpenServices('relief')}
              />
            )}
            {activeTab === 'profile' && <ProfileSettingsScreen onLogout={handleLogout} />}
          </main>

          {/* 5-TAB BOTTOM NAVIGATION: Home, Report, Services, Activity, Profile */}
          <nav
            aria-label="Primary Navigation"
            className="shrink-0 bg-[var(--bg-surface)]/97 backdrop-blur-md border-t border-[var(--border-subtle)] px-1.5 pt-1.5 pb-[calc(var(--app-safe-bottom)+6px)] z-[600]"
          >
            <div className="grid grid-cols-5 gap-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic();
                      setActiveTab(item.id);
                    }}
                    className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
                      active
                        ? 'text-blue-600 dark:text-sky-300'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <div
                      className={`relative h-7 w-11 rounded-full flex items-center justify-center transition ${
                        active ? 'bg-blue-50 dark:bg-blue-950/70' : ''
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <span
                      className={`text-[10px] mt-0.5 truncate max-w-full ${
                        active ? 'font-extrabold' : 'font-semibold'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}
    </DesktopShowcaseFrame>
  );
};

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}
