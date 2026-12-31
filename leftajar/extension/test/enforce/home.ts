import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, type Call, type Rules, type RulesDraft } from '@leftajar/contract';
import { askingFor, openFamily } from '@leftajar/server';
import { oldParents, oldSignIn } from '../../../server/test/stored/0.1.0-parents.ts';
import { openFamily as openOldFamily } from '../../../server/test/stored/0.1.0-server.mjs';

export { noonZone } from '../noon.ts';

const token = 'made-afresh-at-each-start';

/** The real family server with an empty disk and made-up people. No port: requests go straight in. */
export async function openHome(now: () => number, { old = false, timeZone = 'Europe/London', helpLine, ...more }: { old?: boolean; timeZone?: string; helpLine?: string } & Pick<Partial<Parameters<typeof openFamily>[0]>, 'findInDay'> = {}) {
  const [dataDir, releaseDir] = [mkdtempSync(join(tmpdir(), 'leftajar-enforce-')), mkdtempSync(join(tmpdir(), 'leftajar-enforce-'))];
  const problems: unknown[] = [];
  const pictureKey = randomBytes(32);
  /** Juniper's messages, on or off. */
  let help = helpLine;
  const start = (copyMessages: boolean): ReturnType<typeof openFamily> => {
    const both = { dataDir, releaseDir, pictureKey, now, onInternalError: (e: unknown) => { problems.push(e); }, onProblem: () => undefined };
    const household = {
      timeZone, keptDays: 7, ...(help !== undefined && { helpLine: help }),
      children: [{ childId: 'child-1', name: 'Juniper', updates: 'trial', ...(copyMessages && { copyMessages }) }, { childId: 'child-2', name: 'Rowan', updates: 'trial' }],
    };
    return old ? openOldFamily({ ...both, parentDir: null, household: { ...household, parents: oldParents } })
      : openFamily({ ...both, ...more, inside: { token }, household: { ...household, parents: [{ name: 'Alex' }, { name: 'Sam' }] } });
  };
  let family = await start(false);
  /** Set to drop a reply after the server has acted on it, or to be out of reach. */
  const net = { online: true, loseNextReply: null as string | null };
  const sent: { name: string; body: string }[] = [];
  const fetch = async (request: Request): Promise<Response> => {
    if (!net.online) throw new TypeError('Failed to fetch');
    const name = new URL(request.url).pathname.replace('/api/', '');
    sent.push({ name, body: await request.clone().text() });
    const reply = await family.fetch(request);
    if (net.loseNextReply === name) { net.loseNextReply = null; throw new TypeError('Failed to fetch'); }
    return reply;
  };
  const as = (token: string | null): Call => createClient({ origin: 'http://home.example', token, fetch });
  async function parent(name = 'Alex'): Promise<Call> {
    const headers = Object.entries(old ? await oldSignIn(family.fetch, 'http://home.example', name) : askingFor(token, name));
    return createClient({ origin: 'http://home.example', token: null, fetch: (request) => { for (const [key, value] of headers) request.headers.set(key, value); return family.fetch(request); } });
  }
  async function join_(childId = 'child-1', installId: string = randomUUID()) {
    const { code } = await (await parent())('makePairingCode', { childId });
    const paired = await as(null)('pair', { code, installId, laptopName: 'Blue laptop', version: '0.2.0' });
    return { call: as(paired.token), deviceId: paired.deviceId, installId };
  }
  return {
    dataDir, get family() { return family; }, net, sent, problems, as, parent, join: join_,
    /** The household is changed and the server started again on the same disk, as Home Assistant does. */
    helpLine: async (words: string) => { help = words; await family.close(); family = await start(false); },
    messages: async (on: boolean) => { await family.close(); family = await start(on); },
    close: async () => { await family.close(); rmSync(dataDir, { recursive: true, force: true }); rmSync(releaseDir, { recursive: true, force: true }); },
  };
}
export const draftOf = ({ childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft }: Rules): RulesDraft => draft;
