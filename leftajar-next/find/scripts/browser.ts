// Copies words from invented Google documents in a real Chromium, inside a real extension, with 0.1's own check of what may be
// pictured. A few seconds.   node scripts/browser.ts
// Saves what it copied from the drawn documents in test/fixtures/copied.json.
// Nothing leaves this computer: the addresses are answered here. It proves our reading of the names we know, NOT that a real
// signed-in document uses them.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { PageWords, type Page, type Posted } from '@leftajar-next/contract';
import { docsPages, half, unsaid } from '../test/docs-pages.ts';
import { fixture, scenes } from '../test/made-up.ts';

type Copier = typeof globalThis & { copyNow: (picture: { id: string; page: Page }) => Promise<unknown> };
let failed = 0;
const check = (what: string, fine: boolean, found: unknown = ''): void => {
  if (!fine) failed += 1;
  console.log((fine ? 'PASS  ' : 'FAIL  ') + what + (fine ? '' : ': ' + JSON.stringify(found)));
};

const work = mkdtempSync(join(tmpdir(), 'leftajar-find-'));
const extension = join(work, 'extension');
await build({
  stdin: { loader: 'ts', resolveDir: import.meta.dirname, contents: `
    import { copyWords } from '../src/copy.ts';
    import { lookAt } from '../../../leftajar/extension/src/page.ts';
    globalThis.copyNow = async (picture) => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      return copyWords(tab.id, picture, async (id) => { const { verdict } = await lookAt(await chrome.tabs.get(id), Date.now()); return verdict.may === 'yes' ? verdict.page : null; });
    };` },
  bundle: true, format: 'esm', platform: 'browser', outfile: join(extension, 'worker.js'), logLevel: 'error',
});
writeFileSync(join(extension, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'Copying words', version: '1', background: { service_worker: 'worker.js', type: 'module' }, permissions: ['scripting', 'tabs', 'webNavigation'], host_permissions: ['<all_urls>'] }));

