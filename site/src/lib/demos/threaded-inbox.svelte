<script lang="ts">
	import type { Snippet } from "svelte";
	import { ThreadInbox, type InboxEntry, type InboxSubject } from "@heyramzi/ui/inbox";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import type { InboxItem } from "@heyramzi/ui/work/inbox";
	import { StatusBadge, defineStatuses } from "@heyramzi/ui/status";

	const statuses = defineStatuses({
		todo: { label: "To do", tone: "neutral", variant: "open" },
		review: { label: "In review", tone: "warning", variant: "progress", progress: 0.7 },
		done: { label: "Done", tone: "success", variant: "completed" },
	});

	const task7: InboxSubject = {
		type: "task",
		id: "7",
		ref: "TSK-7",
		title: "Write the pricing page",
		status: "review",
	};
	const task9: InboxSubject = {
		type: "task",
		id: "9",
		ref: "TSK-9",
		title: "Fix the footer links",
		status: "todo",
	};
	const task12: InboxSubject = {
		type: "task",
		id: "12",
		ref: "TSK-12",
		title: "Send the Brightwell Studio quote",
		status: "todo",
	};
	const brief: InboxSubject = { type: "doc", id: "brief", title: "Launch brief", status: "done" };

	const ada = { kind: "user", name: "Ada Okafor" } as const;
	const scribe = { kind: "agent", name: "Scribe" } as const;
	const quote = { kind: "agent", name: "Quote agent" } as const;

	const ask: InboxItem = {
		id: "ask-12",
		kind: "decision",
		tier: "ask",
		state: "proposed",
		title: "Send the Brightwell Studio quote",
		project: { id: "brightwell", name: "Contract workflow" },
		proposal: { summary: "Quote 14 templates at the mid tier, valid for 30 days." },
		confidence: { score: 0.72, missing: "They never confirmed the office count." },
		trace: {
			source: { type: "email", label: "Reply from Brightwell Legal", at: "Thu 08:15" },
			evidence: [{ quote: "Three offices, maybe four.", by: "Dana" }],
			reasoning: "Scope matches the mid tier unless a fourth office joins.",
		},
		agent: { name: "Quote agent" },
	};

	let entries = $state<InboxEntry[]>([
		{
			id: "e1",
			kind: "agent_response",
			subject: task7,
			actor: scribe,
			at: "2026-10-22T09:00:00Z",
			body: "Drafted the three plan cards. Waiting on your read.",
		},
		{
			id: "e2",
			kind: "status",
			subject: task7,
			actor: scribe,
			at: "2026-10-22T09:05:00Z",
			status: { from: "To do", to: "In review" },
		},
		{
			id: "e3",
			kind: "mention",
			subject: task9,
			actor: ada,
			at: "2026-10-22T07:30:00Z",
			body: "Can you check the footer before the 10:00 send?",
			read: true,
		},
		{
			id: "e4",
			kind: "comment",
			subject: brief,
			actor: ada,
			at: "2026-10-21T15:00:00Z",
			body: "Moved the launch date to the 3rd.",
			read: true,
		},
		{
			id: "e5",
			kind: "proposal",
			subject: task12,
			actor: quote,
			at: "2026-10-22T08:20:00Z",
			proposal: ask,
		},
	]);

	let selected = $state<string>();
	let arrived = 0;

	/** A message lands on the oldest thread and moves it up, while you read another one. */
	function arrive() {
		arrived += 1;
		entries = [
			...entries,
			{
				id: `n${arrived}`,
				kind: "comment",
				subject: brief,
				actor: ada,
				at: new Date(Date.UTC(2026, 9, 22, 10, arrived)).toISOString(),
				body: "The brief has the new date in it now.",
			},
		];
	}

	const keyOf = (entry: InboxEntry) => `${entry.subject?.type}:${entry.subject?.id}`;
	const without = (...keys: string[]) =>
		(entries = entries.filter((entry) => !keys.includes(keyOf(entry))));

	function markThread(key: string, read: boolean) {
		entries = entries.map((entry) => (keyOf(entry) === key ? { ...entry, read } : entry));
	}

	const quiet: InboxEntry[] = [
		{
			id: "q1",
			kind: "comment",
			subject: brief,
			actor: ada,
			at: "2026-10-21T15:00:00Z",
			body: "Moved the launch date to the 3rd.",
			read: true,
		},
	];

	const longTask: InboxSubject = {
		type: "task",
		id: "long",
		ref: "TSK-4096",
		title:
			"Rewrite the comparison table so that a person who has never heard of us can choose a plan in under a minute, on a phone",
		status: "review",
		href: "https://example.com/tasks/4096",
		followed: true,
	};
	const titles = [
		"Pick the photo for the home page",
		"Check the invoice for March",
		"TheVeryLongComparisonTableHeaderCellWithoutAnySpacesInItsName",
		"Answer the question about the trial",
		"Move the help page to the new menu",
		"Book the call with the Lisbon office",
		"Read the notes from Tuesday",
		"Close the old price list",
	];
	const lines = [
		"The brief is at https://docs.example.com/brightwell/2026/pricing-page/final-brief-with-comments?tab=notes and it changed this morning.",
		"I read it twice. The second plan still has no number of clients, and the button under it says something else.",
		"Fixed both. The number of clients sits under the price on all three plans.",
		"The yearly price is first now. Is that what you wanted?",
		"Yes. Most people pick it, so it goes on the left.",
		"Then the only thing left is the phone. The third plan hides under the fold.",
		"I made the plans shorter by one line each. All three show at once.",
		"It works on my phone. Send it when you're ready.",
	];
	const full: InboxEntry[] = [
		...lines.map((body, i): InboxEntry => ({
			id: `b${i}`,
			kind: i % 2 ? "agent_response" : "comment",
			subject: longTask,
			actor: i % 2 ? scribe : ada,
			at: new Date(Date.UTC(2026, 9, 22, 12, i)).toISOString(),
			body,
		})),
		...titles.map((title, i): InboxEntry => ({
			id: `t${i}`,
			kind: "mention",
			subject: { type: "task", id: `t${i}`, ref: `TSK-${40 + i}`, title },
			actor: i % 3 ? ada : scribe,
			at: new Date(Date.UTC(2026, 9, 22, 6, 60 - i)).toISOString(),
			body: "Can you look at this one today?",
			read: i > 2,
		})),
	];

	/** Opens the second tab, where these threads are. */
	const showInfo = (node: HTMLElement) =>
		[...node.querySelectorAll("button")].find((b) => b.textContent?.includes("For info"))?.click();
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet status(subject: InboxSubject)}
	{#if subject.status && statuses.has(subject.status)}
		<StatusBadge {statuses} status={subject.status} />
	{/if}
{/snippet}

{#snippet day()}
	<div class="flex flex-col items-start gap-3">
		<Button size="sm" variant="outline" onclick={arrive}>Let a message in</Button>
		<div class="h-144 w-full">
			<ThreadInbox
				{entries}
				bind:selected
				unreadFirst
				{status}
				typeLabels={{ task: "Tasks", doc: "Docs" }}
				onRead={(thread, read) => markThread(thread.key, read)}
				onReadAll={() => (entries = entries.map((entry) => ({ ...entry, read: true })))}
				onSnooze={({ thread }) => without(thread.key)}
				onClear={(thread) => without(thread.key)}
				onClearRead={(threads) => without(...threads.map((thread) => thread.key))}
				onDecide={(verdict) =>
					(entries = entries.map((entry) =>
						entry.proposal?.id === verdict.id && entry.proposal
							? {
									...entry,
									proposal: {
										...entry.proposal,
										state:
											verdict.type === "approve"
												? "approved"
												: verdict.type === "decline"
													? "declined"
													: "working",
									},
								}
							: entry,
					))
				}
			/>
		</div>
	</div>
{/snippet}

{#snippet done()}
	<div class="h-80"><ThreadInbox entries={quiet} /></div>
{/snippet}

{#snippet busy()}
	<div class="h-144" {@attach showInfo}>
		<ThreadInbox
			entries={full}
			{status}
			unreadFirst
			onReadAll={() => {}}
			onClear={() => {}}
			onUnfollow={() => {}}
		/>
	</div>
{/snippet}

<div class="mx-auto flex w-full max-w-5xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-12">
			{@render row(
				day,
				"A morning's inbox",
				"What waits on you comes first. Let a message in: the thread you're reading stays open.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-12">
			{@render row(done, "Nothing waiting", "The other tab still holds what you can read later.")}
			{@render row(
				busy,
				"Full, with long words",
				"The list and the open thread scroll on their own.",
			)}
		</ul>
	</section>
</div>
