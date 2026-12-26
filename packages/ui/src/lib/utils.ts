// The class merge and prop types every shadcn primitive uses, kept here, not in a shared utils
// package, so this public package installs with nothing private behind it.
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const DROP = "drop:";

/**
 * Merges classes, the last one winning. `drop:x` takes out an `x` written before it, so a
 * wrapper in `src/ui` can remove a class shadcn sets and nothing of ours replaces.
 */
export function cn(...inputs: ClassValue[]) {
  const classes = clsx(inputs);
  if (!classes.includes(DROP)) return twMerge(classes);
  const dropped = new Set<string>();
  const kept: string[] = [];
  for (const name of classes.split(/\s+/).toReversed()) {
    if (name.startsWith(DROP)) dropped.add(name.slice(DROP.length));
    else if (!dropped.has(name)) kept.push(name);
  }
  return twMerge(kept.toReversed().join(" "));
}

export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & {
  ref?: U | null;
};

export type WithoutChildren<T> = T extends { children?: unknown } ? Omit<T, "children"> : T;

export type WithoutChild<T> = T extends { child?: unknown } ? Omit<T, "child"> : T;

export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
