// Island geometry — ported from IslandTypes.swift + IslandWindowController.islandSize
// + IslandRootView.botPosition. All values are logical pixels, identical to the
// macOS app's points.

export type IslandMode = "hidden" | "compact" | "expanded";

export type IslandViewName =
  | "overview"
  | "empty"
  | "approval"
  | "question"
  | "error"
  | "finished"
  | "confused"
  | "upload"
  | "uploading"
  | "choose"
  | "mail"
  | "prompt"
  | "searching"
  | "result"
  | "note"
  | "settings"
  | "greeting"
  | "recap"
  | "wardrobe"
  | "update"
  | "whatsNew"
  | "launch"
  | "audio";

export type BotStateName =
  | "idle"
  | "working"
  | "thinking"
  | "searching"
  | "approval"
  | "question"
  | "error"
  | "finished"
  | "ratelimit"
  | "sleeping"
  | "dizzy";

export type BotEmoteName = "love" | "surprised" | "proud" | "wink" | "yawn" | "happy" | "annoyed";

export type AgentLayoutMode = "none" | "grid" | "pills" | "column";

export interface ViewLayout {
  height: number;
  botX: number;
  botY: number | null; // null = auto-centred
  botDiameter: number;
  agentMode: AgentLayoutMode;
}

// The window is a fixed 720×320 (largest view) like the macOS panel; the island is
// drawn inside it, glued to the top edge and horizontally centred.
export const PANEL_W = 800;
export const PANEL_H = 420;

// No notch on a PC: these are the hidden/compact sizes from docs/SPEC.md.
export const NOTCH_W = 184;
export const NOTCH_H = 32;
export const COMPACT_W = 288; // NOTCH_W + 104
export const EXPANDED_W = 640;

export const ROUNDED_CORNER = 16; // Day 2 / Island hidden & compact
export const EXPANDED_CORNER = 30; // Day 2 / Island expanded

/** Invisible hover strip that wakes the island when hidden. */
export const WAKE_STRIP_W = 240;
export const WAKE_STRIP_H = 6;

// Day 2 / Island dimensions (Figma 8:3277): 640×176 standard expanded cards,
// 640×316 settings, 640×222 whatsNew. Companion sits in the header slot (30px).
export const VIEW_LAYOUTS: Record<IslandViewName, ViewLayout> = {
  // Home (overview): Day sits cleanly inside the card on the left; on all other
  // views he moves cleanly up into the top-left header slot.
  overview: { height: 176, botX: 60, botY: 112, botDiameter: 44, agentMode: "pills" },
  empty: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  approval: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  question: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  error: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  finished: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  confused: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  upload: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  uploading: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  choose: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  mail: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  prompt: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  searching: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  result: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  note: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  settings: { height: 276, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  greeting: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  recap: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "column" },
  wardrobe: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  update: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  audio: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  whatsNew: { height: 222, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
  launch: { height: 176, botX: 36, botY: 26, botDiameter: 24, agentMode: "none" },
};

// The upload views above are only the fallback geometry. Once a file is actually
// dropped the whole sequence — Day included — is drawn by src/upload, which
// owns its own constants (USC) straight from UploadSequenceEngine.swift.

/** The question view with options to pick from: room for two rows of them. */
export const QUESTION_PICKER_H = 200;

/** Chat view grows with the conversation — and expands cleanly for Mail Draft/Review or AI models picker. */
export function chatPromptHeight(messageCount: number): number {
  const expanded = typeof document !== "undefined" && document.body?.dataset?.chatExpanded === "1";
  if (expanded) return Math.max(296, Math.min(340, 240 + messageCount * 30));
  return Math.min(300, 176 + messageCount * 42);
}

export function islandSize(
  mode: IslandMode,
  view: IslandViewName,
  chatCount = 0,
): { w: number; h: number } {
  switch (mode) {
    case "hidden":
      // No notch to hide inside on a PC: the island retracts to zero height and
      // slides into the top edge of the screen instead of sitting there as a bar.
      return { w: NOTCH_W, h: 0 };
    case "compact":
      return { w: COMPACT_W, h: NOTCH_H };
    case "expanded": {
      let w = EXPANDED_W;
      let h = view === "prompt" ? chatPromptHeight(chatCount) : VIEW_LAYOUTS[view].height;
      if (view === "overview" && typeof document !== "undefined" && document.body?.dataset?.hasCustomPills === "1") {
        const count = Number(document.body.dataset.customPillCount || "0");
        h = 222;
        if (count >= 3) w = 680;
      }
      return { w, h };
    }
  }
}

export interface BotPlacement {
  cx: number;
  cy: number;
  diameter: number;
  opacity: number;
}

/** Day 2 / Island botPosition — cy is measured from the island's top edge. */
export function botPosition(
  mode: IslandMode,
  view: IslandViewName,
  _islandH: number,
  _uploadProgress = 0,
): BotPlacement {
  switch (mode) {
    case "hidden":
      return { cx: 18, cy: 16, diameter: 24, opacity: 0 };
    case "compact":
      return { cx: 18, cy: 16, diameter: 24, opacity: 1 };
    case "expanded": {
      const layout = VIEW_LAYOUTS[view];
      return { cx: layout.botX, cy: layout.botY ?? 30, diameter: layout.botDiameter, opacity: 1 };
    }
  }
}

export function botGlowColor(s: BotStateName): string {
  switch (s) {
    case "working":
      return "#3B9EFF";
    case "thinking":
      return "#A78BFA";
    case "searching":
      return "#6366F1";
    case "approval":
      return "#F5A524";
    case "error":
      return "#F4505E";
    case "finished":
      return "#34D399";
    case "ratelimit":
      return "#F59E0B";
    default:
      return "#FFFFFF";
  }
}

export function botGlowOpacity(s: BotStateName): number {
  switch (s) {
    case "idle":
    case "sleeping":
      return 0.15;
    case "dizzy":
      return 0;
    default:
      return 0.65;
  }
}

// Project colours (IslandConst.projectColors)
const PROJECT_COLORS: Record<string, string> = {
  korus: "#FF5A4E",
  "sbe hub": "#2EC4A0",
  "morning ai brief": "#F29B38",
  "publication ig": "#7C5CFF",
  "ig post": "#7C5CFF",
  "louisraille.fr": "#38BDF8",
  louisraille: "#38BDF8",
  "notch buddy": "#EC4899",
  "notch-buddy": "#EC4899",
  notchbuddy: "#EC4899",
};

const FALLBACK_COLORS = ["#22C55E", "#EAB308", "#60A5FA", "#E879F9"];

export function colorForProject(name: string): string {
  const key = name.toLowerCase().trim();
  const exact = PROJECT_COLORS[key];
  if (exact) return exact;
  for (const [k, c] of Object.entries(PROJECT_COLORS)) {
    if (key.startsWith(k) || key.includes(k)) return c;
  }
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}

// Card wash colours (CardBackground.washColor)
export type Wash = "red" | "green" | "pink" | "amber" | "cyan" | "indigo" | "soft" | null;

export function washRGBA(wash: Wash): string {
  switch (wash) {
    case "red":
      return "rgba(244,80,94,0.55)";
    case "green":
      return "rgba(52,211,153,0.5)";
    case "pink":
      return "rgba(244,114,182,0.55)";
    case "amber":
      return "rgba(245,165,36,0.42)";
    case "cyan":
      return "rgba(34,211,238,0.38)";
    case "indigo":
      return "rgba(99,102,241,0.5)";
    case "soft":
      return "rgba(255,255,255,0.08)";
    default:
      return "rgba(0,0,0,0)";
  }
}
