// Typed definitions for the app and dev-preview HTML shells, replacing the
// standalone .html files in windows/ and windows/dev/.

export interface HtmlPageDefinition {
  /** Output / request path relative to windows/, e.g. "index.html". */
  path: string;
  /** Rollup input name for production builds (omit for dev-only previews). */
  entryName?: string;
  /** Document <title>. */
  title: string;
  /** Charset meta value. Defaults to "utf-8". */
  charset?: string;
  /** Whether to include the responsive viewport meta tag. Defaults to true. */
  viewport?: boolean;
  /** Optional inline <style> block placed in <head>. */
  style?: string;
  /** Optional class attribute on <body>. */
  bodyClass?: string;
  /** Optional inline style attribute on <body>. */
  bodyStyle?: string;
  /** Inner HTML markup placed inside <body> before the module script. */
  bodyHtml: string;
  /** Module script src to load in <body>. */
  scriptSrc: string;
}

export const APP_HTML_PAGES: readonly HtmlPageDefinition[] = [
  {
    path: "index.html",
    entryName: "island",
    title: "Day",
    bodyHtml: '<div id="root"></div>',
    scriptSrc: "/src/main.ts",
  },
  {
    path: "settings.html",
    entryName: "settings",
    title: "Day",
    bodyClass: "settings-window hub-window",
    bodyStyle: "background: #000; color: #f5f6f8",
    bodyHtml: '<div id="hub"><p style="padding: 24px">Loading…</p></div>',
    scriptSrc: "/src/settings/main.ts",
  },
  {
    path: "Day.html",
    entryName: "Day",
    title: "Day",
    style: `
      html,
      body {
        margin: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: transparent;
        user-select: none;
        -webkit-user-select: none;
        cursor: default;
      }
      #Day {
        position: absolute;
        left: 0;
        top: 0;
        width: 120px;
        height: 120px;
        transition: opacity 0.45s ease-in-out;
      }
    `,
    bodyHtml: '<canvas id="Day"></canvas>',
    scriptSrc: "/src/desktop/main.ts",
  },
  {
    path: "pill.html",
    entryName: "pill",
    title: "Day",
    bodyHtml: '<div id="pill"></div>',
    scriptSrc: "/src/pill/main.ts",
  },
];

