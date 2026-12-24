import BubbleContent from "#src/shadcn/message/bubble-content.svelte";
import BubbleGroup from "#src/shadcn/message/bubble-group.svelte";
import BubbleReactions, {
  bubbleReactionsVariants,
  type BubbleReactionsAlign,
  type BubbleReactionsSide,
} from "#src/shadcn/message/bubble-reactions.svelte";
import Bubble, { bubbleVariants, type BubbleVariant } from "#src/shadcn/message/bubble.svelte";
import Avatar from "#src/shadcn/message/message-avatar.svelte";
import Content from "#src/shadcn/message/message-content.svelte";
import Footer from "#src/shadcn/message/message-footer.svelte";
import Group from "#src/shadcn/message/message-group.svelte";
import Header from "#src/shadcn/message/message-header.svelte";
import Root from "#src/shadcn/message/message.svelte";

export {
  Root,
  Group,
  Avatar,
  Content,
  Header,
  Footer,
  //
  Root as Message,
  Group as MessageGroup,
  Avatar as MessageAvatar,
  Content as MessageContent,
  Header as MessageHeader,
  Footer as MessageFooter,
  // The shape inside the row, under one name each: `Message.Bubble` or `{ Bubble }`.
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  bubbleVariants,
  bubbleReactionsVariants,
  type BubbleVariant,
  type BubbleReactionsSide,
  type BubbleReactionsAlign,
};
