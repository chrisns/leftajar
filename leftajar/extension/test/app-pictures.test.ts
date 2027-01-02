import { appUrl, MinuteUpload, picturedApps } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { takeMinute, type Apps, type Tools } from '../src/minute.ts';
import { homework, Laptop } from './laptop.ts';

const jpeg = Buffer.from('a picture').toString('base64');
const vlc = { page: { url: appUrl('org.videolan.vlc'), title: 'VLC' }, jpeg, at: { left: 100, top: 0, width: 500, height: 1000 } };
const tools = (laptop: Laptop, apps?: Apps): Tools => ({ now: laptop.now, wait: async () => undefined, stamp: (ms) => new Date(ms).toISOString(), shrink: async () => null, problem: () => undefined, showSign: async () => true, ours: [], copyMessages: false, apps });
/** Homework on show in Chrome, and not the window in use. */
const behind = (): Laptop => { const laptop = new Laptop(); laptop.chrome.open(homework); for (const w of laptop.chrome.windows) w.focused = false; return laptop; };
const id = '00000000-0000-4000-8000-000000000001';

test('only VLC may be pictured: nobody can call anybody in it', () => { expect(picturedApps).toEqual(['org.videolan.vlc']); });
test('an app in front is a pictured window like any other, and the minute may be sent', async () => {
  const laptop = behind();
  const out = await takeMinute(id, tools(laptop, { playing: () => false, picture: async () => vlc }));
  if (!('minute' in out)) throw new Error(JSON.stringify(out));
  const [app] = out.minute.windows;
  expect(app).toMatchObject({ pictured: true, page: vlc.page, source: { windowId: -1, front: true } });
  expect(out.minute.otherAppInFront).toBe(false);
  expect(MinuteUpload.safeParse(out.minute).success).toBe(true);
});
test('with no picture of it, or a guard that fails, the minute says what it always said', async () => {
  const plain = await takeMinute(id, tools(behind()));
  for (const picture of [async () => null, async () => { throw new Error('gone'); }]) {
    const out = await takeMinute(id, tools(behind(), { playing: () => false, picture }));
    if (!('minute' in out && 'minute' in plain)) throw new Error('A gap');
    expect([out.minute.otherAppInFront, out.minute.windows.length]).toEqual([true, plain.minute.windows.length]);
  }
});
test('a film in it with nobody touching the laptop is use, and silence is not', async () => {
  const laptop = behind();
  laptop.chrome.idle = 'idle';
  expect(await takeMinute(id, tools(laptop, { playing: () => false, picture: async () => vlc }))).toMatchObject({ gap: 'not-in-use' });
  expect(await takeMinute(id, tools(laptop, { playing: () => true, picture: async () => vlc }))).toHaveProperty('minute');
});
