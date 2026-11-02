import type { SVGProps } from "react";

/**
 * Lightweight inline icon set (stroke-based, currentColor) so the app needs no
 * external icon dependency. Add new icons to the map and the `IconName` union
 * updates automatically.
 */
type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps): IconProps => ({
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

const icons = {
  dashboard: (props: IconProps) => (
    <svg {...base(props)}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  ),
  meter: (props: IconProps) => (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 12 15 8.5" />
      <path d="M7.5 15.5h9" />
    </svg>
  ),
  reading: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M4 5h16" />
      <path d="M4 5v14h16V5" />
      <path d="M8 9h8M8 13h8M8 17h4" />
    </svg>
  ),
  appliance: (props: IconProps) => (
    <svg {...base(props)}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M4 9h16" />
      <circle cx="8" cy="6" r="0.6" fill="currentColor" stroke="none" />
      <path d="M12 12.5v4.5" />
    </svg>
  ),
  plan: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1Z" />
      <rect x="4" y="6" width="16" height="15" rx="2" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  history: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 4v4h4" />
      <path d="M12 8v4l3 2" />
    </svg>
  ),
  bill: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
      <path d="M9 8h6M9 12h6" />
    </svg>
  ),
  alert: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M18 8a6 6 0 1 0-12 0c0 7-2 9-2 9h16s-2-2-2-9" />
      <path d="M10.5 20a2 2 0 0 0 3 0" />
    </svg>
  ),
  settings: (props: IconProps) => (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
    </svg>
  ),
  bolt: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  ),
  menu: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  ),
  close: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  target: (props: IconProps) => (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  ),
  calendar: (props: IconProps) => (
    <svg {...base(props)}>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M4 9h16M8 3v4M16 3v4" />
    </svg>
  ),
  mail: (props: IconProps) => (
    <svg {...base(props)}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  lock: (props: IconProps) => (
    <svg {...base(props)}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  ),
  user: (props: IconProps) => (
    <svg {...base(props)}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  ),
  eye: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  eyeOff: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a3 3 0 0 0 4.2 4.2" />
      <path d="M9.9 5.2A9.4 9.4 0 0 1 12 5c6.5 0 10 7 10 7a16.5 16.5 0 0 1-3.3 4" />
      <path d="M6.6 6.6A16.3 16.3 0 0 0 2 12s3.5 7 10 7a9.3 9.3 0 0 0 3.4-.6" />
    </svg>
  ),
  arrowLeft: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M19 12H5" />
      <path d="M12 5l-7 7 7 7" />
    </svg>
  ),
  chevronLeft: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M15 6l-6 6 6 6" />
    </svg>
  ),
  chartBar: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M4 20h16" />
      <path d="M6 20V11" />
      <path d="M12 20V5" />
      <path d="M18 20v-6" />
    </svg>
  ),
  info: (props: IconProps) => (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  ),
  check: (props: IconProps) => (
    <svg {...base(props)}>
      <path d="M5 12l5 5 9-10" />
    </svg>
  ),
} as const;

export type IconName = keyof typeof icons;

export function Icon({
  name,
  ...props
}: { name: IconName } & IconProps) {
  const Component = icons[name];
  return <Component {...props} />;
}
