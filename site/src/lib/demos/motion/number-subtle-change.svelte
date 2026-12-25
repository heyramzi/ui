<script lang="ts">
	import { changeNumber } from "@heyramzi/ui/animations/number-subtle-change";
	import DemoStage from "#lib/DemoStage.svelte";

	const readings = [1284, 1291, 1290, 1347, 1339, 998, 1012];
	let at = $state(0);
	let visitors = $derived(readings[at]);
</script>

<DemoStage
	title="Number subtle change"
	note="Only the digits that changed cross-fade, up on a rise and down on a fall"
	importPath={"import { changeNumber } from '@heyramzi/ui/animations/number-subtle-change';"}
	actionLabel="Next value"
	onaction={() => (at = (at + 1) % readings.length)}
>
	<span class="number-demo" {@attach (el) => changeNumber(el, visitors)}>
		{visitors.toLocaleString()}
	</span>
</DemoStage>

<style>
	.number-demo {
		font-size: 2.25rem;
		font-weight: 600;
		color: var(--td-text);
		letter-spacing: -0.02em;
	}
</style>
