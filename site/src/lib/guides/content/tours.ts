import type { Guide } from "#lib/guides/types.js";

const tours = `import { defineTours } from "@heyramzi/ui/onboarding";

export const tours = defineTours([
  {
    id: "projects",
    route: "/projects",
    kind: "steps",
    steps: [
      {
        target: '[data-tour="new-project"]',
        title: "Start here",
        body: "A new project takes a name and a client.",
      },
      {
        target: '[data-tour="project-list"]',
        title: "Open a row",
        body: "Click a project to see its tasks and files.",
        placement: "top",
      },
    ],
  },
]);`;

const page = `<script lang="ts">
  import { Button } from "@heyramzi/ui/shadcn/button";
</script>

<Button data-tour="new-project">New project</Button>

<ul data-tour="project-list">
  <li>Brand refresh</li>
  <li>Pricing page</li>
</ul>`;

const layout = `<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { OnboardingProvider, localStorageStore } from "@heyramzi/ui/onboarding";
  import { tours } from "#lib/tours.js";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  const store = localStorageStore();
  const strings = {
    next: "Next",
    back: "Back",
    done: "Got it",
    skip: "Skip the tour",
    progress: (n: number, total: number) => \`Step \${n} of \${total}\`,
  };
</script>

{@render children()}

<OnboardingProvider
  {tours}
  {store}
  {strings}
  routeId={page.route.id}
  navigate={({ href }) => goto(href)}
/>`;

const server = `import type { SeenStore } from "@heyramzi/ui/onboarding";

async function send(method: string, body: object) {
  const response = await fetch("/api/tours", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(\`/api/tours answered \${response.status}\`);
}

export const accountStore: SeenStore = {
  // Answers { "projects": 1 }: each tour's id, with the version this person saw.
  async load() {
    const response = await fetch("/api/tours");
    if (!response.ok) throw new Error(\`/api/tours answered \${response.status}\`);
    return response.json();
  },
  markSeen: (tourId, version, outcome) => send("POST", { tourId, version, outcome }),
  reset: (tourId) => send("DELETE", { tourId }),
};`;

const pages = `import type { Tour } from "@heyramzi/ui/onboarding";

export const planning: Tour = {
  id: "planning",
  route: "/projects",
  kind: "steps",
  steps: [
    {
      target: '[data-tour="new-project"]',
      title: "Add a project",
      body: "You need one before you can plan it.",
    },
    {
      target: '[data-tour="people"]',
      title: "See who's free",
      body: "The team has its own page.",
      route: "/team",
    },
  ],
};`;

const waiting = `import type { Tour } from "@heyramzi/ui/onboarding";

export const firstProject: Tour = {
  id: "first-project",
  route: "/projects",
  kind: "steps",
  steps: [
    {
      target: '[data-tour="new-project"]',
      title: "Add a project",
      body: "Click New project to carry on.",
      advanceOn: "click",
    },
    {
      target: '[data-tour="project-name"]',
      title: "Give it a name",
      body: "Type one here. You can change it later.",
      interact: true,
    },
  ],
};`;

const intro = `import type { Tour } from "@heyramzi/ui/onboarding";

export const welcome: Tour = {
  id: "welcome",
  route: "/",
  kind: "intro",
  title: "The week in one place",
  body: "Open work sits on the left. Anything late floats to the top.",
  image: "/tours/week.webp",
};`;

