// Pixel-faithful DOM renderer for all 47 Day 2 / Island states (Figma 8:3277).

import type { Island2Button, Island2Spec } from "./catalog";

export interface Island2Callbacks {
  onAction?: (stateId: string, label: string) => void;
  onSettings?: (stateId: string) => void;
  onClose?: (stateId: string) => void;
  onToggle?: (stateId: string, toggleId: string, on: boolean) => void;
  onSubmitInput?: (stateId: string, value: string) => void;
}

const WAVE_HEIGHTS = [
  4, 21, 33, 39, 36, 27, 14, 6, 14, 16, 14, 9, 4, 5, 5, 12, 20, 27, 28, 23,
  11, 12, 27, 38, 42, 37, 25, 9, 14, 25, 30, 28, 21, 12, 5, 6, 5, 8, 12, 14,
  12, 4, 16,
];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function companion(size: number, color = "#ff994e"): HTMLElement {
  const c = el("div", "i2s-companion");
  c.style.width = `${size}px`;
  c.style.height = `${size}px`;
  c.style.background = color;
  const eyeW = +(size * 0.144).toFixed(2);
  const eyeH = +(size * 0.29).toFixed(2);
  const eyeTop = +(size * 0.33).toFixed(2);
  const eyeR = +(size * 0.07).toFixed(2);
  for (const frac of [0.238, 0.618]) {
    const eye = el("span", "i2s-eye");
    eye.style.width = `${eyeW}px`;
    eye.style.height = `${eyeH}px`;
    eye.style.top = `${eyeTop}px`;
    eye.style.left = `${(size * frac).toFixed(2)}px`;
    eye.style.borderRadius = `${eyeR}px`;
    c.append(eye);
  }
  return c;
}

function gearSvg(): SVGSVGElement {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("width", "19");
  s.setAttribute("height", "19");
  s.setAttribute("fill", "none");
  s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "1.8");
  s.setAttribute("stroke-linecap", "round");
  s.setAttribute("stroke-linejoin", "round");
  s.innerHTML =
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 .99-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51.99H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>';
  return s;
}

function closeSvg(): SVGSVGElement {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("width", "19");
  s.setAttribute("height", "19");
  s.setAttribute("fill", "none");
  s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "1.9");
  s.setAttribute("stroke-linecap", "round");
  s.innerHTML = '<path d="M18 6 6 18M6 6l12 12"/>';
  return s;
}

function progressRing(progress: number, color = "#ffffff"): SVGSVGElement {
  const size = 62;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", `0 0 ${size} ${size}`);
  s.setAttribute("width", `${size}`);
  s.setAttribute("height", `${size}`);
  s.classList.add("i2s-ring");
  const bg = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  bg.setAttribute("cx", `${size / 2}`);
  bg.setAttribute("cy", `${size / 2}`);
  bg.setAttribute("r", `${r}`);
  bg.setAttribute("fill", "none");
  bg.setAttribute("stroke", "#303034");
  bg.setAttribute("stroke-width", `${stroke}`);
  const fg = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  fg.setAttribute("cx", `${size / 2}`);
  fg.setAttribute("cy", `${size / 2}`);
  fg.setAttribute("r", `${r}`);
  fg.setAttribute("fill", "none");
  fg.setAttribute("stroke", color);
  fg.setAttribute("stroke-width", `${stroke}`);
  fg.setAttribute("stroke-linecap", "round");
  fg.setAttribute("stroke-dasharray", `${c}`);
  fg.setAttribute("stroke-dashoffset", `${c * (1 - progress)}`);
  fg.setAttribute("transform", `rotate(-90 ${size / 2} ${size / 2})`);
  s.append(bg, fg);
  return s;
}

function buttonEl(
  spec: Island2Spec,
  btn: Island2Button,
  callbacks?: Island2Callbacks,
): HTMLButtonElement {
  const b = el("button", `i2s-btn i2s-btn-${btn.variant}`, btn.label);
  b.type = "button";
  if (btn.width) b.style.width = `${btn.width}px`;
  b.addEventListener("click", () => callbacks?.onAction?.(spec.id, btn.label));
  return b;
}

