import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test, vi } from 'vitest';
import { draftOf, openHome } from './home.ts';
import { Laptop, told } from './laptop.ts';

const short = 'https://youtu.be/abc?t=4';
/** YouTube is on no list, and a site on no list must be asked for. */
async function online() {
  const l = new Laptop({});
  const home = await openHome(() => l.time);
  onTestFinished(() => home.close());
  const alex = await home.parent();
  const draft = draftOf(exampleRules.rowan);
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draft, sites: draft.sites.filter((s) => s.domain !== 'youtube.com') } });
  const place = await home.join();
  l.line = async () => place;
  await l.boot();
  const asks = async () => (await alex('control', {})).children[0]!.asks;
  const yes = async () => alex('answerAsk', { askId: (await asks())[0]!.ask.id, says: 'yes', note: null, minutes: null, open: { site: { domain: 'youtube.com', path: null }, as: 'play', until: null } });
  const ask = async (url: string) => { await l.chrome.send({ kind: 'leftajar-ours', url, do: { what: 'ask', for: 'site', words: null } }); await l.enforcer.settled(); };
  return { l, asks, yes, ask };
}

test('a youtu.be link held on its way through Google is asked for as YouTube, and let go after the yes', async () => {
  const { l, asks, yes } = await online();
  const tab = l.chrome.open('https://www.google.com/url?q=' + encodeURIComponent(short));
  await l.look();
  expect(told(tab)?.cover).toMatchObject({ ask: 'site' });
  expect(await l.act({ what: 'ask', for: 'site', words: null }, tab)).toMatch(/^Saved for your grown-ups/);
  await l.pass(60);
  expect((await asks())[0]!.ask).toMatchObject({ kind: 'site', url: 'https://www.youtube.com/watch' }); // the video's name stays on the laptop
  await yes();
  await l.pass(60);
  expect(told(tab)?.cover).toBeNull();
});

test('our page in place of a youtu.be link goes on to the video after the yes', async () => {
  const { l, yes, ask } = await online();
  expect(l.chrome.routed(short)).not.toBe(short);
  let sent: string | null = null;
  let again = (): void => undefined;
  const replace = vi.fn();
  Object.assign(l.chrome.api.runtime, { sendMessage: (message: { url: string }) => { sent = message.url; return l.chrome.send(message); } });
  Object.assign(l.chrome.api.storage, { onChanged: { addListener: () => undefined } });
  vi.stubGlobal('document', { querySelector: () => ({ replaceChildren: () => undefined }), createElement: () => ({ style: {}, append: () => undefined, setAttribute: () => undefined, addEventListener: () => undefined }), activeElement: null });
  vi.stubGlobal('HTMLElement', class {});
  vi.stubGlobal('location', { hash: '#' + short, replace });
  vi.stubGlobal('sessionStorage', { getItem: () => null, setItem: () => undefined });
  vi.stubGlobal('top', globalThis);
  vi.stubGlobal('self', globalThis);
  vi.stubGlobal('setInterval', (run: () => void) => { again = run; });
  onTestFinished(() => { vi.unstubAllGlobals(); });
  await import('../../src/enforce/our-page.ts');
  await vi.waitFor(() => expect(sent).not.toBeNull());
  expect(replace).not.toHaveBeenCalled();
  await ask(sent!);
  await l.pass(60);
  await yes();
  await l.pass(60);
  again();
  await vi.waitFor(() => expect(replace).toHaveBeenCalled());
  const [to] = replace.mock.calls[0]!;
  expect(to).toBe('https://www.youtube.com/watch?v=abc&t=4');
  expect(l.chrome.routed(to)).toBe(to);
});
