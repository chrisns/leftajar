import { AppId, appNamed, AppRule, limits, type Ask, type LaptopApps } from '@leftajar/contract';
import { stopsAt } from '@leftajar/rules';
import * as z from 'zod';
import type { Judge, Judged } from './judge.ts';
import type { Seen } from './look.ts';
import type { Say } from './messages.ts';
import type { Data } from './state.ts';
import { appCoverFor } from './cover-words.ts';

/**
 * The line to the guard app, which sees and covers Android apps. We keep the rules and the count; it does as it is told, and by itself covers
 * any app whose time it has not heard of. See guard-app/README.md for what goes over the line.
 *
 * Nobody on the laptop is believed for being there: each side shows that it knows the code, in every message, and no message works twice.
 */

/** Where Chrome finds Android on a Chromebook. Only a parent's managed setting changes it. */
export const usualGuard = 'ws://100.115.92.2:8767';
/** An app goes on for this long after the last word from us. */
export const leaseMs = 90_000;
/** With nothing heard for this long while the laptop is in use, fun shuts in Chrome too. */
export const guardGraceMs = 180_000;

const Said = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('state'), version: z.string().max(40),
    /** Can it see which app is open, and may it cover one? Both are a parent's to give, in Android's settings. */
    sees: z.boolean(), covers: z.boolean(),
    /** May it picture the few apps in picturedApps? Also a parent's to give. An older guard says nothing of it. */ pictures: z.boolean().optional(),
    open: z.array(AppId).max(50),
    /** Of those, the ones in use and not only in sight behind another. None with the screen off. An older guard says nothing of it. */ using: z.array(AppId).max(50).optional(), /** Whose sound is heard. */ sounding: AppId.nullable(),
    /** Every app with an icon. Left out when it is the same as before. */
    apps: z.array(AppRule.pick({ app: true, name: true })).max(500).optional(),
  }),
  z.object({ kind: z.literal('ask'), for: z.enum(['time', 'site']), app: AppId }),
  /** The answer to PictureAsk. null: none could be taken, or something else was over the app. at: where its window is, in thousandths of the screen it is on. screen: which one, counted from Android's first. An older guard knows only that one. */
  z.object({ kind: z.literal('picture'), id: z.string().max(60), app: AppId, jpeg: z.base64().min(1).max(limits.picture).nullable(), at: z.array(z.number().int().min(-5000).max(5000)).length(4), screen: z.number().int().min(0).max(50).optional() }),
]);
export type GuardSaid = z.infer<typeof Said>;
export type GuardSees = Extract<GuardSaid, { kind: 'state' }>;
export type PictureAsk = { kind: 'picture'; id: string; app: string };
export type GuardCover = { title: string; body: string; opens?: string; ask: Ask['kind'] | null };
export type Allow = {
  kind: 'allow';
  /** ms: how long it may go on if it hears no more. stay: homework, which a fault of ours must not shut. cover: which of `covers` to show after. Left out where time ends only because nothing more was heard: the guard has words of its own for that. */
  apps: Record<string, { ms: number; stay?: number; cover?: number }>;
  covers: GuardCover[]; say: Say[]; help: string | null;
};

// ---------- The code ----------

