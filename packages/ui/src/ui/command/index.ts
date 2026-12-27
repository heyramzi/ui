import { computeCommandScore } from "bits-ui";
import { CommandSeparator, CommandShortcut } from "#src/shadcn/command/index.js";
import Dialog from "#src/ui/command/command-dialog.svelte";
import Empty from "#src/ui/command/command-empty.svelte";
import Group from "#src/ui/command/command-group.svelte";
import Input from "#src/ui/command/command-input.svelte";
import Item from "#src/ui/command/command-item.svelte";
import LinkItem from "#src/ui/command/command-link-item.svelte";
import List from "#src/ui/command/command-list.svelte";
import Loading from "#src/ui/command/command-loading.svelte";
import Root from "#src/ui/command/command.svelte";

export {
  // The scorer Command uses by default, for a custom `filter` that wants to rank its own words.
  computeCommandScore,
  Root,
  Dialog,
  Empty,
  Group,
  Item,
  LinkItem,
  Input,
  List,
  CommandSeparator as Separator,
  CommandShortcut as Shortcut,
  Loading,
  //
  Root as Command,
  Dialog as CommandDialog,
  Empty as CommandEmpty,
  Group as CommandGroup,
  Item as CommandItem,
  LinkItem as CommandLinkItem,
  Input as CommandInput,
  List as CommandList,
  CommandSeparator,
  CommandShortcut,
  Loading as CommandLoading,
};
