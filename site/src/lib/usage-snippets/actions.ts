/** Usage snippets for Actions and Feedback pages, by slug. */
export const actions: Record<string, string> = {
  "toggle-group": `
<ToggleGroup.Root type="multiple" variant="outline">
  <ToggleGroup.Item value="bold" aria-label="Toggle bold">B</ToggleGroup.Item>
  <ToggleGroup.Item value="italic" aria-label="Toggle italic">I</ToggleGroup.Item>
</ToggleGroup.Root>`,

  alert: `
<Alert.Root>
  <Alert.Title>Atelier Morel has your quote</Alert.Title>
  <Alert.Description>Julien has until Friday to sign it.</Alert.Description>
</Alert.Root>
<Alert.Root variant="destructive">
  <Alert.Title>The bank declined your card</Alert.Title>
</Alert.Root>`,

  empty: `
<Empty.Root>
  <Empty.Header>
    <Empty.Title>Start your first project</Empty.Title>
    <Empty.Description>Add the client and a due date.</Empty.Description>
  </Empty.Header>
  <Empty.Content>
    <button type="button">Create project</button>
  </Empty.Content>
</Empty.Root>`,

  "success-check": `
{#if saved}
  <SuccessCheck />
{/if}`,

  "hold-to-confirm": `
<HoldToConfirm onConfirm={() => (deleted = true)}>
  {#snippet idle()}Hold to delete{/snippet}
  {#snippet holding()}Keep holding{/snippet}
</HoldToConfirm>`,

  "filter-chip": `
<FilterChip label="Client work" onclick={() => (scope = "all")} />
<FilterChip label="4 start later" pressed={later} onclick={() => (later = !later)} />`,
};
