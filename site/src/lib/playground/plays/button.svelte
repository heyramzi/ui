<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Button>> = $props();
</script>

<Button {...props}>Save</Button>
