import React, { useId } from 'react';

interface SparklineProps {
  values: number[];
  max?: number;
  color?: string;
  height?: number;
  label?: string;
}

export const SparklineChart: React.FC<SparklineProps> = ({
  values,
  max = 100,
  color = 'var(--sentinel-accent)',
  height = 42,
  label,
}) => {
  const gradId = useId().replace(/:/g, '');
  const width = 220;
  if (values.length < 2) return null;

  const pts = values.map((v, idx) => {
    const x = (idx / (values.length - 1)) * width;
    const clamped = Math.max(0, Math.min(max, v));
    const y = height - (clamped / max) * (height - 8) - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="w-full overflow-visible block"
      style={{ height }}
      role="img"
      aria-label={label ?? 'Telemetry sparkline'}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface UsageBarProps {
  value: number;
  max?: number;
  color?: string;
  height?: number;
}

export const UsageBar: React.FC<UsageBarProps> = ({
  value,
  max = 100,
  color = 'var(--sentinel-accent)',
  height = 4,
}) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className="w-full rounded-full overflow-hidden bg-[var(--sentinel-raised)]"
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-200"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
};