/** As the guard shows it: 16 of the letters and numbers that do not look alike. 80 bits, so nobody can try them all. */
export const GuardCode = z.string().regex(/^[A-HJ-NP-Z2-9]{16}$/);
const bytes = (text: string) => new TextEncoder().encode(text);
const hex = (all: ArrayBuffer): string => [...new Uint8Array(all)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function signer(key: string): Promise<(text: string) => Promise<string>> {
  const made = await crypto.subtle.importKey('raw', bytes(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return async (text) => hex(await crypto.subtle.sign('HMAC', made, bytes(text)));
}
const same = (a: string, b: string): boolean => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i += 1) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };

// ---------- The line ----------

export type Socket = Pick<WebSocket, 'send' | 'close' | 'onmessage' | 'onclose' | 'onerror'>;
export type GuardLine = {
  /** true once the guard has shown that it knows the code. Takes the place of any line before it. */
  connect: (address: string, code: string) => Promise<boolean>;
  /** false: there is no line. */
  tell: (what: Allow | PictureAsk) => boolean;
  readonly on: boolean; readonly trying: boolean;
};
const patienceMs = 8000;
const nonce = /^[0-9a-f]{32}$/;

export function guardLine(open: (address: string) => Socket, opened: () => void, heard: (said: GuardSaid) => void, lost: () => void): GuardLine {
  let socket: Socket | null = null;
  let write: ((text: string) => void) | null = null;
  let trying = false;
  function connect(address: string, code: string): Promise<boolean> {
    socket?.close();
    write = null;
    trying = true;
    return new Promise((done) => {
      let mine: Socket;
      const end = (): void => {
        clearTimeout(late);
        if (socket === mine) { socket = null; trying = false; if (write) { write = null; lost(); } }
        mine?.close();
        done(false);
      };
      const late = setTimeout(end, patienceMs);
      try { mine = socket = open(address); } catch { socket = null; trying = false; clearTimeout(late); done(false); return; }
      let sign: ((text: string) => Promise<string>) | null = null;
      let [into, out] = [0, 0];
      let turn: Promise<unknown> = Promise.resolve();
      let going: Promise<unknown> = Promise.resolve();
      async function take(text: string): Promise<void> {
        if (socket !== mine) return;
        if (!sign) {
          const { guard } = z.object({ guard: z.string().regex(nonce) }).parse(JSON.parse(text));
          const ours = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
          // A key for this line alone, so that nothing said on another can be said again here.
          sign = await signer(await (await signer(code))(`leftajar-guard-1 ${guard} ${ours}`));
          mine.send(JSON.stringify({ extension: ours }));
          return;
        }
        const body = text.slice(64);
        if (!same(text.slice(0, 64), await sign(`guard ${into} ${body}`))) throw new Error('Not the guard');
        into += 1;
        if (socket !== mine) return;
        const said = Said.safeParse(JSON.parse(body));
        if (!write) {
          const mac = sign;
          write = (words) => { const at = out++; going = going.then(async () => { mine.send(await mac(`extension ${at} ${words}`) + words); }).catch(end); };
          trying = false;
          clearTimeout(late);
          done(true);
          opened(); // it says nothing of the apps before it has heard from us
        }
        if (said.success) heard(said.data); // one from a newer guard that we do not know costs nothing
      }
      mine.onmessage = ({ data }: MessageEvent<unknown>) => { turn = turn.then(() => take(String(data))).catch(end); };
      mine.onclose = mine.onerror = end;
    });
  }
  return {
    connect,
    tell(what) { if (!write) return false; write(JSON.stringify(what)); return true; },
    get on() { return write !== null; }, get trying() { return trying; },
  };
}

// ---------- What it is told ----------

/**
 * In use, or with a sound coming from it. While Chrome has the keyboard a silent app is only left open, and homework there is not its fun.
 * While it does not, the app counts with nobody touching anything, as long as the screen is on: it may be a film with no sound.
 */
export function appsInUse(sees: GuardSees | null, { state, inChrome }: Pick<Seen, 'state' | 'inChrome'>): string[] {
  if (!sees || state === 'locked') return [];
  const silent = sees.using ? (inChrome ? [] : sees.using) : state === 'active' ? sees.open : [];
  return [...new Set([...silent, ...(sees.sounding ? [sees.sounding] : [])])];
}

const day = 24 * 60 * 60_000;
/** names: as the laptop shows them, for an app that is on no list. */
export function allowFor(judge: Judge, names: Data['guardApps'], judged: ReadonlyMap<string, Judged>, now: number, say: Say[], help: string | null): Allow {
  const covers: GuardCover[] = [];
  const coverAt = (cover: GuardCover): number => { const key = JSON.stringify(cover); const at = covers.findIndex((c) => JSON.stringify(c) === key); return at >= 0 ? at : covers.push(cover) - 1; };
  const apps: Allow['apps'] = {};
  for (const [app, j] of judged) {
    const opens = judge.opens(j);
    const at = (why: Parameters<typeof appCoverFor>[0]): number => coverAt({ ...appCoverFor(why, appNamed([...judge.rules?.apps ?? [], ...names], app)), ...(opens && { opens }) });
    if (j.shut) { apps[app] = { ms: 0, cover: at(j.shut) }; continue; }
    const night = j.question && stopsAt(j.question);
    const ends = j.deadline === null ? Infinity : Date.parse(j.deadline);
    // The second and a half is for us to wake and say what comes next: nothing ends then, it is only when to look again.
    const again = j.askAgainAt === null ? Infinity : Date.parse(j.askAgainAt) + 1500;
    const ms = Math.max(0, Math.min(leaseMs, ends - now, again - now));
    const listed = judge.rules?.apps?.find((a) => a.app === app);
    // Opened by a parent for a while, it is homework for that while. Only the list makes it so for good.
    const stay = listed?.kind === 'school' && listed.minutes === null ? Math.min(day, night ? Date.parse(night.at) - now : day) : null;
    const why = stay !== null ? night?.why : ends - now > leaseMs ? undefined : j.ownLimit ? 'app-used' : night?.why;
    apps[app] = { ms, ...(stay !== null && { stay }), ...(why && { cover: at(why) }) };
  }
  return { kind: 'allow', apps, covers, say, help };
}

/** For home. null on a laptop that has had no guard. */
export const appsForHome = (data: Data): LaptopApps | null => (data.guardKey === null ? data.guardOff ? { guard: 'off', version: null, apps: [], used: [] } : null : {
  guard: data.guardBlind ? 'cannot-see' : data.guardAway >= 60_000 ? 'away' : 'on', version: data.guardVersion,
  apps: data.guardApps, used: data.appUse.map(({ day: on, app, seconds }) => ({ day: on, app, seconds: Math.round(seconds) })),
});
