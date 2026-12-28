<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { StarRatingInput } from "@heyramzi/ui/components/star-rating-input";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof StarRatingInput>> = $props();
</script>

<StarRatingInput ariaLabel="Your rating" {...props} />
