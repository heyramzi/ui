<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Kbd>> = $props();
</script>

<Kbd {...props}>K</Kbd>
