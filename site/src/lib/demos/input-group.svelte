<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Field, FieldLabel, SimpleField } from "@heyramzi/ui/shadcn/field";
	import * as InputGroup from "@heyramzi/ui/shadcn/input-group";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import { ArrowUp, EnvelopeSimple, MagnifyingGlass, Paperclip, X } from "phosphor-svelte";

	const uid = $props.id();

	let query = $state("Harbour");
	let queryField = $state<HTMLInputElement | null>(null);
	let site = $state("ateliermorel");
	let reply = $state("The first moodboard is ready.");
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

{#snippet icon()}
	<SimpleField label="Billing email" for="{uid}-icon">
		<InputGroup.Root>
			<InputGroup.Addon><EnvelopeSimple aria-hidden="true" /></InputGroup.Addon>
			<InputGroup.Input
				id="{uid}-icon"
				type="email"
				autocomplete="email"
				value="accounts@northwind.example"
			/>
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet prefix()}
	<SimpleField label="Client website" for="{uid}-prefix">
		<InputGroup.Root>
			<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
			<InputGroup.Input id="{uid}-prefix" autocomplete="url" value="ateliermorel.example" />
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet suffix()}
	<SimpleField label="Hourly rate" for="{uid}-suffix">
		<InputGroup.Root>
			<InputGroup.Input
				id="{uid}-suffix"
				inputmode="decimal"
				autocomplete="off"
				class="text-right tabular-nums"
				value="95.00"
			/>
			<InputGroup.Addon align="inline-end">
				<InputGroup.Text>€ per hour</InputGroup.Text>
			</InputGroup.Addon>
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet shortcut()}
	<InputGroup.Root>
		<InputGroup.Addon><MagnifyingGlass aria-hidden="true" /></InputGroup.Addon>
		<InputGroup.Input
			autocomplete="off"
			aria-label="Search projects"
			placeholder="Search projects"
		/>
		<InputGroup.Addon align="inline-end"><Kbd>⌘K</Kbd></InputGroup.Addon>
	</InputGroup.Root>
{/snippet}

{#snippet clear()}
	<InputGroup.Root>
		<InputGroup.Addon><MagnifyingGlass aria-hidden="true" /></InputGroup.Addon>
		<InputGroup.Input
			autocomplete="off"
			aria-label="Search clients"
			placeholder="Search clients"
			bind:ref={queryField}
			bind:value={query}
		/>
		{#if query}
			<InputGroup.Addon align="inline-end">
				<InputGroup.Button
					size="icon-xs"
					aria-label="Clear the search"
					onclick={() => {
						query = "";
						queryField?.focus();
					}}
				>
					<X aria-hidden="true" />
				</InputGroup.Button>
			</InputGroup.Addon>
		{/if}
	</InputGroup.Root>
{/snippet}

{#snippet copy()}
	<SimpleField label="Client portal link" for="{uid}-copy">
		<InputGroup.Root>
			<InputGroup.Input
				id="{uid}-copy"
				autocomplete="off"
				readonly
				value="https://studio.example/portal/morel"
			/>
			<InputGroup.Addon align="inline-end">
				<InputGroup.Button
					onclick={() => navigator.clipboard.writeText("https://studio.example/portal/morel")}
				>
					Copy
				</InputGroup.Button>
			</InputGroup.Addon>
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet message()}
	<InputGroup.Root>
		<InputGroup.Textarea aria-label="Reply to the client" autocomplete="off" bind:value={reply} />
		<InputGroup.Addon align="block-end">
			<InputGroup.Button size="icon-sm" aria-label="Attach a file">
				<Paperclip aria-hidden="true" />
			</InputGroup.Button>
			<InputGroup.Button
				size="icon-sm"
				variant="default"
				class="ml-auto"
				aria-label="Send the reply"
				disabled={!reply.trim()}
			>
				<ArrowUp aria-hidden="true" weight="bold" />
			</InputGroup.Button>
		</InputGroup.Addon>
	</InputGroup.Root>
{/snippet}

<!-- The part's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Client website" for="{uid}-focused">
		<InputGroup.Root class="border-ring shadow-(--ring-focus)!">
			<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
			<InputGroup.Input id="{uid}-focused" autocomplete="off" value="ateliermorel.example" />
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Client website"
		for="{uid}-error"
		error={site.includes(".") ? undefined : "Add the end of the address, like .com."}
	>
		<InputGroup.Root>
			<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
			<InputGroup.Input id="{uid}-error" autocomplete="off" bind:value={site} />
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet errorFocused()}
	<SimpleField
		label="Client website"
		for="{uid}-error-focused"
		error="Add the end of the address, like .com."
	>
		<InputGroup.Root class="shadow-(--ring-focus-error)!">
			<InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
			<InputGroup.Input id="{uid}-error-focused" autocomplete="off" value="ateliermorel" />
		</InputGroup.Root>
	</SimpleField>
{/snippet}

{#snippet readOnly()}
	<SimpleField label="Agreed rate" for="{uid}-readonly">
		<InputGroup.Root>
			<InputGroup.Input
				id="{uid}-readonly"
				autocomplete="off"
				readonly
				class="text-right tabular-nums"
				value="95.00"
			/>
			<InputGroup.Addon align="inline-end">
				<InputGroup.Text>€ per hour</InputGroup.Text>
			</InputGroup.Addon>
		</InputGroup.Root>
	</SimpleField>
{/snippet}

<!-- SimpleField can't fade its label, so this one is built from Field. -->
{#snippet disabled()}
	<Field class="gap-2" data-disabled="true">
		<FieldLabel for="{uid}-disabled">Hourly rate</FieldLabel>
		<InputGroup.Root aria-disabled="true">
			<InputGroup.Input
				id="{uid}-disabled"
				autocomplete="off"
				disabled
				class="text-right tabular-nums"
				value="95.00"
			/>
			<InputGroup.Addon align="inline-end">
				<InputGroup.Text>€ per hour</InputGroup.Text>
			</InputGroup.Addon>
		</InputGroup.Root>
	</Field>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="What goes in it" />
		<ul class="flex flex-col gap-8">
			{@render row(icon, "Icon", "It says what kind of answer goes here. Keep the label.")}
			{@render row(prefix, "Prefix", "The start is always the same, so nobody types it.")}
			{@render row(suffix, "Suffix", "The unit sits after the number, so nobody has to guess it.")}
			{@render row(shortcut, "Shortcut", "The keys that jump to this field.")}
			{@render row(clear, "Clear button", "It shows once there's something to clear.")}
			{@render row(copy, "Text button", "The action works on this field and nothing else.")}
			{@render row(
				message,
				"Under a textarea",
				"The buttons get their own line when the text is long.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(focused, "Focused", "The ring goes round the whole group.")}
			{@render row(error, "Error", "The message says how to fix it. Fix it here and it goes away.")}
			{@render row(errorFocused, "Error, focused", "The same ring, in red.")}
			{@render row(readOnly, "Read-only", "You can select and copy it. A form still sends it.")}
			{@render row(disabled, "Disabled", "The icon and the unit fade with the field.")}
		</ul>
	</section>
</div>
