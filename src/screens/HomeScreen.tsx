import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Siren,
  Sparkles,
  ClipboardList,
  Package,
  HeartHandshake,
  ShieldCheck,
  ChevronRight,
  PhoneCall,
  CheckSquare,
  Users,
  BookOpen,
  Cloud,
} from 'lucide-react';
import { CITIZEN_PROFILE } from '../data/demoDrrmData';
import type { CitizenReport, DonationRecord, ReliefClaimItem } from '../types/drrm';
import type { ServiceModalId } from './ServicesScreen';
import { StickyScrollShell } from '../components/StickyScrollShell';
import { HeaderMotionBackdrop } from '../components/DisasterHeader';
import { AnimatedEmergencyScene } from '../components/AnimatedEmergencyScene';
import { useSettings } from '../context/SettingsContext';

interface HomeScreenProps {
  reports: CitizenReport[];
  claims: ReliefClaimItem[];
  donations: DonationRecord[];
  onOpenReport: () => void;
  onOpenActivity: (tab?: 'reports' | 'claims' | 'donations') => void;
  onOpenServices: (modal?: ServiceModalId) => void;
  onOpenProfile: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  reports,
  claims,
  donations,
  onOpenReport,
  onOpenActivity,
  onOpenServices,
  onOpenProfile,
}) => {
  const { settings, triggerHaptic, t } = useSettings();
  const reduced = settings.accessibility.reducedMotion;

  const activeReports = reports.filter((r) => r.status !== 'Resolved').length;
  const pendingClaims = claims.filter((c) => c.status !== 'Claimed').length;
  const completedClaims = claims.filter((c) => c.status === 'Claimed').length;

  const checklistReady = useMemo(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('govserve_drrm_checklist_v1') || '{}');
      return Object.values(saved).filter(Boolean).length;
    } catch {
      return 0;
    }
  }, []);

  const locationDisplay = settings.privacy.useRegisteredHomeAddress
    ? `${CITIZEN_PROFILE.registeredAddress}, ${CITIZEN_PROFILE.city}`
    : CITIZEN_PROFILE.city;

  return (
    <StickyScrollShell
      title="GovServe"
      subtitle={locationDisplay}
      onOpenProfile={onOpenProfile}
      className="bg-[var(--bg-page)]"
    >
      {/* A. PERSONALIZED WELCOME HEADER (Animated Disaster Motion Backdrop) */}
      <header className="shrink-0 drrm-disaster-header text-white pt-[calc(var(--app-safe-top)+12px)] px-4 pb-6 rounded-b-[28px] shadow-[0_14px_32px_-16px_rgba(7,21,51,0.6)]">
        <HeaderMotionBackdrop />

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-full bg-white p-0.5 shadow-md ring-2 ring-sky-300/60 shrink-0">
                <img
                  src="/logo-system.webp"
                  alt="GovServe"
                  className="h-full w-full object-contain rounded-full"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-heading font-extrabold text-[15px] leading-none tracking-tight">
                    GovServe
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-white/15 border border-white/15 text-[9px] font-extrabold uppercase tracking-wider text-sky-200">
                    DRRM
                  </span>
                </div>
                <p className="text-[10.5px] text-sky-200/85 font-semibold mt-0.5">
                  Citizen Portal • Dashboard
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="px-2.5 py-1 rounded-xl bg-white/12 border border-white/15 text-right">
                <p className="text-[9px] font-bold text-sky-200 uppercase leading-none">
                  {CITIZEN_PROFILE.weatherSample.city}
                </p>
                <p className="text-[10.5px] font-extrabold flex items-center gap-1 mt-0.5">
                  <Cloud className="h-3 w-3 text-amber-300" />
                  {CITIZEN_PROFILE.weatherSample.tempC}°C
                </p>
              </div>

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

          <div className="space-y-1">
            <h1 className="font-heading font-extrabold text-[21px] leading-tight tracking-tight">
              Welcome, {CITIZEN_PROFILE.fullName}!
            </h1>
            <p className="text-[11.5px] text-sky-100/85 leading-relaxed">
              {t(
                'Access your resident account, report emergencies, track relief distributions, and check shelter assistance.',
                'I-access ang iyong resident account, mag-ulat ng emergency, at tingnan ang relief at shelter assistance.'
              )}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-sky-100 truncate">
              <MapPin className="h-3.5 w-3.5 text-sky-300 shrink-0" />
              <span className="truncate">{locationDisplay}</span>
            </span>
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-200 shrink-0">
              Portal Preview
            </span>
          </div>
        </motion.div>
      </header>

      <div className="px-4 pt-4 space-y-5">
        {/* B. EMERGENCY ASSISTANCE HERO CARD (Filipino QC DRRMO Illustration) */}
        <section aria-label="Emergency Assistance">
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              triggerHaptic();
              onOpenReport();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenReport();
              }
            }}
            className="w-full text-left rounded-[24px] bg-[var(--bg-surface)] shadow-[0_14px_30px_-14px_rgba(11,30,70,0.28)] overflow-hidden cursor-pointer active:scale-[0.985] transition"
          >
            <div className="relative h-40 w-full bg-[#071533] overflow-hidden">
              <AnimatedEmergencyScene />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071533]/80 via-transparent to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-red-600 text-white text-[9.5px] font-extrabold uppercase tracking-wide flex items-center gap-1 shadow">
                <Siren className="h-3 w-3 animate-pulse" />
                Disaster &amp; Emergency Report
              </span>
            </div>

            <div className="p-4 space-y-2.5">
              <div>
                <h2 className="font-heading font-extrabold text-[16px] text-[#0B1E46] dark:text-white leading-snug">
                  Report an Emergency
                </h2>
                <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed mt-0.5">
                  Submit flood, fire, earthquake, landslide, or rescue reports with photos and
                  track verification status.
                </p>
              </div>
              <span className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm">
                <Siren className="h-4 w-4" />
                <span>Report an Emergency</span>
                <ChevronRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </section>

        {/* C. AI EVACUATION ASSISTANCE PROMOTION CARD */}
        <section aria-label="AI Evacuation Assistance">
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              triggerHaptic();
              onOpenServices('evacuation');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenServices('evacuation');
              }
            }}
            className="w-full text-left rounded-[24px] bg-gradient-to-br from-[#081A40] to-[#174094] text-white shadow-[0_14px_30px_-14px_rgba(8,26,64,0.55)] overflow-hidden cursor-pointer active:scale-[0.985] transition"
          >
            <div className="relative h-32 w-full overflow-hidden">
              <img
                src="/images/pinoy_evacuation_shelter.jpg"
                alt="Philippine evacuation center with modular family tents"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081A40] via-[#081A40]/35 to-transparent" />
              <span className="absolute top-2.5 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#0B1E46] text-[9.5px] font-extrabold inline-flex items-center gap-1 shadow">
                <Sparkles className="h-3 w-3 text-blue-600" />
                AI Evacuation Assistance
              </span>
            </div>

            <div className="px-4 pb-4 pt-1 space-y-2.5">
              <div>
                <h2 className="font-heading font-extrabold text-[15.5px] leading-snug">
                  Check Nearby Shelters &amp; Guidance
                </h2>
                <p className="text-[11px] text-sky-100/85 mt-0.5 leading-relaxed">
                  {settings.privacy.useRegisteredHomeAddress
                    ? `Based on your registered address (${CITIZEN_PROFILE.registeredAddress}).`
                    : 'Search evacuation centers by barangay and ask preparedness questions.'}
                </p>
              </div>
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[10px] font-bold text-amber-200">
                  Sample shelter directory • Verify locally
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white text-[#0B1E46] text-[11px] font-extrabold">
                  Check Shelters <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* D. MY ACTIVITY (Asymmetric Bento Matching Website Portal Counts) */}
        <section aria-label="My Activity" className="space-y-2.5">
          <div className="flex items-baseline justify-between px-0.5">
            <h2 className="font-heading font-extrabold text-[15px] text-[#0B1E46] dark:text-white">
              My Activity
            </h2>
            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                onOpenActivity('reports');
              }}
              className="text-[11.5px] font-extrabold text-blue-600 dark:text-sky-300 cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-12 gap-2.5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                onOpenActivity('reports');
              }}
              className="col-span-5 text-left p-3.5 rounded-[20px] bg-[var(--bg-surface)] shadow-[0_6px_20px_-10px_rgba(11,30,70,0.14)] flex flex-col justify-between gap-2 active:scale-[0.985] transition cursor-pointer"
            >
              <div className="h-8.5 w-8.5 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-300 flex items-center justify-center">
                <ClipboardList className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="font-heading font-extrabold text-[26px] leading-none">
                  {activeReports}
                </p>
                <p className="text-[11px] font-bold text-[var(--text-muted)] mt-1 leading-tight">
                  My Active Reports
                </p>
              </div>
            </button>

            <div className="col-span-7 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  onOpenActivity('claims');
                }}
                className="text-left p-3 rounded-[18px] bg-[var(--bg-surface)] shadow-[0_6px_20px_-10px_rgba(11,30,70,0.14)] flex items-center justify-between gap-2 active:scale-[0.985] transition cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-8.5 w-8.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-sky-300 flex items-center justify-center">
                    <Package className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-heading font-extrabold text-sm leading-none">
                      {pendingClaims} Pending · {completedClaims} Claimed
                    </p>
                    <p className="text-[10.5px] font-semibold text-[var(--text-muted)] mt-0.5">
                      Relief Claims
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  onOpenActivity('donations');
                }}
                className="text-left p-3 rounded-[18px] bg-[var(--bg-surface)] shadow-[0_6px_20px_-10px_rgba(11,30,70,0.14)] flex items-center justify-between gap-2 active:scale-[0.985] transition cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-8.5 w-8.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                    <HeartHandshake className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-heading font-extrabold text-sm leading-none">
                      {donations.length} Donations
                    </p>
                    <p className="text-[10.5px] font-semibold text-[var(--text-muted)] mt-0.5">
                      My Donations History
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              </button>
            </div>
          </div>
        </section>

        {/* E. EXPLORE SERVICES (Authentic Filipino DRRM Photo Cards) */}
        <section aria-label="Explore Services" className="space-y-2.5">
          <h2 className="font-heading font-extrabold text-[15px] text-[#0B1E46] dark:text-white px-0.5">
            Explore Services
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                {
                  title: 'My Report Logs',
                  sub: 'Track status & timeline',
                  image: '/images/pinoy_report_logs.jpg',
                  icon: ClipboardList,
                  tone: 'bg-blue-600 text-white',
                  action: () => onOpenActivity('reports'),
                },
                {
                  title: 'Relief Claim',
                  sub: 'Programs & requirements',
                  image: '/images/pinoy_relief_claim.jpg',
                  icon: Package,
                  tone: 'bg-sky-600 text-white',
                  action: () => onOpenServices('relief'),
                },
                {
                  title: 'Donate Relief',
                  sub: 'Schedule relief drop-off',
                  image: '/images/pinoy_donate_relief.jpg',
                  icon: HeartHandshake,
                  tone: 'bg-rose-600 text-white',
                  action: () => onOpenServices('donate'),
                },
                {
                  title: 'Emergency Hotlines',
                  sub: 'QC 122, 911, BFP, PNP',
                  image: '/images/pinoy_emergency_hotlines.jpg',
                  icon: PhoneCall,
                  tone: 'bg-emerald-600 text-white',
                  action: () => onOpenServices('hotlines'),
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    triggerHaptic();
                    item.action();
                  }}
                  className="text-left rounded-[20px] bg-[var(--bg-surface)] shadow-[0_8px_22px_-12px_rgba(11,30,70,0.22)] overflow-hidden active:scale-[0.98] transition cursor-pointer"
                >
                  <div className="relative h-24 w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E46]/70 via-transparent to-transparent" />
                    <span
                      className={`absolute bottom-2 left-2.5 h-7 w-7 rounded-lg flex items-center justify-center shadow ${item.tone}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-extrabold leading-tight">{item.title}</p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate">
                      {item.sub}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* F. PREPAREDNESS CENTER (Authentic Filipino Emergency Preparedness Photo) */}
        <section aria-label="Preparedness Center">
          <div className="rounded-[24px] bg-[var(--bg-surface)] shadow-[0_12px_28px_-14px_rgba(11,30,70,0.2)] overflow-hidden">
            <div className="relative h-32 w-full overflow-hidden">
              <img
                src="/images/pinoy_preparedness.jpg"
                alt="Filipino Disaster Preparedness & First Aid Station"
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E46]/80 via-[#0B1E46]/20 to-transparent" />
              <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-end justify-between text-white">
                <div>
                  <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-sky-200">
                    Preparedness Center
                  </p>
                  <h2 className="font-heading font-extrabold text-base leading-tight">
                    Ready for Any Emergency?
                  </h2>
                </div>
                <ShieldCheck className="h-6 w-6 text-emerald-300 shrink-0" />
              </div>
            </div>

            <div className="p-3 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  onOpenServices('checklist');
                }}
                className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] text-center space-y-1 cursor-pointer"
              >
                <CheckSquare className="h-4 w-4 text-emerald-600 mx-auto" />
                <p className="text-[10.5px] font-extrabold leading-tight">Go Bag</p>
                <p className="text-[9px] text-[var(--text-muted)]">{checklistReady}/7 ready</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  onOpenServices('family-plan');
                }}
                className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] text-center space-y-1 cursor-pointer"
              >
                <Users className="h-4 w-4 text-blue-600 mx-auto" />
                <p className="text-[10.5px] font-extrabold leading-tight">Family Plan</p>
                <p className="text-[9px] text-[var(--text-muted)]">Saved local</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  onOpenServices('guides');
                }}
                className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] text-center space-y-1 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-indigo-600 mx-auto" />
                <p className="text-[10.5px] font-extrabold leading-tight">Safety Guides</p>
                <p className="text-[9px] text-[var(--text-muted)]">Offline ready</p>
              </button>
            </div>
          </div>
        </section>
      </div>
    </StickyScrollShell>
  );
};
