/** 0.124 reads "12%". Under 10% keeps one decimal, so 1.4% and 0.6% don't both read "1%". */
export function shareText(share: number): string {
  // The reader's own locale, like the values beside it: "8.5%" is "8,5 %" in French.
  return share.toLocaleString(undefined, {
    style: "percent",
    maximumFractionDigits: share >= 0.1 ? 0 : 1,
  });
}
