<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { InteractiveHoverButton } from "@heyramzi/ui/effects/interactive-hover-button";

	let sending = $state(false);

	function send() {
		sending = true;
		setTimeout(() => (sending = false), 2000);
	}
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

{#snippet ink()}<InteractiveHoverButton>Book a call</InteractiveHoverButton>{/snippet}

{#snippet coral()}<InteractiveHoverButton tone="coral">
		See the pricing
	</InteractiveHoverButton>{/snippet}

{#snippet still()}<InteractiveHoverButton beam={false}>
		Start the trial
	</InteractiveHoverButton>{/snippet}

{#snippet arrow()}<InteractiveHoverButton dot={false}>
		Read the guide
	</InteractiveHoverButton>{/snippet}

{#snippet wide()}
	<InteractiveHoverButton beam={false} dot={false} class="w-full">
		Continue the course
	</InteractiveHoverButton>
{/snippet}

{#snippet defaultSize()}<InteractiveHoverButton>Book a call</InteractiveHoverButton>{/snippet}

{#snippet small()}<InteractiveHoverButton size="sm">Book a call</InteractiveHoverButton>{/snippet}

<!-- The part's own focus values, held on so they can be seen at rest. -->
{#snippet focused()}
	<InteractiveHoverButton class="shadow-(--ring-focus)! [--cta-on:1]!">
		Book a call
	</InteractiveHoverButton>
{/snippet}

{#snippet loading()}
	<InteractiveHoverButton loading={sending} onclick={send}>Send the brief</InteractiveHoverButton>
{/snippet}

{#snippet disabled()}<InteractiveHoverButton disabled>
		Send the brief
	</InteractiveHoverButton>{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(ink, "Ink", "Hover it. The dot fills the button and an arrow slides in.")}
			{@render row(coral, "Coral", "It's louder than ink. Use it once on a page.")}
			{@render row(still, "No beam", "No light turns round the edge.")}
			{@render row(arrow, "Arrow", "The arrow always shows, and hover moves it forward.")}
			{@render row(wide, "Full width", "It fills a card or a phone screen.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-8">
			{@render row(defaultSize, "Default, 44px", "It's the main action of a page.")}
			{@render row(small, "Small, 40px", "It fits a header bar. A finger gets 44px.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(focused, "Focused", "The keyboard fills it as hover does, and adds the ring.")}
			{@render row(loading, "Loading", "Click it. A spinner takes the label's place.")}
			{@render row(disabled, "Disabled", "It fades, and the light stops.")}
		</ul>
	</section>
</div>
