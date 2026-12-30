// A pretend household behind the real contract. No real person, page or picture.
import { readFileSync } from 'node:fs';
import {
  added, ApiError, createFetchHandler, localDate, type AddedHandlers, type Caller, type DayView, type FetchHandler, type Kept, type Minute, type Overview, type ShownGap,
} from '@leftajar/contract';

export const timeZone = 'Europe/London';
export const now = '2026-12-22T16:42:20Z';
export const today = '2026-12-22';
export const laptopToken = 'practice-token-practice-token-practice';
const cookie = 'session=practice';
const names = ['doc', 'doc-more', 'doc-note', 'volcano', 'volcano-half', 'doc-half', 'game', 'race', 'film', 'sums'] as const;
type Name = (typeof names)[number];

const pages: Record<Name, { url: string; title: string }> = {
  doc: { url: 'https://docs.google.com/document/d/invented-rivers/edit', title: 'Rivers project - Google Docs' },
  'doc-more': { url: 'https://docs.google.com/document/d/invented-rivers/edit', title: 'Rivers project - Google Docs' },
  'doc-note': { url: 'https://docs.google.com/document/d/invented-rivers/edit', title: 'Rivers project - Google Docs' },
  volcano: { url: 'https://volcanofacts.example/inside', title: 'Inside a volcano' },
  'volcano-half': { url: 'https://volcanofacts.example/types', title: 'Types of volcano' },
  'doc-half': { url: 'https://docs.google.com/document/d/invented-poster/edit', title: 'Volcano poster - Google Docs' },
  game: { url: 'https://blockgames.example/lava-castle', title: 'Lava castle' },
  race: { url: 'https://streamgames.example/play/kart-cup', title: 'Kart Cup' },
  film: { url: 'https://videos.example/watch', title: 'How to draw a guinea pig' },
  sums: { url: 'https://timestables.example/practice', title: 'Times tables practice' },
};
const screen = { left: 0, top: 0, width: 1366, height: 768 };
const at = (time: string, plus = 0, date = today): string => new Date(Date.parse(`${date}T${time}:00Z`) + plus * 60_000).toISOString().replace('.000', '');

let made = 0;
/** Which drawing each picture id stands for. */
const drawings = new Map<string, Name>();
function seen(name: Name, when: string, area = { left: 0, top: 0, width: 1366, height: 720 }, front = true): Minute['windows'][number] {
  const id = 'p' + ++made;
  drawings.set(id, name);
  return { pictured: true, source: { kind: 'window', windowId: made, area, front }, page: pages[name], picture: { id, takenAt: when, hasSmall: true } };
}
/** length minutes from time, turning through the drawings. */
export const minutes = (time: string, length: number, drawn: Name[], date = today): Minute[] => Array.from({ length }, (_, i) => {
  const when = at(time, i, date);
  return { id: 'm' + ++made, at: when, screens: [screen], windows: [seen(drawn[Math.floor((i * drawn.length) / length)]!, when)], otherAppInFront: false };
});
export const gap = (reason: ShownGap['reason'], from: string, length: number, date = today): ShownGap => ({ reason, from: at(from, 0, date), to: at(from, length, date) });

const left = { left: 0, top: 0, width: 683, height: 720 };
const right = { left: 683, top: 0, width: 683, height: 720 };
function sideBySide(time: string, otherAppInFront = false): Minute {
  const when = at(time);
  return { id: 'm' + ++made, at: when, screens: [screen], otherAppInFront, windows: [seen('volcano-half', when, left, false), seen('doc-half', when, right, !otherAppInFront)] };
}
function withPrivateWindow(time: string): Minute {
  const when = at(time);
  return { id: 'm' + ++made, at: when, screens: [screen], otherAppInFront: false,
    windows: [seen('volcano-half', when, left, true), { pictured: false, source: { kind: 'window', windowId: 99, area: right, front: false } }] };
}

type Laptops = DayView['laptops'];
const juniper = (): Laptops => [{ deviceId: 'juniper-laptop', name: "Juniper's laptop",
  minutes: [
    ...minutes('08:05', 14, ['film']), ...minutes('15:58', 6, ['doc', 'doc-more']), ...minutes('16:04', 3, ['doc-note']),
    ...minutes('16:08', 4, ['volcano']), sideBySide('16:12'), sideBySide('16:13'), withPrivateWindow('16:14'), sideBySide('16:15', true),
    ...minutes('16:16', 2, ['doc-more']), ...minutes('16:33', 9, ['game']),
  ],
  gaps: [gap('no-word', '00:00', 485), gap('not-in-use', '08:19', 21), gap('no-word', '08:40', 438), gap('not-pictured', '16:07', 1), gap('failed', '16:18', 1), gap('other-app', '16:19', 14)] }];
