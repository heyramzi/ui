import {
  DropdownMenu,
  DropdownMenuCheckboxGroup,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuTrigger,
} from "#src/shadcn/dropdown-menu/index.js";
import CheckboxItem from "#src/ui/dropdown-menu/dropdown-menu-checkbox-item.svelte";
import Content from "#src/ui/dropdown-menu/dropdown-menu-content.svelte";
import GroupHeading from "#src/ui/dropdown-menu/dropdown-menu-group-heading.svelte";
import Item from "#src/ui/dropdown-menu/dropdown-menu-item.svelte";
import Label from "#src/ui/dropdown-menu/dropdown-menu-label.svelte";
import RadioItem from "#src/ui/dropdown-menu/dropdown-menu-radio-item.svelte";
import Separator from "#src/ui/dropdown-menu/dropdown-menu-separator.svelte";
import SubContent from "#src/ui/dropdown-menu/dropdown-menu-sub-content.svelte";
import SubTrigger from "#src/ui/dropdown-menu/dropdown-menu-sub-trigger.svelte";

export {
  DropdownMenu as Root,
  DropdownMenuCheckboxGroup as CheckboxGroup,
  CheckboxItem,
  Content,
  DropdownMenuGroup as Group,
  GroupHeading,
  Item,
  Label,
  DropdownMenuPortal as Portal,
  DropdownMenuRadioGroup as RadioGroup,
  RadioItem,
  Separator,
  DropdownMenuShortcut as Shortcut,
  DropdownMenuSub as Sub,
  SubContent,
  SubTrigger,
  DropdownMenuTrigger as Trigger,
  //
  DropdownMenu,
  DropdownMenuCheckboxGroup,
  CheckboxItem as DropdownMenuCheckboxItem,
  Content as DropdownMenuContent,
  DropdownMenuGroup,
  GroupHeading as DropdownMenuGroupHeading,
  Item as DropdownMenuItem,
  Label as DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  RadioItem as DropdownMenuRadioItem,
  Separator as DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  SubContent as DropdownMenuSubContent,
  SubTrigger as DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};

// For a panel that still draws its own rows. A menu with no trigger is `components/pointer-menu`.
export { menuItemClass } from "#src/ui/menu-classes.js";
