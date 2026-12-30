import { expect, test } from 'vitest';
import { codesFor, fromBase32, setupAddress, stepAt, toBase32 } from '../src/index.ts';

/** The published test secret, in RFC 4226 and RFC 6238. */
const secret = toBase32(new TextEncoder().encode('12345678901234567890'));

test('codes are the published ones: RFC 6238, appendix B, the last six of its eight digits', async () => {
  const published: [number, string][] = [[59, '94287082'], [1111111109, '07081804'], [1111111111, '14050471'], [1234567890, '89005924'], [2000000000, '69279037'], [20000000000, '65353130']];
  expect(await codesFor(secret, published.map(([seconds]) => stepAt(seconds * 1000)))).toEqual(published.map(([, eight]) => eight.slice(2)));
});
test('and those of RFC 4226, appendix D', async () => {
  expect(await codesFor(secret, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])).toEqual(['755224', '287082', '359152', '969429', '338314', '254676', '287922', '162583', '399871', '520489']);
});
test('a secret is written as password managers read it', () => {
  expect(secret).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  expect(new TextDecoder().decode(fromBase32(secret))).toBe('12345678901234567890');
  expect(setupAddress(secret, "Juniper's laptop")).toBe(`otpauth://totp/Leftajar:Juniper's%20laptop?secret=${secret}&issuer=Leftajar&algorithm=SHA1&digits=6&period=30`);
});
