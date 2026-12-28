<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Badge } from "@heyramzi/ui/shadcn/badge";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Badge>> = $props();
</script>

<Badge {...props}>In review</Badge>
