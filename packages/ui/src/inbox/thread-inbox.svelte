<script lang="ts">
	import { tick, untrack, type Snippet } from "svelte";
	import {
		ArrowRight,
		ArrowSquareOut,
		Bell,
		BellSlash,
		Check,
		Checks,
		Circle,
		EnvelopeSimple,
		EnvelopeSimpleOpen,
		EyeSlash,
		Sparkle,
		Tray,
		UserPlus,
	} from "phosphor-svelte";
	import { rowIn, rowOut } from "#src/animations/list-row.js";
	import DetailHeader from "#src/components/list-page/detail-header.svelte";
	import DetailPanel from "#src/lib/panel.svelte";
	import FilterItem from "#src/components/list-page/filter-item.svelte";
	import FilterPopover from "#src/components/list-page/filter-popover.svelte";
	import MasterDetail from "#src/components/list-page/master-detail.svelte";
	import RailBody from "#src/components/list-page/rail-body.svelte";
	import EmptyState from "#src/components/list-page/empty-state.svelte";
	import RailHead from "#src/components/list-page/rail-head.svelte";
	import RailRow from "#src/components/list-page/rail-row.svelte";
	import { filterSectionClass } from "#src/components/list-page/filter-section.js";
	import { queueRailClass, queueRailWidth } from "#src/components/list-page/queue-rail.js";
	import { setToolbarDensity } from "#src/components/toolbar/toolbar-density.js";
	import SegmentedFilter from "#src/components/segmented/segmented-filter.svelte";
	import WorkWell from "#src/components/work-parts/work-well.svelte";
	import { Button } from "#src/ui/button/index.js";
	import { Kbd, KbdGroup } from "#src/ui/kbd/index.js";
	import { focusAfterRender } from "#src/lib/focus.js";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { cn } from "#src/lib/utils.js";
	import StatusPill from "#src/status/status-pill.svelte";
	import {
		Thread,
		type ThreadComment,
		type ThreadEvent,
		type ThreadLabels,
	} from "#src/thread/index.js";
	import InboxCard from "#src/work/inbox/inbox-card.svelte";
	import { whenOf } from "#src/work/inbox/inbox-logic.js";
	import { safeHref } from "#src/lib/safe-href.js";
	import type { InboxItem, InboxVerdict } from "#src/work/inbox/inbox-types.js";
	import {
		NO_FILTER,
		actorNames,
		sentenceOf,
		isEvent,
		filterThreads,
		inboxKeyOf,
		resolveInboxLabels,
		snoozeChoices,
		subjectTypes,
		threadsOf,
	} from "#src/inbox/logic.js";
	import {
		ALL,
		type InboxActor,
		type InboxEntry,
		type InboxFilter,
		type InboxLabels,
		type InboxSnooze,
		type InboxSubject,
		type InboxThread,
	} from "#src/inbox/types.js";

	interface Props {
		entries: InboxEntry[];
		/** The key of the open thread. Without a match the first thread opens. */
		selected?: string;
		/** Threads with unread entries come first. */
		unreadFirst?: boolean;
		labels?: Partial<InboxLabels>;
		/** Display names for subject types, such as `{ task: "Tasks" }`. A missing type shows as written. */
		typeLabels?: Record<string, string>;
		/** Replaces the default avatar for a person or an agent, drawn in a 24px slot. */
		avatar?: Snippet<[InboxActor]>;
		/** A badge for the subject's status, drawn by the host with its own status map. */
		status?: Snippet<[InboxSubject]>;
		/** Replaces a pinned proposal's summary lines. */
		renderProposal?: Snippet<[InboxItem]>;
		/** Content under an entry's text, such as links to what it mentions. */
		attachments?: Snippet<[InboxEntry]>;
		/** The words of the thread under the pinned card, such as its "Activity" heading. */
		threadLabels?: Partial<ThreadLabels>;
		/** How a timestamp reads. Defaults to a relative time. */
		when?: (at: string) => string;
		onSelect?: (thread: InboxThread) => void;
		/** `read` is true when the thread had unread entries, so the host marks them all read. */
		onRead?: (thread: InboxThread, read: boolean) => void;
		/** Alt+U: mark every thread read. */
		onReadAll?: () => void;
		onSnooze?: (request: InboxSnooze) => void;
		/** The host is passing snoozed threads too, each with `subject.snoozedUntil`. */
		showSnoozed?: boolean;
		/** Adds "Show snoozed" to the filter. The host passes the snoozed entries or stops. */
		onShowSnoozed?: (show: boolean) => void;
		/** `h` on a snoozed thread brings it back now. */
		onUnsnooze?: (thread: InboxThread) => void;
		/** Shift+S on a thread whose `subject.followed` is set. */
		onUnfollow?: (thread: InboxThread) => void;
		/**
		 * Backspace: take the thread out of the inbox. The host stops passing its entries, and new
		 * activity can bring it back. A thread holding a pending proposal can't be cleared.
		 */
		onClear?: (thread: InboxThread) => void;
		/** Shift+Backspace: clear every thread with nothing unread and no pending proposal. */
		onClearRead?: (threads: InboxThread[]) => void;
		onDecide?: (verdict: InboxVerdict, thread: InboxThread) => void;
		class?: string;
	}

	let {
		entries,
		selected = $bindable(),
		unreadFirst = false,
		labels: labelOverrides,
		typeLabels = {},
		avatar,
		status,
		renderProposal,
		attachments,
		threadLabels,
		when = (at) => whenOf(at),
		onSelect,
		onRead,
		onReadAll,
		onSnooze,
		showSnoozed = false,
		onShowSnoozed,
		onUnsnooze,
		onUnfollow,
		onClear,
		onClearRead,
		onDecide,
		class: className,
	}: Props = $props();

	let labels = $derived(resolveInboxLabels(labelOverrides));
	// The inbox opens on what waits on the person. For info holds everything else.
	let filter = $state<InboxFilter>({ ...NO_FILTER, view: "needs-you" });
	let snoozing = $state(false);
	// A filter changes which rows show, and no thread left, so its rows come and go at once.
	let filtering = $state(false);
	const uid = $props.id();
	const snoozeChoicesId = `${uid}-snooze`;
	let pane = $state<"rail" | "detail">("rail");
	let root = $state<HTMLDivElement>();
	let cards = $state<Record<string, ReturnType<typeof InboxCard> | null>>({});

	let all = $derived(threadsOf(entries, { unreadFirst }));
	let visible = $derived(filterThreads(all, filter));
	let types = $derived(subjectTypes(all));
	let people = $derived(actorNames(all));
	// Plain, not state: only `current` reads them, to find its way back to the thread that was open.
	let openKey: string | undefined;
	let openAt = 0;
	// WHY not `visible[0]` as the fallback: a new message moves its thread to the top, which swapped
	// the thread someone was reading. When the open thread leaves, the one below takes its place.
	let current = $derived.by(() => {
		const at = (key?: string) => visible.findIndex((thread) => thread.key === key);
		const found = [at(selected), at(openKey), Math.min(openAt, visible.length - 1)].find(
			(index) => index >= 0,
		);
		if (found === undefined) return undefined;
		openAt = found;
		openKey = visible[found].key;
		return visible[found];
	});
	let filtered = $derived(filter.type !== ALL || filter.who !== ALL);
	let emptyTitle = $derived(
		filtered
			? labels.emptyFiltered
			: filter.view === "needs-you"
				? labels.emptyNeedsYou
				: labels.empty,
	);
	let needsYouCount = $derived(all.filter((thread) => thread.needsYou).length);
	let narrowed = $derived(
		Number(filter.type !== ALL) + Number(filter.who !== ALL) + Number(showSnoozed),
	);
	let anyUnread = $derived(all.some((thread) => thread.unread > 0));
	let views = $derived<{ value: InboxFilter["view"]; label: string; count: number }[]>([
		{ value: "needs-you", label: labels.needsYou, count: needsYouCount },
		{ value: "info", label: labels.forInfo, count: all.length - needsYouCount },
	]);
	let readThreads = $derived(
		all.filter((thread) => thread.unread === 0 && thread.pending.length === 0),
	);
	let canReadAll = $derived(Boolean(onReadAll) && anyUnread);
	let canClearRead = $derived(Boolean(onClearRead) && readThreads.length > 0);
	// Beside those two buttons the tabs had no room for their words, so the filter keeps its icon alone.
	setToolbarDensity({
		compact: false,
		get tight() {
			return canReadAll || canClearRead;
		},
	});
	let pinned = $derived(current?.pending[0]);
	let rest = $derived(current?.entries.filter((entry) => !current.pending.includes(entry)) ?? []);
	let byId = $derived(new Map(rest.map((entry) => [entry.id, entry])));
	let comments = $derived(
		rest
			.filter((entry) => !isEvent(entry))
			.map((entry): ThreadComment => ({
				id: entry.id,
				author: entry.actor,
				body: entry.body ?? "",
				createdAt: entry.at,
			})),
	);
	let events = $derived(
		rest.filter(isEvent).map((entry): ThreadEvent => ({
			id: entry.id,
			title: sentenceOf(entry, labels),
			at: entry.at,
			icon: entry.kind === "status" ? ArrowRight : entry.kind === "assigned" ? UserPlus : Sparkle,
		})),
	);

	let live = $state<ReturnType<typeof LiveRegion>>();
	const heard = new Set<string>();
	let mounted = false;

	// The rail redraws in silence, so an entry that arrives is read out. The open thread reads its
	// own comments, and a first load of many isn't news.
	$effect(() => {
		const fresh = entries.filter((entry) => !heard.has(entry.id));
		const filling = !mounted || (heard.size === 0 && fresh.length > 1);
		mounted = true;
		for (const entry of fresh) heard.add(entry.id);
		if (filling) return;
		untrack(() => {
			const ids = new Set(fresh.map((entry) => entry.id));
			const thread = all.find(
				(one) =>
					!one.subject.snoozedUntil &&
					(one.key !== current?.key || isEvent(lastEntry(one))) &&
					ids.has(lastEntry(one).id) &&
					!lastEntry(one).read,
			);
			if (thread) {
				void live?.announce(`${thread.subject.title}: ${sentenceOf(lastEntry(thread), labels)}`);
			}
		});
	});

	// An answer, a snooze or the host itself can take the open thread away, and the focused button
	// with it. Focus then goes to the thread that opens in its place, or the keys go dead.
	let held = false;
	$effect.pre(() => {
		void current?.key;
		held = Boolean(root?.contains(document.activeElement));
	});
	let shownKey = untrack(() => current?.key);
	$effect(() => {
		const key = current?.key;
		untrack(() => {
			if (key === shownKey) return;
			shownKey = key;
			const detail = root?.querySelector(".inbox-detail");
			if (detail) detail.scrollTop = 0;
			if (!key) {
				// Stacked, the record pane has nothing left to show.
				pane = "rail";
				void live?.announce(emptyTitle);
			}
			const active = document.activeElement;
			const lost = !root?.contains(active) || active?.closest("[inert]");
			if (held && lost) void focusCurrent();
		});
	});

	function refilter(change: () => void): void {
		openAt = 0;
		filtering = true;
		change();
		void tick().then(() => (filtering = false));
	}

	/**
	 * Puts focus on the open thread's row, or on the record where a phone hides the rail. A row on
	 * its way out still reads as current.
	 */
	async function focusCurrent(): Promise<void> {
		await focusAfterRender(
			root,
			'.md-rail li:not([inert]) [aria-current="page"]',
			current ? ".md-detail" : undefined,
			root,
		);
	}

	/** Runs a job that takes the open thread away. Focus in its row or the snooze row moves on, or the keys go dead. */
	function leave(job: () => void): void {
		const held = document.activeElement?.closest(`.md-rail, #${CSS.escape(snoozeChoicesId)}`);
		job();
		if (held && root?.contains(held)) void focusCurrent();
	}

	function open(thread: InboxThread): void {
		selected = thread.key;
		snoozing = false;
		onSelect?.(thread);
	}

	async function move(step: number): Promise<void> {
		if (!visible.length) return;
		const from = current ? visible.indexOf(current) : -1;
		open(visible[Math.max(0, Math.min(visible.length - 1, from + step))]);
		await focusCurrent();
	}

	function toggleRead(): void {
		if (current) onRead?.(current, current.unread > 0);
	}

	function snooze(until: Date): void {
		leave(() => {
			if (current) onSnooze?.({ thread: current, until });
			snoozing = false;
		});
	}

	/** A snoozed thread comes back at once. Any other opens the snooze row. */
	function snoozeKey(): void {
		if (current?.subject.snoozedUntil && onUnsnooze) onUnsnooze(current);
		else snoozing = !snoozing;
	}

	function unfollow(): void {
		if (current?.subject.followed) onUnfollow?.(current);
	}

	function readAll(): void {
		if (anyUnread) onReadAll?.();
	}

	/** Clears the open thread and opens the one below it, or above it at the end of the list. */
	function clear(): void {
		if (!current || !onClear || current.pending.length > 0) return;
		const gone = current;
		const index = visible.indexOf(gone);
		const next = visible[index + 1] ?? visible[index - 1];
		leave(() => {
			if (next) selected = next.key;
			snoozing = false;
			onClear(gone);
		});
	}

	function clearRead(): void {
		if (onClearRead && readThreads.length > 0) onClearRead(readThreads);
	}

	function onkeydown(event: KeyboardEvent): void {
		if (snoozing && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.altKey) {
			const choice = snoozeChoices(new Date())[Number(event.key) - 1];
			if (choice) {
				event.preventDefault();
				snooze(choice.until);
				return;
			}
			if (event.key === "Escape") {
				const inside = document.activeElement?.closest(`#${CSS.escape(snoozeChoicesId)}`);
				snoozing = false;
				if (inside) {
					void focusAfterRender(root, `[aria-controls="${CSS.escape(snoozeChoicesId)}"]`);
				}
				return;
			}
		}
		const key = inboxKeyOf(event);
		if (!key) return;
		const card = pinned ? cards[pinned.id] : null;
		const actions = {
			next: () => move(1),
			previous: () => move(-1),
			toggleRead,
			readAll,
			snooze: snoozeKey,
			unfollow,
			clear,
			clearRead,
			approve: () => card?.approve(),
			decline: () => card?.decline(),
			steer: () => card?.steer(),
			edit: () => card?.edit(),
		};
		event.preventDefault();
		actions[key]();
	}

	function snoozeLabel(id: string): string {
		return id === "later"
			? labels.snoozeLater
			: id === "tomorrow"
				? labels.snoozeTomorrow
				: labels.snoozeNextWeek;
	}

	function lastEntry(thread: InboxThread): InboxEntry {
		return thread.entries[thread.entries.length - 1];
	}
