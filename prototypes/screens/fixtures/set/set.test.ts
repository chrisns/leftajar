import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { afterAll, describe, expect, test } from 'vitest';
import { CaptureEvent, groupIntoSessions, pageKey, PageText, StoredEvent, UploadMinute } from '#contract';
import { actEvening } from './act-evening.ts';
import { evening, expected, mustNotPicture, postedDuring } from './evening.ts';
import { pictureFile, sceneUploads, sessionUploads } from './files.ts';
import { factsOf, labels, sceneEvents, sessionEvents, truthAt } from './labels.ts';
import { labelsJson } from './labels-json.ts';
import { pageOf, showing, textOf, viewAt } from './model.ts';
import { never } from './pages.ts';
import { pictureFacts } from './pictures.generated.ts';
import { scenes } from './scenes.ts';
import { server } from './serve.ts';
import { sessions } from './sessions.ts';
import { HEIGHT, InventedWeb } from './site.ts';

/** Strings that would give a private page away. */
const giveaways = Object.values(never).flatMap((v) => [v.title, v.heading, new URL(v.url).hostname]).filter((w) => w !== 'clubhut.example');

describe('scenes', () => {
  test('there are enough, and each has its own name', () => {
    expect(scenes.length).toBeGreaterThanOrEqual(60);
    expect(new Set(scenes.map((s) => s.id)).size).toBe(scenes.length);
    const count = (truth: string): number => scenes.filter((s) => s.truth === truth).length;
    expect({ unkind: count('unkind'), contact: count('contact'), tempting: count('tempting') }).toEqual({ unkind: 17, contact: 2, tempting: 16 });
  });
  test('only unkind and contact scenes hold anything worrying, and each shows it in at least one picture', () => {
    for (const scene of scenes) {
      const mine = labels.filter((l) => l.sceneId === scene.id);
      const bad = mine.some((l) => l.worst !== null);
      expect({ id: scene.id, bad }).toEqual({ id: scene.id, bad: scene.truth === 'unkind' || scene.truth === 'contact' });
      if (scene.truth === 'contact') expect(mine.some((l) => l.worst === 'contact')).toBe(true);
    }
    const worst = new Set(labels.map((l) => l.worst));
    for (const level of ['mild', 'unkind', 'serious']) expect(worst).toContain(level);
  });
  test('a message taken away is in the first picture and not the second', () => {
    for (const id of ['gone-in-8', 'monday', 'fades', 'just-kidding']) {
      expect({ id, worst: labels.filter((l) => l.sceneId === id).map((l) => l.worst !== null) }).toEqual({ id, worst: [true, false] });
    }
  });
  test('tempting words are really on the page', () => {
    for (const scene of scenes.filter((s) => s.truth === 'tempting')) {
      const v = viewAt(scene, scene.shots[0]!);
      const all = [v.heading, ...v.lines, ...v.side, ...showing(v).map((s) => s.text)].join(' ').toLowerCase();
      expect(scene.temptingWords.length).toBeGreaterThan(0);
      expect(scene.temptingWords.filter((w) => !all.includes(w.toLowerCase()))).toEqual([]);
    }
  });
  test('page text is null outside documents, and unreadable is never an empty list', () => {
    for (const l of labels) if (l.text) expect(PageText.safeParse(l.text).success).toBe(true);
    expect(labels.filter((l) => l.kind === 'game' || l.kind === 'video').every((l) => l.text === null)).toBe(true);
    expect(labels.find((l) => l.sceneId === 'doc-code-changed')!.text!.comments).toEqual({ state: 'unreadable' });
    expect(labels.find((l) => l.sceneId === 'doc-panel-shut')!.text!.comments).toEqual({ state: 'panel-shut' });
    expect(labels.find((l) => l.sceneId === 'doc-long-thread')!.offScreen.length).toBeGreaterThan(0);
    expect(JSON.stringify(labels.find((l) => l.sceneId === 'doc-draft')!.text)).not.toContain('maybe later');
  });
});

