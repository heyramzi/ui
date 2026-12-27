<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { ConfirmationKind } from "#src/ai/confirmation/confirmation-context.svelte.js";

	export interface ConfirmationStateProps {
		/** The state whose content this shows. */
		when: Exclude<ConfirmationKind, "idle">;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import type { TransitionConfig } from "svelte/transition";
	import { getConfirmationContext } from "#src/ai/confirmation/confirmation-context.svelte.js";

	let { when, children }: ConfirmationStateProps = $props();

	const ctx = getConfirmationContext();

	// A local `in:` runs on a swap and skips the first state, which arrives with the card.
	function arrive(state: HTMLElement): TransitionConfig {
		state.classList.add("t-enter");
		return { duration: 0 };
	}
</script>

{#if ctx.kind === when}
	<!-- WHY: the wrapper mirrors the parent section's stack so the state swap can
       animate as one block without changing the children's layout. -->
	<div in:arrive class="flex flex-col gap-2">
		{@render children?.()}
	</div>
{/if}
