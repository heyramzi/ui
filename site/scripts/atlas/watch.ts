import { execFile } from "node:child_process";
import { join } from "node:path";
import type { Plugin } from "vite-plus";
import { SITE, UI_SRC } from "../component-api/source.ts";

/** Rescans the kit when the dev server starts and after each change to it, so the workbench is never stale. */
export function workbenchAtlas(): Plugin {
  return {
    name: "workbench-atlas",
    apply: "serve",
    configureServer(server) {
      if (process.env.VITEST) return;
      let timer: NodeJS.Timeout | undefined;
      const scan = () =>
        execFile(process.execPath, [join(SITE, "scripts/atlas.ts")], (failed, _out, err) => {
          if (failed) server.config.logger.error(`workbench scan failed: ${err}`);
        });
      scan();
      server.watcher.add(UI_SRC);
      server.watcher.on("all", (_event, file) => {
        if (!file.startsWith(UI_SRC)) return;
        clearTimeout(timer);
        timer = setTimeout(scan, 300);
      });
    },
  };
}
