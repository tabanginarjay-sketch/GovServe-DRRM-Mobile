import React, { useState } from 'react';
import {
  ClipboardList,
  Package,
  HeartHandshake,
  Siren,
  Clock,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import type { CitizenReport, DonationRecord, ReliefClaimItem } from '../types/drrm';
import { DisasterHeader } from '../components/DisasterHeader';
import { StickyScrollShell } from '../components/StickyScrollShell';
import { useSettings } from '../context/SettingsContext';

interface ActivityScreenProps {
  initialSection?: 'reports' | 'claims' | 'donations';
  reports: CitizenReport[];
  claims: ReliefClaimItem[];
  donations: DonationRecord[];
  onOpenProfile: () => void;
  onOpenReport: () => void;
  onOpenDonate: () => void;
  onOpenRelief: () => void;
}

export const ActivityScreen: React.FC<ActivityScreenProps> = ({
  initialSection = 'reports',
  reports,
  claims,
  donations,
  onOpenProfile,
  onOpenReport,
  onOpenDonate,
  onOpenRelief,
}) => {
  const { triggerHaptic, t } = useSettings();
  const [section, setSection] = useState<'reports' | 'claims' | 'donations'>(initialSection);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  return (
    <StickyScrollShell
      title={t('Citizen Activity', 'Aktibidad')}
      subtitle="Report Logs, Claims & Donations"
      onOpenProfile={onOpenProfile}
      className="bg-[var(--bg-page)]"
    >
      <DisasterHeader
        title={t('Citizen Activity Center', 'Mga Aktibidad Ko')}
        subtitle={t(
          'Unified tracking for Report Logs, Relief Claims & My Donations',
          'Mga Ulat, Relief Claims at Donasyon'
        )}
        onOpenProfile={onOpenProfile}
      />

      <div className="px-4 -mt-4 relative z-20 space-y-3.5">
        {/* 3-Tab Unified Activity Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
          {(
            [
              { id: 'reports', label: `Reports (${reports.length})`, icon: ClipboardList },
              { id: 'claims', label: `Claims (${claims.length})`, icon: Package },
              { id: 'donations', label: `Donations (${donations.length})`, icon: HeartHandshake },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setSection(tab.id);
                }}
                className={`py-2 px-1.5 rounded-xl text-[10.5px] font-extrabold flex items-center justify-center gap-1 transition cursor-pointer ${
                  active
                    ? 'bg-[#0B1E46] text-white dark:bg-blue-600 shadow-xs'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. MY REPORT LOGS */}
        {section === 'reports' && (
          <div className="space-y-2.5">
            {reports.length === 0 ? (
              <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-center space-y-2.5">
                <ClipboardList className="h-8 w-8 text-blue-600 mx-auto opacity-80" />
                <p className="font-heading font-extrabold text-sm">No Reports Submitted Yet</p>
                <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">
                  You have not sent any report yet. Submit a disaster or emergency report to track
                  its review status here.
                </p>
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Siren className="h-4 w-4" /> Report an Emergency
                </button>
              </div>
            ) : (
              reports.map((rep) => {
                const open = expandedReportId === rep.id;
                return (
                  <div
                    key={rep.id}
                    className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 space-y-2 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-mono font-extrabold text-blue-600 dark:text-sky-300">
                          {rep.referenceCode}
                        </p>
                        <p className="font-heading font-extrabold text-xs mt-0.5">{rep.title}</p>
                        <p className="text-[10.5px] text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 shrink-0" /> {rep.locationNote}, {rep.barangay}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-[9.5px] font-extrabold shrink-0">
                        {rep.status}
                      </span>
                    </div>

                    <p className="text-[11px] text-[var(--text-primary)]/90">{rep.description}</p>

                    <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {rep.submittedAt}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedReportId(open ? null : rep.id)}
                        className="text-blue-600 dark:text-sky-300 font-extrabold inline-flex items-center gap-0.5 cursor-pointer"
                      >
                        {open ? 'Hide Timeline' : 'Status Timeline'}
                        {open ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    {open && (
                      <div className="pt-2 space-y-2 border-t border-[var(--border-subtle)]">
                        {rep.timeline.map((step) => (
                          <div key={step.status} className="flex items-start gap-2 text-[11px]">
                            <span
                              className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                                step.completed ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                              }`}
                            />
                            <div>
                              <p className="font-bold">
                                {step.status}{' '}
                                <span className="text-[10px] font-normal text-[var(--text-muted)]">
                                  · {step.timestamp}
                                </span>
                              </p>
                              <p className="text-[10px] text-[var(--text-muted)]">{step.note}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* 2. CLAIM HISTORY */}
        {section === 'claims' && (
          <div className="space-y-2.5">
            {claims.length === 0 ? (
              <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-center space-y-2.5">
                <Package className="h-8 w-8 text-blue-600 mx-auto opacity-80" />
                <p className="font-heading font-extrabold text-sm">No Relief Claims Yet</p>
                <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">
                  You have 0 pending or completed relief claims. View available relief programs and
                  requirements under Services.
                </p>
                <button
                  type="button"
                  onClick={onOpenRelief}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer"
                >
                  Open Relief Claim
                </button>
              </div>
            ) : (
              claims.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold">{c.kitName}</p>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-[9.5px] font-extrabold">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    {c.code} • {c.pickupCenter}
                  </p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">{c.instructions}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* 3. DONATION HISTORY */}
        {section === 'donations' && (
          <div className="space-y-2.5">
            {donations.length === 0 ? (
              <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-center space-y-2.5">
                <HeartHandshake className="h-8 w-8 text-rose-600 mx-auto opacity-80" />
                <p className="font-heading font-extrabold text-sm">No Donations Recorded Yet</p>
                <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">
                  Pledge in-kind relief goods via the Donate Relief Form to see your reference
                  number and drop-off status here.
                </p>
                <button
                  type="button"
                  onClick={onOpenDonate}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer"
                >
                  Open Donate Relief Form
                </button>
              </div>
            ) : (
              donations.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-mono font-extrabold text-blue-600 dark:text-sky-300">
                      {d.code}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> {d.status}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold">{d.itemSummary}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    {d.category} • {d.dropoffCenter} • {d.date}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </StickyScrollShell>
  );
};