const card = `<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import {
    OnboardingProvider,
    localStorageStore,
    type Strings,
    type TourCardProps,
  } from "@heyramzi/ui/onboarding";
  import { Button } from "@heyramzi/ui/shadcn/button";
  import { tours } from "#lib/tours.js";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  const store = localStorageStore();
  const strings: Strings = {
    next: "Next",
    back: "Back",
    done: "Got it",
    skip: "Skip the tour",
    progress: (n, total) => \`Step \${n} of \${total}\`,
  };
</script>

{@render children()}

{#snippet card({ step, index, total, next, back, close, titleAttrs, bodyAttrs }: TourCardProps)}
  <div class="flex flex-col items-start gap-3 p-4">
    <h2 {...titleAttrs} class="font-semibold">{step.title}</h2>
    <p {...bodyAttrs} class="text-muted-foreground">{step.body}</p>
    <div class="flex gap-2">
      {#if next}
        <Button size="sm" onclick={next}>
          {index + 1 === total ? strings.done : strings.next}
        </Button>
      {/if}
      {#if back}
        <Button size="sm" variant="outline" onclick={back}>{strings.back}</Button>
      {/if}
      <Button size="sm" variant="ghost" onclick={close}>{strings.skip}</Button>
    </div>
  </div>
{/snippet}

<OnboardingProvider
  {tours}
  {store}
  {strings}
  {card}
  routeId={page.route.id}
  navigate={({ href }) => goto(href)}
/>`;

const replay = `<script lang="ts">
  import { onboarding } from "@heyramzi/ui/onboarding";
  import { Button } from "@heyramzi/ui/shadcn/button";
</script>

{#if onboarding.hasTour}
  <Button variant="outline" onclick={() => onboarding.replay()}>Show me around</Button>
{/if}`;

const french = `import type { Strings } from "@heyramzi/ui/onboarding";

export const french: Strings = {
  next: "Suivant",
  back: "Retour",
  done: "Compris",
  skip: "Quitter la visite",
  progress: (n, total) => \`Étape \${n} sur \${total}\`,
};`;

