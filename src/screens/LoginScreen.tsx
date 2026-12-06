import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { CITIZEN_PROFILE } from '../data/demoDrrmData';
import { useSettings } from '../context/SettingsContext';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const { triggerHaptic, t } = useSettings();
  const [email, setEmail] = useState(CITIZEN_PROFILE.email);
  const [password, setPassword] = useState('••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error(t('Please enter your citizen account credentials.', 'Ilagay ang iyong account.'));
      return;
    }
    triggerHaptic();
    toast.success(t(`Welcome back, ${CITIZEN_PROFILE.fullName}!`, `Maligayang pagbabalik, ${CITIZEN_PROFILE.fullName}!`));
    onLoginSuccess();
  };

  return (
    <div className="h-full w-full flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)] overflow-y-auto no-scrollbar">
      <div className="shrink-0 drrm-disaster-header text-white pt-[calc(var(--app-safe-top)+24px)] px-5 pb-10 rounded-b-[32px] text-center space-y-3">
        <div className="h-18 w-18 rounded-full bg-white p-1.5 mx-auto shadow-xl ring-4 ring-sky-300/45 flex items-center justify-center">
          <img
            src="/logo-system.webp"
            alt="GovServe"
            className="h-full w-full object-contain rounded-full"
          />
        </div>
        <div>
          <h1 className="font-heading font-extrabold text-2xl tracking-tight">
            GovServe <span className="text-sky-300">DRRM</span>
          </h1>
          <p className="text-xs text-sky-100/85 mt-1">
            Quezon City Citizen Portal • drrm.govserve.online
          </p>
        </div>
      </div>

      <div className="px-5 -mt-5 relative z-10 flex-1 flex flex-col justify-between pb-[calc(var(--app-safe-bottom)+24px)]">
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-lg p-5 space-y-4"
        >
          <div>
            <h2 className="font-heading font-extrabold text-base">
              {t('Citizen Sign In', 'Mag-sign in bilang Mamamayan')}
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Access your resident account, report emergencies, and check shelter assistance.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[var(--text-muted)]">Citizen Email</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 pl-9.5 pr-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[var(--text-muted)]">Password</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-9.5 pr-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#0B1E46] to-[#1D4ED8] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-[0.98] transition"
          >
            <span>{t('Sign In to Citizen Portal', 'Mag-sign in')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-[10px] text-center text-[var(--text-muted)]">
            Preview session aligned with drrm.govserve.online/citizen. Live OAuth integration pending.
          </p>
        </form>

        <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-[var(--text-muted)] pt-4">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>Quezon City DRRMO • Official Citizen Services</span>
        </div>
      </div>
    </div>
  );
};
