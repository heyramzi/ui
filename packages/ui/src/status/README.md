# @heyramzi/ui/status

Status badge, dot and icon from one map. `defineStatuses` builds the map, and the three parts read it, so a status looks the same everywhere. They used to live in `@heyramzi/ui/work`, which still re-exports every name.

```svelte
<script lang="ts">
  import { StatusBadge, defineStatuses } from "@heyramzi/ui/status";

  const statuses = defineStatuses({
    draft: { label: "Draft", tone: "neutral", variant: "open" },
    sent: { label: "Sent", tone: "info", variant: "completed" },
  });
</script>

<StatusBadge {statuses} status="sent" />
```

A part never moves when it arrives, so a list or a menu opens still. When its status changes under it, the new shape draws in and the colour and the word fade over. `animate={false}` on `StatusDot` or `StatusIcon` stops that too.

Exports: `StatusBadge`, `StatusPill` (the tinted pill StatusBadge draws, for an organism that has its own icon and label), `StatusDot`, `StatusIcon`, `defineStatuses` and the types `StatusDef`, `StatusDotVariant`, `StatusId`, `StatusMap`, `Statuses`. The old subpaths `tasks/status`, `tasks/status-dot` and `tasks/statuses` resolve to the same files.
