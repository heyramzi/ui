<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Toggle } from "@heyramzi/ui/shadcn/toggle";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Toggle>> = $props();
</script>

<Toggle {...props}>Bold</Toggle>
