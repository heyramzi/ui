// Each glyph is a file a CSS mask paints in the current colour. Sources and licences: icons/LICENSE.

import gptChevron from "#src/ai/chat-window/icons/chatgpt-chevron.svg";
import gptCopy from "#src/ai/chat-window/icons/chatgpt-copy.svg";
import gptMic from "#src/ai/chat-window/icons/chatgpt-mic.svg";
import gptMore from "#src/ai/chat-window/icons/chatgpt-more.svg";
import gptPlus from "#src/ai/chat-window/icons/chatgpt-plus.svg";
import gptRegenerate from "#src/ai/chat-window/icons/chatgpt-regenerate.svg";
import gptShare from "#src/ai/chat-window/icons/chatgpt-share.svg";
import gptSidebar from "#src/ai/chat-window/icons/chatgpt-sidebar.svg";
import gptThumb from "#src/ai/chat-window/icons/chatgpt-thumb.svg";
import gptVoice from "#src/ai/chat-window/icons/chatgpt-voice.svg";

export const CHATGPT_ICONS = {
  chevron: gptChevron,
  copy: gptCopy,
  mic: gptMic,
  more: gptMore,
  plus: gptPlus,
  regenerate: gptRegenerate,
  share: gptShare,
  sidebar: gptSidebar,
  thumb: gptThumb,
  voice: gptVoice,
} as const;
