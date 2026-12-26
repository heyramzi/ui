import { NativeSelectOptGroup, NativeSelectOption } from "#src/shadcn/native-select/index.js";
import Root, { type NativeSelectSize } from "#src/ui/native-select/native-select.svelte";

export type { NativeSelectSize };

export {
  Root,
  NativeSelectOption as Option,
  NativeSelectOptGroup as OptGroup,
  //
  Root as NativeSelect,
  NativeSelectOption,
  NativeSelectOptGroup,
};