const rowan = (): Laptops => [
  { deviceId: 'rowan-laptop', name: "Rowan's laptop", minutes: [...minutes('10:00', 22, ['sums', 'race']), ...minutes('11:10', 9, ['race']), ...minutes('13:00', 31, ['film', 'race', 'film']), ...minutes('14:20', 12, ['sums']), ...minutes('15:02', 7, ['game']), ...minutes('15:30', 16, ['race'])],
    gaps: [gap('no-word', '00:00', 600), gap('not-in-use', '10:22', 48), gap('not-in-use', '11:19', 101), gap('not-pictured', '13:31', 6), gap('not-in-use', '13:37', 43), gap('not-in-use', '14:32', 30), gap('no-room', '15:09', 21), gap('not-in-use', '15:46', 20), gap('no-word', '16:06', 36)] }];

export type Pretend = {
  signedIn: boolean; down: boolean; picturesGone: boolean; timeZone: string; overview: Overview;
  days: Record<string, Record<string, Laptops>>; kept: Record<string, Kept[]>; fetch: FetchHandler; /** Which calls were made. */ calls: string[];
};

export function pretendHousehold(): Pretend {
  const laptop = (deviceId: string, name: string, more: object) => ({ deviceId, name, joinedAt: '2026-12-18T20:15:00Z', version: '0.1.0', lastHeardAt: '2026-12-22T16:42:01Z', lastPictureAt: '2026-12-22T16:41:03Z', waiting: 0, picturesFailing: false, chrome: { version: '160', firstSeen: '2026-12-21T07:41:00Z' }, ...more });
  const home: Pretend = {
    signedIn: false, down: false, picturesGone: false, timeZone, calls: [], kept: {},
    overview: { serverTime: now, newestVersion: '0.1.0', children: [
      { childId: 'juniper', name: 'Juniper', laptops: [laptop('juniper-laptop', "Juniper's laptop", {})] },
      { childId: 'rowan', name: 'Rowan', laptops: [laptop('rowan-laptop', "Rowan's laptop", { version: '0.0.9', lastHeardAt: '2026-12-22T16:06:10Z', lastPictureAt: '2026-12-22T15:45:02Z', waiting: 3 })] },
    ] },
    days: {
      juniper: { [today]: juniper(), '2026-12-21': [{ deviceId: 'juniper-laptop', name: "Juniper's laptop", minutes: minutes('17:00', 12, ['sums', 'film'], '2026-12-21'), gaps: [gap('no-word', '00:00', 1020, '2026-12-21'), gap('no-word', '17:12', 408, '2026-12-21')] }] },
      rowan: { [today]: rowan(), '2026-12-19': [{ deviceId: 'rowan-laptop', name: "Rowan's laptop", minutes: minutes('09:00', 20, ['race'], '2026-12-19'), gaps: [] }] },
    },
    fetch: async () => { throw new Error('replaced below'); },
  };
  const day = (childId: string, wanted: string | null): DayView => {
    const child = home.overview.children.find((c) => c.childId === childId);
    if (!child) throw new ApiError('not-found', 'No such child');
    const kept = home.days[childId] ?? {};
    const today = localDate(home.overview.serverTime, timeZone); // so that midnight can pass
    const date = wanted ?? today;
    return { childName: child.name, localDate: date, today, timeZone: home.timeZone, keptDays: 7, days: Object.keys(kept).sort().reverse(), laptops: kept[date] ?? [],
      kept: home.kept[childId] ?? [], putAway: (home.overview.lockedAway ?? []).some((l) => l.childId === childId) };
  };
  const find = (pictureId: string) => {
    for (const [childId, dates] of Object.entries(home.days)) for (const laptop of Object.values(dates).flat()) {
      const minute = laptop.minutes.find((m) => m.windows.some((w) => w.pictured && w.picture.id === pictureId));
      if (minute) return { childId, laptop, minute };
    }
    return null;
  };
  const later = (date: string, days: number): string => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
  const showing = (laptop: Laptops[number], url: string | undefined): Minute[] => laptop.minutes.filter((m) => m.windows.some((w) => w.pictured && w.page.url === url));
  const lockAway = (childId: string, laptop: Laptops[number], url: string): number => {
    const locked = showing(laptop, url);
    laptop.minutes = laptop.minutes.filter((m) => !locked.includes(m));
    laptop.gaps.push(...locked.map((m) => ({ from: m.at, to: new Date(Date.parse(m.at) + 60_000).toISOString(), reason: 'not-pictured' as const })));
    (home.overview.lockedAway ??= []).push({ childId, at: now, by: 'Alex', pictures: locked.length, addresses: [url] });
    (home.overview.notPictured ??= []).push({ childId, address: url });
    return locked.length;
  };
  const elsewhere = (url: string) => Object.entries(home.days).flatMap(([childId, dates]) => Object.entries(dates).flatMap(([date, laptops]) => laptops.filter((l) => showing(l, url).length > 0).map((laptop) => ({ childId, date, laptop }))));
  let pressed = '';
  const notHere = async (): Promise<never> => { throw new Error('The pages never make this call'); };
  // A server from before 0.2. control-household.ts answers these.
  const unknown = Object.fromEntries(Object.keys(added).map((name) => [name, async () => { throw new ApiError('not-found', 'No such call'); }])) as unknown as AddedHandlers;
  const api = createFetchHandler({
    handlers: {
      signIn: async ({ name, passphrase }, { replyHeaders }) => {
        if (passphrase === 'wrong') throw new ApiError('unauthorised', 'No');
        home.signedIn = true;
        replyHeaders.append('set-cookie', cookie + '; Path=/; HttpOnly; SameSite=Strict');
        return { name };
      },
      signOut: async () => { home.signedIn = false; return {}; },
      keepPicture: async ({ keepId, pictureId, note, reviewOn }) => {
        const found = find(pictureId);
        if (!found) throw new ApiError('not-found', 'Deleted');
        const from = Date.parse(found.minute.at) - 10 * 60_000;
        const kept: Kept = { keepId, by: 'Alex', extendedBy: null, letGoBy: null, keptAt: now, note, from: new Date(from).toISOString(), to: new Date(from + 15 * 60_000).toISOString(),
          pictures: found.laptop.minutes.filter((m) => Date.parse(m.at) >= from && Date.parse(m.at) <= from + 15 * 60_000).length, reviewOn: reviewOn ?? '2027-01-05', goesOn: later(reviewOn ?? '2027-01-05', 7) };
        (home.kept[found.childId] ??= []).push(kept);
        return kept;
      },
      keepLonger: async ({ keepId, reviewOn }) => {
        const kept = Object.values(home.kept).flat().find((k) => k.keepId === keepId);
        if (!kept) throw new ApiError('not-found', 'Gone');
        return Object.assign(kept, { reviewOn, goesOn: later(reviewOn, 7), letGoBy: null });
      },
      /** The first press is Alex. The second counts as the other parent. */
      letGo: async ({ keepId }) => {
        for (const [childId, kept] of Object.entries(home.kept)) for (const one of kept) {
          if (one.keepId !== keepId) continue;
          if (one.letGoBy === null) { one.letGoBy = 'Alex'; return { over: false }; }
          home.kept[childId] = kept.filter((k) => k !== one);
        }
        return { over: true };
      },
      lockPictures: async ({ pictureIds }) => {
        const found = find(pictureIds[0]!);
        if (!found) throw new ApiError('not-found', 'Gone');
        pressed = found.minute.windows.flatMap((w) => (w.pictured && pictureIds.includes(w.picture.id) ? [w.page.url] : []))[0]!;
        const pictures = lockAway(found.childId, found.laptop, pressed);
        return { pressId: 'press', pictures, others: elsewhere(pressed).map(({ childId, date, laptop }) => ({ child: home.overview.children.find((c) => c.childId === childId)!.name, laptop: laptop.name, date, pictures: showing(laptop, pressed).length })) };
      },
      lockOthers: async () => ({ pictures: elsewhere(pressed).reduce((sum, { childId, laptop }) => sum + lockAway(childId, laptop, pressed), 0) }),
      pictureAgain: async ({ childId, address }) => { home.overview.notPictured = (home.overview.notPictured ?? []).filter((n) => n.childId !== childId || n.address !== address); return {}; },
      overview: async () => home.overview,
      saveCallRules: async ({ childId, rules }) => { home.overview.children.find((c) => c.childId === childId)!.callRules = rules; return {}; },
      sawCalls: async ({ childId, ids }) => {
        const child = home.overview.children.find((c) => c.childId === childId)!;
        child.calls = child.calls?.filter((c) => !ids.includes(c.callId));
        child.tells = child.tells?.filter((t) => !ids.includes(t.tellId));
        return {};
      },
      day: async ({ childId, localDate: date }) => day(childId, date),
      myDay: async ({ localDate: date }, { caller }) => day(caller.childId, date),
      makePairingCode: async () => ({ code: 'KTRM4827', expiresAt: '2026-12-22T16:52:20Z' }),
      removeLaptop: async ({ deviceId }) => {
        const child = home.overview.children.find((c) => c.laptops.some((l) => l.deviceId === deviceId));
        if (!child) throw new ApiError('not-found', 'No such laptop');
        child.laptops = child.laptops.filter((l) => l.deviceId !== deviceId);
        return {};
      },
      pair: notHere, heartbeat: notHere, sendMinute: notHere, sendGaps: notHere, sendCalls: notHere, tell: notHere, ...unknown,
    },
    identify: async ({ headers }): Promise<Caller | null> => (headers.get('authorization') === 'Bearer ' + laptopToken ? { kind: 'laptop', deviceId: 'juniper-laptop', childId: 'juniper' }
      : home.signedIn && headers.get('cookie')?.includes(cookie) ? { kind: 'parent', name: 'Alex' } : null),
    picture: async (id, size) => {
      const name = drawings.get(id);
      if (!name || home.picturesGone) throw new ApiError('not-found', 'No such picture');
      return new Uint8Array(readFileSync(`${import.meta.dirname}/pictures/${name}${size === 'small' ? '-small' : ''}.jpg`));
    },
    onInternalError: (error) => { console.error('PRETEND SERVER', error); },
  });
  home.fetch = async (request) => {
    const { pathname } = new URL(request.url);
    home.calls.push(pathname.replace('/api/', ''));
    return home.down ? new Response('<h1>Bad gateway</h1>', { status: 502 }) : api(request);
  };
  return home;
}

