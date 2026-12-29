<script lang="ts">
	import { tick, type Snippet } from "svelte";
	import { Toggle } from "bits-ui";
	import { ArrowBendDownRight, Check, MapPin, PencilSimple, Trash } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import { rowIn, rowOut } from "#src/animations/list-row.js";
	import { focusAfterRender } from "#src/lib/focus.js";
	import { durationMs } from "#src/lib/motion.js";
	import { revealInScroller } from "#src/lib/reveal-in-scroller.js";
	import { shortDate } from "#src/lib/dates.js";
	import { initial } from "#src/lib/initials.js";
	import { AgentAvatar } from "#src/agents/index.js";
	import RichRenderer from "#src/editor/renderer.svelte";
	import LiveRegion from "#src/lib/live-region.svelte";
	import * as Avatar from "#src/ui/avatar/index.js";
	import { Skeleton } from "#src/ui/skeleton/index.js";
	import { Button } from "#src/ui/button/index.js";
	import { FieldError } from "#src/ui/field/index.js";
	import { Textarea } from "#src/ui/textarea/index.js";
	import { TagChip } from "#src/components/chip/index.js";
	import ThreadBody from "#src/thread/thread-body.svelte";
	import ThreadEvents from "#src/thread/thread-events.svelte";
	import {
		buildThread,
		fillCount,
		interleave,
		resolveThreadLabels,
		resolvedCount,
	} from "#src/thread/logic.js";
	import type {
		ThreadComment,
		ThreadEvent,
		ThreadLabels,
		ThreadNode,
		ThreadPost,
	} from "#src/thread/types.js";

	type Box = "root" | "reply" | "edit";

	interface Props {
		comments: ThreadComment[];
		/** Status moves, assignments and the like, one quiet line each between the comments. */
		events?: ThreadEvent[];
		/** Rows still on their way. Draws skeleton rows in place of the thread. */
		loading?: boolean;
		labels?: Partial<ThreadLabels>;
		/** Replaces the default avatar for a person or an agent, drawn in a 24px slot. */
		avatar?: Snippet<[ThreadComment]>;
		/** Content under a comment's body, such as files. */
		attachments?: Snippet<[ThreadComment]>;
		/** Replaces the default "Pinned" chip on a comment that has an anchor. */
		anchorChip?: Snippet<[ThreadComment]>;
		/** How a timestamp reads. Defaults to a short date. */
		when?: (comment: ThreadComment) => string;
		/** How an event's time reads. Defaults to a short date. */
		whenEvent?: (event: ThreadEvent) => string;
		/** The locale the default times read in. */
		locale?: string;
		/** Returns false, or throws, to keep the draft and say it failed. Without it no composer shows. */
		onPost?: (post: ThreadPost) => void | boolean | Promise<void | boolean>;
		/** The box stays open until it settles. Returns false, or throws, to keep the words and say it failed. */
		onEdit?: (comment: ThreadComment, body: string) => void | boolean | Promise<void | boolean>;
		onDelete?: (comment: ThreadComment) => void | Promise<void>;
		/** Without it a root has no resolve button. */
		onResolve?: (comment: ThreadComment, resolved: boolean) => void | Promise<void>;
		/** A click on a pinned comment's chip, to move a canvas to its node. */
		onAnchor?: (comment: ThreadComment) => void;
		/** Whose comments carry the edit and delete buttons. A rich comment can't be edited here. */
		canEdit?: (comment: ThreadComment) => boolean;
		/** False hides the visible title, for a thread already named by its tab. Screen readers still get it. */
		heading?: boolean;
		/** Drawn above the composer, such as a question waiting on an answer. */
		footer?: Snippet;
		class?: string;
	}

	let {
		comments,
		events = [],
		locale = "en-GB",
		loading = false,
		labels: labelOverrides,
		avatar,
		attachments,
		anchorChip,
		when = (comment) => shortDate(comment.createdAt, { locale }),
		whenEvent = (event) => shortDate(event.at, { locale }),
		onPost,
		onEdit,
		onDelete,
		onResolve,
		onAnchor,
		canEdit = () => false,
		heading = true,
		footer,
		class: className,
	}: Props = $props();

	let labels = $derived(resolveThreadLabels(labelOverrides));
	let nodes = $derived(buildThread(comments));
	let resolved = $derived(resolvedCount(nodes));
	let showResolved = $state(false);
	// The filter changes which rows show, and nothing joined or left, so its rows come and go at once.
	let filtering = $state(false);
	let shown = $derived(showResolved ? nodes : nodes.filter((node) => !node.comment.resolved));
	let items = $derived(interleave(shown, events));

	let draft = $state("");
	let replyTo = $state<string | null>(null);
	let replyDraft = $state("");
	/** The box whose words are on their way, and the one whose words didn't go. */
	let sending = $state<Box | null>(null);
	let failed = $state<Box | null>(null);
	let editingId = $state<string | null>(null);
	let editDraft = $state("");
	let threadEl: HTMLElement | undefined = $state();
	let live: ReturnType<typeof LiveRegion> | undefined = $state();

	// Comments already here when the thread opens, or when a load ends, aren't news. One that
	// arrives later is read out, since nothing else tells someone reading further up. An agent's
	// reply that opens empty waits until it has words.
	const heard = new Set<string>();
	let quiet = true;
	$effect(() => {
		const fresh = comments.filter(
			(comment) => (comment.body.trim() || comment.content) && !heard.has(comment.id),
		);
		for (const comment of fresh) heard.add(comment.id);
		const last = quiet ? undefined : fresh.at(-1);
		quiet = loading;
		if (last) void live?.announce(`${last.author.name}: ${last.body.trim().slice(0, 200)}`);
	});

	function filterResolved(show: boolean): void {
		filtering = true;
		showResolved = show;
		void tick().then(() => (filtering = false));
	}

	/** Runs a write for one box. A throw still reaches the host's error log. */
	async function write(box: Box, job: () => unknown): Promise<boolean> {
		if (sending) return false;
		sending = box;
		failed = null;
		void live?.announce(labels.sending);
		let ok = false;
		try {
			ok = (await job()) !== false;
			return ok;
		} finally {
			sending = null;
			if (!ok) failed = box;
		}
	}

	async function post(box: Box, body: string, parentId: string | null): Promise<boolean> {
		const text = body.trim();
		if (!text || !onPost) return false;
		return write(box, () => onPost({ body: text, parentId }));
	}

	/** The new comment unfolds above the box and pushes it out of the scroller, so the box follows. */
	function keepComposerInView(): void {
		const box = threadEl?.querySelector<HTMLElement>("[data-thread-composer]")?.parentElement;
		if (!threadEl || !box) return;
		const follow = new ResizeObserver(() => revealInScroller(box));
		follow.observe(threadEl);
		setTimeout(() => follow.disconnect(), durationMs("slow"));
	}

	async function sendRoot(): Promise<void> {
		if (!(await post("root", draft, null))) return;
		draft = "";
		keepComposerInView();
		// The emptied draft disables Send, which would drop focus to the page.
		if (document.activeElement?.closest("[data-thread-box]")) {
			await focusAfterRender(threadEl, "[data-thread-composer]");
		}
	}

	async function sendReply(): Promise<void> {
		const parentId = replyTo;
		if ((await post("reply", replyDraft, parentId)) && replyTo === parentId) closeReply();
	}

	// WHY not `autofocus`: Svelte skips it while the Reply button, still folding, holds focus.
	function openReply(id: string): void {
		replyTo = id;
		replyDraft = "";
		if (failed === "reply") failed = null;
		void focusAfterRender(threadEl, `[data-thread-reply-box="${CSS.escape(id)}"]`);
	}

	function closeReply(): void {
		const parentId = replyTo;
		replyDraft = "";
		replyTo = null;
		void focusAfterRender(threadEl, `[data-thread-reply="${CSS.escape(parentId ?? "")}"]`);
	}

	function onBoxKey(event: KeyboardEvent, send: () => Promise<void>, close?: () => void): void {
		if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
			event.preventDefault();
			void send();
		} else if (event.key === "Escape" && close) {
			event.preventDefault();
			close();
		}
	}

	function openEdit(comment: ThreadComment): void {
		editingId = comment.id;
		editDraft = comment.body;
		if (failed === "edit") failed = null;
		void focusAfterRender(threadEl, `[data-thread-edit-box="${CSS.escape(comment.id)}"]`);
	}

	function closeEdit(id: string): void {
		editingId = null;
		void focusAfterRender(threadEl, `[data-thread-edit="${CSS.escape(id)}"]`);
	}

	async function saveEdit(comment: ThreadComment): Promise<void> {
		const body = editDraft.trim();
		const saved =
			!body || body === comment.body || (await write("edit", () => onEdit?.(comment, body)));
		if (saved && editingId === comment.id) closeEdit(comment.id);
	}

	/** The rows to land on when this one goes: the next, then the one before, the composer, the thread. */
	function around(comment: ThreadComment): (string | HTMLElement | undefined)[] {
		const ids = [...(threadEl?.querySelectorAll<HTMLElement>("[data-comment]") ?? [])].map(
			(el) => el.dataset.comment ?? "",
		);
		const at = ids.indexOf(comment.id);
		return [
			...[...ids.slice(at + 1), ...ids.slice(0, at).reverse()].map(
				(id) => `[data-comment="${CSS.escape(id)}"]`,
			),
			"[data-thread-composer]",
			threadEl,
		];
	}

	async function remove(comment: ThreadComment): Promise<void> {
		const targets = around(comment);
		await onDelete?.(comment);
		await focusAfterRender(threadEl, ...targets);
	}

	// A resolved conversation folds away, and its button takes focus with it.
	async function resolve(comment: ThreadComment): Promise<void> {
		const targets = around(comment);
		await onResolve?.(comment, !comment.resolved);
		await tick();
		const row = threadEl?.querySelector(`[data-comment="${CSS.escape(comment.id)}"]`);
		if (row && !row.closest("[inert]")) return;
		void live?.announce(labels.resolved);
		await focusAfterRender(threadEl, ...targets);
	}
