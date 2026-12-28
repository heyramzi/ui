import { getContext, setContext } from "svelte";

const PROMPT_CONTEXT_KEY = Symbol("prompt-context");

/** What the box tells the field inside it: the id of the error line, while there is one. */
export interface PromptContextValue {
  readonly errorId: string | undefined;
}

export function setPromptContext(value: PromptContextValue) {
  setContext(PROMPT_CONTEXT_KEY, value);
}

/** Undefined when the field stands alone, outside a `PromptInput`. */
export function getPromptContext(): PromptContextValue | undefined {
  return getContext<PromptContextValue | undefined>(PROMPT_CONTEXT_KEY);
}
