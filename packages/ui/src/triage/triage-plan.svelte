<script lang="ts">
	import { Button } from "#src/ui/button/index.js";
	import { FieldError } from "#src/ui/field/index.js";
	import { Input } from "#src/ui/input/index.js";
	import { cn } from "#src/lib/utils.js";
	import { rowIn, rowOut } from "#src/animations/list-row.js";
	import { focusAfterRender } from "#src/lib/focus.js";
	import { DEFAULT_TRIAGE_PLAN_LABELS, type TriagePlanLabels } from "#src/triage/types.js";

	interface Props {
		/** Who sent the email. */
		sender: string;
		subject: string;
		/** The first lines of the body. */
		snippet?: string;
		/** When it arrived, as text the host already formatted. */
		received?: string | null;
		/** The ISO time behind `received`, for the `time` element. */
		receivedAt?: string | null;
		/** What the plan will do, as one sentence. Without it the card only offers to dismiss. */
		plan?: string | null;
		/** Why the model wasn't sure. */
		reason?: string | null;
		/** A failed attempt, shown on the card. */
		error?: string | null;
		labels?: Partial<TriagePlanLabels>;
		/** Run the plan. The buttons stay unavailable until it settles. */
		onApprove: () => void | Promise<void>;
		/** Run a task the person typed instead of the plan. */
		onPick: (task: string) => void | Promise<void>;
		onDismiss: () => void | Promise<void>;
		class?: string;
	}

	let {
		sender,
		subject,
		snippet,
		received,
		receivedAt,
		plan = null,
		reason,
		error,
		labels,
		onApprove,
		onPick,
		onDismiss,
		class: className,
	}: Props = $props();

	const id = $props.id();
	let words = $derived({ ...DEFAULT_TRIAGE_PLAN_LABELS, ...labels });
	let picking = $state(false);
	let busy = $state<"approve" | "pick" | "dismiss" | null>(null);
	let task = $state("");
	let card: HTMLElement | undefined = $state();

	// The button that was pressed shows it's working; the others dim. aria-disabled, not disabled:
	// a disabled button drops focus to the page.
	const busyLook =
		"aria-disabled:not-aria-busy:pointer-events-none aria-disabled:not-aria-busy:opacity-50";

	async function run(name: NonNullable<typeof busy>, job: () => void | Promise<void>) {
		if (busy) return;
		busy = name;
		try {
			await job();
		} finally {
			busy = null;
		}
	}

	async function setPicking(on: boolean) {
		picking = on;
		await focusAfterRender(card, on ? `[id="${id}-task"]` : "[data-triage-pick]");
	}
</script>

<article
	bind:this={card}
	tabindex="-1"
	aria-labelledby="{id}-heading"
	class={cn(
		"bg-card border-border rounded-xl border p-5 outline-none focus-visible:shadow-(--ring-focus)",
		className,
	)}
>
	<div class="flex items-start justify-between gap-3">
		<h2
			id="{id}-heading"
			class="text-foreground min-w-0 text-sm font-semibold [overflow-wrap:anywhere]"
		>
			{sender}: “{subject}”
		</h2>
		{#if received}
			<time class="text-muted-foreground shrink-0 text-xs" datetime={receivedAt ?? undefined}>
				{received}
			</time>
		{/if}
	</div>

	{#if snippet}
		<p class="text-muted-foreground mt-2 line-clamp-2 text-sm [overflow-wrap:anywhere]">
			{snippet}
		</p>
	{/if}

	{#if plan}
		<p
			class="bg-primary/10 text-primary mt-4 inline-block max-w-full rounded-md px-2.5 py-1 text-xs font-medium [overflow-wrap:anywhere]"
		>
			{plan}
		</p>
	{/if}
	{#if reason}
		<p class="text-muted-foreground mt-2 text-xs [overflow-wrap:anywhere]">{reason}</p>
	{/if}

	{#if error}
		<FieldError class="bg-destructive/10 mt-3 rounded-lg px-3 py-2 [overflow-wrap:anywhere]">
			{error}
		</FieldError>
	{/if}

	{#if picking}
		<div class="t-row" in:rowIn out:rowOut>
			<div>
				<!-- WHY: Esc from any control in the form cancels, so one listener sits on the form. -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<form
					class="mt-4 space-y-2"
					onsubmit={(event) => {
						event.preventDefault();
						run("pick", () => onPick(task.trim()));
					}}
					onkeydown={(event) => {
						if (event.key !== "Escape") return;
						event.preventDefault();
						void setPicking(false);
					}}
				>
					<label for="{id}-task" class="text-foreground block text-sm font-medium">
						{words.taskLabel}
					</label>
					<Input id="{id}-task" bind:value={task} required autocomplete="off" />
					<div class="flex flex-wrap gap-2">
						<Button
							type="submit"
							loading={busy === "pick"}
							aria-disabled={busy !== null}
							class={busyLook}
						>
							{words.useTask}
						</Button>
						<Button type="button" variant="outline" onclick={() => setPicking(false)}>
							{words.cancel}
						</Button>
					</div>
				</form>
			</div>
		</div>
	{:else}
		<div class="t-row" in:rowIn out:rowOut>
			<div>
				<div class="mt-4 flex flex-wrap gap-2">
					{#if plan}
						<Button
							loading={busy === "approve"}
							aria-disabled={busy !== null}
							class={busyLook}
							onclick={() => run("approve", onApprove)}
						>
							{words.approve}
						</Button>
						<Button variant="outline" data-triage-pick onclick={() => setPicking(true)}>
							{words.pick}
						</Button>
					{/if}
					<Button
						variant="ghost"
						loading={busy === "dismiss"}
						aria-disabled={busy !== null}
						class={busyLook}
						onclick={() => run("dismiss", onDismiss)}
					>
						{words.dismiss}
					</Button>
				</div>
			</div>
		</div>
	{/if}
</article>