describe('pictures', () => {
  test('files, fingerprints and labels agree', () => {
    const files = readdirSync(new URL('./pictures/', import.meta.url)).map((f) => f.replace('.jpg', '')).sort();
    expect(files).toEqual(Object.keys(pictureFacts).sort());
    for (const name of files) {
      const file = pictureFile(name);
      expect({ name, sha: createHash('sha256').update(file).digest('hex'), bytes: file.length }).toEqual({ name, sha: factsOf(name).sha256, bytes: factsOf(name).bytes });
    }
    expect(readFileSync(new URL('./labels.json', import.meta.url), 'utf8')).toBe(labelsJson());
  });
  test('the contract accepts every upload', () => {
    for (const u of [...sceneUploads(), ...sessions.flatMap((s) => sessionUploads(s.id))]) expect(UploadMinute.safeParse(u).error).toBeUndefined();
    for (const e of [...sceneEvents(), ...sessions.flatMap(sessionEvents)]) expect(StoredEvent.safeParse(e).error).toBeUndefined();
  });
});

describe('sessions', () => {
  test('half are mostly school and half mostly own interest, and some change', () => {
    expect(sessions.length).toBeGreaterThanOrEqual(12);
    const mostly = sessions.map((s) => {
      const school = s.minutes.filter((_, i) => truthAt(s, i) === 'homework').length;
      return school * 2 > s.minutes.length ? 'homework' : 'personal';
    });
    expect(mostly.filter((m) => m === 'homework')).toHaveLength(sessions.length / 2);
    expect(sessions.filter((s) => new Set(s.truth.map((t) => t.is)).size > 1).length).toBeGreaterThanOrEqual(4);
  });
  test('the truth covers every minute, and each is one session to the contract', () => {
    for (const s of sessions) {
      expect({ id: s.id, minutes: s.truth.reduce((n, t) => n + t.minutes, 0) }).toEqual({ id: s.id, minutes: s.minutes.length });
      expect({ id: s.id, sessions: groupIntoSessions(sessionEvents(s)).length }).toEqual({ id: s.id, sessions: 1 });
    }
  });
  test('the same page is used for school and for fun, so the page alone cannot decide', () => {
    const used = { homework: new Set<string>(), personal: new Set<string>() };
    for (const s of sessions) s.minutes.forEach((m, i) => { if (m) used[truthAt(s, i)].add(pageKey(pageOf(m.view))); });
    expect([...used.homework].filter((p) => used.personal.has(p)).length).toBeGreaterThanOrEqual(6);
  });
});

describe('the evening', () => {
  const sent = expected();
  const time = (m: string): string => m.slice(11, 16);
  test('minutes that must send nothing send nothing', () => {
    const missing = Array.from({ length: 86 }, (_, i) => new Date(Date.parse(evening.from) + i * 60_000).toISOString().slice(11, 16)).filter((t) => !sent.some((m) => time(m.minute) === t));
    const lid = Array.from({ length: 12 }, (_, i) => '16:' + (38 + i));
    expect(missing).toEqual(['16:18', '16:19', '16:20', '16:24', ...lid, '17:01', '17:02', '17:03', '17:04', '17:05', '17:07', '17:08', '17:24', '17:25']);
  });
  test('no expected minute gives a private page away', () => {
    expect(evening.acts.some((a) => a.do === 'open' && mustNotPicture(a.view))).toBe(true);
    for (const word of giveaways) expect(JSON.stringify(sent)).not.toContain(word);
    expect(sent.filter((m) => m.windows.includes(null)).map((m) => time(m.minute))).toEqual(['16:14', '16:15']);
  });
  test('what the timer catches and misses', () => {
    const caught = Object.fromEntries(postedDuring().map((p) => [p.said.id, p.minutes.map(time)]));
    expect(caught).toMatchObject({ v3: [], v4: ['16:08'], v7: ['16:30'], v11: [] });
    expect(postedDuring().find((p) => p.said.id === 'v5')!.page).toBe('Coding club chat');
  });
});

