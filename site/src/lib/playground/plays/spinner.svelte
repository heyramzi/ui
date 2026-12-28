<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Spinner>> = $props();
</script>

<Spinner {...props} />
