// Dynamic Island style pill renderer — renders custom pills and the unified
// Multi-pill Island container matching the sleek black capsule layouts.

import { h } from "./dom";
import {
  formatSeconds,
  parsePercent,
  parseTimeToSeconds,
  type CustomPill,
  type MultiPillLayout,
} from "../core/custom-pills";

function svgIcon(paths: string, size = 16, extra = ""): HTMLElement {
  const wrap = h("span", { class: "dp-icon", style: `width:${size}px;height:${size}px` });
  wrap.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${paths}</svg>`;
  return wrap;
}

export function pillIconSvg(name: string, size = 16): HTMLElement {
  switch (name) {
    case "timer":
      return svgIcon(`<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>`, size);
    case "music":
      return svgIcon(`<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>`, size);
    case "moon":
      return svgIcon(`<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor" stroke="none"/>`, size);
    case "battery":
      return svgIcon(`<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><rect x="4" y="9" width="7" height="6" rx="1" fill="currentColor" stroke="none"/>`, size);
    case "record":
      return svgIcon(`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>`, size);
    case "phone":
      return svgIcon(`<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" fill="currentColor" stroke="none"/>`, size);
    case "share":
      return svgIcon(`<path d="M12 3a9 9 0 1 0 6.36 15.36"/><path d="M12 7a5 5 0 1 0 3.54 8.54"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>`, size);
    case "nav":
      return svgIcon(`<path d="M9 18V8a2 2 0 0 1 2-2h7"/><path d="m15 3 3 3-3 3"/>`, size);
    case "wave":
      return svgIcon(`<path d="M3 12h1m3-4v8m3-11v14m3-9v4m3-6v8m3-4h1"/>`, size);
    case "bell":
      return svgIcon(`<path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><line x1="1" y1="1" x2="23" y2="23"/>`, size);
    case "smile":
      return svgIcon(`<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>`, size);
    case "bolt":
    default:
      return svgIcon(`<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" stroke="none"/>`, size);
  }
}

function eqBars(accent: string, paused = false, count = 6): HTMLElement {
  const wrap = h("div", { class: paused ? "dp-eq paused" : "dp-eq", style: `--dp-accent:${accent}` });
  for (let i = 0; i < count; i++) {
    wrap.append(h("i", { style: `animation-delay:${(i * 0.14).toFixed(2)}s` }));
  }
  return wrap;
}

function progressRing(percent: number, accent: string, size = 34): HTMLElement {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0, Math.min(100, percent)) / 100);
  const el = h("span", { class: "dp-ring", style: `width:${size}px;height:${size}px;color:${accent}` });
  el.innerHTML = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="3"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="currentColor" stroke-width="3"
      stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
      transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
  return el;
}

export interface BuiltInPillChip {
  id: string;
  name: string;
  color: string;
  status: string;
  connected: boolean;
}

export interface DynamicPillOptions {
  compact?: boolean;
  onAction?: (action: string, pill: CustomPill) => void;
}

/**
 * Renders one Dynamic Island pill card in the chosen reference layout.
 * Includes interactive controls (Timer pause/reset, Status On/Off, Recording stop/start, Media play/pause).
 */
