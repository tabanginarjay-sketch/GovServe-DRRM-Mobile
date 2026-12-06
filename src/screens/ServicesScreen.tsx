import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles,
  Package,
  HeartHandshake,
  PhoneCall,
  BookOpen,
  Users,
  CheckSquare,
  ChevronRight,
  Search,
  X,
  Send,
  Phone,
  CheckCircle2,
  Circle,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ACCEPTED_DONATION_TYPES,
  CITIZEN_PROFILE,
  DEMO_RELIEF_PROGRAMS,
  DEMO_SHELTERS,
  EMERGENCY_CONTACTS,
} from '../data/demoDrrmData';
import type { DonationRecord, FamilyEmergencyPlan, ReliefClaimItem } from '../types/drrm';
import { DisasterHeader } from '../components/DisasterHeader';
import { StickyScrollShell } from '../components/StickyScrollShell';
import { useSettings } from '../context/SettingsContext';

export type ServiceModalId =
  | 'evacuation'
  | 'relief'
  | 'donate'
  | 'hotlines'
  | 'checklist'
  | 'family-plan'
  | 'guides'
  | 'ai-assistant';

interface ServicesScreenProps {
  initialModal?: ServiceModalId | null;
  onClearInitialModal?: () => void;
  donations: DonationRecord[];
  claims: ReliefClaimItem[];
  onAddDonation: (don: DonationRecord) => void;
  onAddClaim: (claim: ReliefClaimItem) => void;
  onOpenProfile: () => void;
  onOpenActivity: (section: 'reports' | 'claims' | 'donations') => void;
}

const CHECKLIST_ITEMS = [
  'Go Bag (ready to grab)',
  'Drinking water (3 days per person)',
  'Ready-to-eat food (3 days)',
  'Maintenance medicine & first-aid kit',
  'Valid IDs & important documents (waterproof pouch)',
  'Power bank, LED flashlight & extra batteries',
  'Whistle & written family contact list',
];

const SAFETY_GUIDES = [
  {
    title: 'Flood Safety Guide',
    tips: [
      'Never walk or drive through floodwater.',
      'Turn off the main electrical breaker if water enters your home.',
      'Move documents and medicines to higher ground and evacuate early when advised.',
    ],
  },
  {
    title: 'Fire Safety Guide',
    tips: [
      'Call 911 or BFP QC (02) 8924-1922 immediately.',
      'Stay low beneath smoke and test doors before opening.',
      'Plan two exit routes and never re-enter until cleared by BFP.',
    ],
  },
  {
    title: 'Earthquake Safety Guide',
    tips: [
      'DROP, COVER under sturdy furniture, and HOLD ON.',
      'Stay away from glass, cabinets, and power lines.',
      'Expect aftershocks and check for gas or structural hazards.',
    ],
  },
  {
    title: 'Storm Preparedness',
    tips: [
      'Follow official PAGASA bulletins and QC DRRMO advisories.',
      'Charge power banks and store 3 days of drinking water.',
      'Secure loose roof sheets and outdoor items before winds intensify.',
    ],
  },
];

