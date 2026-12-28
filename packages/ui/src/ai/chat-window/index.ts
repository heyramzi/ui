import ChatGptWindow from "#src/ai/chat-window/ChatGptWindow.svelte";

export type { ChatGptWindowProps } from "#src/ai/chat-window/ChatGptWindow.svelte";
export { CHATGPT_LABELS, type ChatGptLabels } from "#src/ai/chat-window/labels.js";
export {
  REVEAL_BEATS,
  revealSchedule,
  type RevealBeat,
} from "#src/ai/chat-window/reveal.svelte.js";
export type {
  ChatAssistantMessage,
  ChatMessage,
  ChatPhase,
  ChatRole,
  ChatTheme,
  ChatToolMessage,
  ChatUserMessage,
} from "#src/ai/chat-window/types.js";
export { ChatGptWindow };
