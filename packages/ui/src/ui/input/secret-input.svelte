<script lang="ts">
	import type { ComponentProps } from "svelte";
	import type { HTMLInputAttributes } from "svelte/elements";
	import { Lock, LockOpen } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import Input, { type InputSize } from "#src/ui/input/input.svelte";

	type Props = Omit<HTMLInputAttributes, "type" | "value" | "class" | "files" | "size"> & {
		variant?: "lock" | "obfuscate";
		value?: string;
		class?: string;
		/** `sm` is 28px; `default` is 32px. */
		size?: InputSize;
		/** The reveal button's name while the value is hidden, in the app's language. */
		revealLabel?: string;
		/** The same button's name while the value shows. */
		hideLabel?: string;
		/** The name of the `obfuscate` box. */
		maskedLabel?: string;
	};

	let {
		variant = "lock",
		value = $bindable(""),
		class: className,
		size = "default",
		revealLabel = "Reveal value",
		hideLabel = "Hide value",
		maskedLabel = "Encrypted value",
		...rest
	}: Props = $props();

	let revealed = $state(false);

	let masked = $derived.by(() => {
		if (!value) return "";
		if (value.length <= 8) return "•".repeat(value.length);
		return `${value.slice(0, 4)}${"•".repeat(Math.max(4, value.length - 8))}${value.slice(-4)}`;
	});
</script>

{#if variant === "obfuscate"}
	<!-- A read-only field's look. It's text, not a field, so its name is read out as text too. -->
	<div
		data-slot="secret-value"
		class={cn(
			"flex h-(--control-height) w-full items-center gap-2 rounded-lg border border-border bg-foreground/4 px-2.5 py-1 font-mono text-sm text-muted-foreground",
			size === "sm" && "h-7 px-2 text-xs any-pointer-coarse:h-10",
			className,
		)}
	>
		<Lock aria-hidden="true" class="size-3.5 shrink-0" />
		<span class="sr-only">{maskedLabel}</span>
		<span aria-hidden="true" class="truncate">{masked || "••••••••"}</span>
	</div>
{:else}
	<div class="relative">
		<Input
			type={revealed ? "text" : "password"}
			bind:value
			{size}
			class={cn("pr-9 any-pointer-coarse:pr-11", className)}
			{...rest as Omit<ComponentProps<typeof Input>, "type" | "files">}
		/>
		<!-- 4px in from the field on 3 sides, so its corner is the field's less the gap. -->
		<button
			type="button"
			aria-label={revealed ? hideLabel : revealLabel}
			class={cn(
				"absolute inset-y-1 right-1 grid w-6 place-items-center rounded-sm text-muted-foreground transition-[color,background-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)] after:absolute after:-inset-1 hover:bg-foreground/6 hover:text-foreground motion-reduce:transition-none any-pointer-coarse:w-9",
				size === "sm" && "inset-y-0.5 right-0.5",
			)}
			onclick={() => (revealed = !revealed)}
		>
			{#if revealed}
				<LockOpen aria-hidden="true" class="size-4" />
			{:else}
				<Lock aria-hidden="true" class="size-4" />
			{/if}
		</button>
	</div>
{/if}
