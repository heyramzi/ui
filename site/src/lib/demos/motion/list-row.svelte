<script lang="ts">
	import { rowIn, rowOut } from "@heyramzi/ui/animations/list-row";
	import DemoStage from "#lib/DemoStage.svelte";

	const incoming = [
		{ client: "Harbor Dental", amount: "$1,240" },
		{ client: "Atelier Morel", amount: "$615" },
		{ client: "Kestrel Surveys", amount: "$2,080" },
		{ client: "Studio Verre", amount: "$940" },
	];
	const ROOM = 4;

	let next = $state(3);
	let payouts = $state(incoming.slice(0, 3).map((payout, id) => ({ ...payout, id })));

	/** A payout lands on top. Past the list's room the oldest one leaves. */
	function land() {
		payouts = [{ ...incoming[next % incoming.length], id: next }, ...payouts].slice(0, ROOM);
		next += 1;
	}
</script>

<DemoStage
	title="List row"
	note="A new row opens from the top; a removed one fades, then folds"
	importPath={"import { rowIn, rowOut } from '@heyramzi/ui/animations/list-row';"}
	actionLabel="Add a row"
	onaction={land}
>
	<ul class="w-full max-w-xs">
		{#each payouts as payout (payout.id)}
			<li class="t-row" in:rowIn out:rowOut>
				<div>
					<button
						type="button"
						class="t-press relative flex h-9 w-full items-center justify-between rounded-lg px-2.5 text-sm hover:bg-foreground/4"
						onclick={() => (payouts = payouts.filter(({ id }) => id !== payout.id))}
					>
						<span><span class="sr-only">Remove</span> {payout.client}</span>
						<span class="text-muted-foreground tabular-nums">{payout.amount}</span>
					</button>
				</div>
			</li>
		{/each}
	</ul>
</DemoStage>
