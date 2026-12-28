// Messages in a picture, drawn by a real Chromium and read by the real program. Each of these was once lost without a word.
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { chromium, type Browser, type Page } from 'playwright';
import { PageText, type StoredEvent } from '#contract';
import { day, events } from '#fixtures';
import { readDocs } from '../capture/src/page-text.ts';
import { open } from '../fixtures/set/model.ts';
import { chat, doc, say } from '../fixtures/set/pages.ts';
import { InventedWeb, picture } from '../fixtures/set/site.ts';
import { findInDay, suggestedWordList, type Findings, type Line } from './index.ts';
import { linesUnderATime } from './messages.ts';
import { openPictureReader } from './ocr.ts';

let browser: Browser, tab: Page, web: InventedWeb;
beforeAll(async () => {
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  web = new InventedWeb();
  await web.attach(context);
  tab = await context.newPage();
}, 60_000);
afterAll(async () => { await browser.close(); });

async function read(page = tab): Promise<Line[]> {
  const words = await (await openPictureReader()).read(await picture(page));
  if (words.state !== 'read') throw new Error('not read');
  return words.lines;
}
const copied = async (): Promise<PageText> => PageText.parse(await tab.evaluate(readDocs));
/** One minute on one page: what the laptop copied from it, and the words read from its picture. */
function found(text: PageText | null, lines: Line[] | null): Findings {
  const e = events.find((x) => x.id === 'e-1604')!;
  const one: StoredEvent = { ...e, windows: e.windows.map((w) => ({ ...w, shown: { ...w.shown!, text } })) };
  return findInDay({ ...day, labels: [], flags: [], events: [one], words: new Map(lines ? [[one.pictures[0]!.id, { state: 'read', lines }]] : []), wordList: suggestedWordList, before: null, settings: { schoolSites: [], parentTopics: [] } });
}
const linden = say('a', 'Linden Example', 'i did the source'), rowan = say('c', 'Rowan Example', 'ok then'), unkind = 'nobody wants you here';

describe('lines under a time', () => {
  test.each(['meet me behind the bins at 3:30', 'everyone laughed at you at 3:30pm', 'be there by 16:15 today', 'see you 3:30'])('a message may end in a time: %s', async (text) => {
    await web.go(tab, { ...doc.rivers, comments: open(linden, say('b', 'Bramble Example', text), rowan) });
    const lines = await read();
    expect(linesUnderATime(lines).map((l) => l.replace(/^‘|\.$/g, ''))).toEqual(['i did the source', text, 'ok then']);
  });
  test('a name and time on one line do not eat the message above them', async () => {
    const page = await tab.context().newPage();
    const said = [['wren_w', '16:20', 'my robot goes backwards'], ['linden_7', '16:21', 'nobody wants nell here'], ['bramble99', '16:22', 'yes she should leave'], ['wren_w', '16:23', 'stop it']];
    await page.setContent('<body style="font:15px Arial;margin:40px">' + said.map(([name, at, text]) => '<div style="margin-bottom:14px"><div><b>' + name + '</b> <small>' + at + '</small></div><div style="margin-top:4px">' + text + '</div></div>').join(''));
    const lines = await read(page);
    await page.close();
    expect(linesUnderATime(lines)).toEqual(said.map(([, , text]) => text));
  });
  test('words after a blank line in a comment are part of it', async () => {
    await web.go(tab, { ...doc.rivers, comments: open(linden, say('b', 'Bramble Example', 'nice work\n\n' + unkind), rowan) });
    await tab.addStyleTag({ content: 'p{white-space:pre-line}' });
    expect(linesUnderATime(await read())).toEqual(['i did the source', 'nice work ' + unkind, 'ok then']);
  });
  test('a list under the last comment, a little to its left, is not part of it', async () => {
    const page = await tab.context().newPage(), row = (y: number, x: number, text: string) => '<div style="position:absolute;left:' + x + 'px;top:' + y + 'px">' + text + '</div>';
    await page.setContent('<body style="font:15px Arial">' + row(80, 112, 'bramble99') + row(101, 112, '4:12 PM Today') + row(122, 112, 'worst dance ever') + row(164, 100, 'Up next') + row(204, 100, 'Ten slow facts about sand'));
    const lines = await read(page);
    await page.close();
    expect(linesUnderATime(lines)).toEqual(['worst dance ever']);
  });
  test('a long comment is listed to its end', async () => {
    const long = 'your page about the middle part of the river is quite long and it has a lot of words about bends and mud and stones and how the water moves and i read all of it twice last night and then i showed it to the others at lunch and we all read it out loud together and everybody at the table agreed about one thing which is that ' + unkind;
    await web.go(tab, { ...doc.rivers, comments: open(say('b', 'Bramble Example', long)) });
    const lines = await read();
    expect(linesUnderATime(lines).join(' ')).toContain(unkind);
    expect(JSON.stringify(found(null, lines).messages)).toContain(unkind);
  });
});

describe('when the page gave only part of it', () => {
  const says = (f: Findings) => ({ listed: JSON.stringify(f.messages.flatMap((m) => m.rows)), unread: f.messages[0]!.unreadableMinutes });
  test('one comment under a renamed class is taken from the picture, and the minute counts as not read', async () => {
    await web.go(tab, { ...doc.rivers, comments: open(linden, say('b', 'Bramble Example', unkind)) });
    await tab.evaluate(() => { document.querySelectorAll('.docos-anchoredreplyview-body')[1]!.className = 'docos-newname-body'; });
    const text = await copied();
    expect(text.comments).toMatchObject({ state: 'read', cutShort: true });
    const { listed, unread } = says(found(text, await read()));
    expect(listed).toContain(unkind);
    expect(listed.match(/i did the source/g)).toHaveLength(1);
    expect(unread).toBe(1);
  });
  test('a chat our reader calls shut is taken from the picture', async () => {
    await web.go(tab, { ...doc.rivers, comments: open(linden), chat: open(chat('b', 'Bramble Example', unkind)) });
    await tab.evaluate(() => { for (const e of document.querySelectorAll('.docs-chat-sidebar')) e.classList.replace('docs-chat-sidebar', 'renamed-sidebar'); });
    const text = await copied();
    expect(text).toMatchObject({ comments: { state: 'read', cutShort: false }, chat: { state: 'panel-shut' } });
    const { listed, unread } = says(found(text, await read()));
    expect(listed).toContain(unkind);
    expect(unread).toBe(1);
  });
  test('a thread shown in the margin and in the side panel is one, and one that is only in the panel is not lost', async () => {
    const page = await tab.context().newPage();
    const post = (place: string, text: string) => `<div class="docos-${place}docoview"><div class="docos-${place}replyview"><b class="docos-${place}replyview-author">Bramble</b><i class="docos-${place}replyview-timestamp">16:04</i><p class="docos-${place}replyview-body">${text}</p></div></div>`;
    await page.setContent(post('anchored', 'loser') + post('anchored', 'loser') + post('stream', 'loser') + post('stream', 'loser') + post('stream', 'loser') + post('stream', 'older'));
    const { comments } = PageText.parse(await page.evaluate(readDocs));
    await page.close();
    expect(comments.state === 'read' && comments.messages.map((m) => m.text)).toEqual(['loser', 'loser', 'loser', 'older']);
  });
  test('the same insult five times over is five', async () => {
    await web.go(tab, { ...doc.rivers, comments: open(...[1, 2, 3, 4, 5].map((n) => say('a' + n, 'Bramble Example', 'loser'))) });
    expect(found(await copied(), null).messages[0]!.rows).toMatchObject([{ from: 'page', copies: 5 }]);
  });
});
