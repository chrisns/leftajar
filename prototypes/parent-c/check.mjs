// Does each job in a real Chromium against the built page: node parent-c/check.mjs. Opens a file, no port.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const page = new URL('dist/index.html', import.meta.url).href;
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', timezoneId: 'America/New_York' };
const browser = await chromium.launch();
const saved = (p) => p.evaluate(() => window.practice.inspect());
const press = (p, name) => p.getByRole('button', { name, exact: typeof name === 'string' }).click();
const said = (p, text) => p.getByRole('status').getByText(text).waitFor({ timeout: 4000 });
const slider = (p, name) => p.getByRole('slider', { name, exact: true });

async function touchDrag(p, locator, byY) {
  const box = await locator.boundingBox();
  const [x, y] = [box.x + box.width - 30, box.y + box.height / 2];
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (byY * i) / 8 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const scrollTop = (p) => p.locator('.day-scroll').evaluate((el) => el.scrollTop);

const checks = {
  'see both children now': async (p) => {
    for (const [name, left, now] of [['Juniper', '28', 'How volcanoes work'], ['Rowan', '4', 'Library']]) {
      const head = p.getByRole('region', { name, exact: true });
      assert.match(await head.innerText(), new RegExp(`${left}\\s+min of play left[^]*Now: ${now}`));
    }
  },
  'give time': async (p) => {
    await press(p, 'Give Juniper more time');
    await p.getByRole('radio', { name: '30 min' }).check();
    await p.getByText('28 min left becomes 58 min. Play still ends at 19:30.').waitFor();
    await press(p, 'Give 30 min');
    await said(p, 'Juniper has 30 min more play today');
    assert.deepEqual((await saved(p))[0].policy.grants.map((g) => [g.kind, g.minutes]), [['time', 30]]);
  },
  'approve time in one tap': async (p) => {
    await press(p, 'Yes, Rowan asks for 20 min');
    await said(p, 'Rowan has 20 min more play today');
    const [, rowan] = await saved(p);
    assert.equal(rowan.request, null);
    assert.equal(rowan.policy.grants[0].minutes, 20);
  },
  'approve after hours adds hours too': { scene: 'evening', run: async (p) => {
    await press(p, 'Yes, Rowan asks for 15 min');
    await said(p, 'Rowan has 15 min more play today');
    assert.deepEqual((await saved(p))[1].policy.grants.map((g) => g.kind), ['time', 'hours']);
  } },
  'refuse with a note': async (p) => {
    await press(p, 'Answer: Rowan asks for 20 min');
    await p.getByLabel('A note for Rowan (optional)').fill('Tea first');
    await press(p, 'Not this time');
    await said(p, 'Told Rowan not this time');
    const [, rowan] = await saved(p);
    assert.equal(rowan.policy.version, 1);
    assert.equal(rowan.commands.at(-1).body.decision.note, 'Tea first');
  },
  'approve a site for good': async (p) => {
    await press(p, 'Answer: Juniper asks for maths-puzzles.example');
    await p.getByRole('radio', { name: 'Always' }).check();
    await press(p, 'Yes, open it');
    await said(p, 'maths-puzzles.example is open for Juniper');
    assert.deepEqual((await saved(p))[0].policy.rules.at(-1).match, { domain: 'maths-puzzles.example', path: null });
  },
  'pause and resume': async (p) => {
    await press(p, 'Pause Juniper');
    await press(p, 'Pause now');
    const head = p.getByRole('region', { name: 'Juniper', exact: true });
    await head.getByText('Pausing', { exact: true }).waitFor();
    await head.getByText('Paused', { exact: true }).waitFor({ timeout: 5000 });
    assert.deepEqual((await saved(p)).map((c) => c.locked), [true, false]);
    await press(p, 'Resume Juniper');
    await p.getByRole('button', { name: 'Pause Juniper' }).waitFor({ timeout: 5000 });
    assert.equal((await saved(p))[0].locked, false);
  },
  'pause both, one laptop silent': { scene: 'holiday', run: async (p) => {
    await press(p, 'Pause all');
    await p.getByText("Rowan's laptop is not answering").waitFor();
    await press(p, 'Pause now');
    await p.waitForTimeout(2500);
    assert.deepEqual((await saved(p)).map((c) => c.locked), [true, false]);
    await p.getByRole('region', { name: 'Rowan', exact: true }).getByText('Laptop silent since 10:52').waitFor();
  } },
  'look back over today, then make a stopped site homework': async (p) => {
    await press(p, 'Juniper, look back over today');
    assert.equal(await p.locator('.events li').count(), 7);
    await press(p, 'Make this homework');
    await p.getByRole('radio', { name: 'Only /numbers' }).check();
    await press(p, 'Add homework site');
    await said(p, 'maths-puzzles.example/numbers is homework for Juniper');
    const [juniper, rowan] = await saved(p);
    assert.equal(juniper.policy.rules.at(-1).category, 'homework');
    assert.equal(rowan.policy.version, 1);
  },
  'drag today by touch, just today': async (p) => {
    const before = await scrollTop(p);
    await touchDrag(p, slider(p, 'Rowan, play ends'), 73);
    await p.getByRole('region', { name: 'Unsaved change' }).getByText('play 16:00 to 19:00 (was 16:00 to 18:00)').waitFor();
    assert.equal(await slider(p, 'Rowan, play ends').getAttribute('aria-valuetext'), '19:00');
    assert.equal((await saved(p))[1].policy.version, 1, 'nothing is saved by the drag itself');
    assert.ok(Math.abs(await scrollTop(p) - before) < 80);
    await press(p, 'Just today');
    await said(p, 'Saved for Rowan: just today');
    const { policy } = (await saved(p))[1];
    assert.equal(policy.plans['only-2026-12-08'].leisureWindows[0].to, '19:00');
    assert.equal(policy.plans.school.leisureWindows[0].to, '18:00');
  },
  'a swipe on the timeline scrolls and edits nothing': async (p) => {
    const before = await scrollTop(p);
    const box = await p.locator('.day-scroll').boundingBox();
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.synthesizeScrollGesture', { x: box.x + 120, y: box.y + 200, yDistance: 120, gestureSourceType: 'touch' });
    assert.ok(await scrollTop(p) < before - 60);
    assert.equal(await p.getByRole('region', { name: 'Unsaved change' }).count(), 0);
  },
  'change the school week by keyboard': async (p) => {
    await press(p, 'Usual hours');
    await slider(p, 'Juniper, play ends').focus();
    await p.keyboard.press('ArrowDown');
    await p.keyboard.press('ArrowDown');
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-valuetext')), '20:00');
    await p.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: '5 minutes more' }).press('Enter');
    await press(p, 'Mon to Fri');
    await said(p, 'Saved for Juniper: Mon to Fri');
    const { school } = (await saved(p))[0].policy.plans;
    assert.deepEqual([school.leisureWindows[0].to, school.leisureMinutes], ['20:00', 65]);
  },
  'change only Fridays without dragging': async (p) => {
    await press(p, 'Usual hours');
    await press(p, 'Friday');
    await press(p, "Edit Rowan's hours");
    await p.getByLabel('Play hours end').selectOption('24:00');
    await press(p, 'See it on the timeline');
    await press(p, 'Only Fridays');
    await said(p, 'Saved for Rowan: Only Fridays');
    const { policy } = (await saved(p))[1];
    assert.equal(policy.week.fri, 'own-fri');
    assert.equal(policy.plans['own-fri'].leisureWindows[0].to, '24:00');
    assert.equal(policy.plans.school.leisureWindows[0].to, '18:00');
  },
  'add a homework site for both': async (p) => {
    await press(p, 'Homework sites');
    await p.getByLabel('Web address').fill('https://www.times-tables.example/play?id=7');
    await press(p, 'Add homework site');
    await said(p, 'times-tables.example is homework for Juniper and Rowan');
    for (const { policy } of await saved(p)) assert.deepEqual(policy.rules.at(-1).match, { domain: 'times-tables.example', path: null });
  },
  'a rival save is refused and the edit kept': async (p) => {
    await touchDrag(p, slider(p, 'Rowan, play ends'), 36);
    await p.evaluate(() => window.practice.otherParentSaves('child-rowan'));
    await press(p, 'Just today');
    await said(p, /other parent changed something first/);
    await p.getByRole('region', { name: 'Unsaved change' }).waitFor();
    assert.equal((await saved(p))[1].policy.version, 2);
    await press(p, 'Just today');
    await said(p, 'Saved for Rowan: just today');
    assert.equal((await saved(p))[1].policy.version, 3);
  },
  'polling leaves an unchanged page alone and never eats a tap': async (p) => {
    await p.evaluate(() => { window.marked = document.querySelector('.day-scroll'); });
    const box = await p.getByRole('button', { name: 'Pause Rowan' }).boundingBox();
    await p.mouse.move(box.x + 10, box.y + 10);
    await p.mouse.down();
    await p.evaluate(() => window.practice.otherParentSaves('child-rowan'));
    await p.waitForTimeout(5600);
    assert.ok(await p.evaluate(() => window.marked.isConnected));
    await p.mouse.up();
    await p.getByRole('dialog', { name: 'Pause Rowan' }).waitFor();
  },
  'no network says so inside the open sheet': async (p) => {
    await press(p, 'Give Rowan more time');
    await p.evaluate(() => window.practice.setNetwork(false));
    await press(p, 'Give 15 min');
    await p.getByRole('dialog').getByText('Cannot reach the home server').waitFor();
    assert.equal((await saved(p))[1].policy.version, 1);
  },
  'nothing is cut off or too small to press': async (p) => {
    for (const width of [320, 360, 390, 768, 1280]) {
      await p.setViewportSize({ width, height: 700 });
      for (const view of ['Today', 'Usual hours']) {
        await press(p, view);
        const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (width > 860) assert.ok(await p.evaluate(() => document.body.scrollHeight <= innerHeight), `${view} at ${width} runs off the bottom`);
        assert.ok(wide <= 0, `${view} at ${width} is ${wide}px too wide`);
        const small = await p.evaluate(() => [...document.querySelectorAll('button:not([aria-hidden]):not(.window), [role=slider]')]
          .map((b) => [b.getAttribute('aria-label') ?? b.textContent, b.getBoundingClientRect()]).filter(([, r]) => r.height < 36 || r.width < 36).map(([n]) => n));
        assert.deepEqual(small, [], `${view} at ${width}`);
      }
    }
  },
  'text contrast is at least 4.5, light and dark': async (p) => {
    for (const colorScheme of ['light', 'dark']) {
      await p.emulateMedia({ colorScheme });
      const low = await p.evaluate(() => {
        const probe = document.body.appendChild(document.createElement('i'));
        const canvas = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
        const light = (name) => {
          probe.style.color = `var(--${name})`;
          canvas.fillStyle = getComputedStyle(probe).color;
          canvas.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        return [['ink', 'page'], ['ink', 'card'], ['ink', 'shut'], ['soft-ink', 'page'], ['soft-ink', 'card'], ['bad', 'card'], ['button-ink', 'button'], ['pill-ink', 'play-pill'], ['pill-ink', 'work-pill']]
          .map(([a, b]) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return [`${a} on ${b}`, (x + 0.05) / (y + 0.05)]; }).filter(([, ratio]) => ratio < 4.5);
      });
      assert.deepEqual(low, [], colorScheme);
    }
  },
};

let failed = 0;
for (const [name, check] of Object.entries(checks)) {
  const context = await browser.newContext(phone);
  const p = await context.newPage();
  p.setDefaultTimeout(6000);
  const problems = [];
  p.on('pageerror', (e) => problems.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  try {
    await p.goto(`${page}?scene=${check.scene ?? 'school'}`);
    await p.getByRole('heading', { name: 'Juniper' }).waitFor();
    await (check.run ?? check)(p);
    assert.deepEqual(problems, []);
    console.log('ok    ', name);
  } catch (error) {
    failed++;
    console.log('FAILED', name, '\n       ', String(error.message).split('\n').slice(0, 6).join('\n        '), problems.join('; '));
  }
  await context.close();
}
await browser.close();
console.log(`${Object.keys(checks).length - failed} of ${Object.keys(checks).length} passed`);
process.exit(failed ? 1 : 0);
