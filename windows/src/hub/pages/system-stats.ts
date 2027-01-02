// Live System & Hardware Telemetry panel rendered inside Hub > Statistics.
// Uses real OS telemetry via Bridge.getLiveTelemetry() when running in Tauri,
// with adaptive polling (2.5s normal / 6s Low RAM mode), paused while hidden,
// and immediate device issue detection routed to the Island.

import { Bridge, IS_TAURI, type LiveTelemetry } from "../../core/bridge";
import { applyLowRamClass, detectDeviceIssues, isLowRamMode, reportDeviceIssues, type DeviceIssue } from "../../island/device-health";
import { h, clear } from "../../views/dom";

const MAX_SERIES = 12;

function pushSample(arr: number[], v: number) {
  arr.push(Math.max(0, Math.min(100, Math.round(v))));
  while (arr.length > MAX_SERIES) arr.shift();
}

function updateBars(container: HTMLElement, values: number[], accent = false) {
  clear(container);
  for (const v of values) {
    const bar = h("span", { class: accent ? "sys-bar accent" : "sys-bar" });
    bar.style.height = `${Math.max(8, Math.min(100, v))}%`;
    container.append(bar);
  }
}

export function buildSystemStatsPanel(): HTMLElement {
  applyLowRamClass();
  const cpuSeries: number[] = [];
  const ramSeries: number[] = [];
  const gpuSeries: number[] = [];
  const ssdSeries: number[] = [];
  const netSeries: number[] = [];

  let prevRx: number | null = null;
  let prevTx: number | null = null;
  let timer: number | null = null;

  const liveBadge = h("span", {
    style: "font-size:11px;font-weight:600;color:#22c55e;margin-left:auto",
    text: IS_TAURI ? "Live" : "Preview",
  });

  const makeTile = (label: string) => {
    const val = h("div", { class: "sys-stat-value", text: "--" });
    const sub = h("div", { class: "sys-stat-sub", style: "color:#8a8a93", text: "Waiting..." });
    const el = h("div", { class: "sys-stat-tile" }, h("div", { class: "sys-stat-label", text: label }), val, sub);
    return { el, val, sub };
  };

  const tStorage = makeTile("Storage");
  const tNetwork = makeTile("Network");
  const tWifi = makeTile("Wi-Fi");
  const tBt = makeTile("Bluetooth");
  const tVol = makeTile("System Volume");
  const tBat = makeTile("Battery");
  const tSsd = makeTile("SSD Health");

  const makeGraph = (label: string, accent = false) => {
    const valEl = h("strong", { text: "0%" });
    const barsEl = h("div", { class: "sys-bars" });
    const el = h(
      "div",
      { class: "sys-graph-card" },
      h("div", { class: "sys-graph-head" }, h("span", { text: label }), valEl),
      barsEl,
    );
    return { el, valEl, barsEl, accent };
  };

  const gCpu = makeGraph("CPU Usage");
  const gRam = makeGraph("RAM Usage");
  const gGpu = makeGraph("GPU Usage", true);
  const gSsd = makeGraph("SSD Activity", true);
  const gNet = makeGraph("Network Usage");

  const issuesHost = h("div", { style: "display:none;flex-direction:column;gap:8px" });
  const devicesHost = h("div", { style: "display:flex;flex-direction:column;gap:8px" });

  function renderIssues(issues: DeviceIssue[]) {
    clear(issuesHost);
    if (issues.length === 0) {
      issuesHost.style.display = "none";
      return;
    }
    issuesHost.style.display = "flex";
    for (const issue of issues) {
      const color = issue.severity === "critical" ? "#ff8b94" : "#ff994e";
      issuesHost.append(
        h(
          "div",
          {
            class: "row",
            style: `padding:10px 12px;border-radius:10px;background:#241c1e;border:1px solid ${color};justify-content:space-between;gap:12px`,
          },
          h(
            "div",
            { style: "display:flex;flex-direction:column;gap:2px" },
            h("span", { style: `font-size:13px;font-weight:700;color:${color}`, text: issue.title }),
            h("span", { style: "font-size:11.5px;color:#d4d4da", text: issue.detail }),
          ),
          h("span", { style: `font-size:11px;font-weight:700;color:${color}`, text: issue.severity.toUpperCase() }),
        ),
      );
    }
  }

  function deviceRow(name: string, kind: string, status: string, color = "#22c55e") {
    return h(
      "div",
      {
        class: "row",
        style:
          "padding:10px 12px;border-radius:10px;background:#202024;border:1px solid #2f2f35;justify-content:space-between",
      },
      h(
        "div",
        { style: "display:flex;flex-direction:column;gap:2px" },
        h("span", { style: "font-size:13px;font-weight:600;color:#f7f7f8", text: name }),
        h("span", { style: "font-size:11.5px;color:#8a8a93", text: kind }),
      ),
      h("span", { style: `font-size:12px;font-weight:600;color:${color}`, text: status }),
    );
  }

  function applyTelemetry(data: LiveTelemetry) {
    tStorage.val.textContent = data.storage_total_gb > 0
      ? `${data.storage_used_gb} / ${data.storage_total_gb} GB`
      : "Unavailable";
    tStorage.sub.textContent = `${data.storage_percent}% used`;
    tStorage.sub.style.color = data.storage_percent >= 90 ? "#ff8b94" : data.storage_percent >= 75 ? "#ff994e" : "#22c55e";

    tNetwork.val.textContent = data.online ? "Online" : "Offline";
    tNetwork.sub.textContent = data.online ? `${data.network_name} · RX ${data.network_rx_mb} / TX ${data.network_tx_mb} MB` : "Disconnected";
    tNetwork.sub.style.color = data.online ? "#22c55e" : "#8a8a93";

    tWifi.val.textContent = data.wifi_on ? "ON" : "OFF";
    tWifi.sub.textContent = data.wifi_on ? data.network_name : "Radio Off";
    tWifi.sub.style.color = data.wifi_on ? "#22c55e" : "#8a8a93";

    tBt.val.textContent = data.bluetooth_on ? "ON" : "OFF";
    tBt.sub.textContent = data.bluetooth_on ? "Adapter Ready" : "Radio Off";
    tBt.sub.style.color = data.bluetooth_on ? "#22c55e" : "#8a8a93";

    tVol.val.textContent = data.volume_percent > 0 ? `${data.volume_percent}%` : "System";
    tVol.sub.textContent = "Default output";
    tVol.sub.style.color = "#f7f7f8";

    if (data.battery_percent !== null) {
      tBat.val.textContent = `${data.battery_percent}%`;
      tBat.sub.textContent = data.battery_charging
        ? `Charging · ${data.battery_health}`
        : `On Battery · ${data.battery_health}`;
      tBat.sub.style.color = data.battery_charging
        ? "#22c55e"
        : data.battery_percent <= 15
          ? "#ff8b94"
          : "#ff994e";
    } else {
      tBat.val.textContent = "AC Power";
      tBat.sub.textContent = data.battery_health || "Desktop";
      tBat.sub.style.color = "#22c55e";
    }

    tSsd.val.textContent = data.ssd_health;
    tSsd.sub.textContent = `${data.gpu_name}${data.dedicated_gpu_name ? ` · ${data.dedicated_gpu_name}` : ""}`;
    tSsd.sub.style.color = /unhealthy|warning|fail/i.test(data.ssd_health) ? "#ff8b94" : "#22c55e";

    let netPct = 0;
    if (prevRx !== null && prevTx !== null) {
      const deltaMb = Math.max(0, (data.network_rx_mb - prevRx) + (data.network_tx_mb - prevTx));
      netPct = Math.min(100, Math.round(deltaMb * 12));
    } else if (data.online) {
      netPct = 12;
    }
    prevRx = data.network_rx_mb;
    prevTx = data.network_tx_mb;

    pushSample(cpuSeries, data.cpu_percent);
    pushSample(ramSeries, data.ram_percent);
    pushSample(gpuSeries, data.gpu_percent);
    pushSample(ssdSeries, data.storage_percent);
    pushSample(netSeries, netPct);

    gCpu.valEl.textContent = `${data.cpu_percent}%`;
    gRam.valEl.textContent = `${data.ram_percent}%`;
    gGpu.valEl.textContent = `${data.gpu_percent}%`;
    gSsd.valEl.textContent = `${data.storage_percent}%`;
    gNet.valEl.textContent = `${netPct}%`;

    updateBars(gCpu.barsEl, cpuSeries);
    updateBars(gRam.barsEl, ramSeries);
    updateBars(gGpu.barsEl, gpuSeries, true);
    updateBars(gSsd.barsEl, ssdSeries, true);
    updateBars(gNet.barsEl, netSeries);

    clear(devicesHost);
    if (data.connected_devices.length > 0) {
      for (const dev of data.connected_devices) {
        const up = /ok|up|connect|active/i.test(dev.status);
        devicesHost.append(deviceRow(dev.name, dev.kind, dev.status, up ? "#22c55e" : "#8a8a93"));
      }
    } else {
      devicesHost.append(
        deviceRow("Host PC", "Windows Workstation", "Connected"),
        deviceRow("Wi-Fi Adapter", "Wireless Network", data.wifi_on ? "Connected" : "Off", data.wifi_on ? "#22c55e" : "#8a8a93"),
        deviceRow("Bluetooth Radio", "Wireless Peripherals", data.bluetooth_on ? "Enabled" : "Off", data.bluetooth_on ? "#22c55e" : "#8a8a93"),
      );
    }

    const issues = IS_TAURI ? reportDeviceIssues(data) : detectDeviceIssues(data);
    renderIssues(issues);
    liveBadge.textContent = isLowRamMode() ? "Live · Low RAM" : "Live";
  }

  async function sampleOnce() {
    if (typeof document !== "undefined" && document.hidden) return;
    if (IS_TAURI) {
      const live = await Bridge.getLiveTelemetry();
      if (live) {
        applyTelemetry(live);
        return;
      }
    }
    // Browser preview fallback using real Navigator/Battery APIs where available
    const online = typeof navigator !== "undefined" ? navigator.onLine : true;
    const btOn = (() => {
      try { return localStorage.getItem("day.bt.on") !== "0"; } catch { return true; }
    })();
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ charging: boolean; level: number }>;
    };
    let batPct: number | null = null;
    let batChg = false;
    if (typeof nav.getBattery === "function") {
      try {
        const b = await nav.getBattery();
        batPct = Math.round(b.level * 100);
        batChg = b.charging;
      } catch {}
    }
    applyTelemetry({
      cpu_percent: 24,
      ram_used_gb: Math.round(mem * 0.58 * 10) / 10,
      ram_total_gb: mem,
      ram_percent: 58,
      gpu_name: "Preview GPU",
      dedicated_gpu_name: "",
      gpu_percent: 16,
      storage_used_gb: 142.0,
      storage_total_gb: 256.0,
      storage_percent: 55,
      ssd_health: "Healthy",
      network_rx_mb: prevRx === null ? 10 : prevRx + 0.4,
      network_tx_mb: prevTx === null ? 4 : prevTx + 0.1,
      network_name: online ? "Wi-Fi" : "Disconnected",
      online,
      wifi_on: online,
      bluetooth_on: btOn,
      volume_percent: 64,
      battery_percent: batPct,
      battery_charging: batChg,
      battery_health: batPct !== null ? "OK" : "AC Power",
      connected_devices: [],
    });
  }

  const root = h(
    "div",
    { style: "display:flex;flex-direction:column;gap:14px", "data-anchor": "system.stats" },
    issuesHost,
    h(
      "section",
      {},
      h("h2", { style: "display:flex;align-items:center" }, h("span", { text: "System & Hardware Status" }), liveBadge),
      h("div", { class: "sys-stats-grid" }, tStorage.el, tNetwork.el, tWifi.el, tBt.el, tVol.el, tBat.el, tSsd.el),
    ),
    h(
      "section",
      {},
      h("h2", {}, h("span", { text: "Live Usage Graphs (CPU · RAM · GPU · SSD · Network)" })),
      h("div", { class: "sys-graphs-grid" }, gCpu.el, gRam.el, gGpu.el, gSsd.el, gNet.el),
    ),
    h("section", {}, h("h2", {}, h("span", { text: "Connected Devices" })), devicesHost),
  );

  void sampleOnce();
  const intervalMs = isLowRamMode() ? 6000 : 2500;
  timer = window.setInterval(() => {
    if (!root.isConnected) {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
      return;
    }
    void sampleOnce();
  }, intervalMs);

  return root;
}
