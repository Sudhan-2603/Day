// The Flow pages of the Day window, loaded lazily on demand so opening Settings
// never parses or retains every page module in memory at once.

import type { FlowPageRenderer, PageId } from "./shell";

export const FLOW_PAGE_RENDERERS: Partial<Record<PageId, FlowPageRenderer>> = {
  dictation: async (el, ctx) => (await import("./pages/dictation")).dictationPage(el, ctx),
  notes: async (el, ctx) => (await import("./pages/notes")).notesPage(el, ctx),
  insights: async (el, ctx) => (await import("./pages/insights")).insightsPage(el, ctx),
  dictionary: async (el, ctx) => (await import("./pages/words")).dictionaryPage(el, ctx),
  snippets: async (el, ctx) => (await import("./pages/words")).snippetsPage(el, ctx),
  styles: async (el, ctx) => (await import("./pages/styles")).stylesPage(el, ctx),
  flowsettings: async (el, ctx) => (await import("./pages/flowsettings")).flowSettingsPage(el, ctx),
  voice: async (el, ctx) => (await import("./pages/voice")).voicePage(el, ctx),
  mailOverview: async (el, ctx) => (await import("./pages/mail")).mailOverviewPage(el, ctx),
  mailRules: async (el, ctx) => (await import("./pages/mail")).mailRulesPage(el, ctx),
  mailBanned: async (el, ctx) => (await import("./pages/mail")).mailBannedPage(el, ctx),
  mailVIP: async (el, ctx) => (await import("./pages/mail")).mailVIPPage(el, ctx),
};
