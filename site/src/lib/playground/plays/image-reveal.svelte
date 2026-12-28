<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ImageReveal } from "@heyramzi/ui/effects/image-reveal";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof ImageReveal>, "src" | "alt"> = $props();
</script>

<ImageReveal
	src="/demos/office.webp"
	alt="Pink chairs around a meeting table"
	class="aspect-video w-full max-w-lg rounded-xl"
	{...props}
/>
