import { createPublicKey } from 'node:crypto';
import type { Signer } from './crx.ts';

/** Google Cloud KMS holds the key and signs with it. Nobody can take the key out, and Google notes each use. */

const shape = /^projects\/[a-z0-9:.-]+\/locations\/[a-z0-9-]+\/keyRings\/[\w-]+\/cryptoKeys\/[\w-]+\/cryptoKeyVersions\/\d+$/;

/** name is the whole name of one version of the key. token lasts minutes and is never put in an error. */
export async function kmsSigner(name: string, token: string, ask: typeof fetch = fetch): Promise<Signer> {
  if (!shape.test(name)) throw new Error('The KMS key must be named in full: projects/.../cryptoKeyVersions/1');
  const call = async (path: string, body?: object): Promise<Record<string, unknown>> => {
    const answer = await ask(`https://cloudkms.googleapis.com/v1/${name}${path}`, {
      method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, signal: AbortSignal.timeout(30_000),
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!answer.ok) throw new Error(`Google Cloud KMS refused (${answer.status}): ${((await answer.json().catch(() => null)) as { error?: { message?: string } } | null)?.error?.message ?? 'no reason given'}`);
    return await answer.json() as Record<string, unknown>;
  };
  const { pem, algorithm } = await call('/publicKey');
  // The one kind of signature that Chrome takes with an RSA key.
  if (typeof pem !== 'string' || !/^RSA_SIGN_PKCS1_\d+_SHA256$/.test(String(algorithm))) throw new Error(`That KMS key signs with ${String(algorithm)}, which Chrome does not take`);
  const publicKey = createPublicKey(pem).export({ type: 'spki', format: 'der' });
  return {
    publicKey,
    sign: async (sha256) => {
      const { signature } = await call(':asymmetricSign', { digest: { sha256: sha256.toString('base64') } });
      if (typeof signature !== 'string') throw new Error('Google Cloud KMS sent no signature');
      return Buffer.from(signature, 'base64');
    },
  };
}
