import { readAddress, type DayView, type Page, type PageWords } from '@leftajar/contract';
import { namesHelp } from './text.ts';

/** Which page: the address, and for a YouTube video its title, because the "?v=" that told two apart is never sent. */
export function pageKey({ url, title }: Page): string {
  const address = readAddress(url);
  const isVideo = address.kind === 'web' && /(^|\.)youtube\.com$/.test(address.host) && address.path === '/watch';
  return isVideo ? url + '#' + title.replace(/^\(\d+\+?\) /, '') : url;
}

/** One picture, its page, and what was copied from that page. words is null if nothing was ever sent: NOT READ. */
export type Sight = { deviceId: string; at: string; pictureId: string; page: Page; words: PageWords | null };
/** One minute with at least one picture. front is null if what was in use is not in a picture, so the minute says nothing about it. */
export type Moment = { deviceId: string; at: string; front: Sight | null; sights: Sight[] };

const minuteMs = 60_000;
/** The parent page breaks its strips at the same length. A long private visit then looks like a shut lid. */
const breakMs = 5 * minuteMs;

/**
 * A search results page with a help service's name in its title. Nothing is worked out from such a picture at all: the lines
 * around the name ("Closes 10:00 pm") would otherwise pass for a message. Searches only, so a message naming Childline stays.
 */
export function isHelpSearch({ url, title }: Page): boolean {
  const address = readAddress(url);
  if (address.kind !== 'web') return false;
  const host = address.host.replace(/^(www|m)\./, '');
  const search = /^google\.(com|co\.uk)$/.test(host) ? address.path === '/search'
    : host === 'bing.com' ? /^\/(images\/|videos\/)?search$/.test(address.path)
    : host === 'duckduckgo.com' || (host === 'youtube.com' && address.path === '/results');
  return search && namesHelp(title);
}

/** Oldest first. Words for a picture that is not in this day are left out: nothing may be said about a page we do not hold. */
export function momentsOf(day: DayView, pages: readonly PageWords[]): Moment[] {
  const wordsOf = new Map(pages.map((p) => [p.pictureId, p]));
  return day.laptops.flatMap(({ deviceId, minutes }) => minutes.flatMap(({ at, windows, otherAppInFront }): Moment[] => {
    let front: Sight | null = null;
    const sights: Sight[] = [];
    for (const w of windows) {
      if (!w.pictured || isHelpSearch(w.page)) continue; // the one gate: messages, marks, rows and search all start here
      const sight = { deviceId, at, pictureId: w.picture.id, page: w.page, words: wordsOf.get(w.picture.id) ?? null };
      sights.push(sight);
      if (w.source.front) front = sight;
    }
    if (sights.length === 0) return [];
    if (otherAppInFront) front = null;
    else if (!windows.some((w) => w.source.front)) front = sights[0]!; // Chrome did not say which
    return [{ deviceId, at, front, sights }];
  })).sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || (a.deviceId < b.deviceId ? -1 : a.deviceId > b.deviceId ? 1 : 0));
}

/** Runs of use on one laptop, oldest first. Worked out each time: pictures that arrive late regroup them. */
export function sessionsOf(moments: readonly Moment[]): Moment[][] {
  const sessions: Moment[][] = [];
  const open = new Map<string, Moment[]>();
  for (const m of moments) {
    const run = open.get(m.deviceId);
    if (run && Date.parse(m.at) - Date.parse(run.at(-1)!.at) - minuteMs < breakMs) { run.push(m); continue; }
    const fresh = [m];
    open.set(m.deviceId, fresh);
    sessions.push(fresh);
  }
  return sessions;
}

export const minuteAfter = (at: string): string => new Date(Date.parse(at) + minuteMs).toISOString();

const onHost = (page: Page, ...hosts: string[]): boolean => {
  const address = readAddress(page.url);
  return address.kind === 'web' && hosts.includes(address.host);
};
/** The only pages whose words the laptop tries to copy. */
export const canCopy = (page: Page): boolean =>
  onHost(page, 'docs.google.com') && /^\/(document|spreadsheets|presentation)\//.test(new URL(page.url).pathname);
/** Pages where people write to each other. With no words from one we say "not read", because silence would pass for "no messages". */
export const mayHoldMessages = (page: Page): boolean => canCopy(page) || onHost(page, 'classroom.google.com', 'chat.google.com', 'mail.google.com');
