import {
  Pagination,
  PaginationPrevButton,
  PaginationNextButton,
} from "#src/shadcn/pagination/index.js";
import Content from "#src/ui/pagination/pagination-content.svelte";
import Item from "#src/ui/pagination/pagination-item.svelte";
import Link from "#src/ui/pagination/pagination-link.svelte";
import Ellipsis from "#src/ui/pagination/pagination-ellipsis.svelte";
import Previous from "#src/ui/pagination/pagination-previous.svelte";
import Next from "#src/ui/pagination/pagination-next.svelte";

export {
  Pagination as Root,
  Content,
  Item,
  Link,
  PaginationPrevButton as PrevButton,
  PaginationNextButton as NextButton,
  Ellipsis,
  Previous,
  Next,
  //
  Pagination,
  Content as PaginationContent,
  Item as PaginationItem,
  Link as PaginationLink,
  PaginationPrevButton,
  PaginationNextButton,
  Ellipsis as PaginationEllipsis,
  Previous as PaginationPrevious,
  Next as PaginationNext,
};
