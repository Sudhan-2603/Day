// Settings → Active pills: Multi-pill Island & Custom pills builder.

import "./custom-pills.css";
import {
  CUSTOM_PILL_ICONS,
  CUSTOM_PILL_PRESETS,
  PILL_LAYOUTS,
  createCustomPill,
  layoutMeta,
  type CustomPill,
  type CustomPillLayout,
  type MultiPillLayout,
} from "../core/custom-pills";
import { PILL_PALETTE } from "../core/pill-colors";
import { availablePills, pillDefinition } from "../core/pills";
import type { Settings } from "../core/state";
import { clear, h } from "../views/dom";
import {
  pillIconSvg,
  renderDynamicPill,
  renderMultiPillIsland,
  type BuiltInPillChip,
} from "../views/custom-pills";
import { t } from "../i18n/i18n";

export interface CustomPillsDeps {
  getSettings: () => Settings;
  getConnected: () => Record<string, boolean>;
  onSave: () => void;
  onRedrawMulti: () => void;
  toggle: (on: boolean, onChange: (v: boolean) => void) => HTMLElement;
}

function builtInChips(settings: Settings, connected: Record<string, boolean>): BuiltInPillChip[] {
  const ids = [settings.mainPill, ...settings.activeIntegrations.filter((id) => id !== settings.mainPill)];
  const chips: BuiltInPillChip[] = [];
  const available = new Set(availablePills().map((p) => p.id));
  for (const id of ids) {
    if (!available.has(id)) continue;
    const def = pillDefinition(id);
    if (!def) continue;
    const isMain = id === settings.mainPill;
    const isReady = isMain
      || def.connect.kind === "none"
      || (def.connect.kind === "server" ? Boolean(settings[def.connect.field]) : Boolean(connected[id]));
    chips.push({
      id,
      name: def.name,
      color: settings.pillColors[id] ?? def.color,
      status: isMain ? t("Main") : isReady ? t("Ready") : t("Setup needed"),
      connected: isReady,
    });
  }
  return chips;
}

/**
 * Multi pills section — shows ALL active built-in & custom pills inside one
 * unified Dynamic Island with Grid (rich showcase) or Strip (compact row) layout.
 */
export function multiPillSection(deps: CustomPillsDeps): { element: HTMLElement; redraw: () => void } {
  const stageHost = h("div", { class: "multi-island-host" });
  const layoutBtns = h("div", { class: "segmented" });
  const gridBtn = h("button", { type: "button", text: t("Grid") });
  const stripBtn = h("button", { type: "button", text: t("Strip") });
  layoutBtns.append(gridBtn, stripBtn);

  const setLayout = (next: MultiPillLayout) => {
    const s = deps.getSettings();
    s.multiPillLayout = next;
    deps.onSave();
    redraw();
  };
  gridBtn.addEventListener("click", () => setLayout("grid"));
  stripBtn.addEventListener("click", () => setLayout("strip"));

  const masterToggle = deps.toggle(deps.getSettings().multiPillEnabled, (on) => {
    deps.getSettings().multiPillEnabled = on;
    deps.onSave();
    redraw();
  });

  function redraw() {
    const s = deps.getSettings();
    const layout: MultiPillLayout = s.multiPillLayout === "strip" ? "strip" : "grid";
    gridBtn.classList.toggle("on", layout === "grid");
    stripBtn.classList.toggle("on", layout === "strip");
    masterToggle.classList.toggle("on", s.multiPillEnabled);
    clear(stageHost);
    if (!s.multiPillEnabled) {
      stageHost.append(
        h("div", {
          class: "notice",
          text: t("Multi-pill Island is turned off. Turn it on to show all active and custom pills together in one Island."),
        }),
      );
      return;
    }
    stageHost.append(
      renderMultiPillIsland(s.customPills, builtInChips(s, deps.getConnected()), layout),
    );
  }

  redraw();

  const element = h(
    "section",
    { class: "multi-pill-section" },
    h("div", { class: "row section-head-row" },
      h("h2", {}, h("span", { text: t("Multi pills") })),
      h("span", { class: "spacer" }),
      layoutBtns,
      masterToggle,
    ),
    h("div", {
      class: "hint",
      text: t("Show all your active tools and custom pills together inside one unified Island. Click live pills (Timer, Focus, Recording, Now Playing) to interact with them."),
    }),
    stageHost,
  );

  return { element, redraw };
}

/**
 * Custom pills section — add, customize, edit, duplicate, toggle, and delete
 * extra Dynamic Island style pills.
 */
