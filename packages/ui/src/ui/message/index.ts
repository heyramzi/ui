import {
  BubbleGroup,
  BubbleReactions,
  bubbleReactionsVariants,
  bubbleVariants,
  type BubbleReactionsAlign,
  type BubbleReactionsSide,
  type BubbleVariant,
} from "#src/shadcn/message/bubble.js";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "#src/shadcn/message/index.js";
import BubbleContent from "#src/ui/message/bubble-content.svelte";
import Bubble from "#src/ui/message/bubble.svelte";

export {
  Message as Root,
  MessageGroup as Group,
  MessageAvatar as Avatar,
  MessageContent as Content,
  MessageHeader as Header,
  MessageFooter as Footer,
  //
  Message,
  MessageGroup,
  MessageAvatar,
  MessageContent,
  MessageHeader,
  MessageFooter,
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
