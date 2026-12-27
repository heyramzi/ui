<script lang="ts">
	import { tick, type Snippet } from "svelte";
	import { Toggle } from "bits-ui";
	import { ArrowBendDownRight, Check, MapPin, PencilSimple, Trash } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import { rowIn, rowOut } from "#src/animations/list-row.js";
	import { focusAfterRender } from "#src/lib/focus.js";
	import { shortDate } from "#src/lib/dates.js";
	import { initial } from "#src/lib/initials.js";
	import { AgentAvatar } from "#src/agents/index.js";
	import RichRenderer from "#src/editor/renderer.svelte";
	import * as Avatar from "#src/ui/avatar/index.js";
	import { Skeleton } from "#src/ui/skeleton/index.js";
	import { Button } from "#src/ui/button/index.js";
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
		/** Returns false to keep the draft. Without it no composer shows. */
		onPost?: (post: ThreadPost) => void | boolean | Promise<void | boolean>;
		onEdit?: (comment: ThreadComment, body: string) => void | Promise<void>;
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
	let sending = $state(false);
	let editingId = $state<string | null>(null);
	let editDraft = $state("");
	let threadEl: HTMLElement | undefined = $state();

	function filterResolved(show: boolean): void {
		filtering = true;
		showResolved = show;
		void tick().then(() => (filtering = false));
	}

	async function post(body: string, parentId: string | null): Promise<boolean> {
		const text = body.trim();
		if (!text || sending || !onPost) return false;
		sending = true;
		try {
			return (await onPost({ body: text, parentId })) !== false;
		} finally {
			sending = false;
		}
	}

	async function sendRoot(): Promise<void> {
		if (await post(draft, null)) draft = "";
		// The emptied draft disables Send, which drops focus to the page.
		if (document.activeElement === document.body) {
			await focusAfterRender(threadEl, "[data-thread-composer]");
		}
	}

	async function sendReply(): Promise<void> {
		if (await post(replyDraft, replyTo)) closeReply();
	}

	// WHY not `autofocus`: Svelte skips it while the Reply button, still folding, holds focus.
	function openReply(id: string): void {
		replyTo = id;
		replyDraft = "";
		void focusAfterRender(threadEl, `[data-thread-reply-box="${CSS.escape(id)}"]`);
	}

	function closeReply(): void {
		const parentId = replyTo;
		replyDraft = "";
		replyTo = null;
		void focusAfterRender(threadEl, `[data-thread-reply="${CSS.escape(parentId ?? "")}"]`);
	}

	function onComposerKey(event: KeyboardEvent, send: () => Promise<void>, isReply: boolean): void {
		if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
			event.preventDefault();
			void send();
		} else if (event.key === "Escape" && isReply) {
			event.preventDefault();
			closeReply();
		}
	}

	function openEdit(comment: ThreadComment): void {
		editingId = comment.id;
		editDraft = comment.body;
		void focusAfterRender(threadEl, `[data-thread-edit-box="${CSS.escape(comment.id)}"]`);
	}

	function closeEdit(id: string): void {
		editingId = null;
		void focusAfterRender(threadEl, `[data-thread-edit="${CSS.escape(id)}"]`);
	}

	async function saveEdit(comment: ThreadComment): Promise<void> {
		const body = editDraft.trim();
		closeEdit(comment.id);
		if (!body || body === comment.body) return;
		await onEdit?.(comment, body);
	}

	// Focus lands on the next comment still shown, then the one before, the composer, the thread.
	async function remove(comment: ThreadComment): Promise<void> {
		const ids = [...(threadEl?.querySelectorAll<HTMLElement>("[data-comment]") ?? [])].map(
			(el) => el.dataset.comment ?? "",
		);
		const at = ids.indexOf(comment.id);
		const around = [...ids.slice(at + 1), ...ids.slice(0, at).reverse()];
		await onDelete?.(comment);
		await focusAfterRender(
			threadEl,
			...around.map((id) => `[data-comment="${CSS.escape(id)}"]`),
			"[data-thread-composer]",
			threadEl,
		);
	}
