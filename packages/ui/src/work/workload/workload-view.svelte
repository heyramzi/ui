<script lang="ts">
	import { ArrowCounterClockwise, UsersThree, X } from "phosphor-svelte";
	import { tick, type Snippet } from "svelte";
	import { focusAfterRender } from "#src/lib/focus.js";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { cn } from "#src/lib/utils.js";
	import { Button } from "#src/ui/button/index.js";
	import EmptyState from "#src/components/list-page/empty-state.svelte";
	import NoticeBar from "#src/components/list-page/notice-bar.svelte";
	import { SegmentedFilter } from "#src/components/segmented/index.js";
	import WorkWell from "#src/components/work-parts/work-well.svelte";
	import { workLooks, workloadLooks } from "#src/components/work-parts/looks.js";
	import { liftDragImage } from "#src/work/kanban-drag.js";
	import { setWorkload } from "#src/work/workload/context.js";
	import { DEFAULT_WORKLOAD_LABELS } from "#src/work/workload/labels.js";
	import { buildRows, isSamePlan } from "#src/work/workload/logic.js";
	import { createMoves } from "#src/work/workload/moves.svelte.js";
	import WorkloadPlanCard from "#src/work/workload/workload-plan.svelte";
	import WorkloadRowView from "#src/work/workload/workload-row.svelte";
	import WorkloadTray from "#src/work/workload/workload-tray.svelte";
	import type {
		WorkloadLabels,
		WorkloadPerson,
		WorkloadPlan,
		WorkloadTask,
	} from "#src/work/workload/types.js";

	interface Props {
		people: WorkloadPerson[];
		tasks: WorkloadTask[];
		/** The days on show, as ISO dates. A person's hours are shared out over them, bar `daysOff`. */
		days: string[];
		/** Those of `days` nobody works, shown because they hold tasks. They take no share of the hours. */
		daysOff?: string[];
		/** Marks today's column, and is the day a plan opens on. */
		today?: string;
		locale?: string;
		/** Overrides any string in `DEFAULT_WORKLOAD_LABELS`. */
		labels?: Partial<WorkloadLabels>;
		/**
		 * Saves a move. `date` is the day the task starts on, or null when it goes back to the tray.
		 * The task moves at once and goes back if this rejects. Leave it out for a read-only view.
		 */
		onPlan?: (taskId: string, plan: WorkloadPlan) => void | Promise<void>;
		/** Saves a person's week, in minutes. Leave it out and the hours are plain text. */
		onCapacityChange?: (personId: string, minutes: number) => void | Promise<void>;
		/** A click on a task's title. With an `href` too, a click with a modifier still follows it. */
		onSelect?: (taskId: string) => void;
		/** Above the grid: the week navigation. */
		toolbar?: Snippet;
		class?: string;
	}

	let {
		people,
		tasks,
		days,
		daysOff,
		today,
		locale = "en-US",
		labels: overrides,
		onPlan,
		onCapacityChange,
		onSelect,
		toolbar,
		class: className,
	}: Props = $props();

	/** Side by side from here up: `@3xl`, the same line the container queries use. */
	const WIDE = 768;
	/** Under this an open tray would squeeze the days, so it starts folded. It's the 61rem of the classes below. */
	const ROOMY = 976;

	let root = $state<HTMLDivElement>();
	let width = $state(0);
	let live: LiveRegion | undefined = $state();

	const moves = createMoves({ tasks: () => tasks, days: () => days, onPlan: () => onPlan });

	let labels = $derived<WorkloadLabels>({ ...DEFAULT_WORKLOAD_LABELS, ...overrides });
	let rows = $derived(buildRows(people, moves.tasks, days, daysOff));
	let waiting = $derived(moves.tasks.filter((task) => task.days.length === 0).length);

	// ---- days in words
	const reader = (options: Intl.DateTimeFormatOptions) => {
		const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
		return (date: string) => format.format(new Date(`${date}T00:00:00Z`));
	};
	let weekday = $derived(reader({ weekday: "short" }));
	let dayOfMonth = $derived(reader({ day: "numeric" }));
	let longDay = $derived(reader({ weekday: "long", month: "long", day: "numeric" }));
	const shortDay = (date: string) => `${weekday(date)} ${dayOfMonth(date)}`;

	// ---- layout
	let phoneView = $state<"week" | "tray">("week");
	let trayOpen = $state<boolean | null>(null);
	let wide = $derived(width === 0 || width >= WIDE);
	let folded = $derived(wide && !(trayOpen ?? (width === 0 || width >= ROOMY)));

	// On a phone one person's days start open: whoever is over, or else the first with work.
	let toggled = $state.raw(new Map<string | null, boolean>());
	// svelte-ignore state_referenced_locally
	const opening = buildRows(people, tasks, days, daysOff);
	const firstOpen = (
		opening.find((row) => row.load.over > 0) ?? opening.find((row) => row.load.count > 0)
	)?.person?.id;
	const isOpen = (id: string | null) => toggled.get(id) ?? id === firstOpen;

	function toggle(id: string | null): void {
		toggled = new Map(toggled).set(id, !isOpen(id));
	}

	// ---- moving a task
	let heldId = $state<string | null>(null);
	/** The day, or the tray, a task is held over. */
	let over = $state<WorkloadPlan | null>(null);
	let planning = $state.raw<{ taskId: string; anchor: HTMLElement } | null>(null);
	let planned = $derived(
		planning ? moves.tasks.find((task) => task.id === planning?.taskId) : undefined,
	);

	const personName = (id: string | null) =>
		people.find((person) => person.id === id)?.name ?? labels.unassigned;

	/** Moves a task and says so. A move that fails goes back, and the notice says it. */
	function plan(taskId: string, to: WorkloadPlan): void {
		const task = moves.tasks.find((entry) => entry.id === taskId);
		if (!task || isSamePlan(task, to)) return;
		void moves.move(taskId, to);
		void live?.announce(
			to.date === null
				? labels.unplanned(task.title)
				: labels.planned(task.title, personName(to.personId), longDay(to.date)),
		);
	}

	function lift(event: DragEvent, task: WorkloadTask): void {
		if (event.dataTransfer) {
			event.dataTransfer.effectAllowed = "move";
			event.dataTransfer.setData("text/plain", task.title);
		}
		liftDragImage(event);
		planning = null;
		// A frame later, or some browsers photograph the faded task.
		requestAnimationFrame(() => (heldId = task.id));
	}

	function release(): void {
		heldId = null;
		over = null;
	}

	function onDragOver(event: DragEvent, place: WorkloadPlan): void {
		if (heldId === null) return;
		event.preventDefault();
		if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
		if (over?.personId !== place.personId || over.date !== place.date) over = place;
	}

	function onDragLeave(event: DragEvent): void {
		const to = event.relatedTarget;
		if (to instanceof Node && (event.currentTarget as HTMLElement).contains(to)) return;
		over = null;
	}

	function onDrop(event: DragEvent, place: WorkloadPlan): void {
		if (heldId === null) return;
		event.preventDefault();
		const id = heldId;
		// Back in the tray, a task stays with the person who has it.
		const holder = moves.tasks.find((task) => task.id === id)?.personId ?? null;
		release();
		plan(id, place.date === null ? { personId: holder, date: null } : place);
	}

	// ---- the plan card, for the keyboard and for touch
	function openPlan(task: WorkloadTask, anchor: HTMLElement): void {
		planning = planning?.anchor === anchor ? null : { taskId: task.id, anchor };
	}

	async function closePlan(): Promise<void> {
		const anchor = planning?.anchor;
		planning = null;
		await tick();
		// A click elsewhere already took the focus. Otherwise it returns to what opened the card.
		if (document.activeElement === document.body) anchor?.focus();
	}

	async function submitPlan(taskId: string, to: WorkloadPlan): Promise<void> {
		// The next task in the tray waits for a day too, so the focus goes there and a pile is quick work.
		const waitingButtons = [
			...(root?.querySelectorAll<HTMLElement>("[data-workload-tray] [data-workload-plan]") ?? []),
		];
		const at = waitingButtons.findIndex((button) => button === planning?.anchor);
		const next = at === -1 ? undefined : (waitingButtons[at + 1] ?? waitingButtons[at - 1]);
		planning = null;
		plan(taskId, to);
		await focusAfterRender(
			root,
			next,
			`[data-workload-item="${CSS.escape(taskId)}"] [data-workload-plan]`,
		);
	}

	setWorkload({
		get labels() {
			return labels;
		},
		get locale() {
			return locale;
		},
		get canPlan() {
			return onPlan !== undefined;
		},
		get heldId() {
			return heldId;
		},
		get movedId() {
			return moves.lastId;
		},
		get planningId() {
			return planning?.taskId ?? null;
		},
		get onSelect() {
			return onSelect;
		},
		lift,
		release,
		openPlan,
	});

	let phoneViews = $derived([
		{ value: "week" as const, label: labels.week },
		{ value: "tray" as const, label: labels.tray, count: waiting },
	]);
