import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, type Call, type Rules, type RulesDraft } from '@leftajar/contract';
import { hashPassphrase, openFamily } from '@leftajar/server';
import { openFamily as openOldFamily } from '../../../server/test/stored/0.1.0-server.mjs';

export { noonZone } from '../noon.ts';

const passphrase = 'correct horse battery';
const passphraseHash = await hashPassphrase(passphrase);

/** The real family server with an empty disk and made-up people. No port: requests go straight in. */
export async function openHome(now: () => number, { old = false, timeZone = 'Europe/London', helpLine, ...more }: { old?: boolean; timeZone?: string; helpLine?: string } & Pick<Partial<Parameters<typeof openFamily>[0]>, 'findInDay'> = {}) {
  const [dataDir, releaseDir] = [mkdtempSync(join(tmpdir(), 'leftajar-enforce-')), mkdtempSync(join(tmpdir(), 'leftajar-enforce-'))];
  const problems: unknown[] = [];
  const pictureKey = randomBytes(32);
  /** Juniper's messages, on or off. */
  let help = helpLine;
  const start = (copyMessages: boolean): ReturnType<typeof openFamily> => (old ? openOldFamily : openFamily)({
    dataDir, releaseDir, parentDir: null, pictureKey, now, ...more, onInternalError: (e) => { problems.push(e); }, onProblem: () => undefined,
    household: {
      timeZone, keptDays: 7, ...(help !== undefined && { helpLine: help }), parents: [{ name: 'Alex', passphraseHash }, { name: 'Sam', passphraseHash }],
      children: [{ childId: 'child-1', name: 'Juniper', updates: 'trial', ...(copyMessages && { copyMessages }) }, { childId: 'child-2', name: 'Rowan', updates: 'trial' }],
    },
  });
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
    const reply = await family.fetch(new Request('http://home.example/api/signIn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, passphrase }) }));
    const cookie = reply.headers.get('set-cookie')!.split(';')[0]!;
    return createClient({ origin: 'http://home.example', token: null, fetch: (request) => { request.headers.set('cookie', cookie); return family.fetch(request); } });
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
