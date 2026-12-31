/** Usage snippets for the Blocks pages, by slug. */
export const blocks: Record<string, string> = {
  message: `
<Message.Root>
  <Message.Avatar>
    <img src="/avatars/02.png" alt="Julien Morel" />
  </Message.Avatar>
  <Message.Content>
    <Message.Header>Julien, Atelier Morel</Message.Header>
    <Message.BubbleGroup>
      <Message.Bubble variant="muted">
        <Message.BubbleContent>The sign maker needs the logo by Thursday.</Message.BubbleContent>
      </Message.Bubble>
      <Message.Bubble variant="muted">
        <Message.BubbleContent>Can you send me the vector file?</Message.BubbleContent>
        <Message.BubbleReactions>2 likes</Message.BubbleReactions>
      </Message.Bubble>
    </Message.BubbleGroup>
  </Message.Content>
</Message.Root>
<Message.Root align="end">
  <Message.Content>
    <Message.Bubble>
      <Message.BubbleContent>It's in the project folder.</Message.BubbleContent>
    </Message.Bubble>
    <Message.Footer>Read at 10:42</Message.Footer>
  </Message.Content>
</Message.Root>`,

  attachment: `
<Attachment.Root>
  <Attachment.Media variant="image">
    <img src="/workspace.png" alt="Workspace" />
  </Attachment.Media>
  <Attachment.Content>
    <Attachment.Title>workspace.png</Attachment.Title>
    <Attachment.Description>PNG · 820 KB</Attachment.Description>
  </Attachment.Content>
  <Attachment.Actions>
    <Attachment.Action aria-label="Remove workspace.png">×</Attachment.Action>
  </Attachment.Actions>
</Attachment.Root>`,

  "message-scroller": `
<MessageScroller.Provider>
  <MessageScroller.Root>
    <MessageScroller.Viewport>
      <MessageScroller.Content>
        {#each turns as turn (turn.id)}
          <MessageScroller.Item messageId={turn.id} scrollAnchor={turn.role === "user"}>
            {turn.text}
          </MessageScroller.Item>
        {/each}
      </MessageScroller.Content>
    </MessageScroller.Viewport>
    <MessageScroller.Button />
  </MessageScroller.Root>
</MessageScroller.Provider>`,

  trace: `
<Trace.Root>
  <Trace.Collapsible>
    <Trace.CollapsibleTrigger>
      <Trace.Line>
        <Trace.Title>Ran pnpm --version</Trace.Title>
      </Trace.Line>
    </Trace.CollapsibleTrigger>
    <Trace.CollapsibleContent>12.10.1</Trace.CollapsibleContent>
  </Trace.Collapsible>
  <Trace.Line status="running">
    <Trace.Title>Writing the fix</Trace.Title>
    <Trace.Description>2 sources</Trace.Description>
  </Trace.Line>
</Trace.Root>`,

  suggestion: `
<Suggestions>
  {#each ideas as idea (idea)}
    <Suggestion suggestion={idea} onclick={(text) => (value = text)} />
  {/each}
</Suggestions>`,

  "ai-prompt": `
<PromptInput {error} onSubmit={(text) => send(text)}>
  <PromptInputBody>
    <PromptInputTextarea bind:value placeholder="Ask anything..." />
    <PromptInputToolbar>
      <PromptInputSubmit {status} onStop={stop} disabled={status === "ready" && !value.trim()} />
    </PromptInputToolbar>
  </PromptInputBody>
</PromptInput>`,

  "ai-button": `
<AiButton
  {status}
  label={status === "done" ? "Draft ready" : "Draft a reply"}
  processingLabel="Drafting the reply..."
  onclick={draft}
/>
<AiButton iconOnly {status} label="Suggest a title" onclick={suggest} />`,

  confirmation: `
<Confirmation {kind} {executing}>
  <ConfirmationTitle>Delete 3 old views?</ConfirmationTitle>
  <ConfirmationState when="requested">You can't get them back.</ConfirmationState>
  <ConfirmationState when="failed">The views are still there.</ConfirmationState>
  <ConfirmationState when="accepted">3 views are gone.</ConfirmationState>
  <ConfirmationState when="rejected">You kept all 3 views.</ConfirmationState>
  <ConfirmationActions>
    <ConfirmationAction variant="destructive" onclick={remove}>
      {kind === "failed" ? "Try again" : "Delete views"}
    </ConfirmationAction>
    <ConfirmationAction variant="ghost" onclick={() => (kind = "rejected")}>Keep them</ConfirmationAction>
  </ConfirmationActions>
</Confirmation>`,

  "generation-progress": `
<GenerationProgress
  status="generating"
  label="Writing the proposal"
  progress={{ completed: 2, total: 5, currentStep: "Writing the intro" }}
  showElapsed
/>`,

  "agent-avatar": `
<AgentAvatar name="Ada" role="Researcher" shape="clover" color="#41C4FF" state="working" />`,

  "status-badge": `
<StatusBadge {statuses} status="proposal" />
<StatusBadge tone="success" dot>Connected</StatusBadge>`,

  "status-icon": `
{#each statuses.ids as id (id)}
  <StatusIcon {statuses} status={id} />
  <span>{statuses.label(id)}</span>
{/each}`,

  "work-parts": `
<GroupHead label="In progress" hue="var(--color-info)" count={1} onAdd={addTask} />
<WorkWell hue="var(--color-info)">
  <WorkCard>
    Send the signed SOW to the client
    {#snippet meta()}<span>Oct 28</span>{/snippet}
  </WorkCard>
</WorkWell>
<PropertyRow label="Assignee">Ada</PropertyRow>`,

  "kanban-board": `
<KanbanBoard
  {columns}
  items={tasks}
  getId={(task) => task.id}
  getColumn={(task) => task.columnId}
  boardOrder={(task) => task.boardOrder}
  {onMove}
>
  {#snippet renderCard(task)}
    <article>{task.title}</article>
  {/snippet}
</KanbanBoard>`,

  "task-list": `
<TaskList
  {groups}
  items={tasks}
  getId={(task) => task.id}
  getGroup={(task) => task.status}
  boardOrder={(task) => task.boardOrder}
  {onMove}
>
  {#snippet renderRow(task)}
    <span>{task.title}</span>
  {/snippet}
</TaskList>`,

  "task-library": `
<TaskLibrary
  {tasks}
  {groups}
  selectedId={page.params.task}
  hrefFor={(task) => \`/tasks/library/\${task.id}\`}
  listHref="/tasks/library"
  {headings}
>
  {#snippet document(task)}
    <div>{@html task.html}</div>
  {/snippet}
</TaskLibrary>`,

  "task-gantt": `
<TaskGantt
  items={tasks}
  getId={(task) => task.id}
  getTitle={(task) => task.title}
  getStart={(task) => task.start}
  getEnd={(task) => task.end}
  today={todayIso()}
  {onDatesChange}
/>`,

  "workload-view": `
<WorkloadView
  {people}
  {tasks}
  days={["2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23"]}
  today={todayIso()}
  {onPlan}
  {onCapacityChange}
/>`,

  "side-panel": `
<SidePanel
  bind:open
  title="Write the pricing page"
  description="Ada, due Friday"
  badges={[{ label: "In review", tone: "warning" }]}
>
  <p>The record's fields go here.</p>
</SidePanel>`,

  thread: `
<Thread
  {comments}
  {onPost}
  {onEdit}
  {onDelete}
  {onResolve}
  canEdit={(comment) => comment.author.kind === "user"}
/>`,

  "threaded-inbox": `
<ThreadInbox
  {entries}
  bind:selected
  unreadFirst
  onRead={(thread, read) => markThread(thread.key, read)}
/>`,

  "inline-editor": `
<InlineEditor
  {doc}
  placeholder="Write a note"
  onDocChange={(next) => (doc = next)}
  onExit={() => api?.focus()}
  onReady={(editor) => (api = editor)}
/>`,

  "rich-editor": `
<RichEditor
  content={doc}
  onContentChange={(json) => (doc = json)}
  variant="page"
  placeholder="Type / for commands"
/>`,

  "section-card": `
<SectionCard title="General">
  {#snippet actions()}
    <button type="button">Reset</button>
  {/snippet}
  <p>The section's rows go here.</p>
</SectionCard>`,

  "doc-page": `
<DocPage
  title="Learnings"
  summary="What engagements taught"
  headings={[{ id: "what-worked", label: "What worked" }]}
  contentsLabel="On this page"
>
  <h2 id="what-worked">What worked</h2>
  <p>Splitting the call in two.</p>
</DocPage>`,

  "list-page": `
<ListPageShell>
  {#snippet content()}
    <MasterDetail>
      {#snippet rail()}
        <QueueRail label="Quotes" bind:search searchPlaceholder="Search quotes">
          {#each quotes as quote (quote.id)}
            <RailRow title={quote.client} onclick={() => (selectedId = quote.id)} />
          {/each}
        </QueueRail>
      {/snippet}
      {#snippet detail()}
        <DetailHeader title={selected.client} />
      {/snippet}
    </MasterDetail>
  {/snippet}
</ListPageShell>`,

  "queue-rail": `
<MasterDetail railClass={queueRailClass} railWidth={queueRailWidth}>
  {#snippet rail()}
    <QueueRail
      label="Quotes"
      bind:search
      searchPlaceholder="Search quotes"
      bind:stage
      stages={[
        { value: "draft", label: "Draft" },
        { value: "sent", label: "Sent" },
      ]}
      stageAriaLabel="Filter by status"
      empty={visible.length ? null : { title: "No quote matches" }}
    >
      {#each visible as quote (quote.id)}
        <RailRow title={quote.client} onclick={() => (selectedId = quote.id)} />
      {/each}
    </QueueRail>
  {/snippet}
  {#snippet detail()}
    <DetailHeader title={selected.client} />
  {/snippet}
</MasterDetail>`,

  dashboard: `
<DashboardSection title="Sales">
  <StatBand columns={2}>
    <StatTile label="Revenue" value="$48,200" deltaPct={12.4} direction="up-good" lead />
    <StatTile label="Orders" value="1,284" deltaPct={-3.1} direction="up-good" />
  </StatBand>
  <PanelGrid columns={2}>
    <section aria-label="Revenue per day">...</section>
    <section aria-label="Top products">...</section>
  </PanelGrid>
</DashboardSection>`,

  "slide-deck": `
<Deck bind:index bind:step theme="ink" title="Quarterly review">
  <Slide align="start" notes="Open on the headline number.">
    <h1 class="deck-title">Numbers are up and to the right</h1>
  </Slide>
  <Slide align="start">
    <ul>
      <Fragment as="li" step={1}>Launched the new pricing page</Fragment>
      <Fragment as="li" step={2}>Cut load time in half</Fragment>
    </ul>
  </Slide>
</Deck>`,
};
