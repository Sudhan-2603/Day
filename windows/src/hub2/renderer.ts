// Pixel-faithful renderer for all 29 Day 2 / Windows & Linux Hub screens (Figma 8:3275).

import { HUB2_SIDEBAR_ITEMS, type Hub2Group, type Hub2Screen } from "./catalog";

export interface Hub2Callbacks {
  onSelectScreen?: (id: string) => void;
  onAction?: (screenId: string, label: string) => void;
  onToggle?: (screenId: string, rowTitle: string, on: boolean) => void;
}

const WAVE_H = [4, 18, 30, 38, 32, 20, 12, 6, 16, 24, 34, 28, 16, 8, 14, 22, 30, 18, 10, 4];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}

function companion(size: number): HTMLElement {
  const c = el("div", "h2-companion");
  c.style.width = `${size}px`;
  c.style.height = `${size}px`;
  for (const frac of [0.24, 0.62]) {
    const e = el("span", "h2-eye");
    e.style.width = `${size * 0.14}px`;
    e.style.height = `${size * 0.29}px`;
    e.style.top = `${size * 0.33}px`;
    e.style.left = `${size * frac}px`;
    c.append(e);
  }
  return c;
}

export function renderHub2Sidebar(activeId: string, callbacks?: Hub2Callbacks): HTMLElement {
  const side = el("aside", "h2-sidebar");
  const brand = el("div", "h2-brand");
  brand.append(companion(32), el("span", "h2-brand-name", "Day"));
  side.append(brand);

  const groups: Hub2Group[] = ["FLOW", "ISLAND", "MAIL"];
  for (const g of groups) {
    side.append(el("div", "h2-group-label", g));
    for (const item of HUB2_SIDEBAR_ITEMS.filter((i) => i.group === g)) {
      const btn = el("button", item.id === activeId ? "h2-nav-item on" : "h2-nav-item", item.label);
      btn.type = "button";
      btn.addEventListener("click", () => callbacks?.onSelectScreen?.(item.id));
      side.append(btn);
    }
  }
  return side;
}

export function renderHub2Screen(screen: Hub2Screen, callbacks?: Hub2Callbacks): HTMLElement {
  const frame = el("div", "h2-frame");
  frame.dataset.nodeId = screen.nodeId;
  frame.dataset.screenId = screen.id;

  if (screen.isWelcome) {
    const hero = el("div", "h2-welcome");
    const left = el("div", "h2-welcome-left");
    const topBrand = el("div", "h2-brand");
    topBrand.append(companion(36), el("span", "h2-brand-name", "Day"), el("span", "h2-muted", "for Windows & Linux"));
    left.append(
      topBrand,
      el("h1", "h2-welcome-title", screen.title),
      el("p", "h2-welcome-sub", screen.subtitle),
    );
    const list = el("div", "h2-welcome-list");
    for (const r of screen.rows) {
      const item = el("div", "h2-welcome-row");
      item.append(el("span", "h2-dot"), el("span", "h2-welcome-row-text", r.title));
      list.append(item);
    }
    const btns = el("div", "h2-welcome-actions");
    const openBtn = el("button", "h2-btn-primary", screen.cta);
    openBtn.type = "button";
    openBtn.addEventListener("click", () => callbacks?.onAction?.(screen.id, screen.cta));
    const pairBtn = el("button", "h2-btn-secondary", "Connect phone");
    pairBtn.type = "button";
    pairBtn.addEventListener("click", () => callbacks?.onAction?.(screen.id, "Connect phone"));
    btns.append(openBtn, pairBtn);
    left.append(list, btns);

    const right = el("div", "h2-welcome-orbit");
    right.append(el("div", "h2-orbit h2-orbit-1"), el("div", "h2-orbit h2-orbit-2"), companion(128));
    hero.append(left, right);
    frame.append(hero);
    return frame;
  }

  frame.append(renderHub2Sidebar(screen.id, callbacks));

  const main = el("div", "h2-main");

  // Toolbar
  const toolbar = el("header", "h2-toolbar");
  const crumb = el("div", "h2-crumb");
  crumb.append(el("span", "h2-muted", screen.group[0] + screen.group.slice(1).toLowerCase()), el("span", "h2-muted", "›"), el("span", "h2-crumb-current", screen.title));
  const search = el("div", "h2-search");
  search.append(el("span", "h2-muted", "Search settings"), el("span", "h2-kbd", "Ctrl + K"));
  toolbar.append(crumb, search);
  main.append(toolbar);

  const content = el("div", "h2-content");

  // Page header
  const head = el("div", "h2-page-head");
  const titles = el("div", "h2-page-titles");
  titles.append(el("h1", "h2-title", screen.title), el("p", "h2-subtitle", screen.subtitle));
  const cta = el("button", "h2-btn-primary", screen.cta);
  cta.type = "button";
  cta.addEventListener("click", () => callbacks?.onAction?.(screen.id, screen.cta));
  head.append(titles, cta);
  content.append(head);

  // Metrics strip
  if (screen.metrics?.length) {
    const strip = el("div", "h2-metrics");
    for (const m of screen.metrics) {
      const card = el("div", "h2-metric");
      card.append(el("div", "h2-metric-val", m.value), el("div", "h2-metric-lbl", m.label));
      strip.append(card);
    }
    content.append(strip);
  }

  // Two-column workspace + context
  const cols = el("div", "h2-cols");
  const panel = el("section", "h2-card h2-workspace");
  panel.append(el("div", "h2-card-title", screen.listTitle));
  for (const r of screen.rows) {
    const row = el("div", "h2-row");
    const info = el("div", "h2-row-info");
    info.append(el("div", "h2-row-title", r.title));
    if (r.subtitle) info.append(el("div", "h2-row-sub", r.subtitle));
    row.append(info);
    if (r.value) row.append(el("span", "h2-row-val", r.value));
    if (r.action) {
      const ab = el("button", "h2-row-action", r.action);
      ab.type = "button";
      ab.addEventListener("click", () => callbacks?.onAction?.(screen.id, r.action!));
      row.append(ab);
    }
    if (r.toggle !== undefined) {
      const sw = el("button", r.toggle ? "switch on" : "switch");
      sw.type = "button";
      sw.setAttribute("aria-pressed", String(r.toggle));
      sw.addEventListener("click", () => {
        const next = !sw.classList.contains("on");
        sw.classList.toggle("on", next);
        sw.setAttribute("aria-pressed", String(next));
        callbacks?.onToggle?.(screen.id, r.title, next);
      });
      row.append(sw);
    }
    panel.append(row);
  }

  const ctx = el("aside", "h2-card h2-context");
  ctx.append(el("div", "h2-card-title", screen.contextTitle), el("div", "h2-row-sub", screen.contextSubtitle));
  if (screen.waveform) {
    const wf = el("div", "h2-waveform");
    for (const h of WAVE_H) {
      const b = el("span", "h2-wave-bar");
      b.style.height = `${h}px`;
      wf.append(b);
    }
    ctx.append(wf);
  }
  if (screen.bars?.length) {
    const chart = el("div", "h2-bars");
    screen.bars.forEach((v, i) => {
      const b = el("span", i === 4 ? "h2-bar peak" : "h2-bar");
      b.style.height = `${v}%`;
      chart.append(b);
    });
    ctx.append(chart);
  }

  cols.append(panel, ctx);
  content.append(cols);
  main.append(content);
  frame.append(main);
  return frame;
}
