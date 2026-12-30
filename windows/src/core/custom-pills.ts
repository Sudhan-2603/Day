// Custom pills & Multi-pill Island model — pure data, presets, and sanitization.
// Supports Dynamic Island style layouts (navigation, timer, media, battery, call,
// recording, progress, status, waveform, badge) inside Settings → Active pills
// and unified inside a single Multi-pill Island container.

import { normalizeHex } from "./pill-colors";

export type CustomPillLayout =
  | "status"
  | "timer"
  | "media"
  | "battery"
  | "call"
  | "recording"
  | "progress"
  | "navigation"
  | "waveform"
  | "badge";

export type MultiPillLayout = "strip" | "grid";

export interface CustomPill {
  id: string;
  name: string;
  subtitle: string;
  value: string;
  accent: string;
  icon: string;
  layout: CustomPillLayout;
  enabled: boolean;
  showInMulti: boolean;
}

export interface PillLayoutMeta {
  id: CustomPillLayout;
  label: string;
  hint: string;
  defaultName: string;
  defaultSubtitle: string;
  defaultValue: string;
  defaultAccent: string;
  defaultIcon: string;
}

export const PILL_LAYOUTS: readonly PillLayoutMeta[] = [
  {
    id: "timer",
    label: "Timer",
    hint: "Pause/cancel controls + large countdown",
    defaultName: "Timer",
    defaultSubtitle: "Countdown",
    defaultValue: "0:22",
    defaultAccent: "#F29B38",
    defaultIcon: "timer",
  },
  {
    id: "media",
    label: "Now Playing",
    hint: "Artwork, waveform, scrub bar & controls",
    defaultName: "Glow",
    defaultSubtitle: "Echo",
    defaultValue: "1:20",
    defaultAccent: "#C084FC",
    defaultIcon: "music",
  },
  {
    id: "status",
    label: "Focus / Status",
    hint: "Icon, label & On/Off accent badge",
    defaultName: "Do Not Disturb",
    defaultSubtitle: "Focus",
    defaultValue: "On",
    defaultAccent: "#818CF8",
    defaultIcon: "moon",
  },
  {
    id: "battery",
    label: "Battery",
    hint: "Label, percentage & battery fill bar",
    defaultName: "Low Battery",
    defaultSubtitle: "Power",
    defaultValue: "20%",
    defaultAccent: "#F4505E",
    defaultIcon: "battery",
  },
  {
    id: "recording",
    label: "Recording",
    hint: "Pulsing dot, timer & stop control",
    defaultName: "Screen Recording",
    defaultSubtitle: "Live",
    defaultValue: "0:42",
    defaultAccent: "#F4505E",
    defaultIcon: "record",
  },
  {
    id: "call",
    label: "Call",
    hint: "Avatar, caller name & decline/accept",
    defaultName: "Tania Castillo",
    defaultSubtitle: "mobile",
    defaultValue: "0:07",
    defaultAccent: "#4ADE80",
    defaultIcon: "phone",
  },
  {
    id: "progress",
    label: "Progress",
    hint: "Icon, title/detail & circular ring",
    defaultName: "AirDrop",
    defaultSubtitle: "1 photo",
    defaultValue: "68%",
    defaultAccent: "#38BDF8",
    defaultIcon: "share",
  },
  {
    id: "navigation",
    label: "Navigation",
    hint: "Turn arrow, distance & street",
    defaultName: "900 ft",
    defaultSubtitle: "Page St",
    defaultValue: "0.2 mi",
    defaultAccent: "#F5F6F8",
    defaultIcon: "nav",
  },
  {
    id: "waveform",
    label: "Waveform",
    hint: "Animated audio bars & timer",
    defaultName: "Voice Memo",
    defaultSubtitle: "Audio",
    defaultValue: "01:20",
    defaultAccent: "#F4505E",
    defaultIcon: "wave",
  },
  {
    id: "badge",
    label: "Compact Badge",
    hint: "Stacked initials/icon & numeric readout",
    defaultName: "GC",
    defaultSubtitle: "Connected",
    defaultValue: "96",
    defaultAccent: "#4ADE80",
    defaultIcon: "bolt",
  },
];

export const CUSTOM_PILL_ICONS: readonly { id: string; label: string }[] = [
  { id: "timer", label: "Timer" },
  { id: "music", label: "Music" },
  { id: "moon", label: "Focus" },
  { id: "battery", label: "Battery" },
  { id: "record", label: "Record" },
  { id: "phone", label: "Call" },
  { id: "share", label: "Transfer" },
  { id: "nav", label: "Nav" },
  { id: "wave", label: "Wave" },
  { id: "bell", label: "Silent" },
  { id: "bolt", label: "Bolt" },
  { id: "smile", label: "Face" },
];

