<script lang="ts">
	import { onMount, type Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Command from "@heyramzi/ui/shadcn/command";
	import { Kbd, KbdGroup, type KbdSize } from "@heyramzi/ui/shadcn/kbd";
	import * as Tooltip from "@heyramzi/ui/shadcn/tooltip";
	import { Archive, Copy, MagnifyingGlass } from "phosphor-svelte";

	// Keyed by the kit's own names, so a new size fails the typecheck until it's drawn here.
	const sizes: Record<KbdSize, { name: string; use: string }> = {
		default: { name: "Default, 20px", use: "In a sentence or a hint under a list." },
		sm: { name: "Small, 16px", use: "In a button, a dense row or beside small text." },
	};
	const sizeNames = Object.keys(sizes) as KbdSize[];

	// A tooltip finds its trigger when it opens, so it can't start open.
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-6 gap-y-2 @lg:grid-cols-[17rem_minmax(0,1fr)]">
		<div class="grid justify-items-start">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium tabular-nums">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet named()}
	<Kbd>Esc</Kbd>
{/snippet}

{#snippet symbols()}
	<div class="flex gap-2"><Kbd>⌘</Kbd><Kbd>⇧</Kbd><Kbd>↵</Kbd><Kbd>↑</Kbd></div>
{/snippet}

{#snippet chord()}
	<KbdGroup><Kbd>⌘</Kbd><Kbd>⇧</Kbd><Kbd>K</Kbd></KbdGroup>
{/snippet}

{#snippet sequence()}
	<KbdGroup class="text-sm text-muted-foreground"><Kbd>G</Kbd>then<Kbd>P</Kbd></KbdGroup>
{/snippet}

{#snippet sentence()}
	<p class="text-sm">Press <Kbd>Esc</Kbd> to close the panel.</p>
{/snippet}

{#snippet hint()}
	<p class="flex gap-3 text-xs text-muted-foreground">
		<span class="flex items-center gap-1"><Kbd size="sm">↵</Kbd>open</span>
		<span class="flex items-center gap-1"><Kbd size="sm">Esc</Kbd>back</span>
	</p>
{/snippet}

{#snippet buttons()}
	<div class="flex gap-2">
		<Button>Save<Kbd size="sm">⌘S</Kbd></Button>
		<Button variant="outline">Cancel<Kbd size="sm">Esc</Kbd></Button>
	</div>
{/snippet}

{#snippet menuRows()}
	<Command.Root class="h-auto w-64 p-1 shadow-edge-raised" label="Task actions">
		<Command.List>
			<Command.Item value="copy">
				<Copy aria-hidden="true" />Copy link<Kbd size="sm" class="ml-auto">⌘C</Kbd>
			</Command.Item>
			<Command.Item value="archive">
				<Archive aria-hidden="true" />Archive<Kbd size="sm" class="ml-auto">E</Kbd>
			</Command.Item>
		</Command.List>
	</Command.Root>
{/snippet}

<!-- Held open and out of its portal, so it can be seen at rest and takes the box's theme. -->
{#snippet tooltip()}
	<Tooltip.Root bind:open={() => mounted, () => {}}>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" icon aria-label="Search">
					<MagnifyingGlass aria-hidden="true" />
				</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content side="right" portalProps={{ disabled: true }}>
			<span class="flex items-center gap-2">Search<Kbd size="sm">⌘K</Kbd></span>
		</Tooltip.Content>
	</Tooltip.Root>
{/snippet}

{#snippet darkTooltip()}
	<div class="dark w-64 rounded-xl bg-background p-4 text-foreground">{@render tooltip()}</div>
{/snippet}

{#snippet shortcut()}
	<Command.Root class="h-auto w-64 p-1 shadow-edge-raised" label="Edit">
		<Command.List>
			<Command.Item value="copy">Copy link<Command.Shortcut>⌘C</Command.Shortcut></Command.Item>
			<Command.Item value="archive">Archive<Command.Shortcut>E</Command.Shortcut></Command.Item>
		</Command.List>
	</Command.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Keys" />
		<ul class="flex flex-col gap-5">
			{@render row(named, "Named key", "Write the short name that's on the keyboard.")}
			{@render row(symbols, "Symbol", "A cap is never narrower than it is tall.")}
			{@render row(chord, "Chord", "Keys pressed together. KbdGroup sets the gap.")}
			{@render row(sequence, "Sequence", "Keys pressed one after the other.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-5">
			{#each sizeNames as size (size)}
				{@const { name, use } = sizes[size]}
				{#snippet part()}
					<div class="flex items-center gap-2">
						<Kbd {size}>K</Kbd><Kbd {size}>⌘K</Kbd><Kbd {size}>Space</Kbd>
					</div>
				{/snippet}
				{@render row(part, name, use)}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="In place" />
		<ul class="flex flex-col gap-5">
			{@render row(sentence, "Sentence", "The key sits on the line and doesn't push it apart.")}
			{@render row(hint, "Hint bar", "The keys that work here, under a list or a dialog.")}
			{@render row(buttons, "Button", "The key takes its colour from the label.")}
			{@render row(menuRows, "Menu row", "The key goes at the end of the row.")}
			{@render row(tooltip, "Tooltip", "The best place to teach a shortcut for an icon button.")}
			{@render row(
				darkTooltip,
				"On a dark surface",
				"The cap stays a step lighter than what's under it.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Key cap or plain shortcut?" />
		<ul class="flex flex-col gap-5">
			{@render row(sentence, "Kbd", "You're telling someone which key to press.")}
			{@render row(
				shortcut,
				"Shortcut",
				"Every row of a long menu has one, so caps would be noise.",
			)}
		</ul>
	</section>
</div>
