<script lang="ts">
	import { ArrowUpRight, FolderOpen } from "phosphor-svelte";
	import * as Empty from "@heyramzi/ui/shadcn/empty";
	import { Button } from "@heyramzi/ui/shadcn/button";
</script>

<Empty.Root>
	<Empty.Header>
		<Empty.Media variant="icon">
			<FolderOpen aria-hidden="true" />
		</Empty.Media>
		<Empty.Title>Start your first project</Empty.Title>
		<Empty.Description>
			Add the client and a due date, and its tasks, files and invoices get one page.
		</Empty.Description>
	</Empty.Header>
	<Empty.Content>
		<div class="flex gap-2">
			<Button>Create project</Button>
			<Button variant="outline">Import project</Button>
		</div>
	</Empty.Content>
	<Button variant="ghost" class="text-muted-foreground" size="sm" href="#/">
		How projects work <ArrowUpRight class="inline" aria-hidden="true" />
	</Button>
</Empty.Root>