export function renderDynamicPill(pill: CustomPill, opts: DynamicPillOptions = {}): HTMLElement {
  const compact = opts.compact ?? false;
  const el = h("div", {
    class: `dp-pill dp-${pill.layout}${compact ? " is-compact" : ""}`,
    style: `--dp-accent:${pill.accent}`,
    "data-layout": pill.layout,
    "data-pill-id": pill.id,
  });

  if (pill.layout === "timer") {
    let remaining = parseTimeToSeconds(pill.value || "0:22");
    let running = false;
    let tick: number | null = null;
    const readout = h("span", { class: "dp-timer-val", text: formatSeconds(remaining) });
    const playBtn = h("button", {
      class: "dp-circle-btn is-accent",
      title: "Start / Pause",
      type: "button",
    });
    const setIcon = () => {
      playBtn.innerHTML = running
        ? `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`
        : `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
    };
    const stopTimer = () => {
      if (tick != null) window.clearInterval(tick);
      tick = null;
      running = false;
      setIcon();
    };
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (running) {
        stopTimer();
      } else {
        if (remaining <= 0) remaining = parseTimeToSeconds(pill.value || "0:22");
        running = true;
        setIcon();
        tick = window.setInterval(() => {
          if (!el.isConnected) {
            stopTimer();
            return;
          }
          remaining = Math.max(0, remaining - 1);
          readout.textContent = formatSeconds(remaining);
          if (remaining === 0) stopTimer();
        }, 1000);
      }
      opts.onAction?.(running ? "start" : "pause", pill);
    });
    const resetBtn = h("button", { class: "dp-circle-btn is-muted", title: "Reset", type: "button", text: "✕" });
    resetBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      stopTimer();
      remaining = parseTimeToSeconds(pill.value || "0:22");
      readout.textContent = formatSeconds(remaining);
    });
    setIcon();
    el.append(
      h("div", { class: "dp-btn-pair" }, playBtn, resetBtn),
      h("div", { class: "dp-timer-right" }, h("span", { class: "dp-timer-label", text: pill.name }), readout),
    );
    return el;
  }

  if (pill.layout === "media") {
    let playing = true;
    const bars = eqBars(pill.accent, false, 6);
    const playBtn = h("button", { class: "dp-media-play", type: "button", title: "Play / Pause", text: "❚❚" });
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      playing = !playing;
      playBtn.textContent = playing ? "❚❚" : "▶";
      bars.classList.toggle("paused", !playing);
      opts.onAction?.(playing ? "play" : "pause", pill);
    });
    const art = h("div", {
      class: "dp-media-art",
      style: `background:linear-gradient(135deg, ${pill.accent}, #fb923c 55%, #38bdf8)`,
    });
    if (compact) {
      el.append(art, h("div", { class: "dp-text" }, h("b", { text: pill.name }), h("span", { text: pill.subtitle || "Audio" })), bars);
      return el;
    }
    el.append(
      h("div", { class: "dp-media-top" },
        art,
        h("div", { class: "dp-text" },
          h("b", { text: pill.name }),
          h("span", { text: pill.subtitle || "Unknown artist" }),
        ),
        bars,
      ),
      h("div", { class: "dp-media-progress" },
        h("span", { text: pill.value || "1:20" }),
        h("div", { class: "dp-track" }, h("i", { style: "width:42%" })),
        h("span", { text: "-2:15" }),
      ),
      h("div", { class: "dp-media-controls" },
        h("button", { type: "button", title: "Previous", text: "◀◀" }),
        playBtn,
        h("button", { type: "button", title: "Next", text: "▶▶" }),
        h("button", { type: "button", title: "Output", text: "◎" }),
      ),
    );
    return el;
  }

  if (pill.layout === "status") {
    let on = (pill.value || "On").toLowerCase() !== "off";
    const badge = h("span", { class: "dp-status-badge", text: on ? (pill.value || "On") : "Off" });
    el.classList.toggle("is-off", !on);
    el.style.cursor = "pointer";
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      on = !on;
      badge.textContent = on ? "On" : "Off";
      el.classList.toggle("is-off", !on);
      opts.onAction?.(on ? "on" : "off", pill);
    });
    el.append(
      h("span", { class: "dp-glyph", style: `color:${pill.accent}` }, pillIconSvg(pill.icon, 16)),
      h("span", { class: "dp-title", text: pill.name }),
      badge,
    );
    return el;
  }

  if (pill.layout === "battery") {
    const pct = parsePercent(pill.value || "20%", 20);
    const barColor = pct <= 20 ? "#F4505E" : pct <= 40 ? "#F29B38" : "#4ADE80";
    el.append(
      h("span", { class: "dp-title", text: pill.name }),
      h("span", { class: "dp-bat-right", style: `--dp-bat:${barColor}` },
        h("span", { class: "dp-bat-val", text: `${pct}%` }),
        h("span", { class: "dp-bat-shell" }, h("i", { style: `width:${Math.max(8, pct)}%` })),
      ),
    );
    return el;
  }

  if (pill.layout === "recording") {
    let active = true;
    let secs = parseTimeToSeconds(pill.value || "0:42");
    const timer = h("span", { class: "dp-rec-time", text: formatSeconds(secs) });
    const dot = h("i", { class: "dp-rec-dot" });
    const stopBtn = h("button", { class: "dp-rec-stop", type: "button", title: "Stop / Start" }, h("i"));
    stopBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      active = !active;
      el.classList.toggle("is-paused", !active);
      opts.onAction?.(active ? "record" : "stop", pill);
    });
    const interval = window.setInterval(() => {
      if (!el.isConnected) {
        window.clearInterval(interval);
        return;
      }
      if (!active) return;
      secs += 1;
      timer.textContent = formatSeconds(secs);
    }, 1000);
    el.append(
      h("div", { class: "dp-rec-info" },
        h("div", { class: "dp-rec-top" }, dot, timer),
        h("span", { class: "dp-sub", text: pill.name }),
      ),
      stopBtn,
    );
    return el;
  }

  if (pill.layout === "call") {
    const initials = pill.name.split(/\s+/).map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase() || "C";
    const statusText = h("span", { class: "dp-sub", text: pill.subtitle || "mobile" });
    const decline = h("button", { class: "dp-circle-btn is-red", type: "button", title: "Decline", text: "✕" });
    const accept = h("button", { class: "dp-circle-btn is-green", type: "button", title: "Accept", text: "✓" });
    decline.addEventListener("click", (e) => {
      e.stopPropagation();
      statusText.textContent = "Declined";
      opts.onAction?.("decline", pill);
    });
    accept.addEventListener("click", (e) => {
      e.stopPropagation();
      statusText.textContent = pill.value || "0:01";
      opts.onAction?.("accept", pill);
    });
    el.append(
      h("span", { class: "dp-avatar", style: `background:linear-gradient(135deg,${pill.accent},#1d4ed8)` , text: initials }),
      h("div", { class: "dp-text" }, statusText, h("b", { text: pill.name })),
      h("div", { class: "dp-btn-pair" }, decline, accept),
    );
    return el;
  }

  if (pill.layout === "progress") {
    const pct = parsePercent(pill.value || "68%", 68);
    el.append(
      h("span", { class: "dp-glyph-circle", style: `color:${pill.accent};background:${pill.accent}22` }, pillIconSvg(pill.icon, 16)),
      h("div", { class: "dp-text" },
        h("b", { text: pill.name }),
        h("span", { class: "dp-sub", text: pill.subtitle || `${pct}%` }),
      ),
      progressRing(pct, pill.accent, compact ? 24 : 32),
    );
    return el;
  }

  if (pill.layout === "navigation") {
    el.append(
      h("span", { class: "dp-glyph", style: `color:${pill.accent}` }, pillIconSvg("nav", 20)),
      h("div", { class: "dp-text" },
        h("b", { text: pill.name }),
        h("span", { class: "dp-sub", text: pill.subtitle || pill.value || "" }),
      ),
    );
    return el;
  }

  if (pill.layout === "waveform") {
    el.append(
      eqBars(pill.accent, false, 9),
      h("span", { class: "dp-wave-time", text: pill.value || "01:20" }),
    );
    return el;
  }

  // badge
  el.append(
    h("span", { class: "dp-badge-top", text: pill.name.slice(0, 4) }),
    h("span", { class: "dp-badge-val", style: `color:${pill.accent}`, text: pill.value || "96" }),
  );
  return el;
}

