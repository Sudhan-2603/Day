// Single merged Day 2 Island combining all 47 Island states + merged Settings/Hub panel.
// Header left: Day avatar + 3 SVG icons only (Home, Files, CMD).
// Header right: circular Settings (gear) and Close (x) SVG buttons.

import "../src/island2.css";
import "../src/island2/island2-states.css";
import "../src/hub/hub2.css";
import "../src/hub2/hub2-screens.css";
import { ISLAND2_BY_ID, ISLAND2_STATES, renderIsland2State, type Island2Spec } from "../src/island2";
import { HUB2_SCREENS, renderHub2Screen } from "../src/hub2";

const root = document.getElementById("root")!;
const toast = document.getElementById("toast")!;

let activeId = "overview";
let hubOpen = false;
let hubScreenId = "general";
let folded = false;

let toastTimer: number | undefined;
function showToast(msg: string) {
  toast.textContent = msg;
  toast.classList.add("on");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("on"), 1800);
}

const ICONS = {
  home: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  files: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  cmd: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
  gear: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 .99-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51.99H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
};

function renderMergedIsland(spec: Island2Spec): HTMLElement {
  if (folded) {
    const bar = document.createElement("div");
    bar.className = "i2s-shell i2s-compact";
    bar.style.cursor = "pointer";
    bar.innerHTML =
      '<div class="i2s-companion" style="width:24px;height:24px;background:#ff994e"><span class="i2s-eye" style="width:3.4px;height:7px;top:8px;left:5.7px;border-radius:1.6px"></span><span class="i2s-eye" style="width:3.4px;height:7px;top:8px;left:14.8px;border-radius:1.6px"></span></div>' +
      '<span class="i2s-compact-name">Day</span>' +
      '<span class="i2s-compact-status" style="color:#ff994e">Click to open</span>';
    bar.addEventListener("click", () => {
      folded = false;
      render();
    });
    return bar;
  }

  const node = renderIsland2State(spec, {
    onAction: (id, action) => {
      if (id === "settings" && action === "Open hub") {
        hubOpen = !hubOpen;
        render();
        return;
      }
      if (id === "overview" && action === "Details") {
        activeId = "hooks";
        render();
        return;
      }
      if (id === "empty" && action === "New session") {
        activeId = "launch";
        render();
        return;
      }
      if (id === "greeting" && action === "Open Day") {
        hubOpen = true;
        render();
        return;
      }
      showToast(`${id} → ${action}`);
    },
    onSettings: () => {
      activeId = activeId === "settings" ? "overview" : "settings";
      hubOpen = activeId === "settings" ? hubOpen : false;
      render();
    },
    onClose: () => {
      folded = true;
      hubOpen = false;
      render();
    },
    onToggle: (id, tg, on) => showToast(`${id}.${tg} → ${on ? "ON" : "OFF"}`),
    onSubmitInput: (id, value) => showToast(`${id}: ${value}`),
  });

  // Replace header left & right with exact requested icons:
  // Left: Day companion + Home, Files, CMD (SVG icons only, no emoji)
  // Right: Settings (gear) and Close (x) circular SVG buttons
  const headerLeft = node.querySelector(".i2s-header-left");
  if (headerLeft) {
    const comp = headerLeft.querySelector(".i2s-companion");
    headerLeft.innerHTML = "";
    if (comp) {
      (comp as HTMLElement).style.cursor = "pointer";
      comp.addEventListener("click", () => {
        activeId = "overview";
        hubOpen = false;
        render();
      });
      headerLeft.append(comp);
    }

    const nav = document.createElement("div");
    nav.className = "merged-nav";
    const items: Array<[keyof typeof ICONS, string, () => void, boolean]> = [
      ["home", "Home", () => { activeId = "overview"; hubOpen = false; render(); }, activeId === "overview" || activeId === "empty"],
      ["files", "Files", () => { activeId = "upload"; hubOpen = false; render(); }, activeId === "upload" || activeId === "uploading" || activeId === "choose"],
      ["cmd", "CMD", () => { activeId = "approval"; hubOpen = false; render(); }, activeId === "approval" || activeId === "launch"],
    ];
    for (const [iconKey, title, onClick, isOn] of items) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = isOn ? "i2s-icon-btn on" : "i2s-icon-btn";
      b.title = title;
      b.setAttribute("aria-label", title);
      b.innerHTML = ICONS[iconKey];
      b.addEventListener("click", onClick);
      nav.append(b);
    }
    headerLeft.append(nav);
  }

  const headerRight = node.querySelector(".i2s-header-right");
  if (headerRight) {
    headerRight.innerHTML = "";
    const gear = document.createElement("button");
    gear.type = "button";
    gear.className = activeId === "settings" || hubOpen ? "i2s-icon-btn on" : "i2s-icon-btn";
    gear.title = "Settings";
    gear.setAttribute("aria-label", "Settings");
    gear.innerHTML = ICONS.gear;
    gear.addEventListener("click", () => {
      if (activeId === "settings") {
        hubOpen = !hubOpen;
      } else {
        activeId = "settings";
        hubOpen = true;
      }
      render();
    });
    const close = document.createElement("button");
    close.type = "button";
    close.className = "i2s-icon-btn";
    close.title = "Close";
    close.setAttribute("aria-label", "Close");
    close.innerHTML = ICONS.close;
    close.addEventListener("click", () => {
      folded = true;
      hubOpen = false;
      render();
    });
    headerRight.append(gear, close);
  }

  return node;
}

function render() {
  root.innerHTML = "";
  const stage = document.createElement("div");
  stage.className = "merged-stage";

  const spec = ISLAND2_BY_ID[activeId] ?? ISLAND2_STATES[0];
  stage.append(renderMergedIsland(spec));

  const stateStrip = document.createElement("div");
  stateStrip.className = "state-strip";
  for (const s of ISLAND2_STATES) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = !folded && s.id === activeId ? "state-chip on" : "state-chip";
    chip.textContent = `${String(s.index).padStart(2, "0")} ${s.id}`;
    chip.addEventListener("click", () => {
      folded = false;
      activeId = s.id;
      if (s.id !== "settings") hubOpen = false;
      render();
    });
    stateStrip.append(chip);
  }
  stage.append(stateStrip);

  if (hubOpen && !folded) {
    const screen = HUB2_SCREENS.find((h) => h.id === hubScreenId) ?? HUB2_SCREENS[0];
    const hubWrap = document.createElement("div");
    hubWrap.className = "merged-hub-wrap";
    hubWrap.append(
      renderHub2Screen(screen, {
        onSelectScreen: (id) => {
          hubScreenId = id;
          render();
        },
        onAction: (id, label) => showToast(`${id} → ${label}`),
        onToggle: (id, row, on) => showToast(`${id}.${row} → ${on ? "ON" : "OFF"}`),
      }),
    );
    stage.append(hubWrap);
  }

  root.append(stage);
}

render();
