import { appUrl, MinuteUpload, picturedApps } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { takeMinute, type Apps, type Tools } from '../src/minute.ts';
import { homework, Laptop } from './laptop.ts';

const jpeg = Buffer.from('a picture').toString('base64');
const vlc = { page: { url: appUrl('org.videolan.vlc'), title: 'VLC' }, jpeg, at: { left: 100, top: 0, width: 500, height: 1000 }, screen: 0 };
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
test('an app on a second screen is drawn there, wherever Chrome lists that screen', async () => {
  const [main, monitor] = [{ isPrimary: true, bounds: { left: 0, top: 0, width: 1366, height: 768 } }, { isPrimary: false, bounds: { left: 1366, top: -312, width: 1920, height: 1080 } }];
  const where = async (screens: object[], screen: number): Promise<unknown> => {
    const laptop = behind();
    laptop.chrome.screens = screens;
    const out = await takeMinute(id, tools(laptop, { playing: () => false, picture: async () => ({ ...vlc, screen }) }));
    return 'minute' in out && MinuteUpload.parse(out.minute).windows[0]!.source.area;
  };
  const there = { left: 1366 + 192, top: -312, width: 960, height: 1080 };
  expect(await where([main, monitor], 1)).toEqual(there);
  expect(await where([monitor, main], 1)).toEqual(there);
  expect(await where([monitor, main], 0)).toEqual({ left: 137, top: 0, width: 683, height: 768 });
  expect(await where([main], 1)).toEqual({ left: 137, top: 0, width: 683, height: 768 });
});
test('Chrome windows on two screens are both pictured, side by side or one above the other', async () => {
  for (const monitor of [{ left: 1366, top: 0, width: 1920, height: 1080 }, { left: -1920, top: 0, width: 1920, height: 1080 }, { left: 0, top: -1080, width: 1920, height: 1080 }]) {
    const laptop = new Laptop();
    laptop.chrome.screens = [{ isPrimary: true, bounds: { left: 0, top: 0, width: 1366, height: 768 } }, { isPrimary: false, bounds: monitor }];
    laptop.chrome.open(homework); laptop.chrome.open('https://www.bbc.co.uk/bitesize');
    const [one, two] = laptop.chrome.windows;
    Object.assign(one!, { left: 0, top: 0, width: 1366, height: 768, focused: true }); Object.assign(two!, { ...monitor, focused: false });
    const out = await takeMinute(id, tools(laptop));
    if (!('minute' in out)) throw new Error(JSON.stringify(out));
    expect(out.minute.windows.map((w) => [w.pictured, w.source.area.left, w.source.area.top])).toEqual([[true, 0, 0], [true, monitor.left, monitor.top]]);
  }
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
