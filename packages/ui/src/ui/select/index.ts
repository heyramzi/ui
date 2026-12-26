import {
  Select,
  SelectGroup,
  SelectGroupHeading,
  SelectLabel,
  SelectPortal,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectValue,
} from "#src/shadcn/select/index.js";
import Content from "#src/ui/select/select-content.svelte";
import Item from "#src/ui/select/select-item.svelte";
import Trigger, { type SelectTriggerSize } from "#src/ui/select/select-trigger.svelte";

export type { SelectTriggerSize };

export {
  Select as Root,
  SelectGroup as Group,
  SelectLabel as Label,
  Item,
  Content,
  Trigger,
  SelectSeparator as Separator,
  SelectScrollDownButton as ScrollDownButton,
  SelectScrollUpButton as ScrollUpButton,
  SelectGroupHeading as GroupHeading,
  SelectPortal as Portal,
  SelectValue as Value,
  //
  Select,
  SelectGroup,
  SelectLabel,
  Item as SelectItem,
  Content as SelectContent,
  Trigger as SelectTrigger,
  SelectSeparator,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectGroupHeading,
  SelectPortal,
  SelectValue,
};
