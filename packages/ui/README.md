# @heyramzi/ui

Svelte 5 UI primitives you install, or copy into your project and own. Components, visual
effects, CSS animations and a small set of chat and AI surfaces. No build step, no runtime wrapper,
no framework lock-in.

The package is a source registry. Every component is a folder under
`src/` that you can copy into your own `$lib` and edit. The root barrel is
only a convenience.

## What is inside

- `src/shadcn` shadcn-svelte primitives.
- `src/ui` ours, wrapped around a primitive: `@heyramzi/ui/shadcn/button` is this one, and `@heyramzi/ui/raw/button` is shadcn's own.
- `src/components` generic pieces on the primitives: segmented control, picker, copy button, data table, list page, hold to confirm and more.
- `src/effects` animated borders, beams, marquee, spotlight, image reveal,
  image comparison, shimmer gradients and a theme toggle.
- `src/animations` keyframe CSS for dropdowns, modals, tooltips, text swaps,
  success checks and the rest of the motion vocabulary.
- `src/ai` chat and AI surfaces: prompt input, response, reasoning, confirmation and loaders.
- `src/agents` bot avatars and a cast grid, imported from `@heyramzi/ui/agents`:
  `AgentAvatar` draws an eyes-only face from a name, role, shape and colour, and
  `AgentCast` lays a list of agents out as cards you can pick from.

See [COMPONENTS.md](./COMPONENTS.md) for the full list, one line each.

See [DESIGN.md](./DESIGN.md) for the design rules: what tokens, atoms, molecules and organisms may and may not do.

## Setup

Import the style layer once, after Tailwind:

```css
@import "tailwindcss";
@import "@heyramzi/ui/tokens.css";
@import "@heyramzi/ui/animations";
@source "../../node_modules/@heyramzi/ui/src";
```

`@source` tells Tailwind to read the kit's files, since it skips `node_modules`. The path starts at
the stylesheet itself.

`tokens.css` carries a neutral palette, the semantic tokens and the craft layer
(radius, elevation, focus, motion). `animations` carries the keyframes the
components reference. If you use the Attachment or Message component, also
import `@heyramzi/ui/shadcn/utilities.css`.

## A brand

The default look is neutral, and its colours are named by role: `brand`, `ink`, `surface`,
`line`, `raised`, `paper`, `highlight` and `signal` (`bg-brand`, `text-ink`, `border-line`).
A client's look is one typed file with no build step:

```ts
// brand.ts
import { defineBrand } from "@heyramzi/ui/brand";

export const brand = defineBrand({
  colors: { brand: "oklch(0.5 0.2 272)", ink: "oklch(0.12 0.04 258)" },
  fonts: { sans: '"Satoshi", system-ui, sans-serif' },
});
```

Apply it with `brandStyle(brand)` on `<html style>` (right on first paint), `applyBrand(brand)`
in the browser, or `brandCss(brand)` in a stylesheet. A brand names only the roles it changes; light
and dark both follow from the tokens, and the tint scales (`brand-100` to `brand-800`) derive
from the three hues.

`brand` colours links, focus and active states. Buttons, switches and badges follow `primary`,
which stays near-black until you set it: add `primary` and `primaryOnDark` to colour them too.

## Subpaths

One package, six larger parts, each imported from its own subpath:

| Subpath | What it is |
| --- | --- |
| `@heyramzi/ui/work` | Board, list, gantt, status badges, task detail, record, time tracker, inbox |
| `@heyramzi/ui/charts` | LayerChart charts, sparklines, stat cards, and `/charts/dashboard` |
| `@heyramzi/ui/slides` | Decks on a fixed canvas, plus `/slides/model` and `/slides/export` |
| `@heyramzi/ui/editor` | The Tiptap editor, its renderer, `/editor/markdown`, `/editor/block-ops` |
| `@heyramzi/ui/onboarding` | Page tours |
| `@heyramzi/ui/canvas` | The xyflow canvas with a pen and headless ops. Add `@xyflow/svelte` yourself |

Each has a README next to its source under `src/<subpath>/`.

React and other framework ports are out of scope. The source is Svelte 5
runes only.

## Using a component

Import a named export from its subpath. There's no package root and no default export, and
each name has exactly one path:

```svelte
<script lang="ts">
  import { Button } from "@heyramzi/ui/shadcn/button";
  import { Card, CardHeader, CardTitle, CardContent } from "@heyramzi/ui/shadcn/card";
  import { Marquee } from "@heyramzi/ui/effects/marquee";
</script>
```

Many components take their content through snippets, so you keep full control:

```svelte
<Button variant="outline" size="sm" onclick={save}>Save</Button>
```

## Sound

