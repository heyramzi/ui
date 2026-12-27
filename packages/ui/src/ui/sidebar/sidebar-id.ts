import { getContext, setContext } from "svelte";

const KEY = Symbol("sidebar-id");

/** Called by Sidebar.Provider: the id its Root takes, so the Trigger can point at it. */
export function setSidebarId(id: string): void {
  setContext(KEY, id);
}

/** The enclosing provider's sidebar id, or undefined outside one. */
export function getSidebarId(): string | undefined {
  return getContext<string | undefined>(KEY);
}
