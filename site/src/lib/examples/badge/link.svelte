<script lang="ts">
	import { ArrowRight } from "phosphor-svelte";
	import { Badge } from "@heyramzi/ui/shadcn/badge";
</script>

<div class="flex flex-wrap items-center justify-center gap-2">
	<Badge variant="outline" href="/components/button">
		Button
		<ArrowRight aria-hidden="true" weight="bold" />
	</Badge>
	<Badge variant="secondary" href="/components/input">
		Input
		<ArrowRight aria-hidden="true" weight="bold" />
	</Badge>
</div>
