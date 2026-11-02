import type { SVGProps } from "react";

/**
 * Original, decorative SVG illustration for the welcome screen: a soft green
 * scene with a home, trees, sun and a power line feeding the house (a nod to
 * household electricity). Drawn inline with the app's palette — no external or
 * remote image, and nothing cropped from a screenshot.
 */
export function HouseIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 400 280"
      role="img"
      aria-label="A green household scene with a home, trees and a power line"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Scene backdrop */}
      <rect x="0" y="0" width="400" height="280" rx="20" fill="#eef6f0" />

      {/* Sun with a soft halo */}
      <circle cx="312" cy="66" r="34" fill="#efd98b" opacity="0.35" />
      <circle cx="312" cy="66" r="22" fill="#eccb6d" />

      {/* Rolling ground */}
      <path d="M0 212 Q120 174 230 206 T400 198 L400 280 L0 280 Z" fill="#d7ebdd" />
      <path d="M0 238 Q150 210 300 238 T400 236 L400 280 L0 280 Z" fill="#c2e0cd" />

      {/* Power pole + lines to the house */}
      <line x1="44" y1="120" x2="44" y2="214" stroke="#8aa193" strokeWidth="3" strokeLinecap="round" />
      <line x1="32" y1="134" x2="56" y2="134" stroke="#8aa193" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 132 Q130 120 198 118" stroke="#9bb0a4" strokeWidth="1.6" fill="none" />
      <path d="M44 140 Q130 134 214 150" stroke="#9bb0a4" strokeWidth="1.6" fill="none" />

      {/* Trees */}
      <rect x="92" y="178" width="8" height="34" rx="3" fill="#a07a52" />
      <circle cx="96" cy="166" r="24" fill="#549a6f" />
      <circle cx="80" cy="176" r="15" fill="#2f7d4f" />
      <rect x="336" y="186" width="7" height="28" rx="3" fill="#a07a52" />
      <circle cx="339" cy="176" r="18" fill="#549a6f" />

      {/* House */}
      <rect x="150" y="150" width="112" height="72" rx="4" fill="#fbf9f3" stroke="#e4ddcb" strokeWidth="2" />
      <polygon points="140,153 206,106 272,153" fill="#276a43" />
      <rect x="240" y="118" width="12" height="22" rx="2" fill="#1f5436" />
      {/* Lit windows */}
      <rect x="164" y="166" width="22" height="22" rx="3" fill="#f3d98b" stroke="#276a43" strokeWidth="1.5" />
      <rect x="226" y="166" width="22" height="22" rx="3" fill="#f3d98b" stroke="#276a43" strokeWidth="1.5" />
      {/* Door */}
      <rect x="196" y="186" width="24" height="36" rx="2" fill="#2f7d4f" />
      <circle cx="214" cy="204" r="1.8" fill="#eccb6d" />
    </svg>
  );
}
