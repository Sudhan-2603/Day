// The pages of the Day window, loaded lazily on demand so opening Settings
// never parses or retains all 23 page modules in RAM at once.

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
  room: async (el, ctx) => (await import("./pages/room")).roomPage(el, ctx),
  mailOverview: async (el, ctx) => (await import("./pages/mail")).mailOverviewPage(el, ctx),
  mailRules: async (el, ctx) => (await import("./pages/mail")).mailRulesPage(el, ctx),
  mailBanned: async (el, ctx) => (await import("./pages/mail")).mailBannedPage(el, ctx),
  mailVIP: async (el, ctx) => (await import("./pages/mail")).mailVIPPage(el, ctx),
  mochisTeam: async (el, ctx) => (await import("./pages/mochis")).mochisTeamPage(el, ctx),
  mochisResults: async (el, ctx) => (await import("./pages/mochis")).mochisResultsPage(el, ctx),
  mochisCloud: async (el, ctx) => (await import("./pages/mochis")).mochisCloudPage(el, ctx),
  memorySearch: async (el, ctx) => (await import("./pages/memory")).memorySearchPage(el, ctx),
  memoryGraph: async (el, ctx) => (await import("./pages/galaxy")).memoryGraphPage(el, ctx),
  memoryRecurrences: async (el, ctx) => (await import("./pages/memory")).memoryRecurrencesPage(el, ctx),
  clips: async (el, ctx) => (await import("./pages/clips")).clipsPage(el, ctx),
  memoryUsage: async (el, ctx) => (await import("./pages/memory")).memoryUsagePage(el, ctx),
  memorySettings: async (el, ctx) => (await import("./pages/memory")).memorySettingsPage(el, ctx),
  plans: async (el, ctx) => (await import("./pages/plans")).plansPage(el, ctx),
};
