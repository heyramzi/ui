export async function load() {
  if (!import.meta.env.DEV) return { PlaygroundPage: null };
  return { PlaygroundPage: (await import("#lib/playground/PlaygroundPage.svelte")).default };
}