export function renderIsland2State(
  spec: Island2Spec,
  callbacks?: Island2Callbacks,
): HTMLElement {
  if (spec.kind === "hidden") {
    const bar = el("div", "i2s-shell i2s-hidden");
    bar.dataset.nodeId = spec.nodeId;
    bar.append(companion(24, spec.companionColor), el("div", "i2s-grab"));
    return bar;
  }

  if (spec.kind === "compact") {
    const bar = el("div", "i2s-shell i2s-compact");
    bar.dataset.nodeId = spec.nodeId;
    bar.append(
      companion(24, spec.companionColor),
      el("span", "i2s-compact-name", spec.title),
      el("span", "i2s-compact-status", spec.subtitle ?? ""),
    );
    return bar;
  }

  const shell = el("div", "i2s-shell i2s-expanded");
  shell.dataset.nodeId = spec.nodeId;
  shell.dataset.stateId = spec.id;
  shell.style.height = `${spec.height}px`;

  // Header
  const header = el("div", "i2s-header");
  const left = el("div", "i2s-header-left");
  left.append(companion(30, spec.companionColor), el("span", "i2s-section", spec.section));
  const right = el("div", "i2s-header-right");
  const gearBtn = el("button", "i2s-icon-btn");
  gearBtn.type = "button";
  gearBtn.title = "Settings";
  gearBtn.append(gearSvg());
  gearBtn.addEventListener("click", () => callbacks?.onSettings?.(spec.id));
  const closeBtn = el("button", "i2s-icon-btn");
  closeBtn.type = "button";
  closeBtn.title = "Close";
  closeBtn.append(closeSvg());
  closeBtn.addEventListener("click", () => callbacks?.onClose?.(spec.id));
  right.append(gearBtn, closeBtn);
  header.append(left, right);
  shell.append(header);

  const divider = el("div", "i2s-divider");
  shell.append(divider);

  // Body
  const body = el("div", `i2s-body i2s-kind-${spec.kind}`);
  if (spec.kind === "input") {
    const inputWrap = el("div", "i2s-input-wrap");
    if (spec.inputLabel) inputWrap.append(el("label", "i2s-input-label", spec.inputLabel));
    const input = el("input", "i2s-input");
    input.type = "text";
    input.placeholder = spec.inputPlaceholder ?? "";
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim()) {
        callbacks?.onSubmitInput?.(spec.id, input.value.trim());
      }
    });
    inputWrap.append(input);
    const actions = el("div", "i2s-actions");
    for (const b of spec.buttons) {
      const btnNode = buttonEl(spec, b, callbacks);
      btnNode.addEventListener("click", () => {
        if (input.value.trim()) callbacks?.onSubmitInput?.(spec.id, input.value.trim());
      });
      actions.append(btnNode);
    }
    body.append(inputWrap, actions);
    shell.append(body);
    return shell;
  }

  const row = el("div", "i2s-row");
  const info = el("div", "i2s-info");

  if (spec.artwork) {
    const art = el("div", "i2s-artwork");
    const wave = el("div", "i2s-art-bars");
    for (const h of [12, 22, 16, 28, 14]) {
      const bar = el("span");
      bar.style.height = `${h}px`;
      wave.append(bar);
    }
    art.append(wave);
    row.append(art);
  }

  const titleClass = spec.kind === "focus" ? "i2s-display" : "i2s-title";
  info.append(el("div", titleClass, spec.title));
  if (spec.subtitle) info.append(el("div", "i2s-subtitle", spec.subtitle));
  if (spec.command) info.append(el("div", "i2s-command", spec.command));
  if (spec.metaLine) info.append(el("div", "i2s-meta", spec.metaLine));
  row.append(info);

  if (spec.waveform) {
    const wf = el("div", "i2s-waveform");
    for (const h of WAVE_HEIGHTS) {
      const bar = el("span", "i2s-wave-bar");
      bar.style.height = `${h}px`;
      wf.append(bar);
    }
    row.append(wf);
  }

  if (spec.ringProgress !== undefined) {
    row.append(progressRing(spec.ringProgress, spec.ringColor));
  }

  const actions = el("div", "i2s-actions");
  for (const b of spec.buttons) actions.append(buttonEl(spec, b, callbacks));
  row.append(actions);
  body.append(row);

  if (spec.progress !== undefined) {
    const track = el("div", "i2s-progress-track");
    const fill = el("div", "i2s-progress-fill");
    fill.style.width = `${Math.round(spec.progress * 100)}%`;
    if (spec.progressColor) fill.style.background = spec.progressColor;
    track.append(fill);
    body.append(track);
  }

  if (spec.extraLines?.length) {
    const list = el("div", "i2s-extra-lines");
    for (const line of spec.extraLines) list.append(el("div", "i2s-extra-line", line));
    body.append(list);
  }

  if (spec.toggles?.length) {
    const list = el("div", "i2s-toggle-list");
    for (const tg of spec.toggles) {
      const tr = el("div", "i2s-toggle-row");
      const sw = el("button", tg.on ? "switch on" : "switch");
      sw.type = "button";
      sw.setAttribute("aria-pressed", String(tg.on));
      sw.addEventListener("click", () => {
        const next = !sw.classList.contains("on");
        sw.classList.toggle("on", next);
        sw.setAttribute("aria-pressed", String(next));
        callbacks?.onToggle?.(spec.id, tg.id, next);
      });
      tr.append(el("span", "i2s-toggle-label", tg.label), sw);
      list.append(tr);
    }
    body.append(list);
  }

  shell.append(body);
  return shell;
}
