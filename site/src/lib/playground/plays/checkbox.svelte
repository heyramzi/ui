<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Checkbox } from "@heyramzi/ui/shadcn/checkbox";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Checkbox>> = $props();
</script>

<Checkbox aria-label="Send me a copy" {...props} />
