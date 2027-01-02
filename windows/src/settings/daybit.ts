// Daybit Integration section for Settings > Integrations.
// Shows only the API key connection field (create reminders via /Reminders in Chat).

import { h } from "../views/dom";

const KEY_API = "day.daybit.apiKey";

export function daybitSection(): HTMLElement {
  let apiKey = "";
  try {
    apiKey = localStorage.getItem(KEY_API) ?? "";
  } catch {}

  const statusBadge = h("span", {
    class: "hint",
    style: apiKey ? "color:#ff994e;font-weight:600" : "color:#8a8a93",
    text: apiKey ? "Connected" : "Not connected",
  });

  const keyInput = h("input", {
    type: "password",
    placeholder: "Enter your Daybit API key…",
    value: apiKey,
    style: "flex:1 1 auto;min-width:220px",
  }) as HTMLInputElement;

  const saveBtn = h("button", {
    class: "primary",
    text: apiKey ? "Update key" : "Connect",
    onclick: () => {
      apiKey = keyInput.value.trim();
      try {
        if (apiKey) localStorage.setItem(KEY_API, apiKey);
        else localStorage.removeItem(KEY_API);
      } catch {}
      statusBadge.textContent = apiKey ? "Connected" : "Not connected";
      statusBadge.style.color = apiKey ? "#ff994e" : "#8a8a93";
      saveBtn.textContent = apiKey ? "Update key" : "Connect";
      disconnectBtn.style.display = apiKey ? "" : "none";
    },
  });

  const disconnectBtn = h("button", {
    class: "danger",
    text: "Disconnect",
    style: apiKey ? "" : "display:none",
    onclick: () => {
      apiKey = "";
      keyInput.value = "";
      try {
        localStorage.removeItem(KEY_API);
      } catch {}
      statusBadge.textContent = "Not connected";
      statusBadge.style.color = "#8a8a93";
      saveBtn.textContent = "Connect";
      disconnectBtn.style.display = "none";
    },
  });

  return h(
    "section",
    {},
    h("h2", {}, h("span", { text: "Daybit" }), statusBadge),
    h("div", { class: "row" }, keyInput, saveBtn, disconnectBtn),
  );
}