export const DEFAULT_CUSTOM_PILLS: readonly CustomPill[] = [
  {
    id: "custom_timer",
    name: "Timer",
    subtitle: "Countdown",
    value: "0:22",
    accent: "#F29B38",
    icon: "timer",
    layout: "timer",
    enabled: true,
    showInMulti: true,
  },
  {
    id: "custom_media",
    name: "Glow",
    subtitle: "Echo",
    value: "1:20",
    accent: "#C084FC",
    icon: "music",
    layout: "media",
    enabled: true,
    showInMulti: true,
  },
  {
    id: "custom_dnd",
    name: "Do Not Disturb",
    subtitle: "Focus",
    value: "On",
    accent: "#818CF8",
    icon: "moon",
    layout: "status",
    enabled: true,
    showInMulti: true,
  },
  {
    id: "custom_battery",
    name: "Low Battery",
    subtitle: "Power",
    value: "20%",
    accent: "#F4505E",
    icon: "battery",
    layout: "battery",
    enabled: true,
    showInMulti: true,
  },
  {
    id: "custom_recording",
    name: "Screen Recording",
    subtitle: "Live",
    value: "0:42",
    accent: "#F4505E",
    icon: "record",
    layout: "recording",
    enabled: true,
    showInMulti: true,
  },
  {
    id: "custom_airdrop",
    name: "AirDrop",
    subtitle: "1 photo",
    value: "68%",
    accent: "#38BDF8",
    icon: "share",
    layout: "progress",
    enabled: true,
    showInMulti: true,
  },
];

export const CUSTOM_PILL_PRESETS: readonly Omit<CustomPill, "id" | "enabled" | "showInMulti">[] = [
  { name: "Timer", subtitle: "Countdown", value: "0:22", accent: "#F29B38", icon: "timer", layout: "timer" },
  { name: "Glow", subtitle: "Echo", value: "1:20", accent: "#C084FC", icon: "music", layout: "media" },
  { name: "Do Not Disturb", subtitle: "Focus", value: "On", accent: "#818CF8", icon: "moon", layout: "status" },
  { name: "Silent", subtitle: "Ringer", value: "On", accent: "#F4505E", icon: "bell", layout: "status" },
  { name: "Low Battery", subtitle: "Power", value: "20%", accent: "#F4505E", icon: "battery", layout: "battery" },
  { name: "Screen Recording", subtitle: "Live", value: "0:42", accent: "#F4505E", icon: "record", layout: "recording" },
  { name: "Tania Castillo", subtitle: "mobile", value: "0:07", accent: "#4ADE80", icon: "phone", layout: "call" },
  { name: "AirDrop", subtitle: "1 photo", value: "68%", accent: "#38BDF8", icon: "share", layout: "progress" },
  { name: "900 ft", subtitle: "Page St", value: "0.2 mi", accent: "#F5F6F8", icon: "nav", layout: "navigation" },
  { name: "Voice Memo", subtitle: "Audio", value: "01:20", accent: "#F4505E", icon: "wave", layout: "waveform" },
  { name: "GC", subtitle: "Connected", value: "96", accent: "#4ADE80", icon: "bolt", layout: "badge" },
];

const VALID_LAYOUTS = new Set<CustomPillLayout>(PILL_LAYOUTS.map((l) => l.id));

export function layoutMeta(layout: CustomPillLayout): PillLayoutMeta {
  return PILL_LAYOUTS.find((l) => l.id === layout) ?? PILL_LAYOUTS[0];
}

export function makeCustomPillId(): string {
  return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createCustomPill(
  partial: Partial<CustomPill> & { name?: string; layout?: CustomPillLayout },
): CustomPill {
  const layout: CustomPillLayout = partial.layout && VALID_LAYOUTS.has(partial.layout)
    ? partial.layout
    : "status";
  const meta = layoutMeta(layout);
  return {
    id: partial.id && partial.id.trim() ? partial.id.trim() : makeCustomPillId(),
    name: (partial.name ?? meta.defaultName).trim() || meta.defaultName,
    subtitle: (partial.subtitle ?? meta.defaultSubtitle).trim(),
    value: (partial.value ?? meta.defaultValue).trim(),
    accent: normalizeHex(partial.accent) ?? meta.defaultAccent,
    icon: (partial.icon ?? meta.defaultIcon).trim() || meta.defaultIcon,
    layout,
    enabled: partial.enabled ?? true,
    showInMulti: partial.showInMulti ?? true,
  };
}

export function sanitizeCustomPills(raw: unknown): CustomPill[] {
  if (!Array.isArray(raw)) return DEFAULT_CUSTOM_PILLS.map((p) => ({ ...p }));
  const seen = new Set<string>();
  const out: CustomPill[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Partial<CustomPill>;
    const pill = createCustomPill(rec);
    if (seen.has(pill.id)) continue;
    seen.add(pill.id);
    out.push(pill);
  }
  return out;
}

export function parseTimeToSeconds(value: string): number {
  const m = /^(\d+):([0-5]?\d)$/.exec(value.trim());
  if (!m) return 22;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

export function formatSeconds(total: number): string {
  const s = Math.max(0, Math.floor(total));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function parsePercent(value: string, fallback = 68): number {
  const m = /(\d{1,3})/.exec(value);
  if (!m) return fallback;
  return Math.max(0, Math.min(100, parseInt(m[1], 10)));
}
