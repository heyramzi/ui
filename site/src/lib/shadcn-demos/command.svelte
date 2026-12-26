<script lang="ts">
	import { Calculator, CalendarBlank, CreditCard, GearSix, Smiley, User } from "phosphor-svelte";
	import * as Command from "@heyramzi/ui/shadcn/command";
</script>

<div class="grid w-full max-w-md gap-6">
<Command.Root class="rounded-xl shadow-edge-raised">
	<Command.Input size="lg" placeholder="Search pages" />
	<Command.List>
		<Command.Empty>No results found.</Command.Empty>
		<Command.Item>
			<CalendarBlank aria-hidden="true" />
			<span>Calendar</span>
		</Command.Item>
		<Command.Item>
			<GearSix aria-hidden="true" />
			<span>Settings</span>
		</Command.Item>
	</Command.List>
</Command.Root>
<Command.Root class="rounded-xl shadow-edge-raised">
	<Command.Input placeholder="Type a command or search..." />
	<Command.List>
		<Command.Empty>No results found.</Command.Empty>
		<Command.Group heading="Suggestions">
			<Command.Item>
				<CalendarBlank aria-hidden="true" />
				<span>Calendar</span>
			</Command.Item>
			<Command.Item>
				<Smiley aria-hidden="true" />
				<span>Search emoji</span>
			</Command.Item>
			<Command.Item disabled>
				<Calculator aria-hidden="true" />
				<span>Calculator</span>
			</Command.Item>
		</Command.Group>
		<Command.Separator />
		<Command.Group heading="Settings">
			<Command.Item>
				<User aria-hidden="true" />
				<span>Profile</span>
				<Command.Shortcut>⌘P</Command.Shortcut>
			</Command.Item>
			<Command.Item>
				<CreditCard aria-hidden="true" />
				<span>Billing</span>
				<Command.Shortcut>⌘B</Command.Shortcut>
			</Command.Item>
			<Command.Item>
				<GearSix aria-hidden="true" />
				<span>Settings</span>
				<Command.Shortcut>⌘S</Command.Shortcut>
			</Command.Item>
		</Command.Group>
	</Command.List>
</Command.Root>
</div>
