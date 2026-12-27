# @heyramzi/ui — animations

Production-ready CSS transitions adapted from **[transitions.dev](https://transitions.dev)** by [Jakub Antalík](https://github.com/Jakubantalik) ([source](https://github.com/Jakubantalik/transitions.dev)).

Every one of the 51 free transitions has a home in the kit or a written reason it has none. The paid ones are not, and are never vendored — Ramzi, 14 Sep 2026: "the pro effects we don't need them".

## Staying in sync

```bash
pnpm sync:transitions          # fetch upstream, vendor it, report what moved
pnpm sync:transitions --check  # fail if upstream moved (CI / pre-release)
```

The script hashes every free transition in `.upstream/transitions.lock.json` and never touches these files, because porting a change is a decision. `PORTED` in `scripts/sync-transitions.mjs` maps each upstream slug to its home, `DECLINED` holds the ones we don't want and why, and the script reports any slug in neither.

The first 32 also keep a pristine copy in `.upstream/transitions/`. New ones don't: this repo is public, and upstream's [licence](https://transitions.dev/terms.html) bars republishing the collection. Read a new recipe upstream and write our own.

## What's here

| File | Selector | Used by |
| --- | --- | --- |
| `avatar-group-hover.css` | `.t-avatar-group`, `.t-avatar` | standalone |
| `card-tilt.css` | `.t-tilt`, `.t-tilt-card`, `.t-tilt-glare` | standalone |
| `digit-pop-in.css` | `.t-digit` | standalone |
| `dropdown.css` | `.t-dropdown` | `shadcn/tooltip`, `dropdown-menu`, `popover`, `context-menu` and `select` content, `components/tags-input` |
| `input-clear-dissolve.css` | `.t-clear`, `.t-clear-mirror`, `.t-clear-glow` | standalone |
| `input-shake.css` | `.t-input-wrap`, `.t-input`, `.t-error-msg` | `ui/input-otp` (the shake), `ui/field` (`FieldError` fades in) |
| `learn-more-hover.css` | `.t-learn`, `.t-learn-chevron` | standalone |
| `leaving.css` | `[data-state="closed"]` on the surfaces above | dialogs, sheets, drawers, popups: a closing one lets clicks through to the page |
| `like-button.css` | `.t-like`, `.t-like-particles` | standalone |
| `list-row.css` + `list-row.ts` | `.t-row`, with `rowIn` and `rowOut` | `components/file-drop-zone`, `NoticeBar`, `triage`, `thread`, `inbox`: rows, and blocks an `{#if}` swaps |
| `modal.css` | `.t-modal`, `.t-modal-backdrop` | `shadcn/dialog`, `shadcn/alert-dialog` |
| `number-subtle-change.css` + `.ts` | `.t-number`, through `changeNumber` | standalone |
| `page-side-by-side.css` + `.ts` | `.t-page`, or `slidePages` for pages a click replaces | `shadcn/calendar` |
| `plus-menu-morph.css` | `.t-morph`, `.t-morph-plus`, `.t-morph-menu` | standalone |
| `resize.css` | `.t-resize` | standalone |
| `shimmer-text.css` | `.t-shimmer` | `thinking-states.css` |
| `spinning-counter.css` | `.t-reel`, `.t-reel-col` | standalone |
| `success-check.css` | `.t-success-check` | `components/success-check`, which draws the disc and the tick |
| `text-swap.css` + `text-swap.ts` | `.t-text-swap` | standalone |
| `thinking-states.css` | `.t-think`, `.t-think-text` | standalone |

`index.css` is the barrel — imports all of the above.

## Upstream transitions that are not files here

One behaviour, one implementation. Where a component already did the job, the upstream recipe was merged into it or dropped, rather than shipped as a second way to do the same thing.

| Upstream | Where it lives instead |
| --- | --- |
| `toggle` | `ui/switch/switch.svelte` — the thumb slide, on our switch. |
| `checkbox-check` | `ui/checkbox/checkbox.svelte` — the fill and border, on our checkbox. |
| `toast-open-close` | `ui/sonner` — svelte-sonner owns toast motion. |
| `banner-stacking` | `ui/sonner` — stacking and hover spread are what it does. |
| `matrix-dot-loader` | `ai/loading-state` — `PixelLoader` is the dot-grid loader. |
| `tabs-sliding` | `ui/tabs/tabs-list.svelte` with `lib/sliding-pill.ts` — the pill slides under the active tab. |
| `tooltip-open-close` | `ui/tooltip/tooltip-content.svelte` — wired through `.t-dropdown`. |
| `accordion` | `ui/collapsible/fold.css`, loaded by `ui/collapsible` and `ui/accordion` — `.t-fold`, a grid row that turns around mid-way. |
| `skeleton-loader-and-reveal` | `ui/skeleton/skeleton.svelte` — the pulse. `SkeletonDelay` fades the content in. |
| `notification-badge` | `ui/badge/badge.svelte` — the badge. |
| `reasoning-stream` | `ai/reasoning/ReasoningContent.svelte` — the reasoning body. |
| `streaming-text` | `effects/reveal/TextEffect.svelte` — word by word with a blur. |
| `texts-reveal` | `effects/reveal/TextEffect.svelte` — the staggered rise. |
| `panel-reveal` | `ui/sheet/sheet.css` — the sheet slide, imported by the sheet itself. |
| `icon-swap` | `effects/theme-toggle/ThemeToggle.svelte` — the sun, moon and monitor icons cross-fade. `components/copy` and `SecretInput` do the same. |
| `chip-add-and-remove` | `components/chip/tag-chip.svelte`: a chip with `onRemove` fades in, and its gap folds when it goes. |
| `table-sort-reorder` | `components/data-table/glide-rows.ts`: sorted rows glide, up to 50 of them. |
| `to-do-reorder` | `work/task-list.svelte`: dragged rows open a slot with `animate:flip`. |
| `button-press-and-hover` | `tokens/primitives.css`: `.t-press` moves a button 1px down. |
| `button-loading` | `ui/button`: the `loading` prop. |
| `focus-ring` | `tokens/base.css`: `--ring-focus`, instant. |
| `radio` | `ui/radio-group`: the circle fills, then the dot scales in. |
| `magnetic-slider` | `ui/slider`: `step` snaps the thumb while it drags, so it never rests between stops. |
| `drawer-sheet` | `animations/drawer.css` on `ui/drawer`. |
| `progress-bar` | `ui/progress`: `value={null}` runs the sweep. |
| `spinner` | `ui/spinner`: the ring. `button` owns its delay and its fade. |
| `pagination` | `ui/pagination` with `lib/sliding-pill.ts`. |
| `file-dropzone` | `components/file-drop-zone`: drag-over, and rows on `list-row.css`. |
| `rating-stars` | `components/star-rating-input`. |
| `copy-to-clipboard` | `components/copy`. |

Two have no home on purpose. `carousel`: the kit has no carousel. `floating-label`: our fields keep their label above the box, where it stays readable.

Three files move a number, and each has its own job. `number-subtle-change` is the quiet default, `digit-pop-in` answers a change the user made, and `spinning-counter` rolls a number as an event. Upstream rebuilt the last two on a bouncing 3D drum in December 2026. Ours keep the flat version, since the kit has no bounce.

## How to consume

These styles are **not** auto-loaded with the components. Consumers import them once:

```css
@import "@heyramzi/ui/animations";
```

Some components import their own CSS, so they animate with no consumer action: `sheet`, `collapsible`, `accordion`, `progress`, and `input-shake.css` through `input-otp` and `field`.

## Tunable tokens

Every transition reads semantic CSS variables (`--modal-open-dur`, `--tilt-follow`, `--think-swap`). Where the shared motion scale in `@heyramzi/ui/design` has a token at that exact value, the variable defaults to it and keeps the literal as the fallback:

```css
--toast-open: var(--duration-medium, 280ms);
```

So the scale is single-sourced when the design layer is imported, and the transition still runs at the shipped value when it is not. A value the scale has no token for — a 1000ms tilt return, a 90ms reel stagger — stays a literal rather than being rounded onto the nearest rung. Override any of them at `:root` or per-scope to retune without forking the CSS.

See the `transitions-dev` skill in vibe-kit (`ai-doc/skills/design/motion/transitions-dev/SKILL.md`) for the full token list and the per-transition variables.
