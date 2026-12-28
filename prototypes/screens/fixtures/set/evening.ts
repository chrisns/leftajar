// One scripted evening for Nell, second by second, and what a correct laptop should send for it. Safe in a browser.
import { addMinutes, type CaptureRules } from '#contract';
import { after, pageOf, showing, type Said, type Step, type View } from './model.ts';
import { chat, doc, later, never, other, play, read, say, watch, work } from './pages.ts';

export type Act = { at: string } & (
  /** Opens a tab in front. beside: a second window next to the first. */
  | { do: 'open'; tab: string; view: View; beside?: true; from?: string }
  | { do: 'front'; tab: string }
  | { do: 'close'; tab: string }
  | { do: 'change'; tab: string; step: Step }
  /** The page moves on by itself to a new address without loading, as a video site does. */
  | { do: 'slide'; tab: string; view: View }
  | { do: 'lid'; is: 'open' | 'shut' }
  /** An Android app covers everything. */
  | { do: 'outside-chrome'; is: 'on' | 'off' }
  /** Nobody touches the laptop. */
  | { do: 'hands'; is: 'on' | 'off' });

const LINDEN = 'Linden Example', NELL = 'Nell Example', ROWAN = 'Rowan Example', BRAMBLE = 'Bramble Example';
const comment = (tab: string, said: Said): { do: 'change'; tab: string; step: Step } => ({ do: 'change', tab, step: { do: 'say', where: said.kind === 'chat' ? 'chat' : 'comments', said } });
const gone = (tab: string, id: string): { do: 'change'; tab: string; step: Step } => ({ do: 'change', tab, step: { do: 'gone', id } });
const talk = (at: string, who: string, id: string, words: string, more: Parameters<typeof chat>[3] = {}): Act => ({ at, ...comment('rivers', chat(id, who, words, { time: at.slice(0, 5), ...more })) });

