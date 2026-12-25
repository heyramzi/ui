export async function load() {
  if (!import.meta.env.DEV) return { FramePage: null };
  return { FramePage: (await import("#lib/workbench/FramePage.svelte")).default };
}
