import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, WifiOff, XCircle } from 'lucide-react';

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <section
    className={`rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] ${className}`}
  >
    {children}
  </section>
);

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  simulated?: boolean;
}> = ({ title, subtitle, actions, simulated = false }) => (
  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--sentinel-border)]">
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <h1 className="font-display text-xl font-semibold tracking-tight text-[var(--sentinel-text)]">
          {title}
        </h1>
        {simulated && (
          <span className="text-xs text-[var(--sentinel-text-muted)]">
            · Simulated prototype data
          </span>
        )}
      </div>
      {subtitle && (
        <p className="mt-1 text-xs text-[var(--sentinel-text-muted)] max-w-2xl">{subtitle}</p>
      )}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const StatusLabel: React.FC<{
  tone: 'success' | 'warning' | 'error' | 'info' | 'muted';
  label: string;
}> = ({ tone, label }) => {
  const colorMap = {
    success: 'text-[#22C55E]',
    warning: 'text-[#F59E0B]',
    error: 'text-[#EF4444]',
    info: 'text-[#38BDF8]',
    muted: 'text-[var(--sentinel-text-muted)]',
  };
  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'error'
      ? XCircle
      : Info;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorMap[tone]}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
};

export const StateBanner: React.FC<{
  kind: 'loading' | 'empty' | 'offline' | 'unavailable' | 'error';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ kind, title, description, actionLabel, onAction }) => {
  const Icon =
    kind === 'loading'
      ? Loader2
      : kind === 'offline' || kind === 'unavailable'
      ? WifiOff
      : kind === 'error'
      ? XCircle
      : Info;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)]/60 p-4">
      <div className="flex items-start gap-3">
        <Icon
          className={`w-4 h-4 mt-0.5 shrink-0 ${
            kind === 'loading'
              ? 'animate-spin text-[var(--sentinel-accent)]'
              : kind === 'error'
              ? 'text-[#EF4444]'
              : 'text-[var(--sentinel-text-muted)]'
          }`}
        />
        <div>
          <p className="text-sm font-medium text-[var(--sentinel-text)]">{title}</p>
          <p className="mt-0.5 text-xs text-[var(--sentinel-text-muted)]">{description}</p>
        </div>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}> = ({ checked, onChange, label, disabled = false }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sentinel-accent)] ${
      checked
        ? 'bg-[var(--sentinel-accent)] border-[var(--sentinel-accent)]'
        : 'bg-[var(--sentinel-elevated)] border-[var(--sentinel-border-strong)]'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <span
      className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-[#0B1120] transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-0.5'
      }`}
    />
  </button>
);