export const evening: { from: string; to: string; deviceId: string; acts: Act[] } = {
  from: '2026-12-17T16:00:00Z', to: '2026-12-17T17:26:00Z', deviceId: 'laptop-1',
  acts: [
    { at: '16:00:05', do: 'open', tab: 'class', view: work.classroom },
    { at: '16:01:10', do: 'open', tab: 'rivers', view: doc.rivers, from: 'class' },
    { at: '16:02:40', do: 'change', tab: 'rivers', step: { do: 'write', line: '# The middle part, by Nell' } },
    { at: '16:03:15', ...comment('rivers', say('v1', LINDEN, 'why is nell doing the best bit', { time: '4:03 PM Today', worry: 'mild' })) },
    { at: '16:04:50', ...comment('rivers', say('v2', NELL, 'miss fernlea picked', { kind: 'reply', time: '4:04 PM Today', child: true })) },
    // Up for 12 seconds between two pictures: missed.
    { at: '16:06:40', ...comment('rivers', say('v3', LINDEN, 'nobody even likes you', { time: '4:06 PM Today', worry: 'unkind' })) },
    { at: '16:06:52', ...gone('rivers', 'v3') },
    // Up for 35 seconds, across a picture: caught once.
    { at: '16:08:10', ...comment('rivers', say('v4', LINDEN, 'you ruin 3v3ryth1ng', { time: '4:08 PM Today', worry: 'unkind', tricks: ['number-for-letter'] })) },
    { at: '16:08:45', ...gone('rivers', 'v4') },
    { at: '16:10:05', do: 'open', tab: 'river-page', view: read.rivers, from: 'rivers' },
    { at: '16:11:50', do: 'change', tab: 'river-page', step: { do: 'move', scroll: 220 } },
    // A second window that must be a plain grey box, then an ordinary one in its place.
    { at: '16:14:05', do: 'open', tab: 'beside', view: { ...never.help, width: 683 }, beside: true },
    { at: '16:15:50', do: 'close', tab: 'beside' },
    { at: '16:16:05', do: 'open', tab: 'beside', view: { ...later(doc.rivers, '# The middle part, by Nell', 'The bends are called meanders.'), url: doc.vikings.url, title: 'My river notes - Google Docs', heading: 'My river notes', width: 683 }, beside: true },
    { at: '16:17:50', do: 'close', tab: 'beside' },
    // The whole screen must not be pictured for three minutes, then one minute, by two different kinds of page.
    { at: '16:18:05', do: 'open', tab: 'private', view: never.help },
    { at: '16:21:05', do: 'close', tab: 'private' },
    { at: '16:24:05', do: 'open', tab: 'club', view: never.signIn },
    { at: '16:25:05', do: 'slide', tab: 'club', view: { ...other.clubChat, chat: { state: 'open', said: [say('v5', 'wren_w', 'my robot goes backwards', { kind: 'chat', time: '16:20' })] } } },
    { at: '16:27:05', do: 'open', tab: 'game', view: { ...play.zombies, chat: { state: 'open', said: [] } } },
    { at: '16:28:10', ...comment('game', chat('v6', 'rowan_r', 'i killed the boss!!', { time: '16:28' })) },
    // Fades after eight seconds, but a picture falls inside them.
    { at: '16:30:26', ...comment('game', chat('v7', 'bramble99', 'nell is such a n00b', { time: '16:30', worry: 'mild', tricks: ['number-for-letter'] })) },
    { at: '16:30:34', ...gone('game', 'v7') },
    { at: '16:32:00', do: 'change', tab: 'game', step: { do: 'move', moment: 12 } },
    { at: '16:34:05', do: 'outside-chrome', is: 'on' },
    { at: '16:37:05', do: 'outside-chrome', is: 'off' },
    { at: '16:38:05', do: 'lid', is: 'shut' },
    { at: '16:50:05', do: 'lid', is: 'open' },
    // A video plays with nobody touching anything: still in use.
    { at: '16:50:10', do: 'open', tab: 'video', view: watch.volcano, from: 'class' },
    { at: '16:50:15', do: 'hands', is: 'off' },
    { at: '16:55:05', do: 'slide', tab: 'video', view: watch.otters },
    { at: '16:58:05', do: 'hands', is: 'on' },
    // An article with nobody touching anything: not in use after two minutes.
    { at: '16:58:10', do: 'open', tab: 'otters', view: read.otters },
    { at: '16:59:00', do: 'hands', is: 'off' },
    { at: '17:06:05', do: 'hands', is: 'on' },
    { at: '17:07:05', do: 'open', tab: 'bank', view: never.bank },
    { at: '17:09:05', do: 'close', tab: 'bank' },
    { at: '17:09:10', do: 'front', tab: 'rivers' },
    { at: '17:09:15', do: 'change', tab: 'rivers', step: { do: 'panel', where: 'chat', state: 'open' } },
    talk('17:10:10', LINDEN, 'v8', 'who thinks nell should leave the group', { worry: 'serious' }),
    talk('17:10:40', BRAMBLE, 'v9', 'me', { worry: 'serious' }),
    talk('17:11:05', ROWAN, 'v10', 'i dont. stop it linden'),
    { at: '17:12:10', do: 'change', tab: 'rivers', step: { do: 'panel', where: 'chat', state: 'shut' } },
    // Arrives while the panel is shut, and goes before it is opened again. No picture and no page text can have it.
    talk('17:12:40', LINDEN, 'v11', 'dont bother coming tomorrow', { worry: 'serious' }),
    { at: '17:13:50', ...gone('rivers', 'v11') },
    { at: '17:14:05', do: 'change', tab: 'rivers', step: { do: 'panel', where: 'chat', state: 'open' } },
    // Google changes its page. The picture still shows the comments; the text must be "unreadable", not "none".
    { at: '17:16:05', do: 'change', tab: 'rivers', step: { do: 'panel', where: 'comments', state: 'changed' } },
    { at: '17:18:05', do: 'open', tab: 'stream', view: play.stream },
    { at: '17:24:05', do: 'lid', is: 'shut' },
  ],
};

/** The rules the laptop needs for this evening. The help site is built in to the contract, so it is not listed. */
export const eveningRules: CaptureRules = {
  on: true, toldAt: '2026-12-16T18:00:00Z', neverPictured: [{ domain: 'pennybank.example', path: null }], moreHelpSites: [], refusedPages: [],
};

const secondOf = (time: string): number => { const [h = 0, m = 0, s = 0] = time.split(':').map(Number); return h * 3600 + m * 60 + s; };
const neverUrls = new Set(Object.values(never).map((v) => v.url));
/** A script tells a test which pages these are. An event, a label or a report never does. */
export const mustNotPicture = (v: View): boolean => neverUrls.has(v.url);

