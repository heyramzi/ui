<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Separator } from "@heyramzi/ui/shadcn/separator";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Separator>> = $props();
</script>

<div class="flex h-24 w-full max-w-80 items-center justify-center">
	<Separator {...props} />
</div>
