<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		Thread,
		type ThreadComment,
		type ThreadEvent,
		type ThreadLabels,
		type ThreadPost,
	} from "@heyramzi/ui/thread";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { ArrowRight, UserPlus } from "phosphor-svelte";

	const ada = { kind: "user", name: "Ada Okafor" } as const;
	const scribe = { kind: "agent", name: "Scribe" } as const;

	let comments = $state<ThreadComment[]>([
		{
			id: "c1",
			author: ada,
			body: "The three plans fit one screen on a laptop. Can we cut the table under it?",
			createdAt: "2026-10-22T08:40:00Z",
		},
		{
			id: "c2",
			author: scribe,
			body: "Cut it. The comparison now sits in the plan cards, 4 rows each.",
			createdAt: "2026-10-22T08:52:00Z",
			parentId: "c1",
		},
		{
			id: "c3",
			author: ada,
			body: "",
			content: {
				type: "doc",
				content: [
					{
						type: "paragraph",
						content: [
							{ type: "text", text: "Pin this on the pricing node: " },
							{ type: "text", text: "the headline", marks: [{ type: "bold" }] },
							{ type: "text", text: " still says per seat." },
						],
					},
				],
			},
			createdAt: "2026-10-22T09:10:00Z",
			anchor: { nodeId: "pricing", dx: 12, dy: -8 },
		},
		{
			id: "c4",
			author: scribe,
			body: "Footer links checked, none are broken.",
			createdAt: "2026-10-21T16:00:00Z",
			resolved: true,
		},
	]);

	const at = (minute: number) => new Date(Date.UTC(2026, 9, 22, 8, minute)).toISOString();

	const moves: ThreadEvent[] = [
		{ id: "m1", title: "Ada Okafor gave this to Scribe", at: at(1), icon: UserPlus },
		{ id: "m2", title: "Scribe moved this from To do to In review", at: at(30), icon: ArrowRight },
	];
	const moved: ThreadComment[] = [
		{ id: "m3", author: scribe, body: "The first draft is ready for you.", createdAt: at(31) },
	];

	const french: Partial<ThreadLabels> = {
		title: "Activité",
		placeholder: "Écrire un commentaire",
		replyPlaceholder: "Répondre",
		send: "Commenter",
		sending: "Envoi",
		failed: "L'envoi a échoué. Votre texte est toujours là.",
		reply: "Répondre",
		resolve: "Résoudre",
		unresolve: "Rouvrir",
		resolved: "Résolu",
		showResolved: "Afficher {count} résolu",
		hideResolved: "Masquer les résolus",
	};
	const enFrancais: ThreadComment[] = [
		{ id: "f1", author: ada, body: "Le titre parle encore de sièges.", createdAt: at(4) },
		{ id: "f2", author: scribe, body: "Pied de page vérifié.", createdAt: at(2), resolved: true },
	];

	const chat = [
		"Can the yearly price sit first? Most people pick it.",
		"Moved. Yearly is on the left now, monthly beside it.",
		"The middle plan needs one more line, it looks empty.",
		"Added the number of clients each plan holds.",
		"Does the button say the same thing on all three?",
		"Yes, they all say Start free.",
		"Good. Check it on a phone before we call it done.",
		"Checked at 390 wide. The plans stack and nothing is cut.",
	];
	let long = $state<ThreadComment[]>(
		chat.map((body, i) => ({
			id: `l${i}`,
			author: i % 2 ? scribe : ada,
			body,
			createdAt: at(i),
		})),
	);
	const answers = ["I timed it: 1.2 seconds on a slow phone.", "The French page matches it now."];
	let arrived = 0;

	/** Someone else writes while you read, once under the first comment and once at the end. */
	function arrive() {
		const body = answers[arrived % answers.length];
		const parentId = arrived % 2 ? null : "l0";
		arrived += 1;
		long = [
			...long,
			{ id: `n${arrived}`, author: scribe, body, parentId, createdAt: at(20 + arrived) },
		];
	}

	function postLong({ body, parentId }: ThreadPost) {
		long = [
			...long,
			{ id: crypto.randomUUID(), author: ada, body, parentId, createdAt: at(50 + long.length) },
		];
	}

	const hostile: ThreadComment[] = [
		{
			id: "h1",
			author: {
				kind: "user",
				name: "Maximiliana Featherstonehaugh-Oyelaran from the Lisbon office",
			},
			body: "The brief is at https://docs.example.com/brightwell/2026/pricing-page/final-brief-with-comments-and-every-past-version?tab=notes, and the class is TheVeryLongComparisonTableHeaderCellWithoutAnySpacesInItsName.",
			createdAt: at(5),
		},
		{
			id: "h2",
			author: scribe,
			body: "I read the whole page and wrote down what a new client would ask.\n\n1. What happens after the trial ends?\n2. Can I change plan in the middle of a month?\n3. Who sees the invoices?\n4. Is there a price for more than 50 clients?\n5. Do you sign our contract, or do we sign yours?\n\nThe first two have an answer on the page. The other three need one line each.",
			createdAt: at(9),
		},
	];

	/** Writes in a composer and sends it, so a state that needs a hand can be seen at rest. */
	const send = (text: string) => (node: HTMLElement) => {
		const box = node.querySelector("textarea");
		if (!box) return;
		box.value = text;
		box.dispatchEvent(new Event("input", { bubbles: true }));
		box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true }));
	};
	const never = () => new Promise<void>(() => {});

	function onPost({ body, parentId }: ThreadPost) {
		comments = [
			...comments,
			{ id: crypto.randomUUID(), author: ada, body, parentId, createdAt: new Date().toISOString() },
		];
	}

	function onEdit(comment: ThreadComment, body: string) {
		comments = comments.map((c) => (c.id === comment.id ? { ...c, body, edited: true } : c));
	}

	function onDelete(comment: ThreadComment) {
		comments = comments.filter((c) => c.id !== comment.id);
	}

	function onResolve(comment: ThreadComment, resolved: boolean) {
		comments = comments.map((c) => (c.id === comment.id ? { ...c, resolved } : c));
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-start gap-x-10 gap-y-3 @3xl:grid-cols-[minmax(0,1fr)_14rem]">
		<div class="w-full max-w-xl min-w-0 @max-3xl:order-last">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet conversation()}
	<Thread
		{comments}
		{onPost}
		{onEdit}
		{onDelete}
		{onResolve}
		onAnchor={() => {}}
		canEdit={(comment) => comment.author.kind === "user"}
	/>
{/snippet}

