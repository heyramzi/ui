<script lang="ts">
	import { clock, clockTenths } from "#src/core/format.js";
	import { loadVersions, restoreVersion, versionDate, type Version } from "#src/core/versions.js";
	import { useApp } from "#src/hooks/app.svelte.js";
	import Icon from "#src/components/icons/Icon.svelte";

	const app = useApp();
	const model = $derived(app.review.model);
	/** Only a local studio keeps finals, and only its model carries a render. */
	const id = $derived(model?.render ? model.id : undefined);
	const finalState = $derived(model?.render?.final.state);

	let versions = $state.raw<Version[]>([]);

	// A final landing is when a new version is written, so every change of the final's state reloads the list.
	$effect(() => {
		const video = id;
		void finalState;
		if (!video) return;
		let live = true;
		void loadVersions(video).then((list) => {
			if (live) versions = list;
		});
		return () => {
			live = false;
		};
	});

	// Older on the left, newer on the right, the way a before and after reads.
	let leftN = $state<number>();
	let rightN = $state<number>();
	const left = $derived(versions.find((v) => v.n === leftN) ?? versions[1]);
	const right = $derived(versions.find((v) => v.n === rightN) ?? versions[0]);

	let dialog = $state<HTMLDialogElement>();
	let opened = $state(false);

	function show() {
		app.player.pause();
		opened = true;
		dialog?.showModal();
	}

	// ---------- one transport for both players ----------

	let a = $state<HTMLVideoElement>();
	let b = $state<HTMLVideoElement>();
	let durA = $state(0);
	let durB = $state(0);
	let time = $state(0);
	let playing = $state(false);
	/** Which side you hear. Two soundtracks at once are noise. */
	let sound = $state<"a" | "b">("b");
	const duration = $derived(Math.max(durA, durB));
	let frame = 0;

	const both = (): HTMLVideoElement[] => [a, b].filter((v): v is HTMLVideoElement => !!v);
	/** The longer cut keeps the clock, so the shorter one simply stops at its end. */
	const lead = (): HTMLVideoElement | undefined => (durB > durA ? b : a) ?? a ?? b;

	function tick() {
		const clockOwner = lead();
		if (!clockOwner) return;
		time = clockOwner.currentTime;
		for (const v of both()) {
			if (v === clockOwner || v.paused || time >= v.duration) continue;
			if (Math.abs(v.currentTime - time) > 0.12) v.currentTime = time;
		}
		if (clockOwner.ended || clockOwner.paused) return stop();
		frame = requestAnimationFrame(tick);
	}

	function play() {
		if (time >= duration - 0.05) seek(0);
		playing = true;
		for (const v of both()) {
			if (v.currentTime < v.duration - 0.05) void v.play().catch(() => undefined);
		}
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(tick);
	}

	function stop() {
		playing = false;
		cancelAnimationFrame(frame);
		for (const v of both()) v.pause();
	}

	function seek(to: number) {
		time = Math.min(Math.max(to, 0), duration || to);
		for (const v of both()) v.currentTime = Math.min(time, v.duration || time);
	}

	const toggle = () => (playing ? stop() : play());

	function pick(side: "a" | "b", n: number) {
		stop();
		if (side === "a") leftN = n;
		else rightN = n;
	}

	/** A new cut in a slot opens at the shared time, so the pair stays lined up. */
	function loaded(side: "a" | "b", v: HTMLVideoElement) {
		if (side === "a") durA = v.duration;
		else durB = v.duration;
		v.currentTime = Math.min(time, v.duration);
	}

	function keys(event: KeyboardEvent) {
		// The page's own shortcuts (R reloads, [ ] fold panels) stay out of the sheet.
		event.stopPropagation();
		const target = event.target as HTMLElement;
		if (event.key !== " " || target.closest("button, select, input, summary")) return;
		event.preventDefault();
		toggle();
	}

	$effect(() => () => cancelAnimationFrame(frame));

	// ---------- restore ----------

	/** The row showing its confirm line. */
	let asking = $state<number | null>(null);
	let working = $state<number | null>(null);
	let restored = $state<number | null>(null);
	let problem = $state<{ n: number; text: string } | null>(null);

	// A new final replaces whatever was restored, so the line saying so goes.
	$effect(() => {
		if (finalState === "rendering") restored = null;
	});

	async function restore(n: number) {
		if (!id || working !== null) return;
		working = n;
		problem = null;
		const result = await restoreVersion(id, n);
		working = null;
		asking = null;
		if (result.ok) restored = n;
		else problem = { n, text: result.error };
	}

	const changesLabel = (count: number) => (count === 1 ? "1 change" : `${count} changes`);
</script>

