import React from 'react';

export const SentinelLogo: React.FC<{ size?: number; className?: string }> = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="14" cy="14" r="11.5" stroke="var(--sentinel-accent)" strokeOpacity="0.32" strokeWidth="1.25" />
    <path
      d="M14 2.5A11.5 11.5 0 0 1 25.5 14"
      stroke="var(--sentinel-accent)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M14 25.5A11.5 11.5 0 0 1 2.5 14"
      stroke="var(--sentinel-accent)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <circle cx="14" cy="14" r="7" stroke="var(--sentinel-accent)" strokeOpacity="0.55" strokeWidth="1.2" />
    <path
      d="M14 7.8L15.7 12.3L20.2 14L15.7 15.7L14 20.2L12.3 15.7L7.8 14L12.3 12.3L14 7.8Z"
      fill="var(--sentinel-accent)"
    />
  </svg>
);
