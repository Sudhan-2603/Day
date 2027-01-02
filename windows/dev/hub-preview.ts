// Dev preview entry for the hub window (/dev/hub-preview.html).
// Run `npm run dev` and open /dev/hub-preview.html (optionally ?page=<name>).

const w = window as unknown as {
  __answers?: Record<string, unknown>;
  __emit?: (event: string, payload: unknown) => void;
};

w.__answers = { hub_shown: true };

await import("./tauri-mock.ts");
const page = new URLSearchParams(location.search).get("page");
await import("/src/settings/main.ts");
if (page) setTimeout(() => w.__emit?.("hub-page", page), 300);
