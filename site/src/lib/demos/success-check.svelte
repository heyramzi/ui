<script lang="ts">
	import { SuccessCheck } from "@heyramzi/ui/components/success-check";
	import { Button } from "@heyramzi/ui/shadcn/button";

	let runs = $state(0);
</script>

{#snippet row(title: string, note: string, check: import("svelte").Snippet)}
	<div class="grid items-center gap-x-10 gap-y-3 sm:grid-cols-[11rem_1fr]">
		<div class="flex min-h-10 items-center gap-4">{@render check()}</div>
		<div>
			<p class="text-sm font-medium">{title}</p>
			<p class="text-sm text-pretty text-muted-foreground">{note}</p>
		</div>
	</div>
{/snippet}

<div class="grid w-full max-w-xl gap-8">
	{#key runs}
		{#snippet page()}<SuccessCheck class="size-16" />{/snippet}
		{#snippet card()}<SuccessCheck /><SuccessCheck class="size-6" />{/snippet}
		{#snippet word()}
			<span class="flex items-center gap-1.5 text-sm"><SuccessCheck bare />Saved</span>
		{/snippet}
		{#snippet colour()}
			<SuccessCheck
				class="text-primary [--check-ink:var(--color-primary-foreground)]"
			/><SuccessCheck class="text-amber-300 [--check-ink:black]" />
		{/snippet}
		{@render row("A whole page", "Use 64px when the screen has one thing to say.", page)}
		{@render row("In a card", "It's 40px on its own. Set another size with a class.", card)}
		{@render row("Beside a word", "Only the tick shows, at the size of the text.", word)}
		{@render row(
			"Another colour",
			"A text colour paints the disc. Set --check-ink when it needs a dark tick.",
			colour,
		)}
	{/key}
	<Button variant="outline" size="sm" class="justify-self-start" onclick={() => runs++}>
		Play again
	</Button>
</div>
