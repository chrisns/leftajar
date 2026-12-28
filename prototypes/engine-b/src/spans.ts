/**
 * Sets of time. Every function takes and returns sorted spans that neither overlap nor touch.
 * A span includes "from" and excludes "to". Milliseconds since 1970, or -Infinity and Infinity.
 */
export type Span = { readonly from: number; readonly to: number };
export type Spans = readonly Span[];

/** Turns any list of spans into a set: sorted, merged, empties dropped. */
export function union(...sets: readonly Spans[]): Spans {
  const merged: { from: number; to: number }[] = [];
  for (const span of sets.flat().filter((s) => s.from < s.to).sort((a, b) => a.from - b.from)) {
    const last = merged.at(-1);
    if (last && span.from <= last.to) last.to = Math.max(last.to, span.to);
    else merged.push({ ...span });
  }
  return merged;
}

export function intersect(a: Spans, b: Spans): Spans {
  const shared: Span[] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    const [x, y] = [a[i]!, b[j]!];
    const span = { from: Math.max(x.from, y.from), to: Math.min(x.to, y.to) };
    if (span.from < span.to) shared.push(span);
    if (x.to < y.to) i++; else j++;
  }
  return shared;
}

function complement(set: Spans): Spans {
  const edges = [-Infinity, ...set.flatMap((s) => [s.from, s.to]), Infinity];
  const gaps: Span[] = [];
  for (let i = 0; i < edges.length; i += 2) gaps.push({ from: edges[i]!, to: edges[i + 1]! });
  return gaps.filter((s) => s.from < s.to);
}

export const subtract = (a: Spans, b: Spans): Spans => intersect(a, complement(b));
export const measure = (set: Spans): number => set.reduce((sum, s) => sum + (s.to - s.from), 0);
export const contains = (set: Spans, at: number): boolean => set.some((s) => s.from <= at && at < s.to);

/** Spends an amount of time from the front of a set. This is what a budget does to opening hours. */
export function spend(set: Spans, amount: number): { spent: Spans; rest: Spans } {
  let left = amount;
  for (const span of set) {
    if (left < span.to - span.from) {
      const cut = [{ from: -Infinity, to: span.from + left }];
      return { spent: intersect(set, cut), rest: subtract(set, cut) };
    }
    left -= span.to - span.from;
  }
  return { spent: set, rest: [] };
}
