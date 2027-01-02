// Live Device Health & Low-RAM Optimization controller.
// Detects critical hardware/system issues and immediately surfaces an alert
// inside the Island (with per-issue cooldown to prevent alert spam).

import type { LiveTelemetry } from "../core/bridge";
import { SystemAccess } from "./system-access";

const KEY_LOW_RAM = "day.lowRam";
const COOLDOWN_MS = 90_000;

export interface DeviceIssue {
  id: string;
  severity: "warning" | "critical";
  title: string;
  detail: string;
}

export function isLowRamMode(): boolean {
  try {
    const saved = localStorage.getItem(KEY_LOW_RAM);
    if (saved === "0") return false;
    // Lite version defaults to Low RAM optimization ON
    return true;
  } catch {
    return true;
  }
}

export function setLowRamMode(enabled: boolean) {
  try {
    localStorage.setItem(KEY_LOW_RAM, enabled ? "1" : "0");
    if (typeof document !== "undefined") {
      document.body.classList.toggle("low-ram", enabled);
    }
  } catch {}
}

export function applyLowRamClass() {
  if (typeof document !== "undefined") {
    document.body.classList.toggle("low-ram", isLowRamMode());
  }
}

export function detectDeviceIssues(t: LiveTelemetry): DeviceIssue[] {
  const issues: DeviceIssue[] = [];
  if (t.ram_percent >= 90) {
    issues.push({
      id: "high-ram",
      severity: "critical",
      title: `High RAM Usage (${t.ram_percent}%)`,
      detail: `${t.ram_used_gb} / ${t.ram_total_gb} GB used. Enable Low RAM mode to save memory.`,
    });
  }
  if (t.cpu_percent >= 92) {
    issues.push({
      id: "high-cpu",
      severity: "warning",
      title: `High CPU Load (${t.cpu_percent}%)`,
      detail: "A background process is using heavy CPU resources.",
    });
  }
  if (t.storage_percent >= 92) {
    issues.push({
      id: "low-storage",
      severity: "warning",
      title: `Low Storage (${t.storage_percent}% full)`,
      detail: `${t.storage_used_gb} / ${t.storage_total_gb} GB used on C:.`,
    });
  }
  if (t.battery_percent !== null && t.battery_percent <= 15 && !t.battery_charging) {
    issues.push({
      id: "low-battery",
      severity: "critical",
      title: `Low Battery (${t.battery_percent}%)`,
      detail: "Connect your charger soon to avoid shutdown.",
    });
  }
  if (t.ssd_health && /unhealthy|warning|fail|error/i.test(t.ssd_health)) {
    issues.push({
      id: "ssd-health",
      severity: "critical",
      title: "SSD Health Warning",
      detail: `Storage reports: ${t.ssd_health}`,
    });
  }
  if (t.battery_health && /degrad|fail|error|replace/i.test(t.battery_health)) {
    issues.push({
      id: "battery-health",
      severity: "warning",
      title: "Battery Health Warning",
      detail: `Battery reports: ${t.battery_health}`,
    });
  }
  return issues;
}

const lastAlertAt = new Map<string, number>();

export function reportDeviceIssues(t: LiveTelemetry): DeviceIssue[] {
  const issues = detectDeviceIssues(t);
  const now = Date.now();
  for (const issue of issues) {
    const prev = lastAlertAt.get(issue.id) ?? 0;
    if (now - prev >= COOLDOWN_MS) {
      lastAlertAt.set(issue.id, now);
      SystemAccess.postNotification({
        id: `issue-${issue.id}-${now}`,
        app: issue.severity === "critical" ? "Device Alert" : "System Health",
        title: issue.title,
        body: issue.detail,
        icon: "bolt",
      });
    }
  }
  return issues;
}
