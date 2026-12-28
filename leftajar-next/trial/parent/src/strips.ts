import { readAddress, type DayView, type Minute, type PictureRef, type ShownGap } from '@leftajar/contract';

export type LaptopDay = DayView['laptops'][number];
export type Seen = Extract<Minute['windows'][number], { pictured: true }>;
/** One place to stop when stepping through a day. */
export type Stop = { key: string; from: number; to: number } & ({ kind: 'minute'; minute: Minute; main: Seen } | { kind: 'gap'; gap: ShownGap });
export type MinuteStop = Extract<Stop, { kind: 'minute' }>;
export type GapStop = Extract<Stop, { kind: 'gap' }>;
/** Neighbours on one page. A gap stands alone, with no page. */
export type Group = { key: string; page: Seen['page'] | null; stops: Stop[] };
export type Row =
  | { kind: 'strip'; key: string; from: number; to: number; pictures: number; sites: { site: string; minutes: number }[]; groups: Group[] }
  | { kind: 'break'; key: string; stop: GapStop };

const minute = 60_000;
/** A gap this long ends a strip. A shorter one is a grey frame inside it. */
const longGap = 5 * minute;

export const siteOf = (url: string): string => {
  const address = readAddress(url);
  return address.kind === 'web' ? address.host.replace(/^www\./, '') : '';
};
export const seenIn = (m: Minute): Seen[] => m.windows.filter((w) => w.pictured);
export const picturesIn = (m: Minute): PictureRef[] => seenIn(m).map((w) => w.picture);

/** Everything in order. Gaps that touch and have one reason become one. */
export function stopsOf(laptop: LaptopDay): Stop[] {
  const all: Stop[] = laptop.gaps.map((gap): Stop => ({ kind: 'gap', key: 'gap-' + gap.from, from: Date.parse(gap.from), to: Date.parse(gap.to), gap }));
  for (const m of laptop.minutes) {
    const seen = seenIn(m);
    const main = seen.find((w) => w.source.front) ?? seen[0];
    const from = Date.parse(m.at);
    if (!main) { // The server sends these as gaps. If one ever comes as a minute, it is the same thing to the reader.
      const to = from + minute;
      all.push({ kind: 'gap', key: 'gap-' + m.at, from, to, gap: { from: m.at, to: new Date(to).toISOString(), reason: 'not-pictured' } });
      continue;
    }
    all.push({ kind: 'minute', key: m.id, from, to: from + minute, minute: m, main });
  }
  all.sort((a, b) => a.from - b.from || a.to - b.to);
  const joined: Stop[] = [];
  for (const stop of all) {
    const last = joined.at(-1);
    if (last?.kind === 'gap' && stop.kind === 'gap' && last.gap.reason === stop.gap.reason && stop.from - last.to <= 1000) {
      const to = Math.max(last.to, stop.to);
      joined[joined.length - 1] = { ...last, to, gap: { ...last.gap, to: new Date(to).toISOString() } };
    } else joined.push(stop);
  }
  return joined;
}

/** Strips with the long gaps between them, oldest first. */
export function rowsOf(stops: readonly Stop[]): Row[] {
  const rows: Row[] = [];
  let open: Stop[] = [];
  const close = (): void => {
    if (open.length > 0) rows.push(...(open.some((s) => s.kind === 'minute') ? [strip(open)] : open.filter((s) => s.kind === 'gap').map(breakOf)));
    open = [];
  };
  for (const stop of stops) {
    const last = open.at(-1);
    if (last && stop.from - last.to >= longGap) close();
    if (stop.kind === 'gap' && stop.to - stop.from >= longGap) { close(); rows.push(breakOf(stop)); } else open.push(stop);
  }
  close();
  return rows;
}
const breakOf = (stop: GapStop): Row => ({ kind: 'break', key: stop.key, stop });

function strip(stops: Stop[]): Row {
  const groups: Group[] = [];
  const sites = new Map<string, number>();
  let pictures = 0;
  for (const stop of stops) {
    const page = stop.kind === 'minute' ? stop.main.page : null;
    if (stop.kind === 'minute') pictures += picturesIn(stop.minute).length;
    if (page) sites.set(siteOf(page.url), (sites.get(siteOf(page.url)) ?? 0) + 1);
    const last = groups.at(-1);
    if (page && last?.page?.url === page.url) last.stops.push(stop);
    else groups.push({ key: 'group-' + stop.key, page, stops: [stop] });
  }
  return {
    kind: 'strip', key: 'strip-' + stops[0]!.key, from: stops[0]!.from, to: Math.max(...stops.map((s) => s.to)), pictures, groups,
    sites: [...sites].map(([site, minutes]) => ({ site, minutes })).sort((a, b) => b.minutes - a.minutes),
  };
}

export function latestMinute(day: DayView): MinuteStop | null {
  const minutes = day.laptops.flatMap(stopsOf).filter((s) => s.kind === 'minute');
  return minutes.sort((a, b) => a.from - b.from).at(-1) ?? null;
}
