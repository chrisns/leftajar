import { statfs } from 'node:fs/promises';
import { ApiError, localDate, type AddedHandlers, type Caller, type Handlers, type PictureSize } from '@leftajar/contract';
import { callRulesOf, callsUnseen, saveCallRules, saveCalls, saveTell, sawCalls, tellsUnseen } from './calls.ts';
import { iso, messagesOn, readingOn, recordLook, type Core } from './core.ts';
import { dayView } from './day-view.ts';
import { get } from './db.ts';
import { heldNow, isHeld, keepLonger, keepPicture, letGo } from './keeps.ts';
import { childNamed, heardFrom, laptopViews, makeCode, pair, removeLaptop } from './laptops.ts';
import { lockOthers, lockPictures, locksForParents, pictureAgain } from './locks.ts';
import { saveGaps, saveMinute } from './minutes.ts';
import { readPicture } from './picture-files.ts';
import { createSignIn } from './sign-in.ts';

export function createHandlers(core: Core, newestVersion: (childId: string | null) => Promise<string | null>): Omit<Handlers, keyof AddedHandlers> {
  const signIn = createSignIn(core);
  return {
    pair: async (input) => pair(core, input),
    signIn: async ({ name, passphrase }, { request, replyHeaders }) => signIn.start(name, passphrase, request, replyHeaders),

    async heartbeat(beat, { caller }) {
      heardFrom(core, caller, beat);
      return { serverTime: iso(core.now()), newestVersion: await newestVersion(caller.childId), keptDays: core.household.keptDays, timeZone: core.household.timeZone, callRules: callRulesOf(core, caller.childId), copyMessages: messagesOn(core, caller.childId), readPictures: readingOn(core, caller.childId) };
    },
    async sendMinute(minute, { caller, request }) { await saveMinute(core, caller, minute, new URL(request.url).origin); return {}; },
    async sendGaps({ gaps }, { caller }) { saveGaps(core, caller, gaps); return {}; },
    async sendCalls({ calls }, { caller }) { saveCalls(core, caller, calls); return {}; },
    async tell(tell, { caller }) { saveTell(core, caller, tell); return {}; },
    async myDay({ localDate }, { caller }) {
      return dayView(core, caller.childId, localDate); // Nothing is written down: see recordLook.
    },

    overview: async (_, { caller }) => ({
      serverTime: iso(core.now()), newestVersion: await newestVersion(null), you: caller.name,
      children: await Promise.all(core.household.children.map(async ({ childId, name }) =>
        ({ childId, name, newestVersion: await newestVersion(childId), laptops: laptopViews(core, childId), calls: callsUnseen(core, childId), tells: tellsUnseen(core, childId), callRules: callRulesOf(core, childId) }))),
      ...locksForParents(core),
      homeNearlyFull: await nearlyFull(core),
    }),
    makePairingCode: async ({ childId }, { caller }) => makeCode(core, caller.name, childId),
    async removeLaptop({ deviceId }, { caller }) { removeLaptop(core, whoIs(caller), deviceId); return {}; },
    async day({ childId, localDate }, { caller }) {
      childNamed(core, childId);
      const view = dayView(core, childId, localDate);
      recordLook(core, caller.name, childId, view.localDate);
      return view;
    },
    keepPicture: async (input, { caller }) => keepPicture(core, caller, input),
    keepLonger: async (input, { caller }) => keepLonger(core, caller, input),
    letGo: async ({ keepId }, { caller }) => letGo(core, caller, keepId),
    lockPictures: async ({ pictureIds }, { caller }) => lockPictures(core, caller, pictureIds),
    lockOthers: async (input, { caller }) => lockOthers(core, caller, input),
    async pictureAgain(input, { caller }) { pictureAgain(core, caller, input); return {}; },
    async saveCallRules(input, { caller }) { childNamed(core, input.childId); saveCallRules(core, caller, input); return {}; },
    async sawCalls(input, { caller }) { childNamed(core, input.childId); sawCalls(core, caller, input); return {}; },
    async signOut(_, { request, replyHeaders }) { signIn.end(request, replyHeaders); return {}; },
  };
}

/** Under a tenth free. Home Assistant is on the same machine and needs some too. A disk that will not say must not shut the page. */
const nearlyFull = (core: Core): Promise<boolean> => statfs(core.pictureDir).then(({ bavail, blocks }) => bavail / blocks < 0.1, () => false);

const whoIs = (caller: Caller): { kind: Caller['kind']; name: string } =>
  ({ kind: caller.kind, name: caller.kind === 'parent' ? caller.name : caller.deviceId });

/** Another child's picture, a deleted one, one of a child no longer here and one that never was all get the same answer. A parent's look is noted down before it is handed over. */
export async function openPicture(core: Core, id: string, size: PictureSize, caller: Caller): Promise<Uint8Array<ArrayBuffer>> {
  const find = () => get<{ child_id: string; at: number; full_file: string; small_file: string | null }>(core.db,
    `SELECT child_id, at, full_file, small_file FROM pictures WHERE id = ? AND ${isHeld('pictures')}`, id, ...heldNow(core));
  const row = find();
  const mine = row && (caller.kind === 'parent' ? core.household.children.some((c) => c.childId === row.child_id) : caller.childId === row.child_id) ? row : null;
  const file = size === 'full' ? mine?.full_file : mine?.small_file;
  const bytes = file ? await readPicture(core, file, id, size) : null;
  // Asked again, because it may have been locked away while the file was read.
  if (!mine || !bytes || !find()) throw new ApiError('not-found', 'No such picture');
  if (caller.kind === 'parent') recordLook(core, caller.name, mine.child_id, localDate(iso(mine.at), core.household.timeZone));
  return bytes;
}
