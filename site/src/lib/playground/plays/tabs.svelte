<script lang="ts">
	import type { ComponentProps } from "svelte";
	import * as Tabs from "@heyramzi/ui/shadcn/tabs";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Tabs.List>, "children"> = $props();
</script>

<Tabs.Root value="overview">
	<Tabs.List aria-label="Project" {...props}>
		<Tabs.Trigger value="overview">Overview</Tabs.Trigger>
		<Tabs.Trigger value="activity">Activity</Tabs.Trigger>
		<Tabs.Trigger value="members">Members</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="overview">The spring menu ships on 12 March.</Tabs.Content>
	<Tabs.Content value="activity">Ana moved the photo day to Friday.</Tabs.Content>
	<Tabs.Content value="members">Ana and Tom work on this one.</Tabs.Content>
</Tabs.Root>