</script>

{#snippet threadAvatar(comment: ThreadComment)}
	{@render avatar?.(comment.author)}
{/snippet}

{#snippet threadAttachments(comment: ThreadComment)}
	{const entry = $derived(byId.get(comment.id))}
	{#if entry}{@render attachments?.(entry)}{/if}
{/snippet}

{#snippet subjectStatus()}
	{#if current}{@render status?.(current.subject)}{/if}
{/snippet}

<!-- WHY the key handler sits on the region: the shortcuts work wherever focus is inside the inbox and nowhere else on the page. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
	role="region"
	aria-label={labels.title}
	bind:this={root}
	tabindex="-1"
	class={cn("flex h-full min-h-0 flex-col gap-3 outline-none focus-visible:shadow-none", className)}
	{onkeydown}
>
	<LiveRegion bind:this={live} />
	<!-- WHY *:shrink-0: the header and panels clip their overflow, so they squashed to a sliver
	     when an expanded card filled the pane. Now the pane scrolls. -->
	<MasterDetail
		bind:pane
		railWidth={queueRailWidth}
		railClass={queueRailClass}
		detailClass="inbox-detail flex flex-col gap-4 overflow-y-auto *:shrink-0"
		pad={false}
		backLabel={labels.title}
		class="min-h-0 flex-1"
	>
		{#snippet rail()}
			<RailHead>
				<div class="flex items-center gap-2 any-pointer-coarse:gap-1">
					<SegmentedFilter
						options={views}
						value={filter.view}
						onValueChange={(view) => refilter(() => (filter = { ...filter, view }))}
						ariaLabel={labels.title}
						class="min-w-0 flex-1"
					/>
					<FilterPopover
						label={labels.filter}
						count={narrowed}
						align="end"
						onClear={() =>
							refilter(() => {
								filter = { ...NO_FILTER, view: filter.view };
								if (showSnoozed) onShowSnoozed?.(false);
							})
						}
						clearLabel={labels.clearFilters}
					>
						{#if onShowSnoozed}
							<FilterItem
								checked={showSnoozed}
								onclick={() => refilter(() => onShowSnoozed(!showSnoozed))}
							>
								{labels.showSnoozed}
							</FilterItem>
						{/if}
						{#if types.length > 1}
							<p class={filterSectionClass()}>{labels.kind}</p>
							{#each [ALL, ...types] as type (type)}
								<FilterItem
									variant="radio"
									checked={filter.type === type}
									onclick={() => refilter(() => (filter = { ...filter, type }))}
								>
									{type === ALL ? labels.all : (typeLabels[type] ?? type)}
								</FilterItem>
							{/each}
						{/if}
						<p class={filterSectionClass()}>{labels.from}</p>
						{#each [ALL, ...people] as who (who)}
							<FilterItem
								variant="radio"
								checked={filter.who === who}
								onclick={() => refilter(() => (filter = { ...filter, who }))}
							>
								{who === ALL ? labels.anyone : who}
							</FilterItem>
						{/each}
					</FilterPopover>
					{#if canReadAll}
						<Button
							size="sm"
							variant="ghost"
							icon
							onclick={readAll}
							aria-label={labels.markAllRead}
							title={labels.markAllRead}
							aria-keyshortcuts="Alt+U"
						>
							<EnvelopeSimpleOpen aria-hidden="true" />
						</Button>
					{/if}
					{#if canClearRead}
						<Button
							size="sm"
							variant="ghost"
							icon
							onclick={clearRead}
							aria-label={labels.clearRead}
							title={labels.clearRead}
							aria-keyshortcuts="Shift+Backspace"
						>
							<Checks aria-hidden="true" />
						</Button>
					{/if}
				</div>
			</RailHead>
			<RailBody>
				<ol aria-label={labels.title}>
					{#each visible as thread (thread.key)}
						{const last = $derived(lastEntry(thread))}
						<li class="t-row" in:rowIn={{ live: !filtering }} out:rowOut={{ live: !filtering }}>
							<div>
								<RailRow
									title={thread.subject.title}
									titleLines={2}
									selected={current?.key === thread.key}
									onclick={() => open(thread)}
									preview={sentenceOf(last, labels)}
									meta={[
										thread.subject.ref,
										thread.subject.snoozedUntil
											? `${labels.snoozed} ${when(thread.subject.snoozedUntil)}`
											: when(thread.latestAt),
									]}
									metaTruncate="last"
								>
									{#snippet trailing()}
										{#if thread.subject.snoozedUntil}
											<BellSlash
												class="size-3.5 text-muted-foreground"
												aria-label={labels.snoozed}
											/>
										{:else if thread.needsYou}
											<StatusPill tone="warning">{labels.needsYou}</StatusPill>
										{:else if thread.unread > 0}
											<Circle
												weight="fill"
												class="size-2 text-primary"
												aria-label="{thread.unread} {labels.unread}"
											/>
										{/if}
									{/snippet}
								</RailRow>
							</div>
						</li>
					{:else}
						<li class="flex h-full flex-col items-center">
							<!-- Beside the record pane, that pane says it. -->
							<EmptyState size="sm" class="lg:hidden" icon={Tray} title={emptyTitle} />
							{#if filtered}
								<Button
									size="sm"
									variant="outline"
									onclick={() => refilter(() => (filter = { ...NO_FILTER, view: filter.view }))}
								>
									{labels.clearFilters}
								</Button>
							{/if}
						</li>
					{/each}
				</ol>
			</RailBody>
		{/snippet}

		{#snippet detail()}
			{#if current}
				<DetailHeader
					title={current.subject.title}
					meta={[current.subject.ref]}
					badge={status ? subjectStatus : undefined}
				>
					{#snippet actions()}
						<Button size="sm" variant="ghost" onclick={toggleRead} aria-keyshortcuts="u">
							{#if current.unread > 0}
								<EnvelopeSimpleOpen aria-hidden="true" />{labels.markRead}
							{:else}
								<EnvelopeSimple aria-hidden="true" />{labels.markUnread}
							{/if}
						</Button>
						{#if current.subject.snoozedUntil && onUnsnooze}
							<Button size="sm" variant="ghost" onclick={snoozeKey} aria-keyshortcuts="h">
								<Bell aria-hidden="true" />{labels.unsnooze}
							</Button>
						{:else}
							<Button
								size="sm"
								variant="ghost"
								onclick={snoozeKey}
								aria-expanded={snoozing}
								aria-controls={snoozeChoicesId}
								aria-keyshortcuts="h"
							>
								<BellSlash aria-hidden="true" />{labels.snooze}
							</Button>
						{/if}
						{#if onUnfollow && current.subject.followed}
							<Button size="sm" variant="ghost" onclick={unfollow} aria-keyshortcuts="Shift+S">
								<EyeSlash aria-hidden="true" />{labels.unfollow}
							</Button>
						{/if}
						{#if onClear && current.pending.length === 0}
							<Button size="sm" variant="ghost" onclick={clear} aria-keyshortcuts="Backspace">
								<Check aria-hidden="true" />{labels.clear}
							</Button>
						{/if}
						{#if safeHref(current.subject.href)}
							<Button size="sm" variant="ghost" href={safeHref(current.subject.href)}>
								<ArrowSquareOut aria-hidden="true" />{labels.open}
							</Button>
						{/if}
					{/snippet}
				</DetailHeader>

				{#if snoozing}
					<div class="t-row" in:rowIn out:rowOut>
						<div>
							<div
								id={snoozeChoicesId}
								class="flex flex-wrap gap-2"
								role="group"
								aria-label={labels.snooze}
							>
								{#each snoozeChoices(new Date()) as choice, index (choice.id)}
									<Button size="sm" variant="outline" onclick={() => snooze(choice.until)}>
										<Kbd class="max-sm:hidden">{index + 1}</Kbd>{snoozeLabel(choice.id)}
									</Button>
								{/each}
							</div>
						</div>
					</div>
				{/if}

				<!-- The well marks the card that a, d, s and e act on, always the first one waiting.
				     WHY not the card's `selected`: its black ring is for a list whose cursor moves
				     card to card, and here nothing moves, so it only shouted over the open row. -->
				{#each current.pending as entry (entry.id)}
					<WorkWell
						scrolls={false}
						class={
							entry === pinned ? "p-1.5" : "overflow-visible bg-transparent dark:bg-transparent"
						}
					>
						<InboxCard
							bind:this={cards[entry.id]}
							item={entry.proposal!}
							onVerdict={(verdict) => onDecide?.(verdict, current)}
							{renderProposal}
							when={(at) => when(at)}
						/>
					</WorkWell>
				{/each}

				{#if comments.length + events.length > 0}
					<DetailPanel>
						<!-- Keyed, so moving to another thread is instant and its comments don't unfold. -->
						{#key current.key}
							<Thread
								{comments}
								{events}
								labels={{
									agent: labels.agent,
									...threadLabels,
								}}
								avatar={avatar ? threadAvatar : undefined}
								attachments={attachments ? threadAttachments : undefined}
								when={(comment) => when(comment.createdAt)}
								whenEvent={(event) => when(event.at)}
							/>
						{/key}
					</DetailPanel>
				{/if}
			{:else}
				<EmptyState class="h-full" icon={Tray} title={emptyTitle} />
			{/if}
		{/snippet}
	</MasterDetail>

	<footer
		class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground max-sm:hidden"
	>
		<span class="inline-flex items-center gap-1.5">
			<KbdGroup><Kbd>j</Kbd><Kbd>k</Kbd></KbdGroup>
			{labels.hintMove}
		</span>
		<span class="inline-flex items-center gap-1.5"><Kbd>u</Kbd> {labels.hintRead}</span>
		{#if onReadAll}
			<span class="inline-flex items-center gap-1.5">
				<KbdGroup><Kbd>⌥</Kbd><Kbd>u</Kbd></KbdGroup>
				{labels.hintReadAll}
			</span>
		{/if}
		<span class="inline-flex items-center gap-1.5"><Kbd>h</Kbd> {labels.hintSnooze}</span>
		{#if onClear}
			<span class="inline-flex items-center gap-1.5"><Kbd>⌫</Kbd> {labels.hintClear}</span>
		{/if}
		<span class="inline-flex items-center gap-1.5">
			<KbdGroup><Kbd>a</Kbd><Kbd>d</Kbd><Kbd>s</Kbd><Kbd>e</Kbd></KbdGroup>
			{labels.hintAct}
		</span>
	</footer>
</div>