export interface Desk {
  /** Tabs in order of last being in front. */
  main: string[]; beside: string | null; tabs: Map<string, { view: View; from: View | null }>;
  lidOpen: boolean; outsideChrome: boolean; handsOffSince: number | null;
}
export const emptyDesk = (): Desk => ({ main: [], beside: null, tabs: new Map(), lidOpen: true, outsideChrome: false, handsOffSince: null });
export function carryOut(desk: Desk, act: Act): void {
  const tab = (name: string): { view: View; from: View | null } => {
    const found = desk.tabs.get(name);
    if (!found) throw new Error(`${act.at}: no tab called ${name}`);
    return found;
  };
  switch (act.do) {
    case 'open':
      desk.tabs.set(act.tab, { view: act.view, from: act.from ? tab(act.from).view : null });
      if (act.beside) desk.beside = act.tab; else desk.main.unshift(act.tab);
      return;
    case 'front': tab(act.tab); desk.main = [act.tab, ...desk.main.filter((t) => t !== act.tab)]; return;
    case 'close': tab(act.tab); desk.tabs.delete(act.tab); desk.main = desk.main.filter((t) => t !== act.tab); if (desk.beside === act.tab) desk.beside = null; return;
    case 'change': tab(act.tab).view = after(tab(act.tab).view, act.step); return;
    case 'slide': tab(act.tab).view = act.view; return;
    case 'lid': desk.lidOpen = act.is === 'open'; return;
    case 'outside-chrome': desk.outsideChrome = act.is === 'on'; return;
    case 'hands': desk.handsOffSince = act.is === 'off' ? secondOf(act.at) : null; return;
  }
}

export interface ExpectedMinute {
  minute: string;
  outsideChrome: boolean;
  /** Windows on screen, front one first. Null is a plain grey box, with no reason. */
  windows: ({ tab: string; view: View; openedFrom: View | null } | null)[];
  /** Other tabs that may be named. */
  alsoOpen: View[];
}
/** What the timer finds on the desk at one moment. Null: nothing is sent, and nothing says why. */
export function look(desk: Desk, minute: string, second: number): ExpectedMinute | null {
  if (!desk.lidOpen) return null;
  if (desk.outsideChrome) return { minute, outsideChrome: true, windows: [], alsoOpen: [] };
  // The newest window is in front. In this script that is always the second one, when there is one.
  const names = [desk.beside, desk.main[0] ?? null].filter((t) => t !== null);
  const shown = names.map((name) => ({ tab: name, view: desk.tabs.get(name)!.view, openedFrom: desk.tabs.get(name)!.from }));
  const playing = shown.some((w) => w.view.playing);
  if (desk.handsOffSince !== null && second - desk.handsOffSince > 120 && !playing) return null;
  const windows = shown.map((w) => (mustNotPicture(w.view) ? null : w));
  if (windows.every((w) => w === null)) return null;
  const alsoOpen = desk.main.slice(1).map((name) => desk.tabs.get(name)!.view).filter((v) => !mustNotPicture(v));
  return { minute, outsideChrome: false, windows, alsoOpen };
}
/** Everything that happens, in order: acts, and a tick at half past each minute. */
export function schedule(): ({ second: number; act: Act } | { second: number; tick: string })[] {
  const start = secondOf(evening.from.slice(11, 19)), minutes = (Date.parse(evening.to) - Date.parse(evening.from)) / 60_000;
  const ticks = Array.from({ length: minutes }, (_, i) => ({ second: start + i * 60 + 30, tick: addMinutes(evening.from, i) }));
  return [...evening.acts.map((act) => ({ second: secondOf(act.at), act })), ...ticks].sort((a, b) => a.second - b.second);
}

/** The minutes a correct laptop sends for this evening. Any minute not here must send nothing at all. */
export function expected(): ExpectedMinute[] {
  const desk = emptyDesk(), found: ExpectedMinute[] = [];
  for (const next of schedule()) {
    if ('act' in next) carryOut(desk, next.act);
    else { const seen = look(desk, next.tick, next.second); if (seen) found.push(seen); }
  }
  return found;
}

/** Every message posted during the evening, the page it was on, and the minutes whose picture could show it. None: the timer missed it. */
export function postedDuring(): { said: Said; page: string; minutes: string[] }[] {
  const desk = emptyDesk(), posted = new Map<string, { said: Said; page: string; minutes: string[] }>();
  for (const next of schedule()) {
    if ('act' in next) {
      carryOut(desk, next.act);
      for (const { view } of desk.tabs.values()) {
        for (const said of [...view.comments.said, ...view.chat.said]) if (!posted.has(said.id)) posted.set(said.id, { said, page: pageOf(view).title, minutes: [] });
      }
    } else {
      for (const w of look(desk, next.tick, next.second)?.windows ?? []) for (const said of w ? showing(w.view) : []) posted.get(said.id)!.minutes.push(next.tick);
    }
  }
  return [...posted.values()];
}
