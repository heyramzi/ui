<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import { DropdownMenu } from "bits-ui";
	import { Check } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		checked: boolean;
		onclick: () => void;
		variant?: "checkbox" | "radio";
		children: Snippet;
	}

	// =========================
	// PROPS
	// =========================
	let { checked, onclick, variant = "checkbox", children }: Props = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- WHY both variants are checkbox items: a radio item needs a group value, and `checked` with
     `onclick` is the whole interface callers have. The setter hands the toggle to `onclick`, so
     the caller's state stays the only truth. -->
<DropdownMenu.CheckboxItem
	bind:checked={() => checked, () => onclick()}
	closeOnSelect={false}
	data-slot="dropdown-menu-checkbox-item"
	class="flex min-h-8 items-center gap-2 rounded-lg px-2 text-sm outline-hidden select-none transition-colors duration-quick ease-smooth-out hover:bg-foreground/6 data-highlighted:bg-foreground/6 motion-reduce:transition-none any-pointer-coarse:min-h-11"
>
	{#if variant === "radio"}
		<!-- Radio's look, drawn, for the same reason as the checkbox below. -->
		<span
			aria-hidden="true"
			class={cn(
				"grid size-4 shrink-0 place-items-center rounded-full border transition-[background-color,border-color] duration-quick ease-smooth-out",
				checked ? "border-primary bg-primary" : "border-input shadow-field dark:bg-input/30",
			)}
		>
			{#if checked}
				<!-- A border, because high contrast mode drops a fill. -->
				<span class="size-1.5 rounded-full border-3 border-primary-foreground"></span>
			{/if}
		</span>
	{:else}
		<!-- Checkbox's look, drawn: a real one would put a button inside a button. -->
		<span
			aria-hidden="true"
			class={cn(
				"flex size-4 shrink-0 items-center justify-center rounded-sm border transition-[background-color,border-color] duration-quick ease-smooth-out",
				checked
					? "border-primary bg-primary text-primary-foreground"
					: "border-input shadow-field dark:bg-input/30",
			)}
		>
			{#if checked}
				<Check aria-hidden="true" size={14} />
			{/if}
		</span>
	{/if}
	{@render children()}
</DropdownMenu.CheckboxItem>
