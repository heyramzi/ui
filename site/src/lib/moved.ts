/**
 * A part's old page name, and the page that replaced it. The Worker sends the public links on, and
 * the workbench sends on `?c=`. Without it a removed page keeps its links on the web, and Google
 * reports the 404: /components/ai-thinking still drew one after ThinkingDots became a label on
 * TypingDots (TSK-2171, TSK-4921). A part removed with nothing in its place stays a 404.
 */
export const moved: Record<string, string | undefined> = {
  "ai-thinking": "chat-typing",
  // Bubble's parts moved into Message (TSK-5090).
  bubble: "message",
  // Data table was the parts Table view is made of (TSK-5159).
  "data-table": "table-view",
  // The renames of 4.0.0 (TSK-5128).
  "animated-group": "in-view",
  "language-flag": "flag",
  "loading-state": "spinner",
  mark: "avatar",
  "native-select": "select",
  reasoning: "trace",
  "stat-card": "dashboard",
  "time-series-chart": "line-chart",
};
