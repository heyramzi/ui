<script lang="ts">
	import type { ComponentProps } from "svelte";
	import type { HTMLInputAttributes } from "svelte/elements";
	import { Lock, LockOpen } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import Input from "#src/ui/input/input.svelte";

	type Props = Omit<HTMLInputAttributes, "type" | "value" | "class" | "files" | "size"> & {
		value?: string;
		class?: string;
		/** The reveal button's name while the value is hidden, in the app's language. */
		revealLabel?: string;
		/** The same button's name while the value shows. */
		hideLabel?: string;
	};

	let {
		value = $bindable(""),
		class: className,
		revealLabel = "Reveal value",
		hideLabel = "Hide value",
		...rest
	}: Props = $props();

	let revealed = $state(false);

	const glyph = (shown: boolean) => [
		"col-start-1 row-start-1 size-4 transition-[opacity,scale] duration-fast ease-smooth-out motion-reduce:transition-opacity",
		shown ? "scale-100 opacity-100" : "scale-50 opacity-0 motion-reduce:scale-100",
	];
</script>

<div class="relative">
	<Input
		type={revealed ? "text" : "password"}
		bind:value
		class={cn("pr-9 any-pointer-coarse:pr-11", className)}
		{...rest as Omit<ComponentProps<typeof Input>, "type" | "files">}
	/>
	<!-- 4px in from the field on 3 sides, so its corner is the field's less the gap. -->
	<button
		type="button"
		aria-label={revealed ? hideLabel : revealLabel}
		class="absolute inset-y-1 right-1 grid w-6 place-items-center rounded-sm text-muted-foreground transition-[color,background-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)] after:absolute after:-inset-1 hover:bg-foreground/6 hover:text-foreground motion-reduce:transition-none any-pointer-coarse:w-9"
		onclick={() => (revealed = !revealed)}
	>
		<!-- One slot, two glyphs, per the icon-swap in CopyButton. Reduced motion keeps the fade. -->
		<LockOpen aria-hidden="true" class={glyph(revealed)} />
		<Lock aria-hidden="true" class={glyph(!revealed)} />
	</button>
</div>
