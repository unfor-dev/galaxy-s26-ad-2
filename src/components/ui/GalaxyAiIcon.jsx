import React from 'react';

/**
 * Galaxy AI sparkle icon — Samsung's official 4-point star design.
 * Two stars (large + small) arranged like the official Galaxy AI branding.
 */
/**
 * Galaxy AI cluster — 4 twinkling diamond sparkles (cyan→blue gradient).
 * Each star animates on its own stagger for a lively twinkle.
 */
export function GalaxyAiIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ai_big" x1="7.5" y1="5.5" x2="20.5" y2="18.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0ea5e9" />
          <stop offset="1" stopColor="#1d3bed" />
        </linearGradient>
        <linearGradient id="ai_tl" x1="5.8" y1="1.8" x2="10.2" y2="6.2" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="ai_ml" x1="1.4" y1="10.4" x2="6.6" y2="15.6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#06b6d4" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="ai_br" x1="17.2" y1="16.7" x2="20.8" y2="20.3" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1d3bed" />
        </linearGradient>
      </defs>

      {/* Big central star */}
      <path className="gai__sp gai__sp--big"
        d="M14 5.5 L15.625 10.375 L20.5 12 L15.625 13.625 L14 18.5 L12.375 13.625 L7.5 12 L12.375 10.375 Z"
        fill="url(#ai_big)" />
      {/* Top-left */}
      <path className="gai__sp gai__sp--tl"
        d="M8 1.8 L8.55 3.45 L10.2 4 L8.55 4.55 L8 6.2 L7.45 4.55 L5.8 4 L7.45 3.45 Z"
        fill="url(#ai_tl)" />
      {/* Middle-left */}
      <path className="gai__sp gai__sp--ml"
        d="M4 10.4 L4.65 12.35 L6.6 13 L4.65 13.65 L4 15.6 L3.35 13.65 L1.4 13 L3.35 12.35 Z"
        fill="url(#ai_ml)" />
      {/* Bottom-right */}
      <path className="gai__sp gai__sp--br"
        d="M19 16.7 L19.45 18.05 L20.8 18.5 L19.45 18.95 L19 20.3 L18.55 18.95 L17.2 18.5 L18.55 18.05 Z"
        fill="url(#ai_br)" />
    </svg>
  );
}
