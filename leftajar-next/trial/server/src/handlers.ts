import { ApiError, type AddedHandlers, type Caller, type Handlers, type PictureSize } from '@leftajar/contract';
import { iso, keptSince, record, type Core } from './core.ts';
import { dayView } from './day-view.ts';
import { get } from './db.ts';
import { childNamed, createPairing, heardFrom, laptopViews, makeCode } from './laptops.ts';
import { saveGaps, saveMinute } from './minutes.ts';
import { readPicture } from './picture-files.ts';
import { createSignIn } from './sign-in.ts';

export function createHandlers(core: Core, newestVersion: (childId: string | null) => Promise<string | null>): Omit<Handlers, keyof AddedHandlers> {
  const pair = createPairing(core);
  const signIn = createSignIn(core);
  return {
    pair: async (input) => pair(input),
    signIn: async ({ name, passphrase }, { replyHeaders }) => signIn.start(name, passphrase, replyHeaders),

    async heartbeat(beat, { caller }) {
      heardFrom(core, caller, beat);
      return { serverTime: iso(core.now()), newestVersion: await newestVersion(caller.childId), keptDays: core.household.keptDays };
    },
    async sendMinute(minute, { caller }) { await saveMinute(core, caller, minute); return {}; },
    async sendGaps({ gaps }, { caller }) { saveGaps(core, caller, gaps); return {}; },
    async myDay({ localDate }, { caller }) {
      const view = dayView(core, caller.childId, localDate);
      record(core, whoIs(caller), 'opened-day', caller.childId, view.localDate);
      return view;
    },

    overview: async () => ({
      serverTime: iso(core.now()), newestVersion: await newestVersion(null),
      children: core.household.children.map(({ childId, name }) => ({ childId, name, laptops: laptopViews(core, childId) })),
    }),
    makePairingCode: async ({ childId }, { caller }) => makeCode(core, caller.name, childId),
    async day({ childId, localDate }, { caller }) {
      childNamed(core, childId);
      const view = dayView(core, childId, localDate);
      record(core, whoIs(caller), 'opened-day', childId, view.localDate);
      return view;
    },
    async signOut(_, { request, replyHeaders }) { signIn.end(request, replyHeaders); return {}; },
  };
}

const whoIs = (caller: Caller): { kind: Caller['kind']; name: string } =>
  ({ kind: caller.kind, name: caller.kind === 'parent' ? caller.name : caller.deviceId });

/** Another child's picture, a deleted one and one that never was all get the same answer. Noted down before it is handed over. */
export async function openPicture(core: Core, id: string, size: PictureSize, caller: Caller): Promise<Uint8Array<ArrayBuffer>> {
  const row = get<{ child_id: string; full_file: string; small_file: string | null }>(core.db,
    'SELECT child_id, full_file, small_file FROM pictures WHERE id = ? AND at > ?', id, keptSince(core));
  const mine = row && (caller.kind === 'parent' || caller.childId === row.child_id) ? row : null;
  const file = size === 'full' ? mine?.full_file : mine?.small_file;
  const bytes = file ? await readPicture(core, file, id, size) : null;
  if (!mine || !bytes) throw new ApiError('not-found', 'No such picture');
  record(core, whoIs(caller), size === 'full' ? 'opened-full' : 'opened-small', mine.child_id, id);
  return bytes;
}
