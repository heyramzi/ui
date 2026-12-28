<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ImageComparison } from "@heyramzi/ui/effects/image-comparison";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof ImageComparison>, "before" | "after"> = $props();
</script>

<ImageComparison
	class="aspect-3/2 w-full max-w-lg rounded-xl"
	before={{ src: "/demos/desk-before.webp", alt: "The desk in black and white" }}
	after={{ src: "/demos/desk.webp", alt: "The same desk in colour" }}
	{...props}
/>
