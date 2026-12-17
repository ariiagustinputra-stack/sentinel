import React from 'react';

export const SentinelLogo: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2L20 6.2V12.4C20 17.1 16.6 20.8 12 22C7.4 20.8 4 17.1 4 12.4V6.2L12 2Z"
      stroke="var(--sentinel-accent)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M12 6.2L14.1 10.6L18.5 12L14.1 13.4L12 17.8L9.9 13.4L5.5 12L9.9 10.6L12 6.2Z"
      fill="var(--sentinel-accent)"
    />
  </svg>
);
