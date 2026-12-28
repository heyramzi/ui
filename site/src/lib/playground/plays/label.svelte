<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Label>> = $props();
</script>

<Label {...props}>Client name</Label>
