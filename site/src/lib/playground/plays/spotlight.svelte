<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Spotlight } from "@heyramzi/ui/effects/spotlight";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Spotlight>> = $props();
</script>

<div class="relative h-72 w-full overflow-hidden rounded-xl bg-[#050505]">
	<Spotlight {...props} />
</div>
