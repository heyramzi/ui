# @heyramzi/ui/onboarding

Svelte 5 page tours. A dimmed page, one lit element and a short card per step, shown once per page and
remembered per person. Live at [ui.heyramzi.com/onboarding](https://ui.heyramzi.com/onboarding).

It builds on [`@zag-js/tour`](https://zagjs.com/components/svelte/tour) (MIT) for spotlight geometry, focus and
keys, and draws the card itself with the rest of `@heyramzi/ui`, so it looks like the rest of your app.
`phosphor-svelte` and `svelte` are peers.

```
pnpm add @heyramzi/ui phosphor-svelte
```

## Define the tours

A tour belongs to a SvelteKit route id, so params never matter. `steps` points at elements by CSS selector. `intro`
is one centred card with no target, for a page's first visit. A light falls across its title. Give it an `image` and
the picture takes that place.

```ts
import { defineTours } from "@heyramzi/ui/onboarding";

export const tours = defineTours([
  {
    id: "home",
    route: "/(app)",
    kind: "intro",
    title: "The week in one place",
    body: "Open work sits on the left. Anything late floats to the top.",
  },
  {
    id: "projects-board",
    version: 1,
    route: "/(app)/projects",
    kind: "steps",
    steps: [
      { target: '[data-tour="new-project"]', title: "Start here", body: "A name and a client. That's all." },
    ],
  },
]);
```

`defineTours` throws on a repeated id, a route that isn't a route id, and a `steps` tour with fewer than 1 or more
than 6 steps, every page counted. Past 6, people skip.

| Step field | |
| --- | --- |
| `target`, `title`, `body` | Required. |
| `placement` | Where the card sits. `bottom` by default. |
| `image` | A picture above the title. |
| `route` | The route id the step lives on, when it isn't the tour's own. |
| `href` | The URL that opens `route`. Only a route with params needs one. |
| `interact` | `true` opens the lit element to clicks and typing, and blocks the 8px margin around it. |
| `advanceOn` | `"click"` waits for a click on the target. |

The light takes its target's own corner radius, and the card's arrow keeps pointing at the target when the card flips to
another side. A step with `interact` or `advanceOn` gets the kit's border beam around its target, so it's clear that the
part itself is the button. The other steps get a plain ring.

A step without `interact` still passes a mouse click through the lit area, margin included.

## Cross pages

Name the `route` of each step that lives elsewhere, and hand the provider a `navigate`.

```ts
steps: [
  { target: '[data-tour="new"]', title: "Add a project", body: "Click it to carry on.", advanceOn: "click" },
  { target: '[data-tour="people"]', title: "See who's free", body: "The team has its own page.", route: "/(app)/team" },
]
```

```svelte
<OnboardingProvider ... routeId={page.route.id} navigate={({ href }) => goto(href)} />
```

`navigate` gets the step with its `route` and `href` filled in. The `href` is the URL the person already had on that
route during this run, then the step's own `href`, then the route id without its groups. With a base path, or a URL
that differs from the route id, set `href`. `defineTours` throws when a route with params has no `href`, unless the
step before it is a click that opens the page.

The tour follows `routeId`, however the person got there. A link, the browser's Back button or a reload lands on the
tour's closest step on that page. A page outside the tour ends the run, and it isn't marked seen. Without `navigate`,
Next is hidden on a page's last step, and the tour waits for the person to move.

The first step lives on the tour's own `route`. Two steps in a row on the same route id count as one page, so a tour
can't move from one record to another on its own.

## Wait for the real click

`advanceOn: "click"` hides Next until the person clicks the target, and moves on whether that click opens a menu or a
new page. Next comes back if the target disappears. The step after it can point at something the click opens. It gets
3 seconds to show up, or the run ends.

When the next step lives on another page, the click has to open that page.

A menu or dialog opens under the dimmed page. Make it the next step's target.

## Survive a reload

The current step is kept in `sessionStorage` for the tab, so a reload carries on. If storage is blocked, the run stays
in memory and only a reload loses it. Raising the tour's `version` drops a run in progress.

## Draw your own card

Pass a `card` snippet to replace the card's body. The frame, the spotlight, focus and keys stay.

```svelte
{#snippet card({ step, index, total, next, back, close, titleAttrs, bodyAttrs }: TourCardProps)}
  <h2 {...titleAttrs}>{step.title}</h2>
  <p {...bodyAttrs}>{step.body}</p>
  {#if back}<button onclick={back}>Back</button>{/if}
  {#if next}<button onclick={next}>{index + 1 === total ? "Done" : "Next"}</button>{/if}
  <button onclick={close}>Skip</button>
{/snippet}

<OnboardingProvider ... {card} />
```

`next` and `back` are null when their button should hide. On the last step `next` closes the tour. Spread
`titleAttrs` and `bodyAttrs`, or a screen reader has no name for the card. An intro uses the same snippet, with
`intro: true` and no `step.target`.

The frame's height eases to fit whatever your snippet draws. The success check at the end belongs to the default card, so
your last button closes the tour at once.

## Mount it once

Put the provider in the root layout, next to the page slot.

```svelte
<script lang="ts">
  import { page } from "$app/state";
  import { OnboardingProvider, localStorageStore } from "@heyramzi/ui/onboarding";
  import { tours } from "$lib/tours";

  const strings = {
    next: "Next",
    back: "Back",
    done: "Got it",
    skip: "Skip the tour",
    progress: (n: number, total: number) => `Step ${n} of ${total}`,
  };
</script>

<OnboardingProvider {tours} store={localStorageStore()} {strings} routeId={page.route.id} />
```

On every navigation it picks the first unseen tour for the route, waits up to 2 seconds for the first step's target,
drops steps whose target never shows, and starts. A tour with no target on the page starts nothing. One tour per page
view, never two stacked. Strings are yours, so translate them before you pass them in.

| Prop | Default | |
| --- | --- | --- |
| `tours` | | From `defineTours`. |
| `store` | | A `SeenStore`. |
| `strings` | | `next`, `back`, `done`, `skip`, `progress(n, total)`. |
| `routeId` | | `page.route.id`. |
| `enabled` | `true` | Set `false` while signed out. |
| `replayKey` | `true` | Press `?` to replay. |
| `waitMs` | `2000` | How long to wait for a page's first target. |
| `navigate` | | Opens another page's step. |
| `card` | | A snippet that draws the card's body. |

## Replay

```ts
import { onboarding } from "@heyramzi/ui/onboarding";

onboarding.replay();          // this page's tour
onboarding.replay("home");    // a named tour
onboarding.stop();            // ends the run and forgets its step
onboarding.hasTour;           // true when this page has one
```

Neither call writes seen-state. `onboarding.hasTour` is reactive, so a "Show me around" menu item can hide itself on
pages without a tour.

## Seen-state

`SeenStore` is three methods. `load` runs once per session and returns tour id to the version seen.

```ts
interface SeenStore {
  load(): Promise<Record<string, number>>;
  markSeen(tourId: string, version: number, outcome: "completed" | "dismissed"): Promise<void>;
  reset(tourId?: string): Promise<void>;
}
```

The store keeps a version, not a boolean. Raise a tour's `version` after the page changes and everyone sees it
again. `localStorageStore(key?)` and `memoryStore(initial?)` come with
`@heyramzi/ui/onboarding`. Server stores belong in the app: a table keyed by user and tour id, and a `fetch`
adapter.

If `load` rejects, no tour shows that session.

## Phones and motion

Between two steps the light, the card and its arrow travel together, on the same page or across two. The card stays
open: its words cross over and its height eases to the new text. Scrolling and resizing never animate. The last button
lifts the dim, draws the success check, then closes the tour.

Under 640px every step is a bottom sheet with no arrow, and the target scrolls above it.

With `prefers-reduced-motion` nothing travels or loops. The card and the light jump to the next step, the beam holds
still, and only the fades stay.

## License

MIT