/**
 * Renders the unified Multi-pill Island container that holds all active
 * built-in and custom pills together inside one Dynamic Island shell.
 */
export function renderMultiPillIsland(
  customPills: CustomPill[],
  builtIn: BuiltInPillChip[],
  layout: MultiPillLayout,
): HTMLElement {
  const shownCustom = customPills.filter((p) => p.enabled && p.showInMulti);
  const compact = layout === "strip";
  const shell = h("div", { class: `multi-island-shell is-${layout}` });

  const header = h("div", { class: "multi-island-head" },
    h("span", { class: "multi-island-dot" }),
    h("span", { class: "multi-island-title", text: "Multi-pill Island" }),
    h("span", {
      class: "multi-island-count",
      text: `${builtIn.length + shownCustom.length} active`,
    }),
  );

  const stage = h("div", { class: `multi-island-stage is-${layout}` });

  for (const b of builtIn) {
    stage.append(
      h("div", { class: `dp-pill dp-builtin${compact ? " is-compact" : ""}`, style: `--dp-accent:${b.color}` },
        h("i", { class: "dp-builtin-dot", style: `background:${b.color}` }),
        h("div", { class: "dp-text" },
          h("b", { text: b.name }),
          h("span", { class: "dp-sub", text: b.status }),
        ),
        h("i", { class: b.connected ? "dp-conn ok" : "dp-conn" }),
      ),
    );
  }

  for (const pill of shownCustom) {
    stage.append(renderDynamicPill(pill, { compact }));
  }

  if (builtIn.length === 0 && shownCustom.length === 0) {
    stage.append(
      h("div", {
        class: "multi-island-empty",
        text: "No pills selected for Multi-pill Island yet. Enable a pill or add a custom pill below.",
      }),
    );
  }

  shell.append(header, stage);
  return shell;
}
