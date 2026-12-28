<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { LanguageFlag } from "@heyramzi/ui/components/language-flag";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof LanguageFlag>> = $props();
</script>

<LanguageFlag {...props} />