export default {
  sections: [
    {
      id: "first-tour",
      title: "Your first tour",
      body: [
        "A tour dims the page, lights one part of it and puts a short card beside it. The [tours page](/onboarding) has live ones to click through.",
        "Write your tours in one file.",
        { code: tours, lang: "typescript", title: "src/lib/tours.ts" },
        {
          list: [
            "`route` is the page's folder path under `src/routes`. Keep its brackets, like `/(app)/projects/[id]`, and the tour runs on every project.",
            "`target` is a CSS selector. A `data-tour` attribute is safer than a class, since nobody renames it by accident.",
            "`placement` puts the card on one side of the part, like `top` or `right`. The default is `bottom`.",
            "A tour takes 1 to 6 steps. `defineTours` throws an error past that, and when an id is used twice.",
          ],
        },
        "Mark the parts it points at.",
        { code: page, lang: "svelte", title: "src/routes/projects/+page.svelte" },
        "Then put the provider in the root layout, once for the whole app.",
        { code: layout, lang: "svelte", title: "src/routes/+layout.svelte" },
        "Open the page and the tour starts. It waits up to 2 seconds for the first part to show up, then skips any step whose part isn't on the page. With no part left to light, nothing starts.",
        "A page view starts one tour at most. When a route has several, the first one the person hasn't seen runs. On SvelteKit 2, import the tours from `$lib/tours`.",
      ],
    },
    {
      id: "seen",
      title: "Show it once",
      body: [
        "A store keeps the list of tours a person has seen. A tour goes on the list when they finish it or close it early.",
        {
          list: [
            "`localStorageStore()` keeps the list in the browser. The same person sees the tour again on another computer.",
            "`memoryStore()` keeps it in memory until the next reload. Use it in a test or a preview.",
            "A store of your own can keep it with the account. It has 3 methods, and the endpoint behind them is yours to write.",
          ],
        },
        { code: server, lang: "typescript", title: "src/lib/account-store.ts" },
        "If `load` fails, no tour shows until the next visit. Pass `enabled={false}` to the provider until the person signs in.",
        "When the page changes and the tour with it, set `version: 2` on the tour. Everyone sees it once more. A tour with no `version` is on 1.",
      ],
    },
    {
      id: "replay",
      title: "Let people replay it",
      body: [
        "Pressing `?` starts the page's tour again. A button helps people who don't know that.",
        { code: replay, lang: "svelte" },
        '`onboarding.hasTour` is false on a page with no tour, so the button hides there. You can start one by name with `onboarding.replay("projects")`. Turn the key off with `replayKey={false}`.',
      ],
    },
    {
      id: "pages",
      title: "Go to another page",
      body: [
        "Give a step its own `route` and Next opens that page. The card travels with it.",
        { code: pages, lang: "typescript" },
        "Add `planning` to the list in `defineTours`. The provider's `navigate` does the move, and the layout above already has it. Without `navigate`, Next hides on the last step of a page and the tour waits for the person to go there.",
        {
          list: [
            "Step 1 has to be on the tour's own route.",
            "A route with a parameter also needs an `href`, like `/projects/42`, because the tour can't guess which project to open.",
            "The browser's Back button and a reload both keep the person's place.",
            "Leaving for a page outside the tour ends it. It isn't marked as seen, so it starts again next time.",
          ],
        },
      ],
    },
    {
      id: "try-it",
      title: "Let people try it",
      body: [
        "A step can hand over the real button or field, so people learn by using it. There are 2 settings for that.",
        { code: waiting, lang: "typescript" },
        {
          list: [
            '`advanceOn: "click"` hides Next and waits for a click on the lit part. The next step can point at something that click opens. It has 3 seconds to show up.',
            "`interact: true` is for a part people type in or play with. The card keeps its Next button.",
          ],
        },
        "Both draw a moving border round the part, so it's clear the part itself is the button. When a click opens a menu or a dialog, make that the next step's target. It would sit under the dim otherwise.",
      ],
    },
    {
      id: "pictures",
      title: "Pictures and a welcome card",
      body: [
        "Any step takes an `image`, which sits above the title. Put the file in `static` and write its path from there. The card crops it to 16:9.",
        "A tour can also be a single card in the middle of the page, with nothing lit. That's an `intro`.",
        { code: intro, lang: "typescript" },
        "Without an image, the title sits on a dark panel with a light across it. The image has no text for a screen reader, so say what matters in `body`.",
      ],
    },
    {
      id: "card",
      title: "Draw your own card",
      body: [
        "Pass a `card` snippet to draw what's inside the card. The kit keeps the frame, the light, the focus and the keys.",
        { code: card, lang: "svelte", title: "src/routes/+layout.svelte" },
        {
          list: [
            "You have to spread `titleAttrs` on the title and `bodyAttrs` on the text. Without them a screen reader has no name for the card.",
            "`next` and `back` are null when their button should hide, so check them first.",
            "On the last step `next` closes the tour.",
          ],
        },
      ],
    },
    {
      id: "keys",
      title: "Keys, phones and motion",
      body: [
        {
          keys: [
            { keys: ["ArrowRight"], does: "Goes to the next step. It doesn't close the last one." },
            { keys: ["ArrowLeft"], does: "Goes back a step." },
            { keys: ["Tab", "Shift+Tab"], does: "Moves between the card and the lit part." },
            { keys: ["Esc"], does: "Closes the tour and counts it as seen." },
            { keys: ["?"], does: "Starts the page's tour again." },
          ],
        },
        "While someone types in a field, the arrows and `?` go to the field.",
        "Under 640px the card sits at the bottom of the screen, and the page scrolls so the lit part stays above it.",
        "With reduced motion, the light and the card jump to the next step and the moving border holds still. Only the fades stay.",
      ],
    },
    {
      id: "translate",
      title: "Translate a tour",
      body: [
        "The kit writes no words itself. The buttons come from `strings`, and the type lists all 5.",
        { code: french, lang: "typescript", title: "src/lib/tour-words.ts" },
        "Pass it to the provider as `strings={french}`. For the cards, write one list of tours per language. Keep the same ids in each, so a person who changes language doesn't see the tour twice.",
      ],
    },
  ],
} satisfies Guide;
