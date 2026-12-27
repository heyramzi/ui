import {
  TraceCollapsible,
  TraceIcon,
  TraceTitle,
  type TraceLineStatus,
} from "#src/shadcn/trace/index.js";
import CollapsibleContent from "#src/ui/trace/trace-collapsible-content.svelte";
import CollapsibleTrigger from "#src/ui/trace/trace-collapsible-trigger.svelte";
import Description from "#src/ui/trace/trace-description.svelte";
import Line from "#src/ui/trace/trace-line.svelte";
import Root from "#src/ui/trace/trace.svelte";

export {
  Root,
  Line,
  TraceIcon as Icon,
  TraceTitle as Title,
  Description,
  TraceCollapsible as Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  type TraceLineStatus,
  //
  Root as Trace,
  Line as TraceLine,
  TraceIcon,
  TraceTitle,
  Description as TraceDescription,
  TraceCollapsible,
  CollapsibleTrigger as TraceCollapsibleTrigger,
  CollapsibleContent as TraceCollapsibleContent,
};
