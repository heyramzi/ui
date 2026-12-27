import { hasContext, setContext } from "svelte";

const KEY = Symbol("field-in-label");

export const markLabel = () => setContext(KEY, true);
export const isInLabel = () => hasContext(KEY);
