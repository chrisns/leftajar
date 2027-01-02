// Made-up pages, and made-up minutes of somebody looking at them, sent as a laptop sends them. For the guide's pictures and the demo.
import { randomUUID } from 'node:crypto';
import type { createClient } from '@leftajar/contract';
import type { Browser } from 'playwright';

const minute = 60_000;
const paper = 'body{margin:0;font:18px/1.6 system-ui;color:#223;background:#fff}main{max-width:820px;margin:0 auto;padding:36px 28px}h1{font-size:34px;line-height:1.2}';
const castle = 'The castle stood on a hill above the river. Its walls were three metres thick and the keep had four floors. The kitchens were kept apart from the hall in case of fire. ';
export const pages = {
  doc: ['Castles project', 'https://docs.google.com/document/d/castles/edit', `<style>${paper}</style><main><h1>My castles project</h1><p>${castle.repeat(3)}</p><p>${castle.repeat(2)}</p></main>`],
  hamsters: ['All about hamsters', 'https://hamsters.example/', `<style>${paper}</style><main><h1>All about hamsters</h1><div style="height:240px;border-radius:12px;background:radial-gradient(circle at 30% 60%,#d79a56 0 90px,transparent 92px),#f5e6c8"></div><p>Hamsters sleep in the day and run at night. They keep food in their cheeks.</p></main>`],
  film: ['How castles were built', 'https://www.youtube.com/watch', `<style>${paper}</style><main><div style="height:430px;border-radius:12px;background:linear-gradient(#89b6d8,#e9d7a8 60%,#6d8b4f 60%)"></div><h1>How castles were built</h1></main>`],
  race: ['Made-up race', 'https://games.example/race', '<body style="margin:0"><svg viewBox="0 0 1366 768" preserveAspectRatio="xMidYMid slice" style="display:block;width:100vw;height:100vh"><path fill="#7ec4e8" d="M0 0h1366v330H0z"/><path fill="#4f9a4a" d="M0 330h1366v438H0z"/><circle cx="1100" cy="110" r="50" fill="#fbe38a"/><path fill="#555c66" d="M620 330h126l450 438H170z"/><path fill="#fff" d="M680 350h6l3 40h-12zM674 430h18l5 60h-28zM664 690h38l6 78h-50z"/><path fill="#d3392f" d="M600 560h166v70H600z"/><path fill="#bfe3f5" d="M630 536h106v34H630z"/><path fill="#25272b" d="M590 612h36v40h-36zM740 612h36v40h-36z"/><text x="40" y="60" fill="#fff" font-family="system-ui" font-weight="700" font-size="34">Made-up race   Lap 2 of 3</text></svg>'],
} as const;
export type Showing = keyof typeof pages;
const full = { left: 0, top: 0, width: 1366, height: 768 };
const [left, right] = [{ ...full, width: 683 }, { ...full, left: 683, width: 683 }];

export type Stretch = { from: number; to: number; shows?: Showing[]; gap?: 'not-in-use' | 'not-pictured'; as?: 'fun' | 'trust' | 'school' };

/** Sends stretches of an hour that ends now. from and to are minutes ago. */
export async function hourSender(browser: Browser) {
  const canvas = await browser.newPage();
  const drawn = new Map<string, string>();
  const shoot = async (what: Showing, area: typeof full, small: boolean): Promise<string> => {
    const key = [what, area.width, small].join();
    const had = drawn.get(key);
    if (had) return had;
    await canvas.setViewportSize({ width: area.width, height: area.height });
    await canvas.setContent('<!doctype html>' + pages[what][2]);
    if (small) {
      const big = await shoot(what, area, false);
      const width = Math.round(320 * area.width / full.width);
      await canvas.setViewportSize({ width, height: 180 });
      await canvas.setContent(`<body style="margin:0"><img style="display:block;width:100vw" src="data:image/jpeg;base64,${big}">`);
    }
    const jpeg = (await canvas.screenshot({ type: 'jpeg', quality: 80 })).toString('base64');
    drawn.set(key, jpeg);
    return jpeg;
  };
  const start = Math.floor(Date.now() / minute) * minute;
  const at = (back: number): string => new Date(start - back * minute).toISOString();
  const sendHour = async (laptop: ReturnType<typeof createClient>, hour: readonly Stretch[]): Promise<void> => {
    for (const { from, to, shows, gap, as } of hour) {
      if (gap) await laptop('sendGaps', { gaps: [{ id: randomUUID(), from: at(from), to: at(to), reason: gap }] });
      for (let back = from; shows && back > to; back -= 1) {
        const windows = [];
        for (const [i, what] of shows.entries()) {
          const area = shows.length === 1 ? full : i === 0 ? left : right;
          windows.push({ pictured: true as const, source: { kind: 'window' as const, windowId: i + 1, area, front: i === shows.length - 1 }, page: { url: pages[what][1], title: pages[what][0] },
            picture: { id: randomUUID(), takenAt: at(back), mime: 'image/jpeg' as const, full: await shoot(what, area, false), small: await shoot(what, area, true) } });
        }
        await laptop('sendMinute', { id: randomUUID(), at: at(back), screens: [full], otherAppInFront: false, windows });
      }
      if (as) await laptop('sendCounted', { minutes: Array.from({ length: from - to }, (_, i) => ({ at: at(from - i), as, seconds: 60, claimId: null })) });
    }
  };
  return { at, sendHour };
}
