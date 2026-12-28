<script lang="ts">
	import { tryCatchAsync } from "#src/lib/result.js";
	import { untrack, type Snippet } from "svelte";
	import { onboarding } from "#src/onboarding/onboarding.svelte.js";
	import { pickForReplay, pickTour, toursForRoute, type SeenMap } from "#src/onboarding/pick.js";
	import {
		hrefFor,
		newRun,
		runKeeper,
		settle,
		stopOnRoute,
		stopsOf,
		tourToResume,
		type Run,
		type Stop,
	} from "#src/onboarding/run-state.js";
	import TourRunner from "#src/onboarding/tour-runner.svelte";
	import type {
		Destination,
		Outcome,
		SeenStore,
		Strings,
		Tour,
		TourCardProps,
	} from "#src/onboarding/types.js";
	import { isTyping } from "#src/onboarding/typing.js";
	import { waitForElement } from "#src/onboarding/wait.js";

	let {
		tours,
		store,
		strings,
		routeId,
		enabled = true,
		replayKey = true,
		waitMs = 2000,
		navigate,
		card,
	}: {
		tours: readonly Tour[];
		store: SeenStore;
		strings: Strings;
		/** `page.route.id`. A tour runs on the route it names. */
		routeId: string | null | undefined;
		/** False while signed out, or anywhere a tour has no business starting. */
		enabled?: boolean;
		/** Press `?` to replay this page's tour. */
		replayKey?: boolean;
		/** How long to wait for a page's first target before giving the tour up. */
		waitMs?: number;
		/** Opens another page's step: `({ href }) => goto(href)`. Without it, Next stops at the page's last step. */
		navigate?: (to: Destination) => unknown;
		/** Draws the card's body in place of the default one. */
		card?: Snippet<[TourCardProps]>;
	} = $props();

	/** `stops` is the whole tour less its skipped steps, and empty for an intro. */
	type Active = { tour: Tour; stops: Stop[]; start: number; replay: boolean; key: number };

	let active = $state<Active | null>(null);
	let seen: SeenMap | null = null;
	let loaded: Promise<SeenMap | null> | null = null;
	let launches = 0;
	const runs = runKeeper();

	// One read per session. A failed read shows nothing: a tour repeating on every page is worse than none.
	function loadSeen(): Promise<SeenMap | null> {
		loaded ??= store.load().then(
			(map) => (seen = map),
			() => null,
		);
		return loaded;
	}

	const exists = (selector: string) => document.querySelector(selector) !== null;

	/** Shows `run` on the page `route` names. False when nothing on it could be lit. */
	async function launch(tour: Tour, run: Run, route: string, signal: AbortSignal) {
		let stops: Stop[] = [];
		let start = 0;
		if (tour.kind === "steps") {
			const all = stopsOf(tour);
			const entry = stopOnRoute(all, run.at, route);
			if (!entry) return false;
			await waitForElement(entry.step.target, waitMs, signal);
			if (signal.aborted) return false;
			const settled = settle(all, entry, run.skipped, exists);
			if (!settled || active) return false;
			const { skipped } = settled;
			stops = all.filter((stop) => !skipped.includes(stop.index));
			start = stops.indexOf(settled.start);
			const here = location.pathname + location.search + location.hash;
			const visited = { ...run.visited, [route]: here };
			runs.save({ ...run, at: settled.start.index, skipped, visited });
		}
		if (active) return false;
		active = { tour, stops, start, replay: run.replay, key: ++launches };
		return true;
	}

	async function resume(tour: Tour, run: Run, route: string, signal: AbortSignal) {
		const shown = await launch(tour, run, route, signal);
		if (!shown && !signal.aborted && !active) runs.clear();
	}

	let controller: AbortController | null = null;

	$effect(() => {
		const id = routeId;
		const list = tours;
		const on = enabled;
		onboarding.hasTour = on && toursForRoute(list, id).length > 0;
		active = null;
		if (!on || !id) return;
		const mine = new AbortController();
		controller = mine;
		void loadSeen().then((map) => {
			if (!map || mine.signal.aborted) return;
			const known = seen ?? map;
			const run = runs.read();
			const resumed = run && tourToResume(list, run, id, known);
			if (run && resumed) return void resume(resumed, run, id, mine.signal);
			runs.clear();
			const tour = pickTour(list, id, known);
			if (tour) void launch(tour, newRun(tour, false), tour.route, mine.signal);
		});
		return () => controller?.abort();
	});

	$effect(() =>
		onboarding.bind({
			async replay(tourId) {
				const tour = pickForReplay(tours, routeId, tourId);
				if (!tour || !controller || controller.signal.aborted) return false;
				return launch(tour, newRun(tour, true), tour.route, controller.signal);
			},
			stop() {
				controller?.abort();
				controller = new AbortController();
				active = null;
				runs.clear();
			},
		}),
	);

	$effect(() => {
		onboarding.running = active !== null;
		return () => {
			onboarding.running = false;
		};
	});

	function keepStep(at: number) {
		const run = runs.read();
		if (run) runs.save({ ...run, at });
	}

	const hrefOf = (stop: Stop) => (navigate ? hrefFor(stop, runs.read()?.visited ?? {}) : null);

	// The card stays up until the route changes, so a cancelled navigation leaves Next to press again.
	function travel(stop: Stop) {
		const href = hrefOf(stop);
		if (href === null) return;
		keepStep(stop.index);
		navigate?.({ ...stop.step, route: stop.route, href });
	}

	async function finish(outcome: Outcome | null) {
		const done = active;
		active = null;
		runs.clear();
		if (!done || done.replay || !outcome) return;
		const version = done.tour.version ?? 1;
		if (seen) seen = { ...seen, [done.tour.id]: version };
		// A failed write shows the tour again next session, which beats an error toast.
		await tryCatchAsync(() => store.markSeen(done.tour.id, version, outcome));
	}

	function onkeydown(event: KeyboardEvent) {
		if (!replayKey || event.key !== "?" || event.ctrlKey || event.metaKey || event.altKey) return;
		if (isTyping(event)) return;
		if (!onboarding.hasTour || active) return;
		event.preventDefault();
		void onboarding.replay();
	}
</script>

<svelte:window {onkeydown} />

{#if active}
	{#key active.key}
		<TourRunner
			tour={active.tour}
			stops={active.stops}
			start={active.start}
			{strings}
			{card}
			{hrefOf}
			onStep={keepStep}
			onTravel={travel}
			onFinish={finish}
		/>
	{/key}
{/if}
