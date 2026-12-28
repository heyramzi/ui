<script lang="ts">
	import type { Playground } from "#lib/playground/playground.svelte.js";

	// Plain inputs on purpose: the workbench and the docs page each draw their own.
	let { playground }: { playground: Playground } = $props();

	const uid = $props.id();
</script>

<div class="flex flex-col gap-2 text-sm">
	{#each playground.controls as control (control.name)}
		{const id = $derived(`${uid}-${control.name}`)}
		{const value = $derived(playground.valueOf(control))}
		<div class="flex items-center gap-2" title={control.description}>
			<label for={id} class="w-36 shrink-0">{control.label}</label>
			{#if control.kind === "switch"}
				<input
					{id}
					type="checkbox"
					checked={value === true}
					onchange={(event) => playground.set(control.name, event.currentTarget.checked)}
				/>
			{:else if control.kind === "number"}
				<input
					{id}
					type="range"
					class="min-w-0 flex-1"
					min={control.min}
					max={control.max}
					step={control.step}
					value={value ?? control.min}
					oninput={(event) => playground.set(control.name, event.currentTarget.valueAsNumber)}
				/>
				<output for={id} class="w-12 text-right tabular-nums">{value ?? "auto"}</output>
			{:else if control.kind === "text"}
				<input
					{id}
					type="text"
					class="min-w-0 flex-1 border border-border px-1"
					value={value ?? ""}
					oninput={(event) => playground.set(control.name, event.currentTarget.value)}
				/>
			{:else}
				<select
					{id}
					class="min-w-0 flex-1 border border-border"
					value={value === undefined ? "" : String(value)}
					onchange={(event) => {
						const picked = event.currentTarget.selectedIndex - (value === undefined ? 1 : 0);
						const option = control.options[picked];
						if (option) playground.set(control.name, option.value);
					}}
				>
					{#if value === undefined}<option value="">auto</option>{/if}
					{#each control.options as option (option.value)}
						<option value={String(option.value)}>{option.label}</option>
					{/each}
				</select>
			{/if}
		</div>
	{/each}
	<div class="flex gap-2">
		{#if playground.sample}
			<button type="button" class="underline" onclick={playground.newData}>New data</button>
		{/if}
		<button
			type="button"
			class="underline disabled:opacity-50"
			disabled={!playground.changed.length}
			onclick={() => playground.reset()}
		>
			Reset
		</button>
	</div>
	{#if playground.inCode.length}
		<p>Set in code: {playground.inCode.map((prop) => prop.name).join(", ")}</p>
	{/if}
</div>