export function customPillsSection(deps: CustomPillsDeps): HTMLElement {
  const listHost = h("div", { class: "custom-pills-list" });
  const formHost = h("div", { class: "custom-pill-form-host" });
  let editingId: string | null = null;
  let formOpen = false;

  const openEditor = (existing?: CustomPill) => {
    editingId = existing?.id ?? null;
    formOpen = true;
    renderForm(existing);
  };

  const closeEditor = () => {
    editingId = null;
    formOpen = false;
    clear(formHost);
  };

  const addBtn = h("button", {
    class: "primary",
    type: "button",
    text: `+ ${t("Add custom pill")}`,
    onclick: () => openEditor(),
  });

  function renderForm(existing?: CustomPill) {
    clear(formHost);
    if (!formOpen) return;

    const draft: CustomPill = existing
      ? { ...existing }
      : createCustomPill({ layout: "timer" });

    const previewHost = h("div", { class: "cp-preview-stage" });
    const nameInput = h("input", { type: "text", value: draft.name, placeholder: t("Pill title") }) as HTMLInputElement;
    const subInput = h("input", { type: "text", value: draft.subtitle, placeholder: t("Subtitle (optional)") }) as HTMLInputElement;
    const valInput = h("input", { type: "text", value: draft.value, placeholder: t("e.g. 0:22, 20%, On") }) as HTMLInputElement;
    const multiCheck = h("input", { type: "checkbox" }) as HTMLInputElement;
    multiCheck.checked = draft.showInMulti;

    const updatePreview = () => {
      draft.name = nameInput.value.trim() || layoutMeta(draft.layout).defaultName;
      draft.subtitle = subInput.value.trim();
      draft.value = valInput.value.trim();
      draft.showInMulti = multiCheck.checked;
      clear(previewHost);
      previewHost.append(renderDynamicPill({ ...draft }));
    };

    const layoutGrid = h("div", { class: "cp-layout-grid" });
    const layoutButtons = new Map<CustomPillLayout, HTMLButtonElement>();
    for (const meta of PILL_LAYOUTS) {
      const btn = h("button", {
        class: meta.id === draft.layout ? "cp-layout-card on" : "cp-layout-card",
        type: "button",
      },
      h("span", { class: "cp-layout-icon", style: `color:${meta.defaultAccent}` }, pillIconSvg(meta.defaultIcon, 16)),
      h("span", { class: "cp-layout-name", text: meta.label }),
      h("span", { class: "cp-layout-hint", text: meta.hint }),
      ) as HTMLButtonElement;
      btn.addEventListener("click", () => {
        draft.layout = meta.id;
        if (!existing) {
          draft.accent = meta.defaultAccent;
          draft.icon = meta.defaultIcon;
          nameInput.value = meta.defaultName;
          subInput.value = meta.defaultSubtitle;
          valInput.value = meta.defaultValue;
        }
        for (const [id, b] of layoutButtons) b.classList.toggle("on", id === meta.id);
        syncSwatches();
        syncIcons();
        updatePreview();
      });
      layoutButtons.set(meta.id, btn);
      layoutGrid.append(btn);
    }

    const swatchRow = h("div", { class: "cp-swatch-row" });
    const swatchBtns = new Map<string, HTMLButtonElement>();
    const syncSwatches = () => {
      for (const [hex, b] of swatchBtns) b.classList.toggle("on", hex === draft.accent.toUpperCase());
    };
    for (const hex of PILL_PALETTE) {
      const sw = h("button", {
        class: "cp-swatch",
        type: "button",
        style: `background:${hex}`,
        title: hex,
      }) as HTMLButtonElement;
      sw.addEventListener("click", () => {
        draft.accent = hex;
        syncSwatches();
        updatePreview();
      });
      swatchBtns.set(hex.toUpperCase(), sw);
      swatchRow.append(sw);
    }

    const iconRow = h("div", { class: "cp-icon-row" });
    const iconBtns = new Map<string, HTMLButtonElement>();
    const syncIcons = () => {
      for (const [id, b] of iconBtns) b.classList.toggle("on", id === draft.icon);
    };
    for (const ic of CUSTOM_PILL_ICONS) {
      const btn = h("button", {
        class: "cp-icon-btn",
        type: "button",
        title: ic.label,
      }, pillIconSvg(ic.id, 15)) as HTMLButtonElement;
      btn.addEventListener("click", () => {
        draft.icon = ic.id;
        syncIcons();
        updatePreview();
      });
      iconBtns.set(ic.id, btn);
      iconRow.append(btn);
    }

    nameInput.addEventListener("input", updatePreview);
    subInput.addEventListener("input", updatePreview);
    valInput.addEventListener("input", updatePreview);
    multiCheck.addEventListener("change", updatePreview);

    const saveBtn = h("button", {
      class: "primary",
      type: "button",
      text: editingId ? t("Save pill") : t("Add pill"),
      onclick: () => {
        const s = deps.getSettings();
        const nextPill = createCustomPill({
          ...draft,
          id: editingId ?? draft.id,
          name: nameInput.value,
          subtitle: subInput.value,
          value: valInput.value,
          showInMulti: multiCheck.checked,
          enabled: existing ? existing.enabled : true,
        });
        if (editingId) {
          s.customPills = s.customPills.map((p) => (p.id === editingId ? nextPill : p));
        } else {
          s.customPills = [...s.customPills, nextPill];
        }
        deps.onSave();
        closeEditor();
        drawList();
        deps.onRedrawMulti();
      },
    });

    const cancelBtn = h("button", { type: "button", text: t("Cancel"), onclick: closeEditor });

    const card = h("div", { class: "cp-editor" },
      h("div", { class: "cp-editor-head" },
        h("b", { text: editingId ? t("Edit custom pill") : t("New custom pill") }),
        h("span", { class: "hint", text: t("Live preview") }),
      ),
      previewHost,
      h("div", { class: "subhead", text: t("Layout style") }),
      layoutGrid,
      h("div", { class: "cp-fields" },
        h("label", {}, h("span", { text: t("Title") }), nameInput),
        h("label", {}, h("span", { text: t("Subtitle") }), subInput),
        h("label", {}, h("span", { text: t("Value / Timer") }), valInput),
      ),
      h("div", { class: "cp-pick-row" },
        h("span", { class: "cp-pick-label", text: t("Accent") }),
        swatchRow,
      ),
      h("div", { class: "cp-pick-row" },
        h("span", { class: "cp-pick-label", text: t("Icon") }),
        iconRow,
      ),
      h("label", { class: "cp-check" }, multiCheck, h("span", { text: t("Show inside Multi-pill Island") })),
      h("div", { class: "row" }, h("span", { class: "spacer" }), cancelBtn, saveBtn),
    );

    syncSwatches();
    syncIcons();
    updatePreview();
    formHost.append(card);
  }

  function drawList() {
    clear(listHost);
    const s = deps.getSettings();
    if (s.customPills.length === 0) {
      listHost.append(
        h("div", { class: "notice", text: t("No custom pills yet. Pick a preset or click Add custom pill.") }),
      );
      return;
    }
    for (const pill of s.customPills) {
      const meta = layoutMeta(pill.layout);
      const multiBtn = h("button", {
        class: pill.showInMulti ? "cp-chip-btn on" : "cp-chip-btn",
        type: "button",
        title: t("Toggle in Multi-pill Island"),
        text: pill.showInMulti ? t("In Multi") : t("Hidden"),
        onclick: () => {
          pill.showInMulti = !pill.showInMulti;
          deps.onSave();
          drawList();
          deps.onRedrawMulti();
        },
      });
      const editBtn = h("button", {
        class: "cp-chip-btn",
        type: "button",
        text: t("Edit"),
        onclick: () => openEditor(pill),
      });
      const delBtn = h("button", {
        class: "cp-chip-btn danger",
        type: "button",
        text: t("Delete"),
        onclick: () => {
          s.customPills = s.customPills.filter((p) => p.id !== pill.id);
          if (editingId === pill.id) closeEditor();
          deps.onSave();
          drawList();
          deps.onRedrawMulti();
        },
      });
      const sw = deps.toggle(pill.enabled, (on) => {
        pill.enabled = on;
        deps.onSave();
        deps.onRedrawMulti();
      });

      listHost.append(
        h("div", { class: "cp-row" },
          h("div", { class: "cp-row-preview" }, renderDynamicPill(pill, { compact: true })),
          h("div", { class: "cp-row-meta" },
            h("b", { text: pill.name }),
            h("span", { class: "hint", text: `${meta.label}${pill.subtitle ? ` · ${pill.subtitle}` : ""}` }),
          ),
          h("div", { class: "cp-row-actions" }, multiBtn, editBtn, delBtn, sw),
        ),
      );
    }
  }

  const presetRow = h("div", { class: "cp-presets" });
  for (const preset of CUSTOM_PILL_PRESETS) {
    presetRow.append(
      h("button", {
        class: "cp-preset-chip",
        type: "button",
        style: `--dp-accent:${preset.accent}`,
        onclick: () => {
          const s = deps.getSettings();
          s.customPills = [...s.customPills, createCustomPill({ ...preset })];
          deps.onSave();
          drawList();
          deps.onRedrawMulti();
        },
      },
      h("span", { class: "cp-preset-icon", style: `color:${preset.accent}` }, pillIconSvg(preset.icon, 13)),
      h("span", { text: `+ ${preset.name}` }),
      ),
    );
  }

  drawList();

  return h(
    "section",
    { class: "custom-pills-section" },
    h("div", { class: "row section-head-row" },
      h("h2", {}, h("span", { text: t("Custom pills") })),
      h("span", { class: "spacer" }),
      addBtn,
    ),
    h("div", {
      class: "hint",
      text: t("Add extra customizable Dynamic Island pills (Timers, Media, Focus, Battery, Recording, Calls, AirDrop, Navigation, Waveform & Badges)."),
    }),
    h("div", { class: "subhead", text: t("Quick presets") }),
    presetRow,
    formHost,
    listHost,
  );
}
