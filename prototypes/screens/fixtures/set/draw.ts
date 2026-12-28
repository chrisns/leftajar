// Draws every scene and session, checks each page really shows what the label says, and writes the fingerprints and labels.
// Run from screens/: node fixtures/set/draw.ts
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { showing, viewAt, type View } from './model.ts';
import { scenes } from './scenes.ts';
import { sessions } from './sessions.ts';
import { HEIGHT, InventedWeb, picture } from './site.ts';

const out = new URL('./pictures/', import.meta.url);
mkdirSync(out, { recursive: true });
const jobs = new Map<string, View>();
for (const scene of scenes) for (const second of scene.shots) jobs.set(`${scene.id}-${second}s`, viewAt(scene, second));
// The same view in one session is drawn once: the page really was the same.
const sessionPictures: Record<string, (string | null)[]> = {};
for (const session of sessions) {
  const known = new Map<string, string>();
  sessionPictures[session.id] = session.minutes.map((visit, i) => {
    if (!visit) return null;
    const key = JSON.stringify(visit.view), name = known.get(key) ?? `${session.id}-m${String(i).padStart(2, '0')}`;
    known.set(key, name);
    jobs.set(name, visit.view);
    return name;
  });
}

const facts: Record<string, object> = {};
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1366, height: HEIGHT } });
  const web = new InventedWeb();
  await web.attach(context);
  const tab = await context.newPage();
  const errors: string[] = [];
  tab.on('pageerror', (e) => errors.push(tab.url() + ' ' + e.message));
  for (const [name, view] of jobs) {
    await tab.setViewportSize({ width: view.width, height: HEIGHT });
    await web.go(tab, view);
    const shown = await tab.evaluate(() => window.fixture.where());
    const wanted = showing(view).map(({ id, author, text }) => ({ id, author, text }));
    const got = shown.map(({ id, author, text }) => ({ id, author, text }));
    if (JSON.stringify(got) !== JSON.stringify(wanted)) throw new Error(name + ' shows the wrong messages: ' + JSON.stringify({ wanted, got }));
    const file = await picture(tab);
    writeFileSync(new URL(name + '.jpg', out), file);
    facts[name] = { width: view.width, height: HEIGHT, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex'), seen: shown.filter((s) => s.onScreen).map((s) => s.id) };
  }
  if (errors.length + web.refused.length > 0) throw new Error('Page errors or stray requests: ' + JSON.stringify([errors, web.refused]));
} finally {
  await browser.close();
}
for (const old of readdirSync(out)) if (!jobs.has(old.replace(/\.jpg$/, ''))) rmSync(new URL(old, out));
writeFileSync(new URL('./pictures.generated.ts', import.meta.url), '// Made by draw.ts. Do not edit.\nexport const pictureFacts = ' + JSON.stringify(facts, null, 1)
  + ' as const;\n\n/** For each session, the picture for each minute. */\nexport const sessionPictures = ' + JSON.stringify(sessionPictures, null, 1) + ' as const;\n');
// Read the labels only now, because they are built from the file just written.
const { labelsJson } = await import('./labels-json.ts');
writeFileSync(new URL('./labels.json', import.meta.url), labelsJson());
console.log(`${jobs.size} pictures, ${scenes.length} scenes, ${sessions.length} sessions`);
