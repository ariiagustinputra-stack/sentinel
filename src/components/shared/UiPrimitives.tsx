import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, WifiOff, XCircle } from 'lucide-react';
import { SparklineChart } from './Charts';

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <section
    className={`rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] ${className}`}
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
  <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 pb-1">
    <div className="flex-1 min-w-[240px]">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <h1 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-[var(--sentinel-text)] truncate">
          {title}
        </h1>
        {simulated && (
          <span className="label-micro font-mono-tabular text-[var(--sentinel-text-subtle)] shrink-0">
            SIMULATED PROTOTYPE
          </span>
        )}
      </div>
      {subtitle && (
        <p className="mt-0.5 text-[12.5px] text-[var(--sentinel-text-muted)] leading-snug">
          {subtitle}
        </p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const MetricCard: React.FC<{
  label: string;
  value: string;
  unit?: string;
  meta?: string;
  sparkline?: number[];
  max?: number;
  color?: string;
  toneClass?: string;
  onClick?: () => void;
}> = ({
  label,
  value,
  unit,
  meta,
  sparkline,
  max = 100,
  color = 'var(--sentinel-accent)',
  toneClass = 'text-[var(--sentinel-text)]',
  onClick,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`matte-card p-5 text-left flex flex-col justify-between gap-3 transition-colors ${
        onClick ? 'hover:border-[var(--sentinel-border-strong)] hover:bg-[var(--sentinel-elevated)] cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="label-micro truncate">{label}</span>
        {meta && (
          <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] shrink-0">
            {meta}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className={`metric-display text-[26px] font-semibold leading-none ${toneClass}`}>
          {value}
        </span>
        {unit && (
          <span className="text-[12px] font-mono-tabular text-[var(--sentinel-text-muted)]">
            {unit}
          </span>
        )}
      </div>

      {sparkline && sparkline.length > 1 && (
        <div className="pt-0.5 w-full">
          <SparklineChart values={sparkline} max={max} color={color} height={32} label={label} />
        </div>
      )}
    </Tag>
  );
};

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
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap ${colorMap[tone]}`}>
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
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] px-5 py-4">
      <div className="flex items-start gap-3 min-w-0">
        <Icon
          className={`w-4 h-4 mt-0.5 shrink-0 ${
            kind === 'loading'
              ? 'animate-spin text-[var(--sentinel-accent)]'
              : kind === 'error'
              ? 'text-[#EF4444]'
              : 'text-[var(--sentinel-text-muted)]'
          }`}
        />
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[var(--sentinel-text)]">{title}</p>
          <p className="mt-0.5 text-[12px] text-[var(--sentinel-text-muted)] leading-relaxed">{description}</p>
        </div>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-3.5 py-1.5 text-[12px] font-medium rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors whitespace-nowrap shrink-0"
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
    className={`relative inline-flex h-[20px] w-9 shrink-0 cursor-pointer items-center rounded-full border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sentinel-accent)] ${
      checked
        ? 'bg-[var(--sentinel-accent)] border-[var(--sentinel-accent-bright)] shadow-[0_0_10px_rgba(212,175,55,0.25)]'
        : 'bg-[var(--sentinel-raised)] border-[var(--sentinel-border-strong)]'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <span
      className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full shadow-sm transition-transform ${
        checked ? 'translate-x-[17px] bg-[#0B1120]' : 'translate-x-0.5 bg-[#9AA5B8]'
      }`}
    />
  </button>
);