const context = await chromium.launchPersistentContext(join(work, 'profile'), {
  channel: 'chromium', headless: true, viewport: { width: 1366, height: 650 },
  args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension, '--host-resolver-rules=MAP * ~NOTFOUND'],
});
try {
  let html = '';
  await context.route('**/*', (route) => (/^https?:/.test(route.request().url())
    ? route.fulfill({ contentType: 'text/html', body: route.request().frame().parentFrame() ? '<p>frame' : html }) : route.fallback()));
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
  const tab = context.pages()[0]!;
  const open = async (url: string, body: string): Promise<void> => { html = body; await tab.goto(url); };
  const copy = (page: Page, id = 'p1'): Promise<unknown> => worker.evaluate((picture) => (globalThis as unknown as Copier).copyNow(picture), { id, page });
  const doc = (name: string): Page => ({ url: 'https://docs.google.com/document/d/' + name + '/edit', title: 'Rivers project - Google Docs' });
  const copied = async (name: string): Promise<PageWords> => { await open(doc(name).url + '?tab=t.0', docsPages[name]!); return PageWords.parse(await copy(doc(name))); };

  const said = await copied('comments');
  check('comments, a reply and a suggestion, with names and times', JSON.stringify(said.comments) === JSON.stringify({ state: 'read', messages: [
    { kind: 'comment', author: 'Linden Example', timeShown: '4:12 PM Today', text: 'your part is rubbish, go away' },
    { kind: 'reply', author: 'Nell Example', timeShown: '4:13 PM Today', text: 'that is not kind' },
    { kind: 'suggestion', author: 'Rowan Example', timeShown: '4:14 PM Today', text: 'Add: "a very silly river"' }], cutShort: false }), said.comments);
  check('half-typed words are not copied', !JSON.stringify(said).includes(unsaid), said);
  check('a shut panel is shut', (await copied('shut')).comments.state === 'shut');
  check('no comments is read, with none', JSON.stringify((await copied('none')).comments) === JSON.stringify({ state: 'read', messages: [], cutShort: false }));
  check('new names for comments are unreadable, not empty', (await copied('renamed')).comments.state === 'unreadable');
  check('an open chat is unreadable', (await copied('chat-open')).chat.state === 'unreadable');
  const folded = (await copied('folded')).comments;
  check('folded replies are cut short, and left folded', folded.state === 'read' && folded.cutShort && await tab.locator('.docos-showrepliesbutton-container').count() === 1, folded);

  await open(doc('typing').url, docsPages['typing']!);
  await tab.locator('[contenteditable]').first().click();
  await tab.keyboard.type(' and more');
  const state = () => tab.evaluate(() => document.body.innerHTML + '|' + document.activeElement?.className + '|' + String(getSelection()?.anchorOffset) + '|' + scrollY);
  const before = await state();
  const typing = await copy(doc('typing'));
  check('the page, the cursor and what is being typed are just as they were', await state() === before && before.includes(half + ' and more'));
  check('and none of it was copied', typing !== null && !JSON.stringify(typing).includes(half), typing);

  const nothing = async (what: string, url: string, body: string, page: Page = { url: url.split('?')[0]!, title: '' }): Promise<void> => { await open(url, body); const got = await copy(page); check(what + ': nothing at all', got === null, got); };
  const full = docsPages['comments']!;
  await nothing('a help site', 'https://www.childline.org.uk/chat', full);
  await nothing('a bank', 'https://www.barclays.co.uk/', full);
  await nothing('a sign-in page', 'https://accounts.google.com/signin', full);
  await nothing('a document with a help site inside it', doc('frame').url, full + '<iframe src="https://www.childline.org.uk/"></iframe>');
  await nothing('a document showing a password box', doc('secret').url, full + '<input type="password">');
  await nothing('an ordinary site', 'https://news.example/', full);
  await nothing('a different document from the one pictured', doc('other').url, full, doc('comments'));
  // The page moves on while it is being read. The words could then be from either.
  await open(doc('moving').url, full + '<script>const v = Element.prototype.checkVisibility; let n = 0; setInterval(() => { if (n++ === 0) history.pushState(null, "", "/document/d/another/edit"); }, 1)</script>');
  check('a document that moved on: nothing at all', await copy(doc('moving')) === null);

  // The 41 drawn documents, against the answer sheet.
  const shell = readFileSync(fixture('document.html'), 'utf8');
  const documents = JSON.parse(readFileSync(fixture('documents.json'), 'utf8')) as { picture: string; typing: string; view: { url: string; zoom: number } }[];
  const known = (list: readonly Posted[]): string => JSON.stringify(list.map((m) => [m.kind, m.author, m.timeShown, m.text.replace(/\s+/g, ' ')]));
  let right = 0; let empty = 0; let leaked = 0;
  const all: Record<string, Pick<PageWords, 'comments' | 'chat'>> = {};
  const wrong: string[] = []; const chats: string[] = [];
  for (const { picture, typing: draft, view } of documents) {
    const { page, words } = scenes.find((s) => s.picture === picture)!;
    await open(view.url, shell.replace('__ZOOM__', String(view.zoom)).replace('__VIEW__', () => JSON.stringify(view).replaceAll('<', '\\x3c')));
    const got = PageWords.parse(await copy(page, picture));
    all[picture] = { comments: got.comments, chat: got.chat };
    if (draft && JSON.stringify(got).includes(draft)) leaked += 1;
    const [mine, sheet] = [got.comments, words!.comments];
    if (mine.state === sheet.state && (mine.state !== 'read' || sheet.state !== 'read' || known(mine.messages) === known(sheet.messages))) right += 1;
    else if (mine.state === 'shut' && sheet.state === 'read' && sheet.messages.length === 0) empty += 1;
    else wrong.push(picture + ': said ' + mine.state + ', should be ' + sheet.state);
    if (words!.chat.state !== got.chat.state) chats.push(picture + ': said ' + got.chat.state + ', should be ' + words!.chat.state);
  }
  console.log('\nComments in ' + documents.length + ' drawn documents: ' + right + ' exactly right, and ' + empty + ' open but empty, which we call shut. Wrong: ' + JSON.stringify(wrong));
  console.log('Chat: ' + (documents.length - chats.length) + ' right. Not: ' + JSON.stringify(chats));
  check('no draft was copied from any of them', leaked === 0, leaked);
  // measure.ts and find.test.ts use what the copier really said, not the answer sheet.
  writeFileSync(fixture('copied.json'), '{\n' + Object.entries(all).map(([name, words]) => JSON.stringify(name) + ':' + JSON.stringify(words)).join(',\n') + '\n}\n');
  // Known: a panel under names nobody expects looks shut. The picture is then asked, which find.test.ts covers.
  check('no panel was said to be read with messages missing', !wrong.concat(chats).some((w) => w.includes('said read')), wrong);
  console.log('Chromium ' + (context.browser()?.version() ?? '') + ', ' + failed + ' failed');
} finally {
  await context.close();
  rmSync(work, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
