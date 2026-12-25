export async function load() {
  if (!import.meta.env.DEV) return { Workbench: null };
  return { Workbench: (await import("#lib/workbench/Workbench.svelte")).default };
}