export const DEV_HTML_PAGES: readonly HtmlPageDefinition[] = [
  {
    path: "dev/hub-preview.html",
    title: "Day — hub preview",
    viewport: false,
    bodyClass: "settings-window hub-window",
    bodyStyle: "background: #000; color: #f5f6f8; margin:0",
    bodyHtml: '<div id="hub"></div>',
    scriptSrc: "/dev/hub-preview.ts",
  },
  {
    path: "dev/island-preview.html",
    title: "Day — island preview",
    viewport: false,
    style: "html,body{background:#3a4a5a !important}",
    bodyHtml: '<div id="root"></div>',
    scriptSrc: "/dev/island-preview.ts",
  },
  {
    path: "dev/recap-preview.html",
    title: "Day — weekly recap preview",
    charset: "UTF-8",
    viewport: false,
    style: `
      html, body { overflow: auto !important; height: auto !important; }
      body { margin: 0; background: #1b1b1f; font: 12px system-ui; color: #ddd; }
      #root { position: relative !important; width: 720px; height: 230px; margin: 0 auto; }
      #images { display: flex; gap: 24px; justify-content: center; padding: 8px 24px 32px; }
      #images figure { margin: 0; text-align: center; }
      #images img { width: 360px; border-radius: 12px; display: block; margin-bottom: 6px; }
    `,
    bodyHtml: '<div id="root"></div>\n    <div id="images"></div>',
    scriptSrc: "/dev/recap-preview.ts",
  },
  {
    path: "dev/upload-preview.html",
    title: "Day — upload sequence preview",
    charset: "UTF-8",
    viewport: false,
    style: `
      body { margin: 0; background: #1b1b1f; font: 12px system-ui; color: #ddd; }
      #stage { position: relative; width: 640px; height: 176px; margin: 24px auto; border-radius: 22px; overflow: hidden; }
      #clock { text-align: center; font: 600 14px ui-monospace, monospace; }
    `,
    bodyHtml: '<div id="stage"></div>\n    <div id="clock">–</div>',
    scriptSrc: "/dev/upload-preview.ts",
  },
  {
    path: "dev/island2-gallery.html",
    title: "Day 2 — All 47 Island states",
    charset: "UTF-8",
    viewport: true,
    style: `
      html, body { margin: 0; background: #252529; color: #f7f7f8; font: 500 13px "Inter", system-ui, sans-serif; overflow: auto; }
      #root { padding: 32px 24px 64px; max-width: 1200px; margin: 0 auto; }
      .merged-stage { display: flex; flex-direction: column; align-items: center; gap: 22px; }
      .merged-nav { display: flex; align-items: center; gap: 8px; margin-left: 6px; }
      .i2s-icon-btn.on { background: #ffffff !important; color: #09090a !important; border-color: #ffffff !important; }
      .state-strip { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; max-width: 980px; }
      .state-chip { border: 1px solid #3c3c42; background: #171719; color: #b9b9c1; border-radius: 999px; padding: 5px 10px; font: 600 11.5px ui-monospace, monospace; cursor: pointer; transition: all 0.14s ease; }
      .state-chip:hover { color: #f7f7f8; border-color: #5a5a64; }
      .state-chip.on { background: #ff994e; color: #09090a; border-color: #ff994e; }
      .merged-hub-wrap { width: 100%; display: flex; justify-content: center; margin-top: 8px; }
      #toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(12px); background: #171719; color: #f7f7f8; border: 1px solid #3c3c42; border-radius: 12px; padding: 10px 18px; font: 600 13px "Inter", system-ui, sans-serif; opacity: 0; pointer-events: none; transition: opacity 0.16s ease, transform 0.16s ease; }
      #toast.on { opacity: 1; transform: translateX(-50%) translateY(0); }
    `,
    bodyHtml: '<div id="root"></div>\n    <div id="toast"></div>',
    scriptSrc: "/dev/island2-gallery.ts",
  },
  {
    path: "dev/hub2-gallery.html",
    title: "Day 2 — All 29 Windows & Linux Hub screens",
    charset: "UTF-8",
    viewport: true,
    style: `
      html, body { margin: 0; background: #09090b; color: #f7f7f8; font: 500 13px "Inter", system-ui, sans-serif; overflow: auto; }
      #root { padding: 20px 28px 40px; display: flex; flex-direction: column; gap: 18px; align-items: center; }
      #nav { display: flex; flex-wrap: wrap; gap: 8px; max-width: 1120px; justify-content: center; }
      .g-pill { border: 1px solid #2b2b30; background: #171719; color: #b9b9c1; border-radius: 999px; padding: 6px 12px; font: 600 12px "Inter", system-ui, sans-serif; cursor: pointer; }
      .g-pill.on { background: #ffffff; color: #09090a; border-color: #ffffff; }
    `,
    bodyHtml: '<div id="root"><div id="nav"></div><div id="stage"></div></div>',
    scriptSrc: "/dev/hub2-gallery.ts",
  },
];

export const ALL_HTML_PAGES: readonly HtmlPageDefinition[] = [
  ...APP_HTML_PAGES,
  ...DEV_HTML_PAGES,
];

export function renderHtmlPage(page: HtmlPageDefinition): string {
  const charset = page.charset ?? "utf-8";
  const viewport = page.viewport === false
    ? ""
    : '\n    <meta name="viewport" content="width=device-width, initial-scale=1" />';
  const style = page.style
    ? `\n    <style>${page.style}</style>`
    : "";
  const bodyAttrs = [
    page.bodyClass ? `class="${page.bodyClass}"` : "",
    page.bodyStyle ? `style="${page.bodyStyle}"` : "",
  ].filter(Boolean).join(" ");
  const openBody = bodyAttrs ? `<body ${bodyAttrs}>` : "<body>";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="${charset}" />${viewport}
    <title>${page.title}</title>${style}
  </head>
  ${openBody}
    ${page.bodyHtml}
    <script type="module" src="${page.scriptSrc}"></script>
  </body>
</html>
`;
}
