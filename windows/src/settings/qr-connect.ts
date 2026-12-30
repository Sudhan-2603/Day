// Settings → Chat (AI API) → QR Connect
// Generates a temporary QR code & pair code so Android phones and other devices
// can request authorized access to Day's configured AI APIs.

import "./qr-connect.css";
import { Bridge } from "../core/bridge";
import {
  createApiConnectSession,
  formatCountdown,
  renderQrFallbackSvg,
  type ApiConnectSession,
  type AuthorizedDevice,
} from "../core/qr-connect";
import { clear, h } from "../views/dom";
import { t } from "../i18n/i18n";

const AVAILABLE_PROVIDERS = [
  { id: "anthropic", label: "Claude (Anthropic)" },
  { id: "google", label: "Google AI (Gemini)" },
  { id: "openai", label: "OpenAI" },
  { id: "openrouter", label: "OpenRouter" },
  { id: "local", label: "Local (Ollama / LM Studio)" },
] as const;

const DEVICES_KEY = "day_qr_connect_devices";

function loadDevices(): AuthorizedDevice[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(DEVICES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDevices(devices: AuthorizedDevice[]) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(DEVICES_KEY, JSON.stringify(devices));
  } catch {}
}

export function qrConnectSection(): HTMLElement {
  const selectedProviders = new Set<string>(["anthropic", "google", "openai"]);
  let session: ApiConnectSession | null = null;
  let nativeQrSvg: string | null = null;
  let devices: AuthorizedDevice[] = loadDevices();
  let timerId: number | null = null;

  const qrHost = h("div", { class: "qr-connect-box" });
  const codeText = h("span", { class: "qr-pair-code", text: "–––-–––" });
  const countdownEl = h("span", { class: "hint", text: "" });
  const linkInput = h("input", {
    type: "text",
    readonly: "true",
    style: "width:100%",
    "aria-label": t("QR Connect link"),
  }) as HTMLInputElement;
  linkInput.addEventListener("focus", () => linkInput.select());

  const statusNote = h("div", { class: "hint", text: "" });
  const devicesList = h("div", { class: "qr-devices-list" });
  const authPanel = h("div", { class: "qr-auth-panel" });

  const stopTimer = () => {
    if (timerId != null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const renderDevices = () => {
    clear(devicesList);
    if (devices.length === 0) {
      devicesList.append(
        h("div", {
          class: "hint",
          text: t("No devices connected yet. Scan the QR code or enter the pair code on your Android phone."),
        }),
      );
      return;
    }
    for (const d of devices) {
      const badge = h("span", {
        class: d.status === "authorized" ? "qr-badge ok" : d.status === "pending" ? "qr-badge warn" : "qr-badge off",
        text: d.status === "authorized" ? t("Authorized") : d.status === "pending" ? t("Pending") : t("Revoked"),
      });
      const actions = h("div", { class: "row", style: "gap:6px;margin-left:auto" });
      if (d.status !== "authorized") {
        actions.append(
          h("button", {
            class: "primary",
            type: "button",
            text: t("Authorize"),
            onclick: () => {
              d.status = "authorized";
              saveDevices(devices);
              renderDevices();
              statusNote.textContent = t("{name} is now authorized to use your AI API.", { name: d.name });
            },
          }),
        );
      } else {
        actions.append(
          h("button", {
            class: "danger",
            type: "button",
            text: t("Revoke"),
            onclick: () => {
              d.status = "revoked";
              saveDevices(devices);
              renderDevices();
            },
          }),
        );
      }
      actions.append(
        h("button", {
          type: "button",
          text: t("Remove"),
          onclick: () => {
            devices = devices.filter((x) => x.id !== d.id);
            saveDevices(devices);
            renderDevices();
          },
        }),
      );
      devicesList.append(
        h("div", { class: "qr-device-row" },
          h("div", { style: "display:flex;flex-direction:column;gap:2px" },
            h("div", { style: "display:flex;align-items:center;gap:8px" },
              h("b", { text: d.name }),
              badge,
            ),
            h("span", { class: "hint", text: `${d.platform} · ${d.code}` }),
          ),
          actions,
        ),
      );
    }
  };

  const renderSession = () => {
    if (!session) return;
    clear(qrHost);
    const svgMarkup = nativeQrSvg || renderQrFallbackSvg(session.link, 168);
    qrHost.innerHTML = svgMarkup;
    codeText.textContent = session.code;
    linkInput.value = session.link;

    stopTimer();
    const updateTick = () => {
      if (!authPanel.isConnected || !session) return stopTimer();
      const rem = session.expiresAt - Date.now();
      if (rem <= 0) {
        countdownEl.textContent = t("Code expired — click Regenerate");
        stopTimer();
      } else {
        countdownEl.textContent = t("Expires in {time}", { time: formatCountdown(rem) });
      }
    };
    updateTick();
    timerId = window.setInterval(updateTick, 1000);
  };

  const regenerate = async () => {
    statusNote.textContent = "";
    nativeQrSvg = null;
    let host = "127.0.0.1";
    let port = 38420;
    let baseLink: string | undefined;
    try {
      const st = await Bridge.phoneLinkStatus();
      if (st?.running) {
        host = st.host || host;
        port = st.port || port;
        const pairing = await Bridge.phoneLinkNewPairing();
        if (pairing?.qrSvg) nativeQrSvg = pairing.qrSvg;
        if (pairing?.link) baseLink = pairing.link;
      }
    } catch {
      // Fallback to local temporary QR Connect payload in browser / offline mode.
    }
    session = createApiConnectSession({
      host,
      port,
      name: "Day PC",
      providers: [...selectedProviders],
      baseLink,
    });
    renderSession();
  };

  const providerChecks = h("div", { class: "qr-provider-chips" });
  for (const p of AVAILABLE_PROVIDERS) {
    const chip = h("button", {
      type: "button",
      class: selectedProviders.has(p.id) ? "qr-chip on" : "qr-chip",
      text: p.label,
    });
    chip.addEventListener("click", () => {
      if (selectedProviders.has(p.id)) {
        if (selectedProviders.size > 1) selectedProviders.delete(p.id);
      } else {
        selectedProviders.add(p.id);
      }
      chip.classList.toggle("on", selectedProviders.has(p.id));
      void regenerate();
    });
    providerChecks.append(chip);
  }

  const copyCodeBtn = h("button", {
    type: "button",
    text: t("Copy code"),
    onclick: () => {
      if (!session) return;
      void navigator.clipboard?.writeText(session.code).then(() => {
        copyCodeBtn.textContent = t("Copied");
        window.setTimeout(() => (copyCodeBtn.textContent = t("Copy code")), 1400);
      });
    },
  });

  const copyLinkBtn = h("button", {
    type: "button",
    text: t("Copy link"),
    onclick: () => {
      if (!session) return;
      void navigator.clipboard?.writeText(session.link).then(() => {
        copyLinkBtn.textContent = t("Copied");
        window.setTimeout(() => (copyLinkBtn.textContent = t("Copy link")), 1400);
      });
    },
  });

  const regenBtn = h("button", {
    type: "button",
    class: "primary",
    text: t("Regenerate QR"),
    onclick: () => void regenerate(),
  });

  const approveManualBtn = h("button", {
    type: "button",
    text: t("Authorize device"),
    onclick: () => {
      if (!session) return;
      const dev: AuthorizedDevice = {
        id: `dev_${Date.now().toString(36)}`,
        name: `Android Device ${devices.length + 1}`,
        platform: "Android",
        code: session.code,
        status: "authorized",
        connectedAt: Date.now(),
      };
      devices = [dev, ...devices];
      saveDevices(devices);
      renderDevices();
      statusNote.textContent = t("Authorized {name} with code {code}.", { name: dev.name, code: session.code });
    },
  });

  authPanel.append(
    h("div", { class: "qr-connect-layout" },
      qrHost,
      h("div", { class: "qr-connect-meta" },
        h("div", { class: "qr-steps" },
          h("span", { text: `1. ${t("Scan QR on Android")}` }),
          h("span", { text: `2. ${t("Confirm pair code")}` }),
          h("span", { text: `3. ${t("Authorize AI API")}` }),
        ),
        h("div", { class: "qr-code-row" },
          h("span", { class: "hint", text: t("Pair code") }),
          codeText,
          copyCodeBtn,
        ),
        countdownEl,
        h("div", { class: "row", style: "gap:8px" }, linkInput, copyLinkBtn),
        h("div", { class: "row", style: "gap:8px" }, regenBtn, approveManualBtn),
      ),
    ),
  );

  renderDevices();
  void regenerate();

  return h(
    "section",
    { class: "qr-connect-section", "data-anchor": "chat.qrconnect" },
    h("h2", {}, h("span", { text: t("Day QR API Connect") })),
    h("div", {
      class: "hint",
      text: t("Connect your Android phone or multiple devices to Day's AI API configuration using a temporary QR code and pair code."),
    }),
    h("div", { class: "subhead", text: t("AI providers to share") }),
    providerChecks,
    authPanel,
    statusNote,
    h("div", { class: "subhead", text: t("Authorized devices") }),
    devicesList,
  );
}