function answerDrrmQuestion(q: string): string {
  const lower = q.toLowerCase();
  if (lower.includes('fire') || lower.includes('sunog') || lower.includes('trapped') || lower.includes('hurt')) {
    return 'URGENT: If someone is in immediate danger, call QC Helpline 122, 911, or BFP QC (02) 8924-1922 right away. For non-life-threatening reports, use the Report tab to log details and photos.';
  }
  if (lower.includes('evac') || lower.includes('shelter') || lower.includes('baha') || lower.includes('flood')) {
    return 'Check AI Evacuation Assistance under Services to search sample shelters by barangay (e.g., Commonwealth Elementary School). Bring your Go Bag, IDs, and medicines. Always verify live shelter status with your barangay hall.';
  }
  if (lower.includes('relief') || lower.includes('claim') || lower.includes('ayuda')) {
    return 'Relief Claim programs require a valid ID and barangay verification when distribution is officially announced by QC DRRMO. Check Services → Relief Claim and Activity → Claims for status.';
  }
  if (lower.includes('report') || lower.includes('ulat')) {
    return 'Tap the Report tab, pick the incident type, enter the barangay & landmark, describe the situation, attach photos if safe, review your entry, and submit to receive a DRRM reference code.';
  }
  return 'I can help with reporting steps, evacuation preparedness, relief claim requirements, and flood/fire/earthquake safety. For urgent life-safety emergencies, please call 122 or 911 immediately.';
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({
  initialModal,
  onClearInitialModal,
  donations,
  claims,
  onAddDonation,
  onAddClaim,
  onOpenProfile,
  onOpenActivity,
}) => {
  const { settings, triggerHaptic, t } = useSettings();
  const [modal, setModal] = useState<ServiceModalId | null>(initialModal || null);
  const [shelterQuery, setShelterQuery] = useState(
    settings.privacy.useRegisteredHomeAddress ? CITIZEN_PROFILE.registeredBarangay : ''
  );

  // Donation form state
  const [donCategory, setDonCategory] = useState(ACCEPTED_DONATION_TYPES[0]);
  const [donSummary, setDonSummary] = useState('');

  // Checklist state
  const [checked, setChecked] = useState<Record<number, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('govserve_drrm_checklist_v1') || '{}');
    } catch {
      return {};
    }
  });

  // Family Emergency Plan state (persisted locally on device)
  const [plan, setPlan] = useState<FamilyEmergencyPlan>(() => {
    try {
      const raw = localStorage.getItem('govserve_drrm_family_plan_v1');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      meetingPoint: 'Commonwealth Elementary School Front Gate',
      alternateMeetingPoint: 'Barangay Commonwealth Hall',
      primaryContactName: '',
      primaryContactPhone: '',
      medicalNotes: '',
      updatedAt: 'Not yet saved',
    };
  });

  // AI DRRM Assistant chat state
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<Array<{ role: 'ai' | 'user'; text: string }>>([
    {
      role: 'ai',
      text: 'Hello! I am the GovServe AI DRRM Assistant. Ask me about reporting procedures, evacuation preparation, relief claim requirements, or flood/fire/earthquake safety.',
    },
  ]);

  useEffect(() => {
    if (initialModal) {
      setModal(initialModal);
      onClearInitialModal?.();
    }
  }, [initialModal, onClearInitialModal]);

  const toggleCheck = (idx: number) => {
    triggerHaptic();
    setChecked((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      localStorage.setItem('govserve_drrm_checklist_v1', JSON.stringify(next));
      return next;
    });
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic();
    const updated = { ...plan, updatedAt: new Date().toLocaleDateString() };
    setPlan(updated);
    localStorage.setItem('govserve_drrm_family_plan_v1', JSON.stringify(updated));
    toast.success('Family Emergency Plan saved privately on this device.');
  };

  const handleSubmitDonation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donSummary.trim()) {
      toast.error('Please describe the relief items you are donating.');
      return;
    }
    triggerHaptic();
    const code = `DON-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    onAddDonation({
      id: `don-${Date.now()}`,
      code,
      category: donCategory,
      itemSummary: donSummary.trim(),
      dropoffCenter: 'QC DRRMO Central Relief Staging Hub',
      status: 'Scheduled',
      date: 'Today',
      isDemoData: true,
    });
    setDonSummary('');
    toast.success(`In-kind donation pledge ${code} recorded.`);
    setModal(null);
    onOpenActivity('donations');
  };

  const handleRequestDemoClaim = (progTitle: string) => {
    triggerHaptic();
    const code = `CLM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    onAddClaim({
      id: `clm-${Date.now()}`,
      code,
      kitName: progTitle,
      barangay: `Brgy. ${CITIZEN_PROFILE.registeredBarangay}`,
      status: 'Pending Verification',
      requestedAt: 'Today',
      pickupCenter: 'Barangay Commonwealth Distribution Desk',
      instructions: 'Present your valid Citizen ID once verified by barangay DRRM staff.',
      isDemoData: true,
    });
    toast.success(`Sample relief claim ${code} logged in Activity → Claims.`);
  };

  const handleSendAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    const q = aiInput.trim();
    setAiInput('');
    setAiMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'ai', text: answerDrrmQuestion(q) },
    ]);
  };

  const filteredShelters = DEMO_SHELTERS.filter(
    (s) =>
      !shelterQuery.trim() ||
      s.barangay.toLowerCase().includes(shelterQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(shelterQuery.toLowerCase())
  );

  return (
    <StickyScrollShell
      title={t('Citizen Services', 'Mga Serbisyo')}
      subtitle="GovServe DRRM Portal Modules"
      onOpenProfile={onOpenProfile}
      className="bg-[var(--bg-page)]"
    >
      <DisasterHeader
        title={t('Citizen DRRM Services', 'Mga Serbisyong DRRM')}
        subtitle={t(
          'AI Evacuation Assistance, Relief Claim, Donations & Preparedness',
          'Evacuation, Relief Claim, Donasyon at Kahandaan'
        )}
        onOpenProfile={onOpenProfile}
      />

      <div className="px-4 -mt-4 relative z-20 space-y-4">
        {/* FEATURED SERVICE: AI EVACUATION ASSISTANCE */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic();
            setModal('evacuation');
          }}
          className="w-full text-left rounded-[24px] bg-[var(--bg-surface)] shadow-[0_12px_28px_-14px_rgba(11,30,70,0.25)] overflow-hidden cursor-pointer active:scale-[0.99] transition"
        >
          <div className="relative h-32 w-full overflow-hidden">
            <img
              src="/images/pinoy_evacuation_shelter.jpg"
              alt="Philippine Evacuation Center"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E46]/80 via-transparent to-transparent" />
            <span className="absolute top-2.5 left-3 px-2.5 py-1 rounded-full bg-white text-[#0B1E46] text-[9.5px] font-extrabold inline-flex items-center gap-1 shadow">
              <Sparkles className="h-3 w-3 text-blue-600" /> AI Evacuation Assistance
            </span>
          </div>
          <div className="p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="font-heading font-extrabold text-sm">
                Shelter Recommendations &amp; AI Assistant
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Filter shelters by barangay, check facilities, and ask preparedness questions
              </p>
            </div>
            <ChevronRight className="h-4.5 w-4.5 text-blue-600 shrink-0" />
          </div>
        </button>

        {/* RELIEF & DONATIONS (Filipino Relief Illustration) */}
        <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-xs">
          <div className="relative h-24 w-full overflow-hidden">
            <img
              src="/images/pinoy_relief_claim.jpg"
              alt="Filipino relief goods distribution"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E46]/75 via-transparent to-transparent" />
            <p className="absolute bottom-2 left-3.5 text-xs font-extrabold text-white">
              Relief Claim &amp; Community Donations
            </p>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                setModal('relief');
              }}
              className="w-full flex items-center justify-between gap-3 p-3.5 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-sky-300 flex items-center justify-center">
                  <Package className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold">Relief Claim</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    Programs, requirements checklist &amp; {claims.length} claim(s)
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                setModal('donate');
              }}
              className="w-full flex items-center justify-between gap-3 p-3.5 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 flex items-center justify-center">
                  <HeartHandshake className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold">Donate Relief Form</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    Pledge accepted goods • {donations.length} donation record(s)
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
            </button>
          </div>
        </div>

        {/* SAFETY, HOTLINES & PREPAREDNESS */}
        <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] overflow-hidden shadow-xs">
          {(
            [
              {
                id: 'ai-assistant' as const,
                icon: Sparkles,
                tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300',
                title: 'AI DRRM Assistant',
                sub: 'Ask about reporting, shelters, relief & safety steps',
              },
              {
                id: 'hotlines' as const,
                icon: PhoneCall,
                tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
                title: 'Emergency Hotline Directory',
                sub: 'One-tap dial: QC 122, 911, BFP, QCPD & Red Cross',
              },
              {
                id: 'checklist' as const,
                icon: CheckSquare,
                tone: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
                title: 'Emergency Go Bag Checklist',
                sub: 'Track water, food, medicine, IDs & power bank offline',
              },
              {
                id: 'family-plan' as const,
                icon: Users,
                tone: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
                title: 'Family Emergency Plan',
                sub: 'Household meeting point & emergency contacts (private)',
              },
              {
                id: 'guides' as const,
                icon: BookOpen,
                tone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-sky-300',
                title: 'Disaster Safety Guides',
                sub: 'Flood, Fire, Earthquake & Storm preparedness (offline)',
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setModal(item.id);
                }}
                className="w-full flex items-center justify-between gap-3 p-3.5 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold truncate">{item.title}</p>
                    <p className="text-[10.5px] text-[var(--text-muted)] truncate">{item.sub}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* SERVICE DETAIL BOTTOM SHEETS */}
      <AnimatePresence>
        {modal && (
          <div className="fixed inset-0 z-[1300] flex items-end justify-center" role="dialog">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModal(null)}
              className="absolute inset-0 bg-slate-950/55"
            />
            <motion.div
              initial={settings.accessibility.reducedMotion ? { opacity: 0 } : { y: '100%' }}
              animate={settings.accessibility.reducedMotion ? { opacity: 1 } : { y: 0 }}
              exit={settings.accessibility.reducedMotion ? { opacity: 0 } : { y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative z-10 w-full bg-[var(--bg-surface)] rounded-t-[28px] border-t border-[var(--border-subtle)] shadow-2xl p-5 pb-[calc(var(--app-safe-bottom)+18px)] max-h-[86%] overflow-y-auto no-scrollbar space-y-3.5"
            >
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto" />
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Close"
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-[var(--bg-surface-2)] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {/* AI EVACUATION ASSISTANCE */}
              {modal === 'evacuation' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">AI Evacuation Assistance</h3>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    Sample shelter directory. Live occupancy, direct shelter phone numbers, and
                    real-time safety cannot be guaranteed until live QC DRRMO feeds are connected.
                  </p>
                  <div className="relative">
                    <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={shelterQuery}
                      onChange={(e) => setShelterQuery(e.target.value)}
                      placeholder="Filter by barangay (e.g., Commonwealth, Batasan)"
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--bg-surface-2)] text-xs"
                    />
                  </div>
                  <div className="space-y-2.5">
                    {filteredShelters.map((s) => (
                      <div
                        key={s.id}
                        className="p-3.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-extrabold">{s.name}</p>
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-sky-200 text-[9px] font-extrabold shrink-0">
                            {s.operatingStatus}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[var(--text-muted)]">{s.address}</p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {s.facilities.map((f) => (
                            <span
                              key={f}
                              className="px-2 py-0.5 rounded-md bg-[var(--bg-surface)] text-[9.5px] font-bold"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                        <p className="text-[10px] text-[var(--text-muted)] pt-1">
                          Capacity: {s.capacity ? `${s.capacity.occupied}/${s.capacity.max}` : 'Not available'} •
                          Contact: {s.contact || 'Not available'} • Accessibility:{' '}
                          {s.accessibility || 'Unconfirmed'}
                        </p>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setModal('ai-assistant')}
                    className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Ask AI DRRM Assistant about Evacuation
                  </button>
                </>
              )}

              {/* RELIEF CLAIM */}
              {modal === 'relief' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">Relief Claim</h3>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    Eligibility criteria and distribution schedules are finalized by QC DRRMO and
                    your Barangay Hall via drrm.govserve.online.
                  </p>
                  {DEMO_RELIEF_PROGRAMS.map((prog) => (
                    <div
                      key={prog.id}
                      className="p-3.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold">{prog.title}</p>
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-extrabold">
                          Demo
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[var(--text-muted)]">{prog.barangayScope}</p>
                      <div className="space-y-1">
                        <p className="text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
                          Typical Requirements Checklist
                        </p>
                        {prog.requirements.map((req) => (
                          <p key={req} className="text-[11px] flex gap-1.5">
                            <span className="text-blue-600">•</span> {req}
                          </p>
                        ))}
                      </div>
                      <p className="text-[10px] text-[var(--text-muted)]">{prog.distributionNote}</p>
                      <button
                        type="button"
                        onClick={() => handleRequestDemoClaim(prog.title)}
                        className="w-full py-2 rounded-xl bg-[#0B1E46] text-white text-xs font-extrabold cursor-pointer"
                      >
                        Log Sample Claim Request (Demo)
                      </button>
                    </div>
                  ))}
                </>
              )}

              {/* DONATE RELIEF FORM */}
              {modal === 'donate' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">Donate Relief Form</h3>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    Schedule in-kind relief drop-offs only. Online monetary payments are not
                    processed in this mobile preview.
                  </p>
                  <form onSubmit={handleSubmitDonation} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-[var(--text-muted)]">
                        Accepted Donation Type
                      </label>
                      <select
                        value={donCategory}
                        onChange={(e) => setDonCategory(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface-2)] text-xs font-semibold"
                      >
                        {ACCEPTED_DONATION_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-[var(--text-muted)]">
                        Item Summary &amp; Quantity
                      </label>
                      <textarea
                        rows={3}
                        value={donSummary}
                        onChange={(e) => setDonSummary(e.target.value)}
                        placeholder="e.g., 2 cases bottled water, 10 kg rice, 5 hygiene kits"
                        className="w-full p-3 rounded-xl bg-[var(--bg-surface-2)] text-xs resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Submit In-Kind Donation Pledge
                    </button>
                  </form>
                </>
              )}

              {/* EMERGENCY HOTLINE DIRECTORY */}
              {modal === 'hotlines' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">
                    Emergency Hotline Directory
                  </h3>
                  <div className="space-y-2">
                    {EMERGENCY_CONTACTS.map((c) => (
                      <a
                        key={c.number}
                        href={`tel:${c.number.replace(/[^\d+]/g, '')}`}
                        className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold truncate">{c.name}</p>
                          <p className="text-[11px] text-[var(--text-muted)] font-semibold">
                            {c.number} • {c.category}
                          </p>
                        </div>
                        <span className="h-9 w-9 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                          <Phone className="h-4 w-4" />
                        </span>
                      </a>
                    ))}
                  </div>
                </>
              )}

              {/* GO BAG CHECKLIST */}
              {modal === 'checklist' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">
                    Emergency Go Bag Checklist
                  </h3>
                  <img
                    src="/images/qc_gobag_preparedness.svg"
                    alt="Emergency Go Bag"
                    className="w-full h-28 object-cover rounded-2xl"
                  />
                  <div className="space-y-1.5">
                    {CHECKLIST_ITEMS.map((item, i) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleCheck(i)}
                        className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-surface-2)] text-left cursor-pointer"
                      >
                        {checked[i] ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="h-4.5 w-4.5 text-[var(--text-muted)] shrink-0" />
                        )}
                        <span
                          className={`text-xs font-semibold ${
                            checked[i] ? 'line-through text-[var(--text-muted)]' : ''
                          }`}
                        >
                          {item}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* FAMILY EMERGENCY PLAN */}
              {modal === 'family-plan' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">Family Emergency Plan</h3>
                  <img
                    src="/images/qc_family_safety.svg"
                    alt="Filipino Family Emergency Plan"
                    className="w-full h-28 object-cover rounded-2xl"
                  />
                  <p className="text-[10.5px] text-[var(--text-muted)] flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    Stored privately on this device only. Last saved: {plan.updatedAt}
                  </p>
                  <form onSubmit={handleSavePlan} className="space-y-2.5">
                    <input
                      type="text"
                      value={plan.meetingPoint}
                      onChange={(e) => setPlan({ ...plan, meetingPoint: e.target.value })}
                      placeholder="Primary household meeting location"
                      className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface-2)] text-xs"
                    />
                    <input
                      type="text"
                      value={plan.primaryContactName}
                      onChange={(e) => setPlan({ ...plan, primaryContactName: e.target.value })}
                      placeholder="Emergency contact person name"
                      className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface-2)] text-xs"
                    />
                    <input
                      type="tel"
                      value={plan.primaryContactPhone}
                      onChange={(e) => setPlan({ ...plan, primaryContactPhone: e.target.value })}
                      placeholder="Emergency contact phone number"
                      className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface-2)] text-xs"
                    />
                    <textarea
                      rows={2}
                      value={plan.medicalNotes}
                      onChange={(e) => setPlan({ ...plan, medicalNotes: e.target.value })}
                      placeholder="Important medical notes, allergies, or senior/child needs"
                      className="w-full p-3 rounded-xl bg-[var(--bg-surface-2)] text-xs resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" /> Save Family Plan Privately
                    </button>
                  </form>
                </>
              )}

              {/* DISASTER SAFETY GUIDES */}
              {modal === 'guides' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">
                    Offline Disaster Safety Guides
                  </h3>
                  <div className="space-y-2.5">
                    {SAFETY_GUIDES.map((g) => (
                      <div
                        key={g.title}
                        className="p-3.5 rounded-2xl bg-[var(--bg-surface-2)] space-y-1"
                      >
                        <p className="text-xs font-extrabold text-[#0B1E46] dark:text-sky-200">
                          {g.title}
                        </p>
                        {g.tips.map((tip) => (
                          <p key={tip} className="text-[11px] leading-relaxed flex gap-1.5">
                            <span className="text-blue-600">•</span> {tip}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* AI DRRM ASSISTANT */}
              {modal === 'ai-assistant' && (
                <>
                  <h3 className="font-heading font-extrabold text-base">AI DRRM Assistant</h3>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Guidance based on approved QC DRRMO preparedness info. Always call 122 or 911
                    for urgent life-threatening emergencies.
                  </p>
                  <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar">
                    {aiMessages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-2xl text-xs leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-blue-600 text-white ml-8'
                            : 'bg-[var(--bg-surface-2)] mr-4'
                        }`}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendAi} className="flex gap-1.5">
                    <input
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder="Ask about shelters, reporting, relief..."
                      className="flex-1 h-10 px-3 rounded-xl bg-[var(--bg-surface-2)] text-xs"
                    />
                    <button
                      type="submit"
                      aria-label="Send"
                      className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </StickyScrollShell>
  );
};
