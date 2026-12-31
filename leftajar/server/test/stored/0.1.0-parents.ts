/** 0.1's own server had a passphrase for each parent. These are for it alone: ours knows of none. */
const passphraseHash = 'scrypt-1:bWOn6Bvmfah6xr8gH5tYnA:U-HmJhnaJkVfg5sm3SOP75bniD606QsvPZ7nmbzuEIc';
export const oldParents = [{ name: 'Alex', passphraseHash }, { name: 'Sam', passphraseHash }];

/** Signs in there, and gives the headers that go with everything that parent asks. */
export async function oldSignIn(fetch: (request: Request) => Promise<Response>, origin: string, name: string): Promise<Record<string, string>> {
  const reply = await fetch(new Request(origin + '/api/signIn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, passphrase: 'correct horse battery' }) }));
  if (!reply.ok) throw new Error('0.1 let nobody in: ' + reply.status);
  return { cookie: reply.headers.get('set-cookie')!.split(';')[0]! };
}
