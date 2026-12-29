import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { devFavicon } from "@heyramzi/utils/vite";
import { defineConfig } from "vite-plus";
// The source file, since the package's dist only exists after a build.
import { flagAssets } from "../packages/ui/src/vite/flags.ts";
import { workbenchAtlas } from "./scripts/atlas/watch.ts";

export default defineConfig({
  plugins: [
    devFavicon(),
    flagAssets(),
    workbenchAtlas(),
    tailwindcss(),
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({ fallback: "404.html" }),
      prerender: {
        // Demos keep placeholder anchors: upstream's `#/` in any tile, and the record demo's links
        // to records it never renders. The task library's `#task=` holds its open task. Every other
        // anchor still has to land.
        handleMissingId: ({ path, id, message }) => {
          if (id === "/" || id.startsWith("task=") || path === "/tasks/record") return;
          throw new Error(message);
        },
      },
    }),
  ],
  // SSR bundles every dependency, because they ship raw .ts and .svelte through @heyramzi/ui,
  // and a partial list loads a second copy of Svelte.
  ssr: { noExternal: true },
  // phosphor-svelte has no `sideEffects` field, so the site's 136 icons shared one 82 KB chunk
  // every page loaded. Marked pure, each icon ships with its page.
  build: {
    rolldownOptions: {
      treeshake: {
        moduleSideEffects: (id) => (id.includes("/phosphor-svelte/") ? false : undefined),
      },
    },
  },
  // Unit tests live beside their code; `e2e/*.spec.ts` belongs to Playwright.
  test: { include: ["src/**/*.test.ts"] },
});
