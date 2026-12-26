/* Its own file, because the site's origin check reads the lock with it. */

import { createHash } from "node:crypto";

/** @param {string} text */
export function sha256(text) {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

/** Formatting is not divergence: oxfmt reflows prettier wraps and adds its missing trailing comma.
 * @param {string} text */
const norm = (text) =>
  text
    .replace(/,(\s*[)\]}>])/g, "$1")
    .replace(/\s+(\/?>)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** A file's hash, blind to what the formatter changes.
 * @param {string} text */
export const fingerprint = (text) => sha256(norm(text));
