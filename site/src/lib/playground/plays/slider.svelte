<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Slider } from "@heyramzi/ui/shadcn/slider";
	import type { PlayProps } from "#lib/playground/play.js";

	type SingleSlider = Extract<ComponentProps<typeof Slider>, { type: "single" }>;
	let { props }: PlayProps<SingleSlider, "type"> = $props();
</script>

<Slider type="single" class="max-w-80" {...props} />
