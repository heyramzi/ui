<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Empty from "@heyramzi/ui/shadcn/empty";
	import { FolderOpen, MagnifyingGlass, Tray } from "phosphor-svelte";
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="flex w-full max-w-96 min-w-0 rounded-xl bg-card shadow-card">
			{@render part()}
		</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet start()}
	<Empty.Root>
		<Empty.Header>
			<Empty.Media variant="icon"><FolderOpen aria-hidden="true" /></Empty.Media>
			<Empty.Title>Start your first project</Empty.Title>
			<Empty.Description>
				Add the client and a due date. Its tasks, files and invoices share one page.
			</Empty.Description>
		</Empty.Header>
		<Empty.Content>
			<Button size="sm" href="#empty-kinds">Create a project</Button>
		</Empty.Content>
	</Empty.Root>
{/snippet}

{#snippet search()}
	<Empty.Root>
		<Empty.Header>
			<Empty.Media variant="icon"><MagnifyingGlass aria-hidden="true" /></Empty.Media>
			<Empty.Title>No client matches "Morell"</Empty.Title>
			<Empty.Description>
				Check the spelling, or <a href="#empty-kinds">look in the archive</a>.
			</Empty.Description>
		</Empty.Header>
	</Empty.Root>
{/snippet}

{#snippet people()}
	<Empty.Root>
		<Empty.Header>
			<Empty.Media>
				<Avatar.Group>
					<Avatar.Root><Avatar.Fallback>JM</Avatar.Fallback></Avatar.Root>
					<Avatar.Root><Avatar.Fallback>SK</Avatar.Fallback></Avatar.Root>
					<Avatar.Root><Avatar.Fallback>AL</Avatar.Fallback></Avatar.Root>
				</Avatar.Group>
			</Empty.Media>
			<Empty.Title>Nobody has replied yet</Empty.Title>
			<Empty.Description>You invited 3 people on Monday.</Empty.Description>
		</Empty.Header>
		<Empty.Content>
			<Button size="sm" variant="outline" href="#empty-kinds">Remind them</Button>
		</Empty.Content>
	</Empty.Root>
{/snippet}

{#snippet framed()}
	<Empty.Root class="m-3 border">
		<Empty.Header>
			<Empty.Media variant="icon"><Tray aria-hidden="true" /></Empty.Media>
			<Empty.Title>No invoices this month</Empty.Title>
			<Empty.Description>The next one goes out on 1 February.</Empty.Description>
		</Empty.Header>
	</Empty.Root>
{/snippet}

{#snippet noIcon()}
	<Empty.Root>
		<Empty.Header>
			<Empty.Title>You're up to date</Empty.Title>
			<Empty.Description>New messages show up here.</Empty.Description>
		</Empty.Header>
	</Empty.Root>
{/snippet}

{#snippet titleOnly()}
	<Empty.Root>
		<Empty.Header>
			<Empty.Media variant="icon"><Tray aria-hidden="true" /></Empty.Media>
			<Empty.Title>No files yet</Empty.Title>
		</Empty.Header>
	</Empty.Root>
{/snippet}

{#snippet long()}
	<Empty.Root>
		<Empty.Header>
			<Empty.Media variant="icon"><MagnifyingGlass aria-hidden="true" /></Empty.Media>
			<Empty.Title>
				Nothing matches "atelier_morel_website_redesign_brand_guidelines_final_version_3.pdf"
			</Empty.Title>
			<Empty.Description>
				We looked through the names of 1,204 files in "Website redesign and brand guidelines for
				Atelier Morel" and every folder in it.
			</Empty.Description>
		</Empty.Header>
		<Empty.Content class="flex-row flex-wrap justify-center">
			<Button size="sm" variant="outline" href="#empty-states">Search every project</Button>
			<Button size="sm" variant="ghost" href="#empty-states">Clear the search</Button>
		</Empty.Content>
	</Empty.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="empty-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(start, "Nothing yet", "It says what to do first and holds the button for it.")}
			{@render row(
				search,
				"No match",
				"It repeats the search and points to another place to look.",
			)}
			{@render row(people, "With faces", "The space over the title takes any picture.")}
			{@render row(framed, "In a frame", "A dashed line marks the place that will fill up.")}
		</ul>
	</section>

	<section id="empty-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(noIcon, "No icon", "Two short lines are enough in a small panel.")}
			{@render row(
				titleOnly,
				"Only a title",
				"There's nothing to do here, so it asks for nothing.",
			)}
			{@render row(long, "Long words", "A long name breaks, and the buttons wrap on a phone.")}
		</ul>
	</section>
</div>
