<script lang="ts">
	import { ArrowCounterClockwise } from "phosphor-svelte";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import * as Select from "@heyramzi/ui/shadcn/select";
	import { Slider } from "@heyramzi/ui/shadcn/slider";
	import { Switch } from "@heyramzi/ui/shadcn/switch";
	import * as ToggleGroup from "@heyramzi/ui/shadcn/toggle-group";
	import type { Control, ControlValue } from "#lib/playground/controls.js";
	import { fitsInline, sayOption } from "#lib/playground/groups.js";
	import type { Playground } from "#lib/playground/playground.svelte.js";
	import { startOf } from "#lib/playground/values.js";

	// One prop: its name on the left, a reset once it moved, and the kit's own control on the right.
	let { playground, control }: { playground: Playground; control: Control } = $props();

	const id = $props.id();
	const value = $derived(playground.valueOf(control));
	const changed = $derived(playground.changed.includes(control.name));
	const set = (next: ControlValue) => playground.set(control.name, next);
	const reset = () => playground.reset(control.name);

	const step = $derived(control.kind === "number" ? control.step : 1);

	/** The slider rounds a start that sits between two steps as it mounts. Only a real move counts. */
	function slide(next: number) {
		if (typeof value === "number" && Math.abs(next - value) < step * 0.999) return;
		set(next);
	}

	// ========================= CHOICES
	// Keyed by place, since a value can be a number. "auto" leaves it to the part.

	const AUTO = "auto";
	const choices = $derived.by(() => {
		if (control.kind !== "choice") return [];
		const own = control.options.map((option, i) => ({
			value: String(i),
			label: sayOption(control, option),
		}));
		return startOf(control) === undefined ? [{ value: AUTO, label: control.auto }, ...own] : own;
	});
	const chosen = $derived.by(() => {
		if (control.kind !== "choice" || value === undefined) return AUTO;
		return String(control.options.findIndex((option) => option.value === value));
	});
	function choose(key: string) {
		if (control.kind !== "choice") return;
		const option = control.options[Number(key)];
		if (option) set(option.value);
		else if (key === AUTO) reset();
	}

	// ========================= TYPED VALUES

	/** What's being typed, until Enter or leaving the field settles it. */
	let draft = $state<string>();
	const written = $derived.by(() => {
		if (value === undefined) return "";
		if (control.kind !== "color") return String(value);
		return control.options.find((option) => option.value === value)?.label ?? String(value);
	});
	function settle() {
		const typed = draft?.trim();
		draft = undefined;
		if (typed === undefined) return;
		if (!typed) return reset();
		if (control.kind === "number") return set(Number(typed));
		if (control.kind !== "color") return;
		const named = control.options.find((option) => option.label === typed.toLowerCase());
		set(named?.value ?? (typed.startsWith("#") ? typed : `#${typed}`));
	}
	function onkeydown(event: KeyboardEvent) {
		if (event.key === "Enter") return settle();
		if (control.kind !== "number") return;
		const by = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
		if (!by) return;
		event.preventDefault();
		settle();
		const from = playground.valueOf(control);
		const next = (typeof from === "number" ? from : control.min) + by * control.step;
		set(Math.max(control.min, Math.min(control.max, next)));
	}

	// ========================= COLOUR

	const segmented = $derived(control.kind === "choice" && fitsInline(choices.map((c) => c.label)));
	const swatches = $derived.by(() => {
		if (control.kind !== "color") return [];
		const known = control.options.some((option) => option.value === value);
		return known || value === undefined
			? control.options
			: [...control.options, { value, label: String(value) }];
	});
</script>

