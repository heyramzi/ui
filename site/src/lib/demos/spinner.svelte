<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { ICON_SIZES } from "@heyramzi/ui/icons";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Progress } from "@heyramzi/ui/shadcn/progress";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";
	import { StatusBadge } from "@heyramzi/ui/status";

	// Keyed by the icon scale, so a new size fails the typecheck until it's drawn here.
	const uses: Record<(typeof ICON_SIZES)[number]["px"], string> = {
		12: "Inside a status chip. The stroke is bold at this size.",
		14: "In a small button or a dense row.",
		16: "Beside text and in a button. This is the default.",
		20: "In a card that's loading.",
		24: "Alone in the middle of an empty panel.",
	};

	let saving = $state(false);
	let sending = $state(false);

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	async function save() {
		saving = true;
		await wait(1600);
		saving = false;
	}

	async function send() {
		sending = true;
		await wait(1600);
		sending = false;
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		<div class="grid justify-items-start">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium tabular-nums">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet button()}
	<Button loading={saving} onclick={save}>Save changes</Button>
{/snippet}

{#snippet smallButton()}
	<Button variant="outline" size="sm" loading={sending} onclick={send}>Send invite</Button>
{/snippet}

{#snippet besideText()}
	<p role="status" class="flex items-center gap-2 text-sm">
		<Spinner aria-hidden="true" />Syncing contacts
	</p>
{/snippet}

{#snippet quiet()}
	<p role="status" class="flex items-center gap-1.5 text-xs text-muted-foreground">
		<Spinner class="size-3.5" aria-hidden="true" />Saving
	</p>
{/snippet}

{#snippet chip()}
	<StatusBadge tone="info" busy>Importing</StatusBadge>
{/snippet}

{#snippet spinning()}
	<Spinner />
{/snippet}

<!-- The same pulse the component switches to, forced on so it can be seen without the setting. -->
{#snippet reduced()}
	<Spinner class="animate-pulse" />
{/snippet}

{#snippet skeleton()}
	<div class="flex w-28 flex-col gap-2">
		<Skeleton class="h-3 w-full" />
		<Skeleton class="h-3 w-2/3" />
	</div>
{/snippet}

{#snippet progress()}
	<Progress value={60} class="w-28" aria-label="Upload" />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-5">
			{#each ICON_SIZES as { px, className } (px)}
				{#snippet part()}<Spinner class={className} />{/snippet}
				{@render row(part, `${px}px`, uses[px])}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="In a button" />
		<ul class="flex flex-col gap-5">
			{@render row(button, "Default", "Click it. Button draws the spinner when loading is on.")}
			{@render row(smallButton, "Small", "The spinner drops to 14px. The button keeps its width.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Beside text" />
		<ul class="flex flex-col gap-5">
			{@render row(besideText, "Line of text", "The words say what's loading.")}
			{@render row(quiet, "Quiet note", "The spinner takes the colour of the text.")}
			{@render row(chip, "Status", "Turn on busy and StatusBadge adds the spinner.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Motion" />
		<ul class="flex flex-col gap-5">
			{@render row(spinning, "Normal", "It turns once every 0.7\u00a0s.")}
			{@render row(reduced, "Reduced motion", "It fades in and out without turning.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Spinner, skeleton or progress?" />
		<ul class="flex flex-col gap-5">
			{@render row(spinning, "Spinner", "A short wait after a click, like a save.")}
			{@render row(skeleton, "Skeleton", "Content is loading and you know its shape.")}
			{@render row(progress, "Progress", "A long wait where you can say how much is done.")}
		</ul>
	</section>
</div>