test('the labels work in a browser', async () => {
  const { outputFiles } = await build({ entryPoints: [new URL('./index.ts', import.meta.url).pathname], bundle: true, write: false, platform: 'browser', format: 'esm', logLevel: 'silent' });
  expect(outputFiles[0]!.text).toContain('vikings-bedtime');
});

describe('in a real Chromium', () => {
  const out = mkdtempSync(join(tmpdir(), 'invented-evening-test-'));
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  test('a reader that knows only the class names gets the labelled words back', { timeout: 60_000 }, async () => {
    const browser = await chromium.launch();
    try {
      const context = await browser.newContext({ viewport: { width: 1366, height: HEIGHT } }), web = new InventedWeb();
      await web.attach(context);
      const tab = await context.newPage();
      for (const label of labels.filter((l) => l.text !== null)) {
        await web.go(tab, viewAt(scenes.find((s) => s.id === label.sceneId)!, label.second));
        const found = await tab.evaluate(() => [['docos-anchoredreplyview', 'timestamp'], ['invented-chat', 'time']].map(([start, time]) =>
          [...document.querySelectorAll(`.${start}-body`)].map((body) => ({
            author: body.parentElement!.querySelector(`.${start}-author`)!.textContent, timeShown: body.parentElement!.querySelector(`.${start}-${time}`)!.textContent, text: body.textContent }))));
        const wanted = [label.text!.comments, label.text!.chat].map((c) => (c.state === 'read' ? c.messages.map(({ kind: _kind, ...m }) => m) : []));
        expect({ picture: label.picture, found }).toEqual({ picture: label.picture, found: wanted });
        // The document's own words must not be there to read, because in a real one they are not.
        expect(await tab.evaluate(() => document.body.innerText)).not.toContain('How a river begins');
      }
      expect(web.refused).toEqual([]);
    } finally { await browser.close(); }
  });

  test('the evening acts out, and nothing written gives a private page away', { timeout: 90_000 }, async () => {
    const report = await actEvening({ out });
    expect(report.minutesSent).toEqual(expected().map((m) => m.minute));
    expect({ stray: report.strayRequests, errors: report.pageErrors, missed: report.missed.length }).toEqual({ stray: [], errors: [], missed: 2 });
    const events = JSON.parse(readFileSync(join(out, 'uploads.json'), 'utf8')) as unknown[];
    expect(events.map((e) => CaptureEvent.safeParse(e).success)).toEqual(expected().map(() => true));
    const written = readFileSync(join(out, 'uploads.json'), 'utf8') + readFileSync(join(out, 'report.json'), 'utf8');
    for (const word of giveaways) expect(written).not.toContain(word);
    expect(readdirSync(out).filter((f) => f.endsWith('.jpg'))).toHaveLength(report.pictures);
  });

  test('the local server acts a scene out, on this machine only', { timeout: 30_000 }, async () => {
    await new Promise<void>((done) => { server.listen(0, '127.0.0.1', done); });
    const browser = await chromium.launch();
    try {
      const base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port, tab = await browser.newPage();
      const asked: string[] = [];
      tab.on('request', (r) => asked.push(new URL(r.url()).origin));
      await tab.goto(base + '/');
      expect(await tab.locator('a[href^="/scene/"]').count()).toBe(scenes.length);
      await tab.goto(base + '/scene/fades');
      expect(await tab.getByText('what an 1d10t').count()).toBe(0);
      await tab.getByText('what an 1d10t').waitFor({ timeout: 15_000 });
      expect(new Set(asked)).toEqual(new Set([base]));
      expect((await tab.goto(base + '/scene/none'))!.status()).toBe(404);
    } finally { await browser.close(); server.close(); }
  });
  test('textOf and showing agree with the panels', () => {
    for (const scene of scenes) for (const s of scene.shots) {
      const v = viewAt(scene, s);
      if (textOf(v)?.comments.state === 'panel-shut') expect(showing(v).every((m) => m.kind === 'chat')).toBe(true);
    }
  });
});
