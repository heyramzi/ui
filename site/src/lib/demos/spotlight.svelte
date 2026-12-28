<script lang="ts">
	import { Spotlight } from "@heyramzi/ui/effects/spotlight";
</script>

<!-- The panel is dark in both themes, because white light doesn't show on a white page. -->
<div
	class="relative flex min-h-72 w-full items-center justify-center overflow-hidden rounded-xl bg-[#050505]"
>
	<Spotlight />
	<div class="relative px-6 text-center text-balance">
		<p class="text-2xl font-semibold tracking-tight text-[#f5f5f5]">Client portals in a day</p>
		<p class="mt-2 text-sm text-[#b5b5b5]">Your client sees the ClickUp tasks you pick.</p>
	</div>
</div>
