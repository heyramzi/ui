import { getContext, setContext } from "svelte";

const CONFIRMATION_CONTEXT_KEY = Symbol("confirmation-context");

export type ConfirmationKind = "idle" | "requested" | "accepted" | "rejected" | "failed";

export interface ConfirmationContextValue {
  readonly kind: ConfirmationKind;
  readonly executing: boolean;
  /** The title's id. It names the box, once a title has mounted. */
  readonly titleId: string;
  titled: boolean;
  /** The action pressed last, so the spinner shows on that one. */
  pressed: symbol | null;
}

export function setConfirmationContext(value: ConfirmationContextValue) {
  setContext(CONFIRMATION_CONTEXT_KEY, value);
}

export function getConfirmationContext(): ConfirmationContextValue {
  const context = getContext<ConfirmationContextValue>(CONFIRMATION_CONTEXT_KEY);
  if (!context) {
    throw new Error("Confirmation parts must be used inside a <Confirmation>.");
  }
  return context;
}