{#snippet withEvents()}
	<Thread comments={moved} events={moves} labels={{ title: "History" }} />
{/snippet}

{#snippet inFrench()}
	<Thread
		comments={enFrancais}
		labels={french}
		locale="fr-FR"
		onPost={() => false}
		onResolve={() => {}}
	/>
{/snippet}

{#snippet longThread()}
	<div class="flex flex-col items-start gap-3">
		<Button size="sm" variant="outline" onclick={arrive}>Let a message in</Button>
		<div class="max-h-96 w-full overflow-y-auto rounded-xl bg-card p-4 shadow-card">
			<Thread comments={long} labels={{ title: "Long thread" }} onPost={postLong} />
		</div>
	</div>
{/snippet}

{#snippet longWords()}
	<Thread comments={hostile} labels={{ title: "Long words" }} onResolve={() => {}} />
{/snippet}

{#snippet sending()}
	<div {@attach send("Ship it Monday")}>
		<Thread comments={[]} labels={{ title: "Sending" }} onPost={never} />
	</div>
{/snippet}

{#snippet failed()}
	<div {@attach send("Ship it Monday")}>
		<Thread comments={[]} labels={{ title: "Failed" }} onPost={() => false} />
	</div>
{/snippet}

{#snippet empty()}
	<Thread comments={[]} labels={{ title: "Read only" }} />
{/snippet}

{#snippet loading()}
	<Thread comments={[]} labels={{ title: "Loading" }} loading />
{/snippet}

<div class="@container mx-auto flex w-full max-w-4xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-12">
			{@render row(
				conversation,
				"A conversation",
				"People and agents write in one place. Reply, edit, resolve or delete a comment.",
			)}
			{@render row(withEvents, "With what happened", "Each move is one quiet line, in time order.")}
			{@render row(inFrench, "In French", "Every word comes from your labels.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-12">
			{@render row(
				longThread,
				"A long thread",
				"What you read stays put when a message comes in. A screen reader hears it.",
			)}
			{@render row(
				longWords,
				"Long words",
				"A long name is cut, a long word wraps and an address is a link. Text past 6 lines folds.",
			)}
			{@render row(sending, "Sending", "The words stay in the box until they are saved.")}
			{@render row(failed, "It didn't send", "It says so, and the words are still there.")}
			{@render row(empty, "No comments", "One line says so when nobody can write here.")}
			{@render row(loading, "Loading", "Grey bars hold the place of the first comments.")}
		</ul>
	</section>
</div>
