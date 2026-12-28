<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Switch } from "@heyramzi/ui/shadcn/switch";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Switch>> = $props();
</script>

<Switch aria-label="Send reminders" {...props} />