{#if versions.length >= 2}
	<button class="btn open" aria-haspopup="dialog" onclick={show}>
		<span class="num">{versions.length}</span> versions
	</button>
{/if}

<dialog
	class="versions"
	aria-labelledby="versions-title"
	bind:this={dialog}
	onclose={() => {
		stop();
		asking = null;
	}}
	onclick={(event) => event.target === dialog && dialog?.close()}
	onkeydown={keys}
>
	{#if opened && left && right}
		<div class="sheet" style:--ratio={app.player.ratio ?? 9 / 16}>
			<header class="top">
				<h2 id="versions-title">Versions</h2>
				<button
					class="btn icon"
					aria-label="Close"
					data-tip="Close (Esc)"
					data-tip-end
					onclick={() => dialog?.close()}
				>
					<Icon name="x" />
				</button>
			</header>

			<div class="body">
				<section class="compare" aria-label="Compare two versions">
					<div class="pair">
						{#each [{ side: "a" as const, v: left }, { side: "b" as const, v: right }] as slot (slot.side)}
							{const at = $derived(versions.indexOf(slot.v))}
							{const older = $derived(versions[at + 1])}
							{const newer = $derived(versions[at - 1])}
							<div class="slot">
								<div class="pick">
									<div
										class="choose"
										role="group"
										aria-label={slot.side === "a" ? "Left video" : "Right video"}
									>
										<button
											class="btn icon back"
											aria-label="Older version"
											disabled={!older}
											onclick={() => older && pick(slot.side, older.n)}
										>
											<Icon name="chevron" small />
										</button>
										<span class="current num" aria-live="polite">
											v{slot.v.n}<span class="date">, {versionDate(slot.v.at)}</span>
										</span>
										<button
											class="btn icon"
											aria-label="Newer version"
											disabled={!newer}
											onclick={() => newer && pick(slot.side, newer.n)}
										>
											<Icon name="chevron" small />
										</button>
									</div>
									<button
										class="btn icon"
										aria-label="Hear v{slot.v.n}"
										aria-pressed={sound === slot.side}
										data-tip={sound === slot.side ? "You hear this one" : "Hear this one"}
										data-tip-end={slot.side === "b" || undefined}
										onclick={() => (sound = slot.side)}
									>
										<Icon name="sound" small />
									</button>
								</div>
								<div class="fit">
									<div class={["frame", { heard: sound === slot.side }]}>
										{#if slot.side === "a"}
											<video
												bind:this={a}
												src={slot.v.url}
												muted={sound !== "a"}
												playsinline
												preload="auto"
												onloadedmetadata={(event) => loaded("a", event.currentTarget)}
												onclick={toggle}
											></video>
										{:else}
											<video
												bind:this={b}
												src={slot.v.url}
												muted={sound !== "b"}
												playsinline
												preload="auto"
												onloadedmetadata={(event) => loaded("b", event.currentTarget)}
												onclick={toggle}
											></video>
										{/if}
									</div>
								</div>
								<p class="caption">{slot.v.summary}</p>
							</div>
						{/each}
					</div>

					<div class="transport">
						<button
							class="play"
							aria-label={playing ? "Pause both" : "Play both"}
							data-tip={playing ? "Pause both (Space)" : "Play both (Space)"}
							onclick={toggle}
						>
							<Icon name={playing ? "pause" : "play"} />
						</button>
						<input
							class="scrub"
							type="range"
							min="0"
							max={duration || 1}
							step="0.1"
							value={time}
							aria-label="Position in both videos"
							aria-valuetext="{clock(time)} of {clock(duration)}"
							oninput={(event) => seek(Number(event.currentTarget.value))}
						/>
						<span class="clock num">
							{clockTenths(time)}<span class="of">{" / "}{clock(duration)}</span>
						</span>
					</div>
				</section>

				<ol class="list" aria-label="Every final, newest first">
					{#each versions as v (v.n)}
						<li class={["row", { shown: v.n === left.n || v.n === right.n }]}>
							<span class="n">v{v.n}</span>
							<div class="what">
								<p class="summary">{v.summary}</p>
								<p class="when num">{versionDate(v.at)}</p>
							</div>
							{#if asking !== v.n}
								<button
									class="btn solid restore"
									onclick={() => {
										asking = v.n;
										problem = null;
									}}
								>
									Restore
								</button>
							{/if}

							{#if v.changes.length}
								<details class="changes">
									<summary>{changesLabel(v.changes.length)}<Icon name="chevron" small /></summary>
									<ul>
										{#each v.changes as change, i (i)}<li>{change}</li>{/each}
									</ul>
								</details>
							{/if}

							{#if asking === v.n}
								<div class="confirm">
									<p>Puts v{v.n}'s video back as the final. The edit isn't rewound.</p>
									<div class="acts">
										<button class="btn" onclick={() => (asking = null)}>Cancel</button>
										<button
											class="btn primary"
											disabled={working === v.n}
											onclick={() => void restore(v.n)}
										>
											{working === v.n ? "Restoring" : `Restore v${v.n}`}
										</button>
									</div>
								</div>
							{:else if problem?.n === v.n}
								<p class="note tone-bad" role="alert">
									<Icon name="alert" small /><span>{problem.text}</span>
								</p>
							{:else if restored === v.n}
								<p class="note tone-ok" role="status">
									<Icon name="check" small /><span>
										v{v.n} is the final again. The edit isn't rewound, so the next final renders your
										latest edit.
									</span>
								</p>
							{/if}
						</li>
					{/each}
				</ol>
			</div>
		</div>
	{/if}
</dialog>

<style>
	.open .num {
		color: var(--text);
		font-weight: 600;
	}

	/* ---------- the sheet ---------- */
	.versions {
		width: min(1240px, calc(100vw - 48px));
		height: min(880px, calc(100dvh - 48px));
		max-width: none;
		max-height: none;
		margin: auto;
		padding: 0;
		border: 0;
		border-radius: var(--radius-xl);
		background: var(--surface);
		color: var(--text);
		box-shadow: var(--shadow-pop);
		overflow: hidden;
		opacity: 1;
		transform: none;
		transition:
			opacity var(--duration-fast) var(--ease-smooth-out),
			transform var(--duration-fast) var(--ease-smooth-out),
			overlay var(--duration-fast) allow-discrete,
			display var(--duration-fast) allow-discrete;
	}
	.versions:not([open]) {
		opacity: 0;
		transform: scale(var(--scale-medium));
		transition-duration: var(--duration-quick);
	}
	@starting-style {
		.versions[open] {
			opacity: 0;
			transform: scale(var(--scale-medium));
		}
	}
	.versions::backdrop {
		background: var(--scrim);
		backdrop-filter: blur(var(--blur-small));
	}
	.sheet {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		height: 100%;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 8px 8px 20px;
		border-bottom: 1px solid var(--line-soft);
	}
	h2 {
		font: 650 var(--fs-lg) / 1.2 var(--display);
		letter-spacing: -0.01em;
	}
	.body {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 340px;
		min-height: 0;
	}

	/* ---------- the pair ---------- */
	.compare {
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		gap: 16px;
		min-height: 0;
		padding: 20px 24px 18px;
		background: var(--ground);
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px;
		min-height: 0;
	}
	.slot {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 10px;
		min-width: 0;
		min-height: 0;
	}
	.pick {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		min-width: 0;
	}
	.choose {
		display: flex;
		align-items: center;
		min-width: 0;
		padding: 1px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.choose .back :global(.ic) {
		rotate: 180deg;
	}
	.current {
		overflow: hidden;
		padding: 0 6px;
		font-size: var(--fs-sm);
		font-weight: 550;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.date {
		color: var(--dim);
		font-weight: 500;
	}
	@media (hover: hover) and (pointer: fine) {
		.play:hover {
			background: color-mix(in oklch, var(--text) 85%, var(--ground));
		}
		.changes summary:hover {
			color: var(--text);
		}
	}
	/* The frame's box is sized by the room left, so a tall sheet and a short one both show the whole 9:16. */
	.fit {
		display: grid;
		place-items: start center;
		min-height: 0;
		container-type: size;
	}
	.frame {
		width: min(100cqw, calc(100cqh * var(--ratio)));
		aspect-ratio: var(--ratio);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: 0 0 0 1px var(--line);
		overflow: hidden;
		transition: box-shadow var(--duration-quick) var(--ease-smooth-out);
	}
	.frame.heard {
		box-shadow: 0 0 0 1px var(--line-strong);
	}
	.frame video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
		cursor: pointer;
	}
	.caption {
		overflow: hidden;
		color: var(--dim);
		font-size: var(--fs-xs);
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* ---------- one transport ---------- */
	.transport {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: 14px;
		width: 100%;
		max-width: 720px;
		justify-self: center;
	}
	.transport [data-tip]::after {
		top: auto;
		bottom: calc(100% + 8px);
		transform-origin: bottom center;
	}
	.play {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: var(--text);
		color: var(--ground);
		transition:
			background-color var(--duration-quick) var(--ease-smooth-out),
			transform var(--duration-quick) var(--ease-smooth-out);
	}
	.play:active {
		transform: scale(var(--scale-large));
	}
	.play :global(.ic) {
		width: 18px;
		height: 18px;
	}
	.scrub {
		width: 100%;
		height: 24px;
		margin: 0;
		accent-color: var(--accent);
		touch-action: pan-y;
	}
	.clock {
		color: var(--text);
		font: 500 var(--fs-xs) / 1 var(--mono);
		white-space: nowrap;
	}
	.of {
		color: var(--faint);
	}

	/* ---------- the list ---------- */
	.list {
		display: grid;
		align-content: start;
		min-height: 0;
		padding: 6px 0;
		border-left: 1px solid var(--line-soft);
		overflow: hidden auto;
		interpolate-size: allow-keywords;
	}
	.row {
		display: grid;
		grid-template-columns: 30px minmax(0, 1fr) auto;
		align-items: start;
		column-gap: 10px;
		padding: 14px 16px 14px 18px;
		border-bottom: 1px solid var(--line-soft);
	}
	.row:last-child {
		border-bottom: 0;
	}
	.n {
		padding-top: 2px;
		color: var(--faint);
		font: 600 var(--fs-sm) / 1.3 var(--mono);
		transition: color var(--duration-quick) var(--ease-smooth-out);
	}
	.row.shown .n {
		color: var(--accent);
	}
	.what {
		display: grid;
		gap: 3px;
		min-width: 0;
	}
	.summary {
		font-size: var(--fs-sm);
		font-weight: 550;
		line-height: 1.35;
		overflow-wrap: anywhere;
	}
	.when {
		color: var(--faint);
		font-size: var(--fs-xs);
	}
	.restore {
		align-self: center;
	}
	.changes,
	.confirm,
	.note {
		grid-column: 2 / -1;
		margin-top: 8px;
	}
	.changes summary {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-height: 24px;
		color: var(--dim);
		font-size: var(--fs-xs);
		list-style: none;
		cursor: pointer;
		transition: color var(--duration-quick) var(--ease-smooth-out);
	}
	.changes summary::-webkit-details-marker {
		display: none;
	}
	.changes summary :global(.ic) {
		transition: transform var(--duration-fast) var(--ease-smooth-out);
	}
	.changes[open] summary :global(.ic) {
		transform: rotate(90deg);
	}
	.changes::details-content {
		block-size: 0;
		overflow: hidden;
		transition:
			block-size var(--duration-fast) var(--ease-smooth-out),
			content-visibility var(--duration-fast) allow-discrete;
	}
	.changes[open]::details-content {
		block-size: auto;
	}
	.changes ul {
		display: grid;
		gap: 4px;
		padding: 4px 0 2px;
	}
	.changes li {
		position: relative;
		padding-left: 12px;
		font-size: var(--fs-xs);
		line-height: 1.4;
	}
	.changes li::before {
		content: "";
		position: absolute;
		top: 0.55em;
		left: 1px;
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: var(--faint);
	}
	.confirm {
		display: grid;
		gap: 10px;
		padding: 10px 12px;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		background: var(--raised);
	}
	.confirm p {
		color: var(--dim);
		font-size: var(--fs-xs);
		line-height: 1.45;
	}
	.acts {
		display: flex;
		justify-content: flex-end;
		gap: 6px;
	}
	.note {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		padding: 8px 10px;
		border-radius: var(--radius-sm);
		background: var(--tone-soft);
		color: var(--text);
		font-size: var(--fs-xs);
		line-height: 1.45;
	}
	.note :global(.ic) {
		margin-top: 1px;
		color: var(--tone);
	}

	/* ---------- narrow: one scrolling column, the pair still side by side ---------- */
	@media (max-width: 860px) {
		.body {
			display: block;
			overflow: hidden auto;
		}
		.compare {
			display: flex;
			flex-direction: column;
			padding: 16px var(--gutter);
		}
		/* Flex and block flow here: grid rows sized each 9:16 frame about 9px short of its height, so it ran under its caption. */
		.pair {
			display: flex;
			align-items: flex-start;
			gap: 12px;
		}
		.slot {
			display: flex;
			flex: 1 1 0;
			flex-direction: column;
		}
		.fit {
			display: block;
			container-type: normal;
		}
		.frame {
			width: min(100%, calc(min(52dvh, 460px) * var(--ratio)));
			margin-inline: auto;
		}
		.list {
			border-left: 0;
			border-top: 1px solid var(--line-soft);
			overflow: visible;
		}
		.row {
			padding-inline: var(--gutter);
		}
	}
	@media (max-width: 600px) {
		.versions {
			width: 100vw;
			height: 100dvh;
			border-radius: 0;
		}
		.top {
			padding-left: var(--gutter);
		}
		.date {
			display: none;
		}
		.pick {
			gap: 2px;
		}
	}
</style>
