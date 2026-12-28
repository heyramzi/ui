<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Progress } from "@heyramzi/ui/shadcn/progress";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Progress>> = $props();
</script>

<Progress aria-label="Import" class="max-w-80" {...props} />
