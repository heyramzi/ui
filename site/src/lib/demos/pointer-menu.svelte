<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		ArrowsOut,
		Clipboard,
		Copy,
		Lock,
		PencilSimple,
		SelectionAll,
		Stack,
		Trash,
	} from "phosphor-svelte";
	import * as PointerMenu from "@heyramzi/ui/components/pointer-menu";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const lines = ["Curved", "Straight", "Stepped"];
	const orders = [
		{ label: "Bring to front", keys: "⌘]" },
		{ label: "Bring forward", keys: "]" },
		{ label: "Send backward", keys: "[" },
		{ label: "Send to back", keys: "⌘[" },
	];

	// One menu is open at a time, so one place holds them all.
	let open = $state.raw<{
		name: string;
		at: PointerMenu.PointerMenuPoint;
		box: PointerMenu.PointerMenuBox;
	} | null>(null);
	let line = $state("Curved");
	let dashed = $state(false);

	function show(event: MouseEvent & { currentTarget: HTMLElement }, name: string) {
		event.preventDefault();
		const box = event.currentTarget.getBoundingClientRect();
		// Enter and Space press a button with no pointer, so the menu opens under its corner.
		const byKey = event.type === "click" && event.detail === 0;
		const point = byKey ? { x: box.x, y: box.bottom } : { x: event.clientX, y: event.clientY };
		open = { name, at: point, box };
	}

	const close = () => (open = null);
	const at = (name: string) => (open?.name === name ? open.at : null);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet area(name: string)}
	<button
		type="button"
		aria-haspopup="menu"
		aria-expanded={open?.name === name}
		aria-label="Click anywhere here: {name}"
		class="flex h-20 w-full items-center justify-center rounded-lg border border-dashed border-input text-sm text-muted-foreground focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden aria-expanded:bg-muted"
		onclick={(event) => show(event, name)}
		oncontextmenu={(event) => show(event, name)}
	>
		Click anywhere here
	</button>
{/snippet}

{#snippet board()}
	{@render area("At the pointer")}
	<PointerMenu.Root at={at("At the pointer")} label="Board" onClose={close}>
		<PointerMenu.Item disabled>
			<Clipboard aria-hidden="true" />Paste
			<PointerMenu.Shortcut>⌘V</PointerMenu.Shortcut>
		</PointerMenu.Item>
		<PointerMenu.Separator />
		<PointerMenu.Item>
			<SelectionAll aria-hidden="true" />Select all
			<PointerMenu.Shortcut>⌘A</PointerMenu.Shortcut>
		</PointerMenu.Item>
		<PointerMenu.Item><ArrowsOut aria-hidden="true" />Fit to the window</PointerMenu.Item>
	</PointerMenu.Root>
{/snippet}

{#snippet card()}
	<button
		type="button"
		aria-haspopup="menu"
		aria-expanded={open?.name === "Beside a card"}
		class="flex h-20 w-40 items-center justify-center rounded-xl bg-card text-sm shadow-card focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden"
		onclick={(event) => show(event, "Beside a card")}
		oncontextmenu={(event) => show(event, "Beside a card")}
	>
		Write the page
	</button>
	<PointerMenu.Root
		at={at("Beside a card")}
		beside={open?.box}
		label="Write the page"
		onClose={close}
	>
		<PointerMenu.Item>
			<PencilSimple aria-hidden="true" />Rename
			<PointerMenu.Shortcut>F2</PointerMenu.Shortcut>
		</PointerMenu.Item>
		<PointerMenu.Item><Copy aria-hidden="true" />Duplicate</PointerMenu.Item>
		<PointerMenu.Separator />
		<PointerMenu.Item variant="destructive">
			<Trash aria-hidden="true" />Delete
		</PointerMenu.Item>
	</PointerMenu.Root>
{/snippet}

{#snippet fold()}
	{@render area("Rows that unfold")}
	<PointerMenu.Root at={at("Rows that unfold")} label="Card" onClose={close}>
		<PointerMenu.Item><Copy aria-hidden="true" />Duplicate</PointerMenu.Item>
		<PointerMenu.Section label="Order">
			{#snippet icon()}<Stack aria-hidden="true" />{/snippet}
			{#each orders as order (order.label)}
				<PointerMenu.Item>
					{order.label}
					<PointerMenu.Shortcut>{order.keys}</PointerMenu.Shortcut>
				</PointerMenu.Item>
			{/each}
		</PointerMenu.Section>
		<PointerMenu.Item><Lock aria-hidden="true" />Lock</PointerMenu.Item>
	</PointerMenu.Root>
{/snippet}

{#snippet sub()}
	{@render area("A menu in a menu")}
	<PointerMenu.Root at={at("A menu in a menu")} label="Card" onClose={close}>
		<PointerMenu.Item><Copy aria-hidden="true" />Duplicate</PointerMenu.Item>
		<PointerMenu.Sub>
			<PointerMenu.SubTrigger><Stack aria-hidden="true" />Order</PointerMenu.SubTrigger>
			<PointerMenu.SubContent class="w-48">
				{#each orders as order (order.label)}
					<PointerMenu.Item>
						{order.label}
						<PointerMenu.Shortcut>{order.keys}</PointerMenu.Shortcut>
					</PointerMenu.Item>
				{/each}
			</PointerMenu.SubContent>
		</PointerMenu.Sub>
	</PointerMenu.Root>
{/snippet}

{#snippet arrow()}
	{@render area("One of several")}
	<PointerMenu.Root at={at("One of several")} label="Arrow" onClose={close}>
		<PointerMenu.RadioGroup bind:value={line}>
			<PointerMenu.Label>Line</PointerMenu.Label>
			{#each lines as name (name)}
				<PointerMenu.RadioItem value={name}>{name}</PointerMenu.RadioItem>
			{/each}
		</PointerMenu.RadioGroup>
		<PointerMenu.Separator />
		<PointerMenu.CheckboxItem bind:checked={dashed}>Dashed</PointerMenu.CheckboxItem>
	</PointerMenu.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				board,
				"At the pointer",
				"It opens where you press. Near an edge it moves to stay in the window.",
			)}
			{@render row(
				card,
				"Beside a card",
				"It opens on the side with room, so the card stays in view.",
			)}
			{@render row(
				fold,
				"Rows that unfold",
				"The rows open in the menu, under the one you press. Good on a phone, where there's no room beside it.",
			)}
			{@render row(sub, "A menu in a menu", "Hover the row, tap it, or press the right arrow.")}
			{@render row(arrow, "One of several", "The tick shows the current choice.")}
		</ul>
	</section>
</div>
