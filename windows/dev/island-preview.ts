// Dev preview entry for the island window (/dev/island-preview.html).
// Run `npm run dev` and open /dev/island-preview.html.

const w = window as unknown as {
  __answers?: Record<string, unknown>;
};

w.__answers = { boot: { settings: { language: "en" }, cursorPoll: true } };

await import("./tauri-mock.ts");
await import("/src/main.ts");
