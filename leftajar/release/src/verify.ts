import { createHash, createPublicKey, verify } from 'node:crypto';
import { unzip } from './zip.ts';

export type Opened = { extensionId: string; files: Map<string, Buffer>; sha256: string };

/** Reads a signed package as Chrome would, and throws unless the signature, the ID and every file in it are sound. */
export function openCrx(crx: Buffer): Opened {
  if (crx.toString('latin1', 0, 4) !== 'Cr24' || crx.readUInt32LE(4) !== 3) throw new Error('Not a CRX3 package');
  const headerEnd = 12 + crx.readUInt32LE(8);
  const header = readMessage(crx.subarray(12, headerEnd));
  const zipped = crx.subarray(headerEnd);
  const proofs = header.get(2) ?? [];
  const [signedData] = header.get(10_000) ?? [];
  if (proofs.length !== 1 || !signedData) throw new Error('The package must carry exactly one RSA signature');
  const proof = readMessage(proofs[0]!);
  const [[publicKey], [signature]] = [proof.get(1) ?? [], proof.get(2) ?? []];
  const [claimedId] = readMessage(signedData).get(1) ?? [];
  if (!publicKey || !signature || !claimedId) throw new Error('The package signature is incomplete');

  const length = Buffer.alloc(4);
  length.writeUInt32LE(signedData.length);
  const signed = Buffer.concat([Buffer.from('CRX3 SignedData\0'), length, signedData, zipped]);
  const key = createPublicKey({ key: publicKey, type: 'spki', format: 'der' });
  if (key.asymmetricKeyType !== 'rsa' || !verify('sha256', signed, key, signature)) throw new Error('The package signature does not match its contents');
  if (!claimedId.equals(createHash('sha256').update(publicKey).digest().subarray(0, 16))) throw new Error('The package claims an ID its key does not give');
  return { extensionId: letters(claimedId), files: unzip(zipped), sha256: createHash('sha256').update(crx).digest('hex') };
}

/** Chrome writes an ID in the letters a to p, one for each hexadecimal digit. */
const letters = (id: Buffer): string => [...id.toString('hex')].map((digit) => 'abcdefghijklmnop'[parseInt(digit, 16)]).join('');

export const idOfPublicKey = (spki: Buffer): string => letters(createHash('sha256').update(spki).digest().subarray(0, 16));

/** The few parts of protocol buffers a CRX header uses: numbered fields of bytes. */
function readMessage(bytes: Buffer): Map<number, Buffer[]> {
  const fields = new Map<number, Buffer[]>();
  let at = 0;
  const number = (): number => {
    let value = 0;
    for (let shift = 0; shift < 35; shift += 7) {
      const byte = bytes[at];
      if (byte === undefined) break;
      at += 1;
      value += (byte & 127) * 2 ** shift;
      if (byte < 128) return value;
    }
    throw new Error('The package header is damaged');
  };
  while (at < bytes.length) {
    const tag = number();
    if (tag % 8 !== 2) throw new Error('The package header holds something unexpected');
    const length = number();
    if (at + length > bytes.length) throw new Error('The package header is cut short');
    const name = Math.floor(tag / 8);
    fields.set(name, [...(fields.get(name) ?? []), bytes.subarray(at, at + length)]);
    at += length;
  }
  return fields;
}
