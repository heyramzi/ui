<script lang="ts">
	// The shape of a motion's curve, drawn in a 24px box: time runs right, progress runs up.
	let { easing }: { easing: string | null } = $props();

	/** The CSS keywords, by what follows `ease-`. */
	const NAMED: Record<string, number[]> = {
		ease: [0.25, 0.1, 0.25, 1],
		in: [0.42, 0, 1, 1],
		out: [0, 0, 0.58, 1],
		"in-out": [0.42, 0, 0.58, 1],
	};
	const at = (x: number, y: number) => `${3 + 18 * x} ${21 - 18 * y}`;

	const path = $derived.by(() => {
		if (!easing) return null;
		const [x1, y1, x2, y2] =
			NAMED[easing.replace("ease-", "")] ??
			easing
				.match(/^cubic-bezier\((.+)\)$/)?.[1]
				.split(",")
				.map(Number) ??
			[];
		if (y2 !== undefined) return `M${at(0, 0)}C${at(x1, y1)} ${at(x2, y2)} ${at(1, 1)}`;
		// `linear(0, 0.4 20%, 1)` is a spring sampled into stops. Even spacing is close enough at 24px.
		const stops = easing
			.match(/^linear\((.+)\)$/)?.[1]
			.split(",")
			.map(parseFloat) ?? [0, 1];
		return `M${stops.map((y, i) => at(i / (stops.length - 1), y)).join("L")}`;
	});
</script>

<svg
	viewBox="0 0 24 24"
	class="size-6 shrink-0 rounded-sm bg-foreground/5"
	fill="none"
	aria-hidden="true"
>
	{#if path}
		<path
			d={path}
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	{/if}
</svg>
