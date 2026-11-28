/** The name being typed: text after the last comma or new line. */
export const typedName = (v: string) => (v.split(/[,\n]/).pop() ?? "").trim();

/** The field text with the name being typed removed, keeping any names before it. */
export const withoutTypedName = (v: string) => {
  const i = Math.max(v.lastIndexOf(","), v.lastIndexOf("\n"));
  return i < 0 ? "" : v.slice(0, i + 1) + " ";
};

/** Saved players that match what is being typed, starts-with first, so one tap picks the existing player. */
export function suggestNames(known: string[], typed: string, limit = 6): string[] {
  const q = typed.trim().toLowerCase();
  if (!q) return [];
  const starts = known.filter((n) => n.toLowerCase().startsWith(q));
  const within = known.filter((n) => !n.toLowerCase().startsWith(q) && n.toLowerCase().includes(q));
  return [...starts, ...within].slice(0, limit);
}
