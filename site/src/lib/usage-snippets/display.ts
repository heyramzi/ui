/** Usage snippets for Data display and Layout pages, by slug. */
export const display: Record<string, string> = {
  avatar: `
<Avatar.Root src="/avatars/10.png" name="Ada Okafor" />
<Avatar.Root src="/logos/atelier.svg" name="Atelier Morel" shape="square" />`,

  kbd: `
<KbdGroup>
  <Kbd>⌘</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>
<p>Press <Kbd>Esc</Kbd> to close.</p>`,

  "code-block": `
<CodeBlock.Root>
  <CodeBlock.Header>
    <CodeBlock.Title>route.ts</CodeBlock.Title>
    <CodeBlock.Actions>
      <CodeBlock.CopyButton value={code} />
    </CodeBlock.Actions>
  </CodeBlock.Header>
  <CodeBlock.Content {code} lineNumbers />
</CodeBlock.Root>`,

  "list-row": `
<ListRow label="Clients" active={view === "clients"} onclick={() => (view = "clients")}>
  {#snippet leading()}<span class="size-1.5 rounded-full bg-success"></span>{/snippet}
  {#snippet end()}42{/snippet}
</ListRow>
<ListRow label="Brightwell Legal" href="/clients/brightwell" caret />`,

  "contact-sheet": `
<DownloadSlides title={post.title} slides={post.slides} />
<ContactSheet title={post.title} slides={post.slides} preset="4:5" />`,

  table: `
<Table.Root>
  <Table.Caption>Invoices sent this month</Table.Caption>
  <Table.Header>
    <Table.Row>
      <Table.Head>Invoice</Table.Head>
      <Table.Head>Amount</Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    <Table.Row>
      <Table.Cell>INV001</Table.Cell>
      <Table.Cell>$250.00</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table.Root>`,

  "table-view": `
<TableView
  columns={[
    { key: "name", label: "Client", sortable: true },
    { key: "revenue", label: "Revenue", numeric: true, width: "7rem", sortable: true },
  ]}
  rows={sortRows(clients, sort)}
  rowKey={(client) => client.id}
  rowHref={(client) => \`/clients/\${client.id}\`}
  label="Clients"
  bind:sort
/>`,

  card: `
<Card>
  <CardHeader>
    <CardTitle>Team plan</CardTitle>
    <CardDescription>Up to 10 seats, billed monthly.</CardDescription>
  </CardHeader>
  <CardContent>
    <p>$49 / month</p>
  </CardContent>
  <CardFooter>
    <button type="button">Upgrade</button>
  </CardFooter>
</Card>`,

  accordion: `
<Accordion.Root type="single">
  <Accordion.Item value="item-1">
    <Accordion.Trigger>How do I install a component?</Accordion.Trigger>
    <Accordion.Content>Copy the source file into your project.</Accordion.Content>
  </Accordion.Item>
  <Accordion.Item value="item-2">
    <Accordion.Trigger>Do the charts need a server?</Accordion.Trigger>
    <Accordion.Content>No. Every chart renders from the data you pass in.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>`,

  collapsible: `
<Collapsible.Root>
  <Collapsible.Trigger>All files</Collapsible.Trigger>
  <Collapsible.Content>
    <p>brand-guidelines.pdf</p>
    <p>signage-mockup.png</p>
  </Collapsible.Content>
</Collapsible.Root>`,

  "scroll-area": `
<ScrollArea class="h-72 w-48 rounded-md border">
  {#each tags as tag (tag)}
    <div>{tag}</div>
  {/each}
</ScrollArea>`,
};