`@heyramzi/ui/lib/sound.js` gives the kit's controls interaction sounds from
[cuelume](https://cuelume.dev). They're off until the person turns them on, and the choice is
saved in their browser. Start it once in the root layout:

```svelte
<script lang="ts">
  import { onMount } from "svelte";
  import { startSound } from "@heyramzi/ui/lib/sound.js";

  onMount(() => startSound());
</script>
```

It reads each control's `data-slot`, so buttons tap, switches toggle, dialog triggers open and
menu items select without a prop. `SLOT_CUES` in `src/lib/sound.ts` is the full map. The rest:

- **The setting.** Call `setSound(on)` from the click that flips your Sound toggle. It resolves
  `false` when the browser still blocks audio. `soundOn()` reads the saved choice.
- **Outcomes.** `cue("success")` after a save, `cue("error")` on a failure, `cue("ready")` when a
  long job lands. It plays nothing while sound is off.
- **Recording.** `const resume = silence()` before the mic opens and `resume()` after, or the
  sounds end up in the take.
- **Opting out.** `data-sound="off"` on an element quiets it and everything inside. A control
  that sets its own `data-cuelume-*` attribute keeps it. Text fields are quiet unless you add
  `data-cuelume-type`.

## shadcn-svelte

The primitives in `src/shadcn` are copies of
[shadcn-svelte](https://shadcn-svelte.com), generalized. If a component exists
there, use its page for props and examples:

| Component | Docs |
| --- | --- |
| `accordion` | https://shadcn-svelte.com/docs/components/accordion |
| `alert` | https://shadcn-svelte.com/docs/components/alert |
| `alert-dialog` | https://shadcn-svelte.com/docs/components/alert-dialog |
| `attachment` | https://shadcn-svelte.com/docs/components/attachment |
| `avatar` | https://shadcn-svelte.com/docs/components/avatar |
| `badge` | https://shadcn-svelte.com/docs/components/badge |
| `breadcrumb` | https://shadcn-svelte.com/docs/components/breadcrumb |
| `button` | https://shadcn-svelte.com/docs/components/button |
| `calendar` | https://shadcn-svelte.com/docs/components/calendar |
| `card` | https://shadcn-svelte.com/docs/components/card |
| `checkbox` | https://shadcn-svelte.com/docs/components/checkbox |
| `collapsible` | https://shadcn-svelte.com/docs/components/collapsible |
| `command` | https://shadcn-svelte.com/docs/components/command |
| `context-menu` | https://shadcn-svelte.com/docs/components/context-menu |
| `dialog` | https://shadcn-svelte.com/docs/components/dialog |
| `dropdown-menu` | https://shadcn-svelte.com/docs/components/dropdown-menu |
| `empty` | https://shadcn-svelte.com/docs/components/empty |
| `field` | https://shadcn-svelte.com/docs/components/field |
| `hover-card` | https://shadcn-svelte.com/docs/components/hover-card |
| `input` | https://shadcn-svelte.com/docs/components/input |
| `input-otp` | https://shadcn-svelte.com/docs/components/input-otp |
| `label` | https://shadcn-svelte.com/docs/components/label |
| `marker` | https://shadcn-svelte.com/docs/components/marker |
| `message` | https://shadcn-svelte.com/docs/components/message |
| `popover` | https://shadcn-svelte.com/docs/components/popover |
| `progress` | https://shadcn-svelte.com/docs/components/progress |
| `radio-group` | https://shadcn-svelte.com/docs/components/radio-group |
| `scroll-area` | https://shadcn-svelte.com/docs/components/scroll-area |
| `select` | https://shadcn-svelte.com/docs/components/select |
| `separator` | https://shadcn-svelte.com/docs/components/separator |
| `sheet` | https://shadcn-svelte.com/docs/components/sheet |
| `sidebar` | https://shadcn-svelte.com/docs/components/sidebar |
| `skeleton` | https://shadcn-svelte.com/docs/components/skeleton |
| `slider` | https://shadcn-svelte.com/docs/components/slider |
| `sonner` | https://shadcn-svelte.com/docs/components/sonner |
| `spinner` | https://shadcn-svelte.com/docs/components/spinner |
| `switch` | https://shadcn-svelte.com/docs/components/switch |
| `table` | https://shadcn-svelte.com/docs/components/table |
| `tabs` | https://shadcn-svelte.com/docs/components/tabs |
| `textarea` | https://shadcn-svelte.com/docs/components/textarea |
| `toggle` | https://shadcn-svelte.com/docs/components/toggle |
| `toggle-group` | https://shadcn-svelte.com/docs/components/toggle-group |
| `tooltip` | https://shadcn-svelte.com/docs/components/tooltip |

## Credits

Inspired by [shadcn-svelte](https://github.com/huntabyte/shadcn-svelte).
The motion comes from [transitions.dev](https://transitions.dev) by Jakub Antalík, and so do the
border beam, the image reveal and the agent avatars, from his
[Libraries.dev](https://github.com/Jakubantalik/Libraries.dev). The avatars port `bot-avatars` 0.2.2;
its licence is in `src/agents/vendor/LICENSE`.
The reveals, the magnetic pull, the progressive blur and the image comparison are ports of
[motion-primitives](https://github.com/ibelick/motion-primitives). The marquee, the animated beam, the
magic card and the interactive hover button follow [Magic UI](https://magicui.design), the spotlight
is [Aceternity UI](https://ui.aceternity.com/components/spotlight)'s, and the shader gradient is
[ruucm's](https://github.com/ruucm/shadergradient). Each part's page links its original.

## License

MIT