</script>

<div
	bind:this={root}
	bind:clientWidth={width}
	class={cn(
		"@container/workload flex max-h-full min-h-0 w-full min-w-0 flex-col gap-3",
		heldId && "select-none",
		className,
	)}
	style:--wl-cols="15rem repeat({days.length}, minmax(5.5rem, 1fr))"
	style:--wl-min="{15 + days.length * 5.5}rem"
>
	<div class={cn("flex shrink-0 flex-wrap items-center gap-2", !toolbar && "@3xl/workload:hidden")}>
		{@render toolbar?.()}
		<div class="@max-3xl/workload:w-full @3xl/workload:hidden">
			<SegmentedFilter options={phoneViews} bind:value={phoneView} ariaLabel={labels.viewSwitch} />
		</div>
	</div>

	{#if moves.failed}
		{const { taskId, title, plan: to } = $derived(moves.failed)}
		<NoticeBar>
			{labels.failed(title)}
			{#snippet actions()}
				<Button variant="outline" size="sm" onclick={() => plan(taskId, to)}>
					<ArrowCounterClockwise aria-hidden="true" />
					{labels.retry}
				</Button>
				<Button variant="ghost" size="sm" icon aria-label={labels.dismiss} onclick={moves.dismiss}>
					<X aria-hidden="true" />
				</Button>
			{/snippet}
		</NoticeBar>
	{/if}

	<div class="flex min-h-0 @3xl/workload:gap-3">
		<!-- The well ends where its people end, and scrolls when the page gives it less. -->
		<div
			class={cn(
				"flex min-h-0 min-w-0 flex-1 flex-col",
				phoneView !== "week" && "@max-3xl/workload:hidden",
			)}
		>
			<WorkWell
				role="region"
				aria-label={labels.week}
				scrolls={false}
				class="max-h-full flex-initial"
			>
				<div class="min-h-0 overflow-auto overscroll-x-contain p-1.5 @3xl/workload:pt-0">
					<div
						class={cn(
							"sticky top-0 z-20 hidden h-10 min-w-(--wl-min) items-center text-xs text-muted-foreground tabular-nums @3xl/workload:grid @3xl/workload:grid-cols-(--wl-cols)",
							workloadLooks.head,
						)}
						aria-hidden="true"
					>
						<span class={cn("sticky start-0 flex h-full items-center ps-3", workloadLooks.head)}>
							{labels.person}
						</span>
						{#each days as date (date)}
							<span class="flex items-center gap-1 ps-2">
								{weekday(date)}
								<span
									class={cn(
										"grid h-5 min-w-5 place-items-center px-1 font-medium",
										date === today ? workloadLooks.todayNumber : "text-foreground",
									)}
								>
									{dayOfMonth(date)}
								</span>
							</span>
						{/each}
					</div>
					<div class={cn("overflow-clip @3xl/workload:min-w-(--wl-min)", workLooks.panel)}>
						{#each rows as row (row.person?.id ?? null)}
							{const id = $derived(row.person?.id ?? null)}
							<WorkloadRowView
								{row}
								{today}
								open={isOpen(id)}
								onToggle={() => toggle(id)}
								overDate={over && over.personId === id ? over.date : null}
								{shortDay}
								{longDay}
								{onCapacityChange}
								ondragover={(event, date) => onDragOver(event, { personId: id, date })}
								ondragleave={onDragLeave}
								ondrop={(event, date) => onDrop(event, { personId: id, date })}
							/>
						{:else}
							<EmptyState icon={UsersThree} title={labels.noPeople} />
						{/each}
					</div>
				</div>
			</WorkWell>
		</div>

		<!-- It takes its height from the grid and never gives it one: 130 tasks scroll in here. -->
		<div
			class={cn(
				"workload-tray min-w-0 shrink-0 @max-3xl/workload:w-full @3xl/workload:min-h-120 @3xl/workload:contain-size",
				// Before the first measure CSS folds it, or it would load open and slide shut.
				width === 0
					? "@3xl/workload:w-11 @min-[61rem]/workload:w-68"
					: folded
						? "@3xl/workload:w-11"
						: "@3xl/workload:w-68",
				phoneView !== "tray" && "@max-3xl/workload:hidden",
			)}
		>
			<div
				class="h-[max(24rem,calc(100dvh-12rem))] max-h-full @3xl/workload:sticky @3xl/workload:top-4 @3xl/workload:h-[min(100%,calc(100dvh-8rem))]"
			>
				<WorkloadTray
					tasks={moves.tasks}
					{people}
					{folded}
					measured={width > 0}
					onFold={() => (trayOpen = folded)}
					over={over?.date === null}
					ondragover={(event) => onDragOver(event, { personId: null, date: null })}
					ondragleave={onDragLeave}
					ondrop={(event) => onDrop(event, { personId: null, date: null })}
				/>
			</div>
		</div>
	</div>

	{#if planning && planned}
		{#key planning}
			<WorkloadPlanCard
				task={planned}
				anchor={planning.anchor}
				{rows}
				{days}
				{today}
				{shortDay}
				{weekday}
				onPlan={(to) => planned && void submitPlan(planned.id, to)}
				onClose={() => void closePlan()}
			/>
		{/key}
	{/if}
	<LiveRegion bind:this={live} />
</div>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.workload-tray {
			transition: width var(--duration-fast) var(--ease-smooth-out);
		}

		@media (prefers-reduced-motion: reduce) {
			.workload-tray {
				transition: none;
			}
		}
	}
</style>
