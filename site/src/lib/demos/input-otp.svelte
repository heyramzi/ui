<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { FieldError, SimpleField } from "@heyramzi/ui/shadcn/field";
	import * as InputOTP from "@heyramzi/ui/shadcn/input-otp";

	const uid = $props.id();

	const DIGITS = "^\\d+$";
	const wrongCode = "482913";

	let emailed = $state("");
	let pasted = $state("");
	let wrong = $state(wrongCode);

	const rightCode = "271828";
	let tried = $state("");
	let answer = $state<"right" | "wrong">();

	/** Stands in for the server. A wrong code empties the boxes, the way an app does. */
	function check(code: string) {
		answer = code === rightCode ? "right" : "wrong";
		if (answer === "wrong") tried = "";
	}

	/** Cells drawn by hand, so a cursor can be seen without a click. */
	const cellsOf = (code: string, active: number) =>
		Array.from({ length: 3 }, (_, i) => ({
			char: code[i] ?? null,
			isActive: i === active,
			hasFakeCaret: i === active && !code[i],
		}));
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet halves({
	cells,
}: {
	cells: { char: string | null | undefined; isActive: boolean; hasFakeCaret: boolean }[];
})}
	<InputOTP.Group>
		{#each cells.slice(0, 3) as cell, i (i)}<InputOTP.Slot {cell} />{/each}
	</InputOTP.Group>
	<InputOTP.Separator />
	<InputOTP.Group>
		{#each cells.slice(3) as cell, i (i)}<InputOTP.Slot {cell} />{/each}
	</InputOTP.Group>
{/snippet}

{#snippet oneGroup({
	cells,
}: {
	cells: { char: string | null | undefined; isActive: boolean; hasFakeCaret: boolean }[];
})}
	<InputOTP.Group>
		{#each cells as cell, i (i)}<InputOTP.Slot {cell} />{/each}
	</InputOTP.Group>
{/snippet}

{#snippet emailCode()}
	<SimpleField label="Code from the email" for="{uid}-email">
		<InputOTP.Root
			inputId="{uid}-email"
			maxlength={6}
			pattern={DIGITS}
			bind:value={emailed}
			children={halves}
		/>
	</SimpleField>
{/snippet}

{#snippet pin()}
	<SimpleField label="Studio door PIN" for="{uid}-pin">
		<InputOTP.Root
			inputId="{uid}-pin"
			maxlength={4}
			pattern={DIGITS}
			autocomplete="off"
			children={oneGroup}
		/>
	</SimpleField>
{/snippet}

{#snippet letters()}
	<SimpleField label="Invite code" for="{uid}-invite">
		<InputOTP.Root
			inputId="{uid}-invite"
			maxlength={6}
			pattern="^[a-zA-Z0-9]+$"
			inputmode="text"
			autocomplete="off"
			value="K7M"
			children={oneGroup}
		/>
	</SimpleField>
{/snippet}

{#snippet paste()}
	<SimpleField label="Code from the email" for="{uid}-paste">
		<InputOTP.Root
			inputId="{uid}-paste"
			maxlength={6}
			pattern={DIGITS}
			pasteTransformer={(text) => text.replace(/\D/g, "")}
			bind:value={pasted}
			children={halves}
		/>
	</SimpleField>
{/snippet}

{#snippet large()}
	<InputOTP.Root maxlength={6} pattern={DIGITS} aria-label="Code from the email" value="271">
		{#snippet children({ cells })}
			<InputOTP.Group>
				{#each cells as cell, i (i)}<InputOTP.Slot {cell} class="size-11 text-lg" />{/each}
			</InputOTP.Group>
		{/snippet}
	</InputOTP.Root>
{/snippet}

{#snippet empty()}
	<InputOTP.Root maxlength={6} pattern={DIGITS} aria-label="Empty code" children={halves} />
{/snippet}

{#snippet active()}
	<div class="flex flex-col gap-3">
		{#each ["", "4", "48"] as code, at (code)}
			<InputOTP.Group>
				{#each cellsOf(code, at) as cell, i (i)}<InputOTP.Slot {cell} />{/each}
			</InputOTP.Group>
		{/each}
	</div>
{/snippet}

{#snippet filled()}
	<InputOTP.Root
		maxlength={6}
		pattern={DIGITS}
		aria-label="Filled code"
		value="482913"
		children={halves}
	/>
{/snippet}

{#snippet tryIt()}
	<SimpleField
		label="Code from the email"
		for="{uid}-try"
		error={answer === "wrong" && !tried ? "That code is wrong. Try again." : undefined}
	>
		<InputOTP.Root
			inputId="{uid}-try"
			maxlength={6}
			pattern={DIGITS}
			bind:value={tried}
			onComplete={check}
			success={answer === "right" ? "Code accepted. Signing you in." : undefined}
			children={halves}
		/>
	</SimpleField>
{/snippet}

{#snippet right()}
	<InputOTP.Root
		maxlength={6}
		pattern={DIGITS}
		aria-label="Right code"
		disabled
		value={rightCode}
		success="Code accepted. Signing you in."
		children={halves}
	/>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Code from the email"
		for="{uid}-wrong"
		error={wrong === wrongCode ? "That code is wrong. Check the last email we sent." : undefined}
	>
		<InputOTP.Root
			inputId="{uid}-wrong"
			maxlength={6}
			pattern={DIGITS}
			bind:value={wrong}
			children={halves}
		/>
	</SimpleField>
{/snippet}

<!-- An error on the cells, for a code drawn without its field. -->
{#snippet errorActive()}
	<div class="flex flex-col gap-2">
		<InputOTP.Group>
			{#each cellsOf("", 0) as cell, i (i)}<InputOTP.Slot {cell} aria-invalid="true" />{/each}
		</InputOTP.Group>
		<FieldError class="text-xs">Type the new code.</FieldError>
	</div>
{/snippet}

{#snippet disabled()}
	<InputOTP.Root
		maxlength={6}
		pattern={DIGITS}
		aria-label="Code being checked"
		disabled
		value="482913"
		children={halves}
	/>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(emailCode, "Six digits", "The dash splits the code, so it's easy to read back.")}
			{@render row(pin, "Four digits", "A short PIN needs no dash.")}
			{@render row(
				letters,
				"Letters and digits",
				"Set inputmode to text and a phone shows letters too.",
			)}
			{@render row(paste, "Pasted", "Paste 271-828. The dash goes and every box fills at once.")}
			{@render row(large, "Large", "On a sign-in page the code is the only thing to do.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(empty, "Empty", "Hover it and all the edges darken. It's one field.")}
			{@render row(active, "Active box", "The ring and the cursor show where the next one goes.")}
			{@render row(filled, "Filled", "Click a box to change that digit.")}
			{@render row(
				tryIt,
				"Try a code",
				"271828 is right and turns the boxes green. Any other code shakes them.",
			)}
			{@render row(error, "Wrong code", "Every box turns red. Delete a digit and it goes away.")}
			{@render row(errorActive, "Wrong code, active", "The ring stays, in red.")}
			{@render row(right, "Right code", "The boxes stay green while the next page loads.")}
			{@render row(disabled, "Disabled", "The code is being checked, so it can't change.")}
		</ul>
	</section>
</div>
