<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ShaderGradient } from "@heyramzi/ui/effects/shader-gradient";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof ShaderGradient>> = $props();
</script>

<div class="h-72 w-full max-w-xl overflow-hidden rounded-xl">
	<ShaderGradient class="size-full" {...props} />
</div>
