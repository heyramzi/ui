import type { Guide } from "#lib/guides/types.js";

const styles = `@import "tailwindcss";
@import "@heyramzi/ui/tokens.css";
@import "@heyramzi/ui/animations";

@source "../../node_modules/@heyramzi/ui/src";`;

const first = `<script lang="ts">
  import { Button } from "@heyramzi/ui/shadcn/button";

  let count = $state(0);
</script>

<Button onclick={() => count++}>Clicked {count} times</Button>`;

const pieces = `<script lang="ts">
  import * as Card from "@heyramzi/ui/shadcn/card";
</script>

<Card.Root>
  <Card.Header>
    <Card.Title>Invoices</Card.Title>
    <Card.Description>3 are due this week.</Card.Description>
  </Card.Header>
</Card.Root>`;

const layout = `<script lang="ts">
  import "./layout.css";
  import { ThemeProvider } from "@heyramzi/ui/components/theme";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

<ThemeProvider />

{@render children()}`;

const toggle = `<script lang="ts">
  import { mode, toggleMode } from "@heyramzi/ui/components/theme";
  import { ThemeToggle } from "@heyramzi/ui/effects/theme-toggle";
</script>

<ThemeToggle isDark={mode.current === "dark"} onToggle={toggleMode} />`;

export default {
  sections: [
    {
      id: "before-you-start",
      title: "Before you start",
      body: [
        {
          list: [
            "You need Svelte 5.57.2 or newer.",
            "You need [Tailwind CSS 4](https://tailwindcss.com/docs/installation/framework-guides/sveltekit). The parts use its classes for all their styles.",
            "The samples here use SvelteKit 3. The parts import nothing from SvelteKit, so any Svelte app built with Vite can use them.",
          ],
        },
        "If you're starting from nothing, this makes a SvelteKit app with Tailwind already in it.",
        { code: "npx sv create my-app --add tailwindcss", lang: "bash" },
      ],
    },
    {
      id: "install",
      title: "Add the package",
      body: [
        { install: "@heyramzi/ui bits-ui" },
        "[Bits UI](https://bits-ui.com) runs the menus, dialogs and selects underneath. It's a peer dependency, so your app holds the version.",
      ],
    },
    {
      id: "styles",
      title: "Load the styles",
      body: [
        "Add 3 lines under the Tailwind import in your main stylesheet. A new SvelteKit app keeps it in `src/routes/layout.css`.",
        { code: styles, lang: "css", title: "src/routes/layout.css" },
        {
          list: [
            "`tokens.css` holds the colours, the type, the radius and the shadows.",
            "`animations` holds the way dialogs and menus open and close, and the dim behind a dialog.",
            "`@source` tells Tailwind to read the kit's files. Tailwind skips `node_modules` by default, so without this line a part can draw with styles missing.",
          ],
        },
        "The `@source` path starts at the stylesheet itself. If yours is `src/app.css`, write `../node_modules/@heyramzi/ui/src`.",
      ],
    },
    {
      id: "first-part",
      title: "Draw your first part",
      body: [
        { code: first, lang: "svelte", title: "src/routes/+page.svelte" },
        "A part has its own import path, and its page shows you the line. You can't import from `@heyramzi/ui` alone.",
        "Some parts have several pieces, like a card. Import those as a namespace.",
        { code: pieces, lang: "svelte" },
      ],
    },
    {
      id: "dark-mode",
      title: "Set up light and dark",
      body: [
        "The theme provider needs one more package.",
        { install: "mode-watcher" },
        "Mount the provider once in the root layout.",
        { code: layout, lang: "svelte", title: "src/routes/+layout.svelte" },
        "The app now follows the system setting until someone picks a side. The browser remembers that pick. The theme is set before the first paint, so a dark page never flashes white.",
        "To let people pick, put the toggle anywhere in your app.",
        { code: toggle, lang: "svelte" },
        "The [theme toggle page](/components/theme-toggle) shows its other looks. The [theming guide](/docs/theming#dark-mode) covers your own colours in dark mode.",
      ],
    },
    {
      id: "peers",
      title: "Packages some parts need",
      body: [
        "These are optional. Add one when you use a part that needs it.",
        {
          table: {
            head: ["Package", "Part that uses it"],
            rows: [
              ["`mode-watcher`", "The theme provider and [toasts](/components/sonner)"],
              ["`svelte-sonner`", "[Toasts](/components/sonner)"],
              ["`vaul-svelte@next`", "The [drawer](/components/drawer)"],
              [
                "`@internationalized/date`",
                "The [calendar](/components/calendar) and the date picker",
              ],
              ["`@xyflow/svelte`", "The [canvas](/components/canvas)"],
            ],
          },
        },
        "Keep the `@next` on `vaul-svelte`. Without it you get an old release that the drawer can't use.",
        "The [message](/components/message) and [attachment](/components/attachment) parts need no package, but they do need one more line in your stylesheet.",
        { code: '@import "@heyramzi/ui/shadcn/utilities.css";', lang: "css" },
      ],
    },
    {
      id: "troubleshooting",
      title: "If something looks wrong",
      body: [
        {
          list: [
            "If a part has no colour or no padding, check the `@source` path. Count the folders from your stylesheet up to `node_modules`.",
            "If a dialog opens with no motion and no dim behind it, the `animations` import is missing.",
            "If the build can't resolve a package like `svelte-sonner`, the part you imported needs it. Add it from the table above.",
          ],
        },
      ],
    },
  ],
} satisfies Guide;
