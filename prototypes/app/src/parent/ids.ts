/** Not crypto.randomUUID: a browser hides that from a page served over plain http, as one at home may be. */
export const newId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