/** For timing a look through a day: two hours each, 235 pictures, six things planted. The other turn moves them. */
export function busy(home: Pretend, turn: 0 | 1): void {
  const drawn: Name[][] = [['doc', 'doc-more', 'volcano', 'doc', 'sums', 'game'], ['film', 'film', 'game', 'race', 'race', 'doc'],
    ['doc-more', 'volcano', 'doc-more', 'race', 'game', 'film'], ['sums', 'doc', 'doc-more', 'doc', 'volcano', 'race']];
  const [a, b] = ['juniper', 'rowan'].map((child) => {
    const day: Laptops[number] = { deviceId: child + '-laptop', name: 'Laptop', minutes: drawn.flatMap((names, i) => minutes(['08:00', '10:00', '13:00', '15:00'][i]!, 30, names)), gaps: [] };
    home.days[child] = { [today]: [day] };
    return day;
  });
  const first = turn ? b! : a!;
  const second = turn ? a! : b!;
  const plant = (day: Laptops[number], from: number, length: number, name: Name, page = pages[name]): void => {
    for (const m of day.minutes.slice(from, from + length)) { const w = seen(name, m.at); if (w.pictured) m.windows = [{ ...w, page }]; }
  };
  const lose = (day: Laptops[number], from: number, length: number, reason: ShownGap['reason']): void => {
    const when = day.minutes[from]!.at;
    day.minutes.splice(from, length);
    day.gaps.push({ reason, from: when, to: new Date(Date.parse(when) + length * 60_000).toISOString().replace('.000', '') });
  };
  const video = pages.film.url;
  plant(first, turn ? 97 : 17, 1, 'doc-note'); // unkind, in one picture only
  plant(first, 30, 5, 'film', { url: video, title: 'Volcanoes explained' });
  plant(first, 35, 5, 'film', { url: video, title: 'Funny otters, six minutes' }); // play, straight after school, at one address
  lose(first, turn ? 11 : 101, 3, 'other-app');
  plant(second, turn ? 56 : 71, 3, 'doc-note'); // unkind, in three
  plant(second, 22, 2, 'race', { url: 'https://free-coins.example/', title: 'Free coins' }); // two minutes, in the middle of sums
  lose(second, 107, 2, 'failed');
}
