import React, { useState } from 'react';
import {
  Waves,
  Flame,
  Activity,
  Mountain,
  HeartPulse,
  AlertTriangle,
  Camera,
  X,
  CheckCircle2,
  ClipboardList,
  PhoneCall,
  Send,
  ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import { CITIZEN_PROFILE, QC_BARANGAYS } from '../data/demoDrrmData';
import type { CitizenReport, IncidentCategory } from '../types/drrm';
import { DisasterHeader } from '../components/DisasterHeader';
import { StickyScrollShell } from '../components/StickyScrollShell';
import { useSettings } from '../context/SettingsContext';

interface ReportScreenProps {
  onOpenProfile: () => void;
  onSubmitReport: (report: CitizenReport) => void;
  onViewReportLogs: () => void;
}

const INCIDENT_TYPES: Array<{
  id: IncidentCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
  tone: string;
}> = [
  { id: 'flood', label: 'Flood', icon: Waves, tone: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300' },
  { id: 'fire', label: 'Fire', icon: Flame, tone: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300' },
  { id: 'earthquake', label: 'Earthquake', icon: Activity, tone: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300' },
  { id: 'landslide', label: 'Landslide', icon: Mountain, tone: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300' },
  { id: 'medical', label: 'Medical / Rescue', icon: HeartPulse, tone: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300' },
  { id: 'other', label: 'Other Hazard', icon: AlertTriangle, tone: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300' },
];

const ASSISTANCE_OPTIONS = [
  'Rescue / Evacuation',
  'Medical Assistance',
  'Fire Suppression',
  'Relief Food & Water',
  'Road Clearing',
];

export const ReportScreen: React.FC<ReportScreenProps> = ({
  onOpenProfile,
  onSubmitReport,
  onViewReportLogs,
}) => {
  const { settings, triggerHaptic, t } = useSettings();
  const [category, setCategory] = useState<IncidentCategory>('flood');
  const [barangay, setBarangay] = useState(CITIZEN_PROFILE.registeredBarangay);
  const [locationNote, setLocationNote] = useState(
    settings.privacy.useRegisteredHomeAddress ? CITIZEN_PROFILE.registeredAddress : ''
  );
  const [description, setDescription] = useState('');
  const [needs, setNeeds] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<
    Array<{ name: string; previewUrl?: string; kind: 'image' | 'video' }>
  >([]);
  const [reviewMode, setReviewMode] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<CitizenReport | null>(null);

  const toggleNeed = (need: string) => {
    triggerHaptic();
    setNeeds((prev) => (prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]));
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    const mapped = files.map((f) => ({
      name: f.name,
      kind: (f.type.startsWith('video') ? 'video' : 'image') as 'image' | 'video',
      previewUrl: f.type.startsWith('image') ? URL.createObjectURL(f) : undefined,
    }));
    setAttachments((prev) => [...prev, ...mapped].slice(0, 3));
  };

  const handleProceedReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationNote.trim()) {
      toast.error(t('Please enter the street or landmark location.', 'Ilagay ang lokasyon o landmark.'));
      return;
    }
    if (!description.trim()) {
      toast.error(t('Please describe what is happening.', 'Pakilarawan ang insidente.'));
      return;
    }
    triggerHaptic();
    setReviewMode(true);
  };

  const handleConfirmSubmit = () => {
    triggerHaptic();
    const code = `DRRM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const catLabel = INCIDENT_TYPES.find((c) => c.id === category)?.label || 'Emergency';
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newReport: CitizenReport = {
      id: `rep-${Date.now()}`,
      referenceCode: code,
      category,
      title: `${catLabel} Report — Brgy. ${barangay}`,
      barangay: `Brgy. ${barangay}`,
      locationNote: locationNote.trim(),
      assistanceNeeds: needs,
      attachments,
      status: 'Submitted',
      submittedAt: `Today, ${nowLabel}`,
      description: description.trim(),
      timeline: [
        {
          status: 'Submitted',
          timestamp: `Today, ${nowLabel}`,
          note: 'Report logged locally (preview). Pending GovServe DRRM backend verification.',
          completed: true,
        },
        {
          status: 'Under Review',
          timestamp: 'Pending',
          note: 'Awaiting QC DRRMO staff review — no response unit dispatched yet.',
          completed: false,
        },
        {
          status: 'Verified',
          timestamp: 'Pending',
          note: 'Staff verification required before dispatch.',
          completed: false,
        },
        {
          status: 'Assigned to Response Team',
          timestamp: 'Pending',
          note: 'Updated only when confirmed by QC DRRMO dispatch.',
          completed: false,
        },
        {
          status: 'Resolved',
          timestamp: 'Pending',
          note: 'Marked resolved once field response completes.',
          completed: false,
        },
      ],
      isDemoData: true,
    };

    onSubmitReport(newReport);
    setSubmittedReport(newReport);
    setReviewMode(false);
    setDescription('');
    setNeeds([]);
    setAttachments([]);
    toast.success(`Report ${code} submitted.`);
  };

  return (
    <StickyScrollShell
      title="Emergency Report"
      subtitle="Disaster & Emergency Report"
      onOpenProfile={onOpenProfile}
      className="bg-[var(--bg-page)]"
    >
      <DisasterHeader
        title={t('Disaster & Emergency Report', 'Ulat ng Sakuna at Emergency')}
        subtitle={t(
          'Provide accurate details so responders can review your report',
          'Magbigay ng tamang detalye para masuri ng mga responder'
        )}
        onOpenProfile={onOpenProfile}
      />

      <div className="px-4 -mt-4 relative z-20 space-y-3.5">
        {/* Life-Threatening Emergency Hotline Reminder */}
        <a
          href="tel:122"
          className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-200"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold">Life-threatening emergency right now?</p>
            <p className="text-[10px] opacity-85">Call QC Helpline 122 or 911 immediately.</p>
          </div>
          <span className="h-8.5 px-3 rounded-xl bg-red-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0">
            <PhoneCall className="h-3.5 w-3.5" /> 122
          </span>
        </a>

        {/* CONFIRMATION STATE AFTER SUBMISSION */}
        {submittedReport ? (
          <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-sm">
            <div className="text-center space-y-1.5">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="font-heading font-extrabold text-base">Report Submitted</h2>
              <p className="text-xs font-mono font-extrabold text-blue-700 dark:text-sky-300">
                Reference: {submittedReport.referenceCode}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Status: <strong>{submittedReport.status}</strong> — awaiting staff review. Dispatch
                is only shown once confirmed by the response system.
              </p>
            </div>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Status Timeline
              </p>
              {submittedReport.timeline.map((step) => (
                <div key={step.status} className="flex items-start gap-2.5 text-xs">
                  <span
                    className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${
                      step.completed ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                  <div>
                    <p className="font-bold leading-tight">
                      {step.status}{' '}
                      <span className="text-[10px] font-normal text-[var(--text-muted)]">
                        · {step.timestamp}
                      </span>
                    </p>
                    <p className="text-[10.5px] text-[var(--text-muted)]">{step.note}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSubmittedReport(null)}
                className="py-2.5 rounded-xl bg-[var(--bg-surface-2)] text-xs font-extrabold cursor-pointer"
              >
                New Report
              </button>
              <button
                type="button"
                onClick={onViewReportLogs}
                className="py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ClipboardList className="h-3.5 w-3.5" /> My Report Logs
              </button>
            </div>
          </div>
        ) : reviewMode ? (
          /* REVIEW BEFORE SUBMISSION */
          <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-extrabold text-sm">Review Before Submission</h2>
              <button
                type="button"
                onClick={() => setReviewMode(false)}
                className="text-[11px] font-bold text-blue-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Edit
              </button>
            </div>

            <div className="space-y-2 text-xs p-3 rounded-2xl bg-[var(--bg-surface-2)]">
              <p>
                <strong>Incident Type:</strong>{' '}
                {INCIDENT_TYPES.find((c) => c.id === category)?.label}
              </p>
              <p>
                <strong>Location:</strong> {locationNote}, Brgy. {barangay}, Quezon City
              </p>
              <p>
                <strong>Description:</strong> {description}
              </p>
              <p>
                <strong>Immediate Needs:</strong>{' '}
                {needs.length > 0 ? needs.join(', ') : 'None specified'}
              </p>
              <p>
                <strong>Attachments:</strong> {attachments.length} file(s)
              </p>
            </div>

            <p className="text-[10.5px] text-[var(--text-muted)]">
              By submitting, you confirm these details are accurate. Preview mode logs your report
              locally in Activity → My Report Logs until connected to the live DRRMO backend.
            </p>

            <button
              type="button"
              onClick={handleConfirmSubmit}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow cursor-pointer"
            >
              <Send className="h-4 w-4" /> Confirm &amp; Submit Report
            </button>
          </div>
        ) : (
          /* MAIN INCIDENT REPORT FORM */
          <form
            onSubmit={handleProceedReview}
            className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-4 shadow-sm"
          >
            {/* 1. Incident Type */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                1. Incident Type
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {INCIDENT_TYPES.map((item) => {
                  const Icon = item.icon;
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setCategory(item.id);
                      }}
                      className={`p-2.5 rounded-xl border text-center space-y-1 transition cursor-pointer ${
                        active
                          ? 'bg-[#0B1E46] text-white border-[#0B1E46] dark:bg-blue-600 dark:border-blue-500'
                          : item.tone
                      }`}
                    >
                      <Icon className="h-4 w-4 mx-auto" />
                      <p className="text-[10.5px] font-extrabold leading-tight">{item.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Location */}
            <div className="space-y-2">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                2. Location (Quezon City)
              </label>
              <select
                value={barangay}
                onChange={(e) => setBarangay(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-semibold"
              >
                {QC_BARANGAYS.map((b) => (
                  <option key={b} value={b}>
                    Brgy. {b}, Quezon City
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={locationNote}
                onChange={(e) => setLocationNote(e.target.value)}
                placeholder="Street, building, or nearest landmark"
                className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs"
              />
            </div>

            {/* 3. Description */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                3. Incident Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the situation, number of affected people, and road access..."
                className="w-full p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs resize-none"
              />
            </div>

            {/* 4. Immediate Assistance Needs */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                4. Immediate Assistance Needed (Optional)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ASSISTANCE_OPTIONS.map((opt) => {
                  const on = needs.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeed(opt)}
                      className={`px-2.5 py-1.5 rounded-full text-[10.5px] font-bold border cursor-pointer ${
                        on
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-[var(--bg-surface-2)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Photo / Video Attachment */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                5. Photos or Video (Optional, up to 3)
              </label>
              <label className="flex items-center justify-center gap-2 h-11 rounded-xl border border-dashed border-blue-400/70 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-sky-300 text-xs font-extrabold cursor-pointer">
                <Camera className="h-4 w-4" />
                <span>Add Photo or Video</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleFiles}
                  className="hidden"
                />
              </label>
              {attachments.length > 0 && (
                <div className="flex gap-2 flex-wrap pt-1">
                  {attachments.map((att, idx) => (
                    <div
                      key={`${att.name}-${idx}`}
                      className="relative px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-2)] text-[10.5px] font-semibold flex items-center gap-1.5"
                    >
                      {att.previewUrl && (
                        <img
                          src={att.previewUrl}
                          alt={att.name}
                          className="h-6 w-6 rounded object-cover"
                        />
                      )}
                      <span className="max-w-[120px] truncate">{att.name}</span>
                      <button
                        type="button"
                        onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[var(--text-muted)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0B1E46] to-[#1D4ED8] text-white text-xs font-extrabold shadow-sm cursor-pointer active:scale-[0.98] transition"
            >
              Review Report Before Submitting
            </button>
          </form>
        )}
      </div>
    </StickyScrollShell>
  );
};
