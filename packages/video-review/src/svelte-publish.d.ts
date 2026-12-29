// tsc -p tsconfig.publish.json types mount.ts's .svelte imports from this. That build turns the
// content mapper off: tsc 7 runs it only with --runExternalCode, and then emits a .d.svelte.ts for
// every component it reaches. Svelte 5.61 no longer declares `*.svelte` itself.
declare module "*.svelte" {
  import type { Component } from "svelte";
  const component: Component<Record<string, unknown>>;
  export default component;
}
