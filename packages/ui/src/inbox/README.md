# @heyramzi/ui/inbox

One threaded inbox. Entries from any source (a comment, a status change, an assignment, a mention, an agent reply, an agent's ask) group into one thread per subject, and the screen shows the thread list on the left and the selected thread on the right. The inbox never fetches. Everything leaves through callbacks.

```svelte
<script lang="ts">
  import { ThreadInbox, type InboxEntry } from "@heyramzi/ui/inbox";

  let entries = $state<InboxEntry[]>([]);
</script>

<ThreadInbox
  {entries}
  unreadFirst
  onRead={(thread, read) => mark(thread.key, read)}
  onSnooze={({ thread, until }) => snooze(thread.key, until)}
  onDecide={(verdict, thread) => decide(verdict)}
/>
```

- **Grouping.** `threadsOf(entries, { unreadFirst })` keys on `subject.type` plus `subject.id`, sorts threads by their newest entry and entries oldest first. An entry with no subject id is dropped. A malformed timestamp sorts last. Each thread carries `unread`, `latestAt` and `pending`.
- **Needs you and For info.** A `proposal` entry whose `proposal` (an `InboxItem`) is still open pins to the top of its thread, drawn with `InboxCard`. The rail has two tabs and opens on Needs you: the threads holding a proposal only this person can decide. Every other thread is For info. The host sets `needsYou: false` on a proposal anyone could settle (an agent's suggested task, say): its card still pins and takes a verdict, its line reads "proposed this", and its thread sits under For info with no chip. Verdicts come out of `onDecide`.
- **Filters.** By subject type and by actor name, inside the open tab. `filterThreads` runs them, and the tab (`view`), without the component.
- **Keys.** `j` and `k` move, `u` marks the thread read (or unread when nothing is unread) and Alt+U marks everything read, `h` opens the snooze row (`1`, `2`, `3` pick a time) or brings a snoozed thread back, Shift+S unfollows, Backspace clears the thread and Shift+Backspace clears every read one, and `a`, `d`, `s`, `e` act on the pinned proposal. These are Linear's keys. A key does nothing while focus is in an input, a textarea, a select or an editable element, or while Cmd or Ctrl is held. `inboxKeyOf(event)` is the same check.
- **Clear.** `onClear(thread)` takes a thread out of the inbox and opens the next one. `onClearRead(threads)` gets every thread with nothing unread. A thread holding a pending proposal is never cleared. The host decides what cleared means (Linear archives, so it can be undone) and stops passing the entries. The buttons and the hint show only when the callback is passed.
- **Snooze.** `onSnooze({ thread, until })` gets a `Date`: 3 hours on, tomorrow 9:00 or next Monday 9:00 (`snoozeChoices(now)`). The host decides what snoozed means and stops passing the entries. With `onShowSnoozed` the filter offers "Show snoozed": the host sets `showSnoozed`, passes the snoozed entries with `subject.snoozedUntil`, and `onUnsnooze(thread)` brings one back.
- **The open thread.** It stays open when a message moves another thread to the top. When it leaves (cleared, snoozed, answered), the one below takes its place and focus follows, so the keys keep working. An entry that arrives for another thread is read out to a screen reader.
- **Read.** `onRead(thread, read)` is true when the thread had unread entries, so the host marks them all read. `onReadAll()` marks every thread read.
- **Unfollow.** `onUnfollow(thread)` shows on a thread whose `subject.followed` is set. The host stops new notifications for it.
- **Words.** `labels` is a partial of `InboxLabels`. Status and assignment lines have `{from}`, `{to}` and `{assignee}` slots. `typeLabels` names the subject types. The `avatar` and `status` snippets let the app draw its own portrait and status badge. Below the pinned card the thread draws through `@heyramzi/ui/thread`: comments as comments, status moves and assignments as event lines. `threadLabels` gives that thread its words, and the `attachments` snippet draws under a comment.