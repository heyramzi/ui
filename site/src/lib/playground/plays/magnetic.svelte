<script lang="ts">
	import { magnetic } from "@heyramzi/ui/effects/magnetic";
	import type { MagneticOptions } from "@heyramzi/ui/effects/magnetic";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { fromAction } from "svelte/attachments";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<MagneticOptions> = $props();
</script>

<div {@attach fromAction(magnetic, () => ({ ...props }))}>
	<Button>Book a call</Button>
</div>
