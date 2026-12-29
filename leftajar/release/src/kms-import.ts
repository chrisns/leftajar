import { constants, createCipheriv, publicEncrypt, randomBytes, type KeyObject } from 'node:crypto';

/**
 * Locks a private key so that only one Google Cloud KMS import job can open it: rsa-oaep-3072-sha256-aes-256. A new AES key
 * locks the private key (RFC 5649), and the job's public key locks that. It is all done in memory, so the unlocked key is never in a file.
 */
export function wrapForKms(key: KeyObject, jobPem: string): Buffer {
  const once = randomBytes(32);
  const cipher = createCipheriv('id-aes256-wrap-pad', once, Buffer.from('a65959a6', 'hex'));
  const locked = Buffer.concat([cipher.update(key.export({ type: 'pkcs8', format: 'der' })), cipher.final()]);
  return Buffer.concat([publicEncrypt({ key: jobPem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, once), locked]);
}

/** Gives KMS a copy of the key, as a version of a CryptoKey that was made to be imported into. Returns the version's full name. */
export async function importToKms(key: KeyObject, cryptoKey: string, job: string, token: string, ask: typeof fetch = fetch): Promise<string> {
  const call = async (path: string, body?: object): Promise<Record<string, unknown>> => {
    const answer = await ask('https://cloudkms.googleapis.com/v1/' + path, {
      method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, signal: AbortSignal.timeout(30_000), ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const said = await answer.json() as Record<string, unknown> & { error?: { message?: string } };
    if (!answer.ok) throw new Error(`Google Cloud KMS refused (${answer.status}): ${said.error?.message ?? 'no reason given'}`);
    return said;
  };
  const { state, importMethod, publicKey } = await call(job) as { state?: string; importMethod?: string; publicKey?: { pem?: string } };
  if (state !== 'ACTIVE' || importMethod !== 'RSA_OAEP_3072_SHA256_AES_256' || !publicKey?.pem) throw new Error(`The import job is ${state ?? 'missing'}, ${importMethod ?? 'of no kind'}. It must be ACTIVE and rsa-oaep-3072-sha256-aes-256`);
  const { name } = await call(cryptoKey + '/cryptoKeyVersions:import', { algorithm: 'RSA_SIGN_PKCS1_2048_SHA256', importJob: job, wrappedKey: wrapForKms(key, publicKey.pem).toString('base64') });
  return String(name);
}
