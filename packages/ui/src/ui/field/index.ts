import { FieldSet, FieldLegend, FieldGroup } from "#src/shadcn/field/index.js";
import Field from "#src/ui/field/field.svelte";
import Content from "#src/ui/field/field-content.svelte";
import Label from "#src/ui/field/field-label.svelte";
import Title from "#src/ui/field/field-title.svelte";
import Description from "#src/ui/field/field-description.svelte";
import Separator from "#src/ui/field/field-separator.svelte";
import Error from "#src/ui/field/field-error.svelte";
import Simple from "#src/ui/field/simple-field.svelte";
import { fieldTriggerClass } from "#src/ui/field/field-trigger.js";

export {
  fieldTriggerClass,
  Field,
  FieldSet as Set,
  FieldLegend as Legend,
  FieldGroup as Group,
  Content,
  Label,
  Title,
  Description,
  Separator,
  Error,
  Simple,
  //
  FieldSet,
  FieldLegend,
  FieldGroup,
  Content as FieldContent,
  Label as FieldLabel,
  Title as FieldTitle,
  Description as FieldDescription,
  Separator as FieldSeparator,
  Error as FieldError,
  Simple as SimpleField,
};
