import { untrack } from "svelte";
import type { Attachment } from "svelte/attachments";
import { replaceState } from "$app/navigation";
import { page } from "$app/state";
import type { Playground } from "#lib/playground/playground.svelte.js";

const READY = "playground:ready";
const VALUES = "playground:values";

const fieldsOf = (data: unknown): Record<string, unknown> =>
  typeof data === "object" && data !== null ? { ...data } : {};

/** On the iframe: sends the values when the page inside is ready, and again at each change. */
export function sendTo(playground: Playground): Attachment<HTMLIFrameElement> {
  return (frame) => {
    const send = (query: string) =>
      frame.contentWindow?.postMessage(
        { type: VALUES, slug: playground.slug, query },
        location.origin,
      );
    const onmessage = (event: MessageEvent<unknown>) => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      if (fieldsOf(event.data).type === READY) send(playground.query);
    };
    window.addEventListener("message", onmessage);
    $effect(() => send(playground.query));
    return () => window.removeEventListener("message", onmessage);
  };
}

/** Inside the iframe: takes the values its own-origin parent sends. Returns the stop. */
export function receive(playground: Playground): () => void {
  if (window.parent === window) return () => {};
  const onmessage = (event: MessageEvent<unknown>) => {
    if (event.origin !== location.origin || event.source !== window.parent) return;
    const { type, slug, query } = fieldsOf(event.data);
    if (type !== VALUES || slug !== playground.slug || typeof query !== "string") return;
    playground.read(new URLSearchParams(query));
  };
  window.addEventListener("message", onmessage);
  window.parent.postMessage({ type: READY }, location.origin);
  return () => window.removeEventListener("message", onmessage);
}

/**
 * Writes the values into the page's address. Call it while the component starts up. It waits for a
 * drag to pause, because browsers refuse a URL change on every frame.
 */
export function keepInUrl(playground: () => Playground | undefined) {
  $effect(() => {
    const from = location.href;
    const to = playground()?.link(new URL(from)).href;
    if (!to || to === from) return;
    const write = setTimeout(() => {
      // A page change since then owns the address.
      if (location.href === from)
        replaceState(
          to,
          untrack(() => page.state),
        );
    }, 200);
    return () => clearTimeout(write);
  });
}
