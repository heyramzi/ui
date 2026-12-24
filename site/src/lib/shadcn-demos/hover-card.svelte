<script lang="ts">
	import { CalendarDots } from "phosphor-svelte";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import * as HoverCard from "@heyramzi/ui/shadcn/hover-card";
</script>

<HoverCard.Root>
	<HoverCard.Trigger
		href="/components/avatar"
		class="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-black"
	>
		Ada Okafor
	</HoverCard.Trigger>
	<HoverCard.Content class="w-80">
		<div class="flex justify-between space-x-4">
			<Avatar.Root>
				<Avatar.Image src="/avatars/10.png" alt="" />
				<Avatar.Fallback>AO</Avatar.Fallback>
			</Avatar.Root>
			<div class="space-y-1">
				<h4 class="text-sm font-semibold">Ada Okafor</h4>
				<p class="text-sm">Ada runs the Atelier Morel project at Brightwell Studio.</p>
				<div class="flex items-center pt-2">
					<CalendarDots aria-hidden="true" class="me-2 size-4 opacity-70" />
					<span class="text-xs text-muted-foreground"> Member since September 2022 </span>
				</div>
			</div>
		</div>
	</HoverCard.Content>
</HoverCard.Root>
