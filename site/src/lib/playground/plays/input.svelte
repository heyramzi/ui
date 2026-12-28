<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Input>> = $props();
</script>

<Input aria-label="Client" class="max-w-80" {...props} />
