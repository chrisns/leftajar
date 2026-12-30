import * as z from 'zod';

const Places = z.array(z.object({ name: z.string(), size: z.number(), at: z.number().min(0) }));
/** Where each film was left, the last one first. Only on this laptop. */
export type Places = z.infer<typeof Places>;
type Film = { name: string; size: number };
const most = 50;
const same = (a: Film, b: Film): boolean => a.name === b.name && a.size === b.size;

export function readPlaces(saved: string | null): Places {
  try { return Places.catch([]).parse(JSON.parse(saved ?? '[]')); } catch { return []; }
}
export const placeOf = (places: Places, film: Film): number => places.find((p) => same(p, film))?.at ?? 0;
/** Near the end is the end, and then it begins again. */
export function placeAfter(places: Places, { name, size }: Film, at: number, length: number): Places {
  const rest = places.filter((p) => !same(p, { name, size }));
  return at < 10 || at > length - Math.min(120, length / 10) ? rest : [{ name, size, at: Math.floor(at) }, ...rest].slice(0, most);
}

/** .srt as Chrome reads subtitles: a first line, and points in place of commas in the times. */
export const subtitles = (text: string): string => {
  const plain = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  return plain.startsWith('WEBVTT') ? plain : 'WEBVTT\n\n' + plain.replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2');
};
