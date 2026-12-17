import React from 'react';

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
  height = 48,
  label,
}) => {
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
      className="w-full overflow-visible"
      style={{ height }}
      role="img"
      aria-label={label ?? 'Telemetry sparkline'}
    >
      <path d={areaPath} fill={color} fillOpacity="0.1" />
      <path d={linePath} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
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
  height = 6,
}) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className="w-full rounded-sm overflow-hidden bg-[var(--sentinel-elevated)]"
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-sm transition-[width] duration-200" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
};
