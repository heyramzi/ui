# @heyramzi/video-review

This package was `@heyramzi/review` up to 1.2.5. Only the name changed.

A page where a person reviews a video edit. They read the transcript, pick between options for each
insert, choose the music, watch the cut and leave notes that an agent answers.

It comes in two halves. The page is one JavaScript file and one stylesheet, and it runs in any host
because Svelte is compiled in. The server half is a plain Node request handler. Your tool supplies
the data through one adapter, so it never writes a route.

Editor OS uses it as its review page.

## Installation

```bash
pnpm add @heyramzi/video-review
```

## Usage

### 1. Write the adapter

The adapter turns your video's files into a `ReviewModel`, and applies what the person did.

```js
import { ReviewError } from "@heyramzi/video-review/server";

/** @type {import("@heyramzi/video-review/types").ReviewAdapter} */
export const adapter = {
  async load(id) {
    if (id !== "demo") throw new ReviewError("No such video.");
    return {
      id,
      title: "Demo video",
      route: "On this computer",
      status: { tone: "accent", text: "Reviewing the transcript" },
      groups: [{ id: "edit", label: "Edit" }],
      passes: [
        { id: "read", label: "Transcript", group: "edit", state: "review", view: "transcript" },
      ],
      kinds: [],
      paragraphs: [
        { at: "0:00", lines: [{ at: "0:00", seconds: 0, text: "Hello and welcome." }] },
      ],
      beats: [],
      notes: [],
      session: "offline",
    };
  },
  // Save the action here. The handler has already checked its shape.
  async act(id, action) {
    console.log(id, action);
    return { ok: true };
  },
  // The file on disk behind a media URL, or null to refuse it.
  media: () => null,
  // Call `changed` when the video's files change. Return the unsubscribe.
  watch: (id, changed) => () => {},
};
```

`library(id)` is optional. It returns the shelves that the note box offers when someone types `@`.

### 2. Serve it

```js
import { createServer } from "node:http";
import { createReviewHandler } from "@heyramzi/video-review/server";
import { adapter } from "./adapter.js";

const review = createReviewHandler(adapter, { base: "/review" });

createServer((request, response) => {
  // False means the path isn't the review's, so your own routes go here.
  if (review(request, response)) return;
  response.writeHead(404).end();
}).listen(3000);
```

The handler answers these paths under `base`:

| Route | What it does |
| --- | --- |
| `GET /:id/state` | returns the model |
| `GET /:id/events` | streams a new model each time `watch` reports a change |
| `GET /:id/media?file=` | serves a file the adapter allows, with range requests |
| `GET /:id/library` | returns the shelves |
| `POST /:id/act` | applies one action |

It only answers `localhost`, `127.0.0.1` and `[::1]` until you set `allowedHosts`, and it refuses
writes from another origin until you list that origin in `allowedOrigins`. It has no sign-in, so put
your own in front of it before you serve it on a network.

### 3. Mount the page

```js
import { mountReview } from "@heyramzi/video-review";
import "@heyramzi/video-review/review.css";

const page = mountReview(document.querySelector("#review"), {
  base: "/review",
  id: "demo",
  backHref: "/",
});

// Later, to take it down:
page.destroy();
```

The page fills its target, so give the target a height. With no bundler, serve `dist/review.js` and
`dist/review.css` as static files and import the first from a `<script type="module">`.

## Theming

Every colour, radius and font is a CSS variable in `tokens.css`. The defaults carry no specificity,
so setting a name on `:root` is enough:

```css
:root {
  --accent: oklch(0.7 0.17 150);
  --radius: 6px;
}
```

## Exports

| Path | What's in it |
| --- | --- |
| `@heyramzi/video-review` | `mountReview`, and the parts that mount alone: `mountLayoutLibrary`, `mountSoundLibrary`, `mountStartChoice`, `mountLabs` |
| `@heyramzi/video-review/review.css` | the page's stylesheet |
| `@heyramzi/video-review/tokens.css` | the theme variables alone |
| `@heyramzi/video-review/server` | `createReviewHandler`, `ReviewError`, and the note, range-request and brand helpers |
| `@heyramzi/video-review/types` | the contract: `ReviewModel`, `ReviewAction`, `ReviewAdapter` |
| `@heyramzi/video-review/figure`, `/placeholder` | the drawings behind the layout diagrams, for a renderer that has to match them |

## Development

```bash
pnpm --filter @heyramzi/video-review dev      # the page on fixture videos, port 3321
pnpm --filter @heyramzi/video-review test
pnpm --filter @heyramzi/video-review check
```

## License

[MIT](https://github.com/heyramzi/ui/blob/main/LICENSE)
