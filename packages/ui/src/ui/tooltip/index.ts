import { TooltipPortal, TooltipTrigger } from "#src/shadcn/tooltip/index.js";
import Content from "#src/ui/tooltip/tooltip-content.svelte";
import Provider from "#src/ui/tooltip/tooltip-provider.svelte";
import Root from "#src/ui/tooltip/tooltip.svelte";

export {
  Root,
  TooltipTrigger as Trigger,
  Content,
  Provider,
  TooltipPortal as Portal,
  //
  Root as Tooltip,
  Content as TooltipContent,
  TooltipTrigger,
  Provider as TooltipProvider,
  TooltipPortal,
};
