// The child and both parents use their own pages for the evening just taken: the child's in the extension, the parents' from the server.
import { join } from 'node:path';
import type { BrowserContext } from 'playwright';
import type { InventedHome } from './home.ts';
import type { ParentsPage } from './measure.ts';
import type {} from './run.ts';

export async function useBothPages(home: InventedHome, parent: ParentsPage, laptop: BrowserContext, extensionId: string, out: string,
  check: (name: string, ok: boolean, seen?: unknown) => void): Promise<void> {
  const child = await laptop.newPage(), errors: string[] = [];
  child.on('pageerror', (e) => { errors.push(e.message); });
  await child.setViewportSize({ width: 1200, height: 800 });
  await child.goto('chrome-extension://' + extensionId + '/waiting.html');
  const opens = laptop.waitForEvent('page');
  await child.getByRole('link', { name: 'See all my pictures' }).click();
  const mine = await opens;
  mine.on('pageerror', (e) => { errors.push(e.message); });
  await mine.setViewportSize({ width: 1200, height: 800 });
  const first = mine.locator('.sitting').first();
  await first.waitFor();
  check('the child sees who looked', (await mine.locator('.child-top').innerText()).includes('Sam'));

  // The child says what it was for. Nothing is chosen for them.
  check('no answer is chosen beforehand', await mine.locator('.answer[aria-pressed=true]').count() === 0);
  await first.getByRole('button', { name: 'For school' }).click();
  await mine.locator('.sheet input').fill('rivers project');
  await mine.getByRole('button', { name: 'Save' }).click();
  await mine.getByText('rivers project”').first().waitFor();
  await mine.waitForTimeout(400);
  await mine.screenshot({ path: join(out, 'child.png') });

  // Jo answers.
  const { tab } = parent;
  await tab.evaluate(() => { sessionStorage.clear(); });
  await parent.signIn(home, 'Jo');
  await tab.getByText('Nell said homework: “rivers project”').first().waitFor();
  check('the claim waits at the top, and is not answered for the parent', await tab.locator('.worth .claim').count() === 1 && await tab.locator('.answer[aria-pressed=true]').count() === 0);
  check('no page offers to move play time while no clock is joined', await tab.getByText('Give play time back').count() === 0);
  await tab.locator('.sitting').first().getByRole('button', { name: 'Homework', exact: true }).first().click();
  await tab.getByText('You said homework').first().waitFor();
  check('answered, so it leaves the top', await tab.locator('.worth .claim').count() === 0);
  check('still no button to move play time', await tab.getByText('Give play time back').count() === 0);

  // One large picture, and on to the next change.
  await tab.locator('.worth button.message').first().click();
  await tab.locator('.viewer img:not(.arriving)').first().waitFor();
  const at = (): Promise<string> => tab.locator('.when b').innerText();
  const before = await at();
  await tab.locator('.viewer .change').click();
  check('"Next change" goes to a later minute', await at() > before, [before, await at()]);
  await tab.waitForTimeout(300);
  await tab.screenshot({ path: join(out, 'parent-one-picture.png') });
  await tab.getByRole('button', { name: 'Keep', exact: true }).click();
  await tab.getByLabel('What happened').fill('Talked about this at tea');
  await tab.locator('.sheet').getByRole('button', { name: 'Keep' }).click();
  await tab.locator('.toast', { hasText: 'Kept' }).waitFor();
  await tab.keyboard.press('Escape');

  // The child sees all of that, then asks for help. Sam sees it at the top.
  await mine.reload();
  await mine.getByText('Jo said it was for school').first().waitFor();
  check('the child sees the note on a kept picture', await mine.getByText('Talked about this at tea').count() > 0);
  await mine.getByRole('button', { name: /Someone was horrible to me/ }).click();
  await mine.locator('.sheet').getByRole('button', { name: 'Someone was horrible to me' }).click();
  await mine.getByRole('button', { name: 'No, or I am not sure' }).click();
  await mine.getByRole('button', { name: 'Yes, tell them' }).click();
  await mine.getByRole('heading', { name: 'We told Mum or Dad' }).waitFor();
  await tab.evaluate(() => { sessionStorage.clear(); });
  await parent.signIn(home, 'Sam');
  check('a call for help comes first', (await tab.locator('#app > *').nth(1).innerText()).includes('Nell would like you to come'));
  await tab.screenshot({ path: join(out, 'parent-asked.png') });

  // The server goes away and a picture is taken. The child sees it before anyone at home can.
  await home.stop();
  await laptop.pages().find((p) => p.url().startsWith('https:'))!.bringToFront();
  await laptop.serviceWorkers()[0]!.evaluate(async () => {
    await chrome.storage.session.set({ testDesk: { lidOpen: true, outsideChrome: false, handsOffSince: null } });
    standIns.setClock(Date.now() + 60_000);
    standIns.ring();
  });
  await laptop.pages()[0]!.waitForTimeout(3_000);
  await home.open(null);
  await home.signIn('Sam');
  await mine.bringToFront();
  await mine.reload();
  await mine.locator('.unsent img:not(.arriving)').waitFor();
  check('a picture taken while home was away waits, and the child sees it first', await mine.locator('.unsent .tile').count() === 1 && (await mine.locator('.unsent').innerText()).includes('Not sent home yet'));
  check('no errors on the child\'s page', errors.length === 0, errors);
  await mine.close();
}
