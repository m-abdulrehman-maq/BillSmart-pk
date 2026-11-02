import type { IconName } from "@/components/icons";

/** A single primary navigation destination. */
export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  /** One-line purpose, used for empty states and tooltips. */
  description: string;
}

/**
 * Primary navigation — the single source of truth for both the desktop sidebar
 * and the mobile navigation. Order here is the order shown in the UI.
 */
export const navItems: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: "dashboard",
    description: "Your meters at a glance with usage and remaining allowance.",
  },
  {
    label: "Meters",
    href: "/meters",
    icon: "meter",
    description: "Add and manage meters, each with its own billing cycle.",
  },
  {
    label: "Daily readings",
    href: "/readings",
    icon: "reading",
    description: "Log cumulative meter readings to track daily consumption.",
  },
  {
    label: "Appliances",
    href: "/appliances",
    icon: "appliance",
    description: "Estimate appliance wattage and typical daily usage hours.",
  },
  {
    label: "Daily plan",
    href: "/plan",
    icon: "plan",
    description: "Plan essential and flexible usage against your allowance.",
  },
  {
    label: "History",
    href: "/history",
    icon: "history",
    description: "Review past cycles, readings and consumption trends.",
  },
  {
    label: "Bill estimate",
    href: "/estimate",
    icon: "bill",
    description: "Estimate your bill from usage (official tariffs added later).",
  },
  {
    label: "Alerts",
    href: "/alerts",
    icon: "alert",
    description: "Reading-day reminders, separate from payment due dates.",
  },
  {
    label: "Load-shedding",
    href: "/load-shedding",
    icon: "calendar",
    description: "Manually record feeder outage slots to plan around.",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "settings",
    description: "Preferences and account options.",
  },
];
