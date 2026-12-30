/**
 * The codes a password manager makes from a secret it was given once: RFC 6238, six digits, a new one every 30 seconds, by UTC. No zod and
 * no storage, so the parents' page and the laptop can both use it. crypto.subtle is there in Chrome, in Node and on any https page.
 */
export const stepMs = 30_000;
export const stepAt = (at: number): number => Math.floor(at / stepMs);
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function toBase32(bytes: Uint8Array): string {
  const bits = [...bytes].map((b) => b.toString(2).padStart(8, '0')).join('');
  return (bits.match(/.{1,5}/g) ?? []).map((five) => letters[parseInt(five.padEnd(5, '0'), 2)]).join('');
}
export function fromBase32(text: string): Uint8Array<ArrayBuffer> {
  const bits = [...text].map((letter) => {
    const value = letters.indexOf(letter);
    if (value < 0) throw new Error('Not a secret for codes');
    return value.toString(2).padStart(5, '0');
  }).join('');
  return Uint8Array.from(bits.match(/.{8}/g) ?? [], (eight) => parseInt(eight, 2));
}

/** The code for each of these steps, in the same order. */
export async function codesFor(secret: string, steps: readonly number[]): Promise<string[]> {
  const key = await crypto.subtle.importKey('raw', fromBase32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  return Promise.all(steps.map(async (step) => {
    const counter = new DataView(new ArrayBuffer(8));
    counter.setBigUint64(0, BigInt(step));
    const mac = new DataView(await crypto.subtle.sign('HMAC', key, counter));
    const number = mac.getUint32(mac.getUint8(19) & 15) & 0x7fff_ffff;
    return String(number % 1_000_000).padStart(6, '0');
  }));
}
/** What a password manager is given. All but the names are its own defaults, and written out so that none has to guess. */
export const setupAddress = (secret: string, laptopName: string): string =>
  `otpauth://totp/${encodeURIComponent('Leftajar')}:${encodeURIComponent(laptopName)}?secret=${secret}&issuer=Leftajar&algorithm=SHA1&digits=6&period=30`;
