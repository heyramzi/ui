import {
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  codeBlockLineVariants,
  codeBlockVariants,
  type CodeBlockLineToken,
  type CodeBlockLineVariant,
  type CodeBlockSize,
  type CodeBlockVariant,
} from "#src/shadcn/code-block/index.js";
import CopyButton from "#src/ui/code-block/code-block-copy-button.svelte";
import Root from "#src/ui/code-block/code-block.svelte";

export {
  Root,
  CodeBlockHeader as Header,
  CodeBlockTitle as Title,
  CodeBlockActions as Actions,
  CopyButton,
  CodeBlockContent as Content,
  CodeBlockLine as Line,
  CodeBlockFooter as Footer,
  codeBlockVariants,
  codeBlockLineVariants,
  type CodeBlockVariant,
  type CodeBlockSize,
  type CodeBlockLineVariant,
  type CodeBlockLineToken,
  //
  Root as CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CopyButton as CodeBlockCopyButton,
  CodeBlockContent,
  CodeBlockLine,
  CodeBlockFooter,
};
