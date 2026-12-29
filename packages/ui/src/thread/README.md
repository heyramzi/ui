# @heyramzi/ui/thread

One comment thread for any subject: a task, a project, a doc or a diagram. The thread owns the layout and the draft state. It never fetches. You pass comments and callbacks, and it hands back what the person did.

```svelte
<script lang="ts">
  import { Thread, type ThreadComment, type ThreadPost } from "@heyramzi/ui/thread";

  let comments = $state<ThreadComment[]>([]);

  async function onPost({ body, parentId }: ThreadPost) {
    const saved = await save(body, parentId);
    if (!saved) return false; // keeps the draft and says it failed
    comments = [...comments, saved];
  }
</script>

<Thread {comments} {onPost} {onEdit} {onDelete} {onResolve} canEdit={(c) => c.author.name === me} />
```

- **Replies.** `parentId` points at the comment answered. A reply to a reply sits under the same root, a reply whose parent is gone becomes a root, and `buildThread(comments)` gives you the same grouping without the component.
- **Authors.** `author.kind` is `user` or `agent`. An agent shows an "AI" chip. The `avatar` snippet replaces the face for both kinds, so an app passes its cast portrait there.
- **Rich bodies.** A comment with `content` (Tiptap JSON) draws through `@heyramzi/ui/editor`'s renderer. `body` stays the plain-text fallback. A rich comment has no edit button, because the thread edits text only.
- **Resolve.** Pass `onResolve` and each root gets a check. Resolved roots fold away behind a "Show N resolved" button.
- **Anchor.** `anchor` carries `{ nodeId, dx, dy, x, y }` for a canvas pin. A pinned comment shows a chip, and `onAnchor` fires on a click so the canvas can move to the node. `anchorChip` replaces the chip.
- **Attachments.** The `attachments` snippet draws under a comment's body.
- **Events.** `events` takes `ThreadEvent`s (a whole sentence, a time, an optional Phosphor icon) and draws each as one `Trace` line between the conversations, in time order. `whenEvent(event)` formats its time. `interleave(nodes, events)` gives the same order without the component.
- **Footer.** `footer` draws above the composer, such as an agent's question waiting on an answer. `onPost` decides where a root post goes.
- **Heading.** `heading={false}` keeps the title for screen readers only, for a thread its tab already names.
- **Long bodies.** A body over 6 lines folds behind `showMore` and `showLess`. An http address in a plain body is a link.
- **Failures.** `onPost` and `onEdit` keep the words and show `labels.failed` when they return `false` or throw. Say why in your own toast.
- **News.** A comment that arrives after the thread opened is read out to a screen reader. Set `loading` while the first ones are on their way, so they stay quiet.
- **Labels.** Every string comes from `labels`, a partial of `ThreadLabels`. `showResolved` holds a `{count}` slot. `when(comment)` formats the time.

```ts
const fr = { title: "Activité", send: "Commenter", showResolved: "Afficher {count} résolu" };
```
