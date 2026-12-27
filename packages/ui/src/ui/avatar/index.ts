import Image from "#src/shadcn/avatar/avatar-image.svelte";
import Root, { type AvatarSize } from "#src/ui/avatar/avatar.svelte";
import Fallback from "#src/ui/avatar/avatar-fallback.svelte";
import Badge from "#src/ui/avatar/avatar-badge.svelte";
import Group from "#src/ui/avatar/avatar-group.svelte";
import GroupCount from "#src/ui/avatar/avatar-group-count.svelte";

export type { AvatarSize };

export {
  Root,
  Image,
  Fallback,
  Badge,
  Group,
  GroupCount,
  //
  Root as Avatar,
  Image as AvatarImage,
  Fallback as AvatarFallback,
  Badge as AvatarBadge,
  Group as AvatarGroup,
  GroupCount as AvatarGroupCount,
};
