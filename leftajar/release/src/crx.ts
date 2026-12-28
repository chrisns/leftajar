import { createHash, createPublicKey, sign, type KeyObject } from 'node:crypto';

/**
 * Makes a CRX3 file, the format Chrome installs. verify.ts reads one back and shares no code with this, so a mistake
 * here cannot hide itself.
 *
 *   "Cr24", 3, header length, header, zip
 *   header:  2     = { 1 = public key, 2 = signature }   (protocol buffers)
 *            10000 = { 1 = first 16 bytes of SHA-256 of the public key }
 *   signed:  "CRX3 SignedData\0", length of the 10000 part, that part, zip
 */
export function signCrx(zipped: Buffer, key: KeyObject): Buffer {
  const publicKey = createPublicKey(key).export({ type: 'spki', format: 'der' });
  const signedData = field(1, createHash('sha256').update(publicKey).digest().subarray(0, 16));
  const signature = sign('sha256', Buffer.concat([Buffer.from('CRX3 SignedData\0'), u32(signedData.length), signedData, zipped]), key);
  const header = Buffer.concat([field(2, Buffer.concat([field(1, publicKey), field(2, signature)])), field(10_000, signedData)]);
  return Buffer.concat([Buffer.from('Cr24'), u32(3), u32(header.length), header, zipped]);
}

const u32 = (n: number): Buffer => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const field = (number: number, value: Buffer): Buffer => Buffer.concat([varint((number << 3) | 2), varint(value.length), value]);
function varint(n: number): Buffer {
  const bytes: number[] = [];
  for (; n > 127; n >>>= 7) bytes.push((n & 127) | 128);
  return Buffer.from([...bytes, n]);
}
