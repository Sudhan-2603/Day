// Actions section (replaces Multi pills) and Custom Shortcuts (+ button) for Settings.

import { h, clear } from "../views/dom";
import { applyLowRamClass, isLowRamMode, setLowRamMode } from "../island/device-health";

const KEY_ACTIONS = "day.actions.enabled";
const KEY_CUSTOM_SHORTCUTS = "day.custom.shortcuts";

interface ActionDef {
  id: string;
  label: string;
  defaultOn: boolean;
}

const ACTIONS: readonly ActionDef[] = [
  { id: "notifications", label: "Notifications", defaultOn: true },
  { id: "wifi", label: "Wi-Fi connection", defaultOn: true },
  { id: "bluetooth", label: "Bluetooth connection", defaultOn: true },
  { id: "clipboard", label: "Clipboard monitor", defaultOn: true },
  { id: "audio", label: "Audio tracker", defaultOn: true },
  { id: "deviceAlerts", label: "System alerts", defaultOn: true },
];

function loadActions(): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const a of ACTIONS) out[a.id] = a.defaultOn;
  try {
    const raw = localStorage.getItem(KEY_ACTIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        for (const a of ACTIONS) {
          if (typeof parsed[a.id] === "boolean") out[a.id] = parsed[a.id];
        }
      }
    }
  } catch {}
  return out;
}

export function actionsSection(): HTMLElement {
  const state = loadActions();
  const rows = ACTIONS.map((a) => {
    const sw = h("button", {
      class: state[a.id] ? "switch on" : "switch",
      title: `Toggle ${a.label}`,
      onclick: () => {
        state[a.id] = !state[a.id];
        sw.classList.toggle("on", state[a.id]);
        try {
          localStorage.setItem(KEY_ACTIONS, JSON.stringify(state));
        } catch {}
      },
    });
    return h(
      "div",
      { class: "row", style: "padding:4px 0" },
      h("label", { style: "color:#f7f7f8;font-weight:500", text: a.label }),
      sw,
    );
  });

  return h("section", {}, h("h2", {}, h("span", { text: "Actions" })), ...rows);
}

interface CustomShortcut {
  id: string;
  label: string;
  keys: string;
  action: string;
}

function loadCustomShortcuts(): CustomShortcut[] {
  try {
    const raw = localStorage.getItem(KEY_CUSTOM_SHORTCUTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function customShortcutsSection(): HTMLElement {
  let list = loadCustomShortcuts();
  const listHost = h("div", { style: "display:flex;flex-direction:column;gap:8px" });
  const formHost = h("div", { style: "display:none;gap:8px;align-items:center;flex-wrap:wrap" });

  const labelInput = h("input", { type: "text", placeholder: "Name (e.g. Open Chat)", style: "flex:1;min-width:140px" }) as HTMLInputElement;
  const keysInput = h("input", { type: "text", placeholder: "Keys (e.g. Ctrl+Alt+D)", style: "flex:1;min-width:140px" }) as HTMLInputElement;
  const actionSelect = h(
    "select",
    {},
    h("option", { value: "overview", text: "Open Island" }),
    h("option", { value: "prompt", text: "Ask Day" }),
    h("option", { value: "upload", text: "Files" }),
    h("option", { value: "settings", text: "Settings" }),
    h("option", { value: "cmd", text: "CMD" }),
  ) as HTMLSelectElement;

  const saveShortcut = () => {
    const label = labelInput.value.trim();
    const keys = keysInput.value.trim();
    if (!label || !keys) return;
    list = [...list, { id: `sc-${Date.now()}`, label, keys, action: actionSelect.value }];
    try {
      localStorage.setItem(KEY_CUSTOM_SHORTCUTS, JSON.stringify(list));
    } catch {}
    labelInput.value = "";
    keysInput.value = "";
    formHost.style.display = "none";
    renderList();
  };

  formHost.append(
    labelInput,
    keysInput,
    actionSelect,
    h("button", { class: "primary", text: "Save", onclick: saveShortcut }),
  );

  const addBtn = h("button", {
    class: "secondary",
    title: "Add custom shortcut",
    style: "margin-left:auto;width:30px;height:30px;padding:0;display:grid;place-items:center;font-size:16px",
    text: "+",
    onclick: () => {
      const open = formHost.style.display !== "none";
      formHost.style.display = open ? "none" : "flex";
      if (!open) labelInput.focus();
    },
  });

  function renderList() {
    clear(listHost);
    if (list.length === 0) {
      listHost.append(h("div", { class: "hint", text: "Click + to add a custom shortcut for Island actions." }));
      return;
    }
    for (const item of list) {
      const delBtn = h("button", {
        class: "danger",
        text: "Remove",
        style: "padding:4px 10px;font-size:12px",
        onclick: () => {
          list = list.filter((x) => x.id !== item.id);
          try {
            localStorage.setItem(KEY_CUSTOM_SHORTCUTS, JSON.stringify(list));
          } catch {}
          renderList();
        },
      });
      listHost.append(
        h(
          "div",
          {
            class: "row",
            style: "padding:8px 12px;border-radius:12px;background:#252528;border:1px solid #303034",
          },
          h("span", { style: "color:#f7f7f8;font-weight:600;flex:1", text: item.label }),
          h("code", { style: "color:#ff994e", text: item.keys }),
          delBtn,
        ),
      );
    }
  }

  renderList();

  return h(
    "section",
    {},
    h("h2", { style: "display:flex;align-items:center" }, h("span", { text: "Custom Shortcuts" }), addBtn),
    formHost,
    listHost,
  );
}

export function systemMonitorSettingsSection(): HTMLElement {
  applyLowRamClass();
  let lowRam = isLowRamMode();
  const lowRamSwitch = h("button", {
    class: lowRam ? "switch on" : "switch",
    title: "Toggle Low RAM optimization mode",
    onclick: () => {
      lowRam = !lowRam;
      setLowRamMode(lowRam);
      lowRamSwitch.classList.toggle("on", lowRam);
    },
  });

  const row = (label: string, value: string) =>
    h(
      "div",
      { class: "row", style: "padding:6px 10px;border-radius:10px;background:#252528;border:1px solid #303034;justify-content:space-between" },
      h("span", { style: "font-size:12.5px;color:#b9b9c1", text: label }),
      h("span", { style: "font-size:12.5px;font-weight:600;color:#f7f7f8;font-variant-numeric:tabular-nums", text: value }),
    );
  return h(
    "section",
    {},
    h("h2", {}, h("span", { text: "System Monitoring" })),
    h("div", { class: "hint", text: "Hardware telemetry shown inside the Island System Access panel and Hub Statistics." }),
    h(
      "div",
      { class: "row", style: "padding:6px 0" },
      h(
        "label",
        { style: "display:flex;flex-direction:column;gap:2px;color:#f7f7f8;font-weight:500" },
        h("span", { text: "Low RAM optimization mode" }),
        h("span", { style: "font-size:11.5px;font-weight:400;color:#8a8a93", text: "Reduces polling frequency, disables heavy blurs, and caps chart buffers." }),
      ),
      lowRamSwitch,
    ),
    h(
      "div",
      { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px" },
      row("CPU", "Live telemetry"),
      row("RAM", "Live telemetry"),
      row("Storage (C:)", "Live telemetry"),
      row("Network", "RX / TX live"),
      row("Integrated GPU", "Auto-detect"),
      row("Dedicated GPU", "Auto-detect"),
    ),
  );
}
