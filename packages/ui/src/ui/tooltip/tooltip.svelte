<script lang="ts">
	import type { Tooltip as TooltipPrimitive } from "bits-ui";
	import { Tooltip as RawTooltip } from "#src/shadcn/tooltip/index.js";
	import { hasTooltipProvider } from "#src/ui/tooltip/context.js";
	import TooltipProvider from "#src/ui/tooltip/tooltip-provider.svelte";

	let { open = $bindable(false), ...restProps }: TooltipPrimitive.RootProps = $props();

	// Mount a provider only when nothing above has. A nested one shadows the outer
	// scope, which is how a group of tooltips loses its shared skip window.
	const standalone = !hasTooltipProvider();
</script>

{#if standalone}
	<TooltipProvider>
		<RawTooltip bind:open {...restProps} />
	</TooltipProvider>
{:else}
	<RawTooltip bind:open {...restProps} />
{/if}
