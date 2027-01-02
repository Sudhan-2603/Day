// First-launch "Meet Day." Welcome screen matching the Day 2 / Windows Figma layout.
// Shown once on initial launch (tracked via localStorage["day.welcomed"]).

import { h, svg } from "../views/dom";
import { ICONS } from "../views/icons";

const KEY_WELCOMED = "day.welcomed";

export function needsWelcome(): boolean {
  try {
    return localStorage.getItem(KEY_WELCOMED) !== "1";
  } catch {
    return false;
  }
}

export function markWelcomed() {
  try {
    localStorage.setItem(KEY_WELCOMED, "1");
  } catch {}
}

export interface WelcomeActions {
  onOpenWorkspace: () => void;
  onConnectPhone: () => void;
}

export function buildWelcomeScreen(actions: WelcomeActions): HTMLElement {
  const brand = h(
    "div",
    { class: "w2-brand" },
    h(
      "div",
      { class: "w2-comp-sm" },
      h("span", { class: "w2-eye-sm left" }),
      h("span", { class: "w2-eye-sm right" }),
    ),
    h("span", { class: "w2-brand-name", text: "Day" }),
    h("span", { class: "w2-brand-sub", text: "for Windows" }),
  );

  const feature = (iconPath: string, text: string) =>
    h(
      "div",
      { class: "w2-feature" },
      h("span", { class: "w2-feature-icon" }, svg(iconPath, 16, { stroke: 1.8 })),
      h("span", { text }),
    );

  const openBtn = h("button", {
    class: "w2-btn-primary",
    type: "button",
    text: "Open workspace",
    onclick: () => {
      markWelcomed();
      actions.onOpenWorkspace();
    },
  });

  const phoneBtn = h("button", {
    class: "w2-btn-secondary",
    type: "button",
    text: "Connect phone",
    onclick: () => {
      markWelcomed();
      actions.onConnectPhone();
    },
  });

  const left = h(
    "div",
    { class: "w2-left" },
    h("h1", { class: "w2-title", text: "Meet Day." }),
    h("p", {
      class: "w2-sub",
      text: "Dictate ideas, capture calls and keep track of your agents from one workspace.",
    }),
    h(
      "div",
      { class: "w2-features" },
      feature(ICONS.bell, "Dictate anywhere"),
      feature(ICONS.terminal, "Review agent requests"),
      feature(ICONS.bubbleRound, "Connect your Android phone"),
    ),
    h("div", { class: "w2-actions" }, openBtn, phoneBtn),
  );

  const orbit = h(
    "div",
    { class: "w2-orbit-wrap" },
    h("div", { class: "w2-ring r1" }),
    h("div", { class: "w2-ring r2" }),
    h("div", { class: "w2-ring r3" }),
    h("div", { class: "w2-orbit-node n1" }, svg(ICONS.terminal, 18, { stroke: 1.8 })),
    h("div", { class: "w2-orbit-node n2" }, svg(ICONS.bell, 18, { stroke: 1.8 })),
    h("div", { class: "w2-orbit-node n3" }, svg(ICONS.bubbleRound, 18, { stroke: 1.8 })),
    h(
      "div",
      { class: "w2-comp-lg" },
      h("span", { class: "w2-eye-lg left" }),
      h("span", { class: "w2-eye-lg wink" }),
    ),
  );

  const closeBtn = h(
    "button",
    {
      class: "w2-close",
      type: "button",
      title: "Close",
      onclick: () => {
        markWelcomed();
        actions.onOpenWorkspace();
      },
    },
    svg(ICONS.xmark, 18, { stroke: 1.9 }),
  );

  return h(
    "div",
    { class: "w2-overlay" },
    brand,
    closeBtn,
    h("div", { class: "w2-grid" }, left, orbit),
    h("div", { class: "w2-footer", text: "Day  /  Windows" }),
  );
}