</script>

{#snippet composer(
	value: string,
	placeholder: string,
	onSend: () => Promise<void>,
	set: (next: string) => void,
	isReply: boolean,
)}
	<div class="focus-box rounded-lg border border-input">
		<textarea
			{value}
			oninput={(event) => set(event.currentTarget.value)}
			onkeydown={(event) => onComposerKey(event, onSend, isReply)}
			rows={2}
			{placeholder}
			aria-label={placeholder}
			data-thread-composer={isReply ? undefined : ""}
			data-thread-reply-box={isReply ? replyTo : undefined}
			class="focus-bare block max-h-60 min-h-16 w-full resize-none border-0 bg-transparent px-3 py-2 text-sm leading-relaxed [field-sizing:content] placeholder:text-muted-foreground"
		></textarea>
		<div class="flex justify-end px-2 pb-2">
			<Button size="sm" onclick={onSend} disabled={!value.trim() || sending}>
				{sending ? labels.sending : isReply ? labels.reply : labels.send}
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
				<AgentAvatar name={comment.author.name} size={24} paused interactive={false} />
			{:else}
				<Avatar.Root size="sm" aria-hidden="true">
					<Avatar.Image src={comment.author.avatar} alt="" />
					<Avatar.Fallback>{initial(comment.author.name)}</Avatar.Fallback>
				</Avatar.Root>
			{/if}
		</span>

		<div class="min-w-0 flex-1">
			<div class="flex min-h-6 flex-wrap items-center gap-x-2">
				<span class="truncate text-(length:--text-control) font-medium">{comment.author.name}</span>
				{#if comment.author.kind === "agent"}
					<span class="sr-only">{labels.agent}</span>
				{/if}
				<span class="text-xs text-muted-foreground tabular-nums">{when(comment)}</span>
				{#if comment.edited}
					<span class="text-xs text-muted-foreground">{labels.edited}</span>
				{/if}
				{#if comment.anchor}
					{#if anchorChip}
						{@render anchorChip(comment)}
					{:else if onAnchor}
						<button
							type="button"
							class="rounded-sm outline-none focus-visible:shadow-[var(--ring-focus)]"
							onclick={() => onAnchor(comment)}
						>
							<TagChip>
								{#snippet icon()}<MapPin
										aria-hidden="true"
										weight="bold"
									/>{/snippet}{labels.pinned}
							</TagChip>
						</button>
					{:else}
						<TagChip>
							{#snippet icon()}<MapPin aria-hidden="true" weight="bold" />{/snippet}{labels.pinned}
						</TagChip>
					{/if}
				{/if}
				{#if editingId !== comment.id}
					<span class="row-action ms-auto flex gap-0.5">
						{#if isRoot && onResolve}
							<Button
								variant="ghost"
								size="sm"
								icon
								aria-label={comment.resolved ? labels.unresolve : labels.resolve}
								aria-pressed={comment.resolved ?? false}
								onclick={() => onResolve(comment, !comment.resolved)}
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
					onkeydown={(event) => {
						if (event.key !== "Escape") return;
						event.preventDefault();
						closeEdit(comment.id);
					}}
					class="mt-1 resize-y leading-relaxed"
				/>
				<div class="mt-2 flex justify-end gap-1.5">
					<Button variant="ghost" size="sm" onclick={() => closeEdit(comment.id)}>
						{labels.cancel}
					</Button>
					<Button size="sm" onclick={() => saveEdit(comment)}>{labels.save}</Button>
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
						class="ms-9 w-fit"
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
		{:else if !onPost}
			<p class="text-(length:--text-control) text-muted-foreground">{labels.empty}</p>
		{/if}
	{/if}

	{@render footer?.()}

	{#if onPost}
		{@render composer(draft, labels.placeholder, sendRoot, (next) => (draft = next), false)}
	{/if}
</section>
