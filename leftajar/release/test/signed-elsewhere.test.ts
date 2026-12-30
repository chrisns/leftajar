import { constants, createHash, generateKeyPairSync, privateEncrypt } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { codeOf } from '../src/changes.ts';
import { manifestUpdateUrl, withManifest } from '../src/check-package.ts';
import { signCrx, signCrxWith } from '../src/crx.ts';
import { extensionIdOf } from '../src/key.ts';
import { kmsSigner } from '../src/kms.ts';
import { checkProof, proofType, type Run } from '../src/github.ts';
import { release, undo, type Elsewhere, type Workspace } from '../src/release.ts';
import { openCrx } from '../src/verify.ts';
import { zip } from '../src/zip.ts';

// Signing with a key that this computer does not hold. Google is played by the test, and every key is made up here.

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const name = 'projects/made-up/locations/europe-west2/keyRings/leftajar/cryptoKeys/signing/cryptoKeyVersions/1';
const asked: { url: string; init: RequestInit }[] = [];
const answer = (body: object, status = 200): Response => new Response(JSON.stringify(body), { status });
/** Signs a digest as KMS does: PKCS#1 v1.5, around the ten or so bytes that name SHA-256. */
const signDigest = (digest: Buffer): Buffer => privateEncrypt({ key: privateKey, padding: constants.RSA_PKCS1_PADDING }, Buffer.concat([Buffer.from('3031300d060960864801650304020105000420', 'hex'), digest]));
const google = (algorithm = 'RSA_SIGN_PKCS1_2048_SHA256'): typeof fetch => async (url, init) => {
  asked.push({ url: String(url), init: init! });
  if (String(url).endsWith('/publicKey')) return answer({ pem: publicKey.export({ type: 'spki', format: 'pem' }), algorithm });
  const { digest } = JSON.parse(String(init!.body)) as { digest: { sha256: string } };
  return answer({ signature: signDigest(Buffer.from(digest.sha256, 'base64')).toString('base64') });
};
const files = new Map([['worker.js', Buffer.from('one')]]);

describe('Google Cloud KMS', () => {
  test('makes the very same package as the key itself', async () => {
    asked.length = 0;
    const crx = await signCrxWith(zip(files), await kmsSigner(name, 'made-up-token', google()));
    expect(crx.equals(signCrx(zip(files), privateKey))).toBe(true);
    expect(openCrx(crx).extensionId).toBe(extensionIdOf(privateKey));
    expect(asked.map(({ url }) => url)).toEqual([`https://cloudkms.googleapis.com/v1/${name}/publicKey`, `https://cloudkms.googleapis.com/v1/${name}:asymmetricSign`]);
  });
  test('a key of another kind, a wrong name or a refusal stops it, and the token is never said', async () => {
    await expect(kmsSigner(name, 't', google('EC_SIGN_P256_SHA256'))).rejects.toThrow('Chrome does not take');
    await expect(kmsSigner('signing', 't', google())).rejects.toThrow('named in full');
    await expect(kmsSigner(name, 'do-not-repeat-me', async () => answer({ error: { message: 'Permission denied' } }, 403))).rejects.toThrow(/^(?!.*do-not-repeat-me).*403.*Permission denied/);
  });
});

describe("GitHub's proof", () => {
  const wanted = { commit: 'c'.repeat(40), version: '0.3.0', code: 'd'.repeat(32) };
  const saying = (...predicates: object[]) => {
    const calls: string[][] = [];
    const run: Run = (_patience, ...words) => { calls.push(words); return words[0] === 'gh' ? 'made-up/repo' : JSON.stringify(predicates.map((predicate) => ({ verificationResult: { statement: { predicate } } }))); };
    return { run, calls };
  };
  test('must be from the signing workflow, on main', () => {
    const { run, calls } = saying({ ...wanted, version: '0.2.0' }, wanted);
    checkProof(run, 'a.crx', wanted);
    expect(calls[1]!.join(' ')).toContain('gh attestation verify a.crx --repo made-up/repo --cert-identity https://github.com/made-up/repo/.github/workflows/release.yml@refs/heads/main ');
  });
  test('must be about this commit, version and code', () => {
    for (const wrong of [{ commit: 'e'.repeat(40) }, { version: '0.3.1' }, { code: 'f'.repeat(32) }]) expect(() => { checkProof(saying({ ...wanted, ...wrong }).run, 'a.crx', wanted); }).toThrow('not about 0.3.0');
    expect(() => { checkProof(saying().run, 'a.crx', wanted); }).toThrow('not about 0.3.0');
  });
  test('is made for the words that are checked', () => {
    const workflow = readFileSync(new URL('../../../.github/workflows/release.yml', import.meta.url), 'utf8');
    expect(workflow).toContain(`predicate-type: ${proofType}\n`);
  });
});

describe('a package signed somewhere else', () => {
  let home: string;
  let at = '0.1.0';
  let commit = 'a'.repeat(40);
  const built: string[] = [];
  const manifest = (): Buffer => Buffer.from(JSON.stringify({ manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', version: at, background: { service_worker: 'worker.js' } }));
  const work: Workspace = { version: () => at, setVersion: (version) => { at = version; }, test: () => undefined, build: () => new Map([['manifest.json', manifest()], ['worker.js', Buffer.from('one')]]) };
  const go = (elsewhere: Elsewhere) => release(home, work, { unlock: async () => elsewhere, agree: async () => true }, 'patch');
  const elsewhere = (change: (files: Map<string, Buffer>) => void, key = privateKey): Elsewhere => ({
    extensionId: extensionIdOf(privateKey),
    commit: () => commit,
    signedPackage: async (version, code, from) => {
      built.push(`${version} from ${from[0]!}`);
      const files = new Map(withManifest(work.build(), { update_url: manifestUpdateUrl }));
      expect([version, code]).toEqual([at, codeOf(files)]); // what GitHub is asked for is what it would build
      change(files);
      return signCrx(zip(files), key);
    },
  });
  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), 'leftajar-elsewhere-'));
    at = '0.1.0';
    writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
    writeFileSync(join(home, 'settings.json'), JSON.stringify({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1'], extensionId: extensionIdOf(privateKey), signingKey: join(home, 'none.pem'), neverShip: join(home, 'names.txt') }));
  });
  afterEach(() => { rmSync(home, { recursive: true }); });

  test('goes out if it holds exactly what was built here', async () => {
    const made = await go(elsewhere(() => undefined));
    expect(made.release.sha256).toBe(createHash('sha256').update(readFileSync(join(home, 'kept/leftajar-0.1.0.crx'))).digest('hex'));
  });
  test('an undo is built again from the commit that its code first went out from', async () => {
    built.length = 0;
    const right = elsewhere(() => undefined);
    await go(right);
    commit = 'b'.repeat(40);
    await go(right);
    commit = 'c'.repeat(40);
    await undo(home, work, { unlock: async () => right }, '0.1.0');
    expect(built).toEqual(['0.1.0 from a', '0.1.1 from b', '0.1.2 from a']);
  });
  test('is refused with one changed or added file, or another key, and nothing is recorded', async () => {
    const stranger = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
    await expect(go(elsewhere((f) => { f.set('worker.js', Buffer.from('two')); }))).rejects.toThrow('does not hold the files that were built here');
    await expect(go(elsewhere((f) => { f.set('more.js', Buffer.from('')); }))).rejects.toThrow('does not hold the files that were built here');
    await expect(go(elsewhere(() => undefined, stranger))).rejects.toThrow('different extension ID');
    expect(() => readFileSync(join(home, 'history.json'))).toThrow();
  });
});