</script>

{#snippet failure(box: Box)}
	{#if failed === box}
		<FieldError class="me-auto min-w-0 ps-1 text-xs text-pretty">{labels.failed}</FieldError>
	{/if}
{/snippet}

{#snippet composer(
	value: string,
	placeholder: string,
	onSend: () => Promise<void>,
	set: (next: string) => void,
	isReply: boolean,
)}
	{const box = $derived<Box>(isReply ? "reply" : "root")}
	<div class="focus-box rounded-lg border border-input" data-thread-box>
		<textarea
			{value}
			oninput={(event) => set(event.currentTarget.value)}
			onkeydown={(event) => onBoxKey(event, onSend, isReply ? closeReply : undefined)}
			readonly={sending === box}
			rows={2}
			{placeholder}
			aria-label={placeholder}
			data-thread-composer={isReply ? undefined : ""}
			data-thread-reply-box={isReply ? replyTo : undefined}
			class="focus-bare block max-h-60 min-h-16 w-full resize-none border-0 bg-transparent px-3 py-2 text-sm leading-relaxed any-pointer-coarse:text-base [field-sizing:content] placeholder:text-muted-foreground"
		></textarea>
		<div class="flex items-center justify-end gap-3 px-2 pb-2">
			{@render failure(box)}
			<Button size="sm" onclick={onSend} disabled={!value.trim()} loading={sending === box}>
				{isReply ? labels.reply : labels.send}
			</Button>
		</div>
	</div>
{/snippet}

{#snippet row(comment: ThreadComment, isRoot: boolean)}
	<div
		data-comment={comment.id}
		tabindex="-1"
		class="group/row hover-row relative flex gap-3 rounded-md outline-none focus-visible:shadow-(--ring-focus)"
	>
		<span class="relative size-6 shrink-0">
			{#if avatar}
				{@render avatar(comment)}
			{:else if comment.author.kind === "agent"}
				<!-- Hidden, like a person's face: the name beside it is the one to read. -->
				<AgentAvatar
					name={comment.author.name}
					size={24}
					paused
					interactive={false}
					aria-hidden="true"
				/>
			{:else}
				<Avatar.Root size="sm" aria-hidden="true">
					<Avatar.Image src={comment.author.avatar} alt="" />
					<Avatar.Fallback>{initial(comment.author.name)}</Avatar.Fallback>
				</Avatar.Root>
			{/if}
		</span>

		<div class="min-w-0 flex-1">
			<div class="flex min-h-6 flex-wrap items-center gap-x-2">
				<span class="truncate text-(length:--text-control) font-medium" title={comment.author.name}>
					{comment.author.name}
				</span>
				{#if comment.author.kind === "agent"}
					<span class="sr-only">{labels.agent}</span>
				{/if}
				<time datetime={comment.createdAt} class="text-xs text-muted-foreground tabular-nums">
					{when(comment)}
				</time>
				{#if comment.edited}
					<span class="text-xs text-muted-foreground">{labels.edited}</span>
				{/if}
				{#if comment.anchor}
					{#if anchorChip}
						{@render anchorChip(comment)}
					{:else if onAnchor}
						<!-- The chip draws the button; the button brings the press, the ring and the 44px. -->
						<Button
							variant="ghost"
							size="sm"
							class="h-5 rounded-sm border-0 px-0 any-pointer-coarse:h-5 any-pointer-coarse:px-0"
							onclick={() => onAnchor(comment)}
						>
							<TagChip>
								{#snippet icon()}<MapPin
										aria-hidden="true"
										weight="bold"
									/>{/snippet}{labels.pinned}
							</TagChip>
						</Button>
					{:else}
						<TagChip>
							{#snippet icon()}<MapPin aria-hidden="true" weight="bold" />{/snippet}{labels.pinned}
						</TagChip>
					{/if}
				{/if}
				{#if editingId !== comment.id}
					<!-- WHY h-6: the buttons are taller than the name's line, so they pushed the name and the
					     time below the middle of the face beside them. -->
					<span class="row-action ms-auto flex h-6 items-center gap-0.5">
						{#if isRoot && onResolve}
							<Button
								variant="ghost"
								size="sm"
								icon
								aria-label={comment.resolved ? labels.unresolve : labels.resolve}
								aria-pressed={comment.resolved ?? false}
								onclick={() => resolve(comment)}
							>
								<Check class="size-3.5" aria-hidden="true" />
							</Button>
						{/if}
						{#if canEdit(comment)}
							{#if onEdit && !comment.content}
								<Button
									variant="ghost"
									size="sm"
									icon
									aria-label={labels.edit}
									data-thread-edit={comment.id}
									onclick={() => openEdit(comment)}
								>
									<PencilSimple class="size-3.5" aria-hidden="true" />
								</Button>
							{/if}
							{#if onDelete}
								<Button
									variant="ghost"
									size="sm"
									icon
									aria-label={labels.delete}
									onclick={() => remove(comment)}
								>
									<Trash class="size-3.5" aria-hidden="true" />
								</Button>
							{/if}
						{/if}
					</span>
				{/if}
			</div>

			{#if editingId === comment.id}
				<Textarea
					bind:value={editDraft}
					rows={3}
					aria-label={labels.edit}
					data-thread-edit-box={comment.id}
					readonly={sending === "edit"}
					onkeydown={(event) =>
						onBoxKey(
							event,
							() => saveEdit(comment),
							() => closeEdit(comment.id),
						)}
					class="mt-1 resize-y leading-relaxed"
				/>
				<div class="mt-2 flex items-center justify-end gap-1.5">
					{@render failure("edit")}
					<Button variant="ghost" size="sm" onclick={() => closeEdit(comment.id)}>
						{labels.cancel}
					</Button>
					<Button size="sm" loading={sending === "edit"} onclick={() => saveEdit(comment)}>
						{labels.save}
					</Button>
				</div>
			{:else if comment.content}
				<div
					class="text-sm leading-relaxed [--content-gap:0.5em] [--content-leading:1.625] [--content-size:var(--text-sm)]"
				>
					<RichRenderer content={comment.content} />
				</div>
			{:else}
				<ThreadBody text={comment.body} more={labels.showMore} less={labels.showLess} />
			{/if}

			{@render attachments?.(comment)}
		</div>
	</div>
{/snippet}

{#snippet root(node: ThreadNode)}
	{const open = $derived(Boolean(onPost) && !node.comment.resolved)}
	<div
		class={cn(
			"flex flex-col gap-3 transition-opacity duration-quick ease-smooth-out",
			node.comment.resolved && "opacity-60",
		)}
		data-resolved={node.comment.resolved || undefined}
	>
		{@render row(node.comment, true)}
		{#if node.comment.resolved}
			<div class="t-row" in:rowIn out:rowOut>
				<div><span class="ms-9 text-xs text-muted-foreground">{labels.resolved}</span></div>
			</div>
		{/if}
		{#if node.replies.length > 0}
			<div class="t-row" in:rowIn out:rowOut>
				<div>
					<ol class="ms-3 flex flex-col gap-3 border-s border-border ps-6">
						{#each node.replies as reply (reply.id)}
							<li class="t-row" in:rowIn out:rowOut>
								<div>{@render row(reply, false)}</div>
							</li>
						{/each}
					</ol>
				</div>
			</div>
		{/if}
		<!-- One chain, so the button folds as the box opens. -->
		{#if open && replyTo === node.comment.id}
			<div class="t-row" in:rowIn out:rowOut>
				<div>
					<div class="ms-9">
						{@render composer(
							replyDraft,
							labels.replyPlaceholder,
							sendReply,
							(next) => (replyDraft = next),
							true,
						)}
					</div>
				</div>
			</div>
		{:else if open}
			<div class="t-row" in:rowIn out:rowOut>
				<div>
					<Button
						variant="ghost"
						size="sm"
						class="ms-6.5 w-fit any-pointer-coarse:ms-6"
						data-thread-reply={node.comment.id}
						onclick={() => openReply(node.comment.id)}
					>
						<ArrowBendDownRight class="size-3.5" aria-hidden="true" />{labels.reply}
					</Button>
				</div>
			</div>
		{/if}
	</div>
{/snippet}

<section
	bind:this={threadEl}
	tabindex="-1"
	aria-label={labels.title}
	class={cn("flex flex-col gap-3 outline-none", className)}
>
	<LiveRegion bind:this={live} />
	<div class={cn("flex h-7 items-center justify-between", !heading && resolved === 0 && "sr-only")}>
		<h2 class={cn("text-xs font-medium text-muted-foreground", !heading && "sr-only")}>
			{labels.title}
		</h2>
		{#if resolved > 0}
			<!-- A filter on the list, so it reports pressed, not expanded. The wash it had as an
			     expanded ghost button moves to aria-pressed. -->
			<Toggle.Root bind:pressed={() => showResolved, filterResolved}>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="ghost"
						size="sm"
						class="aria-pressed:bg-foreground/6 aria-pressed:text-foreground"
					>
						{showResolved ? labels.hideResolved : fillCount(labels.showResolved, resolved)}
					</Button>
				{/snippet}
			</Toggle.Root>
		{/if}
	</div>

	{#if loading}
		<ol class="flex flex-col gap-4" aria-busy="true">
			{#each [0, 1] as placeholder (placeholder)}
				<li class="flex gap-3">
					<Skeleton class="size-6 shrink-0 rounded-full" />
					<div class="flex flex-1 flex-col gap-2">
						<Skeleton class="h-3.5 w-28" />
						<Skeleton class="h-3.5 w-full" />
					</div>
				</li>
			{/each}
		</ol>
	{:else}
		{#if items.length > 0}
			<!-- The first comment in and the last one out move with their list. -->
			<div class="t-row" in:rowIn out:rowOut>
				<div>
					<ol class="flex flex-col gap-4">
						{#each items as item (item.key)}
							<li class="t-row" in:rowIn={{ live: !filtering }} out:rowOut={{ live: !filtering }}>
								<div>
									{#if item.type === "events"}
										<ThreadEvents events={item.events} when={whenEvent} />
									{:else}
										{@render root(item.node)}
									{/if}
								</div>
							</li>
						{/each}
					</ol>
				</div>
			</div>
		{:else if !onPost && nodes.length === 0}
			<p class="text-(length:--text-control) text-muted-foreground">{labels.empty}</p>
		{/if}
	{/if}

	{@render footer?.()}

	{#if onPost}
		{@render composer(draft, labels.placeholder, sendRoot, (next) => (draft = next), false)}
	{/if}
</section>
