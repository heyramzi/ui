// tsc -p tsconfig.publish.json types mount.ts's .svelte imports from this: Svelte 5.61 dropped its
// `*.svelte` declaration, and plain tsc doesn't load the content mapper svelte-check uses.
declare module "*.svelte" {
  import type { Component } from "svelte";
  const component: Component<Record<string, unknown>>;
  export default component;
}