<div class="relative break-inside-avoid">
	<div class="flex min-h-9 items-center gap-3 any-pointer-coarse:min-h-12">
		<div class="flex min-w-0 flex-1 items-center gap-1">
			<label
				for={segmented ? undefined : id}
				id="{id}-label"
				title={control.description}
				class="py-1 text-(length:--text-control) leading-tight text-pretty"
			>
				{control.label}
			</label>
			{#if changed}
				<Button
					variant="ghost"
					size="sm"
					icon
					class="size-6 text-muted-foreground transition-opacity duration-quick ease-smooth-out any-pointer-coarse:size-8 starting:opacity-0"
					aria-label="Reset {control.label.toLowerCase()}"
					title="Reset"
					onclick={reset}
				>
					<ArrowCounterClockwise aria-hidden="true" class="size-3" weight="bold" />
				</Button>
			{/if}
		</div>

		<div class="flex w-42 shrink-0 items-center justify-end gap-3">
			{#if control.kind === "switch"}
				<Switch {id} bind:checked={() => value === true, set} />
			{:else if segmented}
				<SegmentedFilter
					options={choices}
					value={chosen}
					onValueChange={choose}
					ariaLabel={control.label}
					class="w-full"
				/>
			{:else if control.kind === "choice"}
				<Select.Root type="single" items={choices} bind:value={() => chosen, choose}>
					<Select.Trigger {id} size="sm" class="w-full" aria-labelledby="{id}-label {id}">
						{choices.find((one) => one.value === chosen)?.label}
					</Select.Trigger>
					<Select.Content align="end">
						{#each choices as one (one.value)}
							<Select.Item value={one.value} label={one.label} />
						{/each}
					</Select.Content>
				</Select.Root>
			{:else if control.kind === "number"}
				<Slider
					type="single"
					min={control.min}
					max={control.max}
					step={control.step}
					bind:value={() => (typeof value === "number" ? value : control.min), slide}
					thumbLabel={control.label}
					valueText={value === undefined ? "Auto" : undefined}
					class={["min-w-0 flex-1", value === undefined && "text-muted-foreground/60"]}
				/>
				<Input
					{id}
					size="sm"
					inputmode="decimal"
					autocomplete="off"
					placeholder="Auto"
					bind:value={() => draft ?? written, (typed) => (draft = typed)}
					onblur={settle}
					{onkeydown}
					class="w-14 shrink-0 text-right tabular-nums any-pointer-coarse:w-16"
				/>
			{:else if control.kind === "color"}
				<Input
					{id}
					size="sm"
					autocomplete="off"
					spellcheck={false}
					placeholder="Auto"
					bind:value={() => draft ?? written, (typed) => (draft = typed)}
					onblur={settle}
					{onkeydown}
				/>
			{:else}
				<Input
					{id}
					size="sm"
					autocomplete="off"
					placeholder="None"
					bind:value={() => written, (typed) => set(String(typed ?? ""))}
				/>
			{/if}
		</div>
	</div>

	{#if control.kind === "color"}
		<ToggleGroup.Root
			type="single"
			size="sm"
			spacing={0}
			aria-label="{control.label} tokens"
			class="-mx-1 flex w-auto flex-wrap pb-2"
			bind:value={
				() => (value === undefined ? "" : String(value)),
				(next) => (next ? set(next) : startOf(control) === undefined && reset())
			}
		>
			{#each swatches as option (option.value)}
				<ToggleGroup.Item
					value={String(option.value)}
					aria-label={option.label}
					title={option.label}
					class="group/swatch size-6 min-w-6 rounded-full! px-0 any-pointer-coarse:size-10 any-pointer-coarse:min-w-10 any-pointer-coarse:px-0"
				>
					<span
						class="size-4 rounded-full outline-1 -outline-offset-1 outline-black/10 group-data-[state=on]/swatch:ring-2 group-data-[state=on]/swatch:ring-foreground group-data-[state=on]/swatch:ring-offset-2 group-data-[state=on]/swatch:ring-offset-card any-pointer-coarse:size-6 dark:outline-white/10"
						style:background={String(option.value)}
					></span>
				</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
	{/if}
</div>
