// Does every job in Chromium against the built page. Run after build.mjs: node review-a/check-page.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const address = new URL('dist/index.html', import.meta.url).href;
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const browser = await chromium.launch();
let failed = 0;

async function job(name, query, run, device = phone) {
  const context = await browser.newContext({ ...device, reducedMotion: 'reduce', locale: 'en-GB' });
  const p = await context.newPage();
  p.setDefaultTimeout(4000);
  const errors = [], asked = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) asked.push(r.url()); });
  try {
    await p.goto(address + query);
    await p.locator('h1, .card.bad').first().waitFor();
    await run(p);
    assert.deepEqual(errors, []);
    assert.deepEqual(asked, [], 'the page must contact nobody');
    console.log('ok      ' + name);
  } catch (e) { failed++; console.log('FAILED  ' + name + '\n        ' + e.message.split('\n').slice(0, 6).join('\n        ')); }
  await context.close();
}
const b = (p, name, exact = true) => p.getByRole('button', { name, exact }).first();
const line = (p, text) => p.locator('.messages .line', { hasText: text });
const has = async (p, selector, text) => p.locator(selector, { hasText: text }).first().waitFor();
const claim = (p, choice, nth = 0) => p.locator('.claim ' + choice).nth(nth).click();
const heading = (p) => p.locator('#moment > header h2').textContent();

await job('one tap on homework gives back what the button said', '', async (p) => {
  assert.match(await p.locator('.claim .homework').first().textContent(), /gives back 5 min/);
  await claim(p, '.homework');
  await has(p, '.claim .outcome', 'You said homework. 5 min given back. Play left: 29 → 34 min.');
  await has(p, '.minutes', '34 min');
});
await job('homework twice, or by way of own interest, never gives minutes twice', '', async (p) => {
  for (const [choice, words] of [['.homework.choice', 'You said homework'], ['.personal.choice', 'You said own interest. 5 min given back earlier, and not taken away again'], ['.homework.choice', 'You said homework'], ['.homework.choice', 'You said homework']]) {
    await claim(p, choice); await has(p, '.claim .outcome', words);
  }
  await has(p, '.minutes', '34 min');
});
await job('own interest takes nothing', '', async (p) => {
  await claim(p, '.personal', 1);
  await has(p, '.claim .outcome', 'You said own interest. No minutes moved.');
  await has(p, '.minutes', '29 min');
});
await job('not sure leaves the child’s word standing and answers the claim', '', async (p) => {
  await claim(p, '.not-sure', 0); await has(p, '.claim .outcome', 'Not sure, so Nell’s word stands: homework.');
  await claim(p, '.not-sure', 1);
  await has(p, '.jump', '1 homework claim to answer');
});
await job('when parents differ, homework stands and the page says so', '', async (p) => {
  await claim(p, '.homework'); await has(p, '.claim .outcome', 'You said homework');
  await b(p, 'As Mal').click(); await has(p, '.practice [aria-pressed=true]', 'Mal');
  await claim(p, '.personal'); await has(p, '.claim .outcome', 'Jo said homework. When you differ, homework stands.');
});
await job('a label that will not save changes nothing and says so', '?fail=label', async (p) => {
  await claim(p, '.homework'); await has(p, '#note .bad', 'did not save');
  assert.equal(await p.locator('.claim [aria-pressed=true]').count(), 0); await has(p, '.minutes', '29 min');
});
await job('label saved but minutes not: said plainly, with a button to finish', '?fail=correctMinutes', async (p) => {
  await claim(p, '.homework'); await has(p, '#note .bad', 'did not go back');
  await has(p, '.minutes', '29 min'); await b(p, 'Give back 5 min to Nell').waitFor();
});
await job('a flagged moment is covered until asked for, and the flag is marked as seen', '', async (p) => {
  await b(p, 'See what happened').click(); await has(p, '#moment', 'This one may upset you');
  assert.equal(await p.locator('#moment img').count(), 0);
  assert.doesNotMatch(await p.locator('#moment').textContent(), /we voted/);
  await b(p, 'Show the picture').click(); await p.locator('#moment img').waitFor();
  await has(p, '#moment .words-of', 'its better when you are not here');
  await b(p, 'Close').click(); await has(p, '.flag', 'Opened by Jo');
});
await job('step back and forward by button, key, swipe and slider, through a gap', '', async (p) => {
  await line(p, 'that is not kind').click(); assert.equal(await heading(p), 'Nell, 16:05');
  await p.keyboard.press('ArrowLeft'); assert.equal(await heading(p), 'Nell, 16:04');
  await b(p, 'On to 16:05').click(); await b(p, 'On to 16:06').click(); await b(p, 'On to 16:07').click();
  assert.equal(await p.locator('#moment .stage').textContent(), 'No picture this minute');
  await p.locator('#moment .stage').evaluate((el) => {
    const touch = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 200 });
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [touch(300)], changedTouches: [touch(300)] }));
    el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [touch(150)] }));
  });
  assert.equal(await heading(p), 'Nell, 16:08');
  await p.getByRole('slider', { name: 'Minute' }).fill('12'); assert.equal(await heading(p), 'Nell, 16:14');
  await p.getByRole('button', { name: /^Next change/ }).click(); assert.equal(await heading(p), 'Nell, 16:15');
});
await job('enlarged words are at least 13 pixels tall on the phone, and stepping keeps the place', '', async (p) => {
  await line(p, 'rubbish').click(); await b(p, 'Enlarge').click();
  const at = () => p.locator('#moment .stage').evaluate((e) => [e.scrollLeft, e.querySelector('.screen').getBoundingClientRect().width]);
  const [left, width] = await at(); assert.equal(width, 1366); assert.ok(left > 900);
  await b(p, 'On to 16:05').click(); assert.deepEqual(await at(), [left, 1366]);
});
await job('homework only from this minute on', '', async (p) => {
  await p.locator('.day .fold').first().click(); assert.equal(await heading(p), 'Nell, 16:17');
  await b(p, 'Only from 16:17').click(); await p.locator('#moment .homework').click();
  await has(p, '#moment .outcome', '11 min given back'); await b(p, 'Close').click();
  // Only part of the claim is answered, so it stays open.
  await has(p, '.jump', '2 homework claims to answer');
  await has(p, '.minutes', '40 min');
});
await job('keep, see it kept, then let it go', '', async (p) => {
  await line(p, 'rubbish').click(); await b(p, 'Keep this').click();
  await p.getByLabel('What happened, facts only').fill('Unkind comment in the Rivers project.');
  await p.locator('#sheet').getByRole('button', { name: 'Keep this' }).click();
  await p.getByRole('button', { name: 'Kept to Tue 29 Dec' }).click();
  await has(p, '#sheet blockquote', 'Unkind comment'); await b(p, 'Let it go').click(); await b(p, 'Yes, let it go').click(); await b(p, 'Keep this').waitFor();
});
await job('after play has closed, minutes go to the next day and today is left alone', '?scene=late', async (p) => {
  await has(p, '.minutes', 'count on Wed 16 Dec'); await claim(p, '.homework');
  await has(p, '.claim .outcome', 'You said homework. 5 min given back. For Wed 16 Dec.');
  assert.doesNotMatch(await p.locator('.claim .outcome').textContent(), /Play left/); await has(p, '.minutes', '29 min');
});
await job('not sure after the other parent’s own interest is not called a homework win', '', async (p) => {
  await claim(p, '.personal'); await has(p, '.claim .outcome', 'You said own interest'); await b(p, 'As Mal').click(); await has(p, '.practice [aria-pressed=true]', 'Mal');
  await claim(p, '.not-sure'); await has(p, '.claim .not-sure[aria-pressed=true]', 'Not sure');
  assert.equal(await p.locator('.claim .outcome').first().textContent(), 'Jo said own interest. No minutes moved.');
});
await job('words joined to a flag are covered in the messages list too', '', async (p) => {
  assert.doesNotMatch(await p.locator('#page').textContent(), /we voted|better when/);
  await p.locator('.veil').click(); await line(p, 'its better when you are not here').waitFor(); assert.equal(await p.locator('.veil').count(), 0);
});
await job('whole-screen pictures are drawn, with or without a Chrome window', '?scene=whole-screen', async (p) => {
  await p.locator('.claim .frame').first().click(); await p.locator('#moment img').waitFor(); assert.equal(await heading(p), 'Kit, 17:05');
  await b(p, 'On to 17:06').click(); await p.locator('#moment img[alt="Picture of the whole screen at 17:06"]').waitFor();
});
await job('a flag one parent has opened still shows for the other', '?scene=answered', async (p) => {
  await has(p, '.look', 'Nell asked for help at 16:06. Jo opened it.'); await b(p, 'See that moment').click(); assert.equal(await heading(p), 'Nell, 16:06');
});
await job('a keep that will not save leaves the words in the box', '?fail=keep', async (p) => {
  await line(p, 'rubbish').click(); await b(p, 'Keep this').click(); await p.locator('#words').fill('My note');
  await p.locator('#sheet').getByRole('button', { name: 'Keep this' }).click(); await has(p, '#sheet .warn', 'did not save');
  assert.equal(await p.locator('#words').inputValue(), 'My note');
});
await job('tell the other parent, who opens it, and the first parent sees that', '', async (p) => {
  await line(p, 'rubbish').click(); await b(p, 'Tell Mal').click(); await p.locator('#words').fill('Can we talk about this one?');
  await p.locator('#sheet').getByRole('button', { name: 'Tell Mal' }).click(); await b(p, 'Close').click(); await has(p, '.asked', 'Not opened yet');
  await b(p, 'As Mal').click(); await has(p, 'h1', 'Jo asked you to look'); await b(p, 'Open that moment').click(); assert.equal(await heading(p), 'Nell, 16:04');
  await b(p, 'Close').click(); await b(p, 'As Jo').click(); await has(p, '.asked', 'Mal has opened it');
});
await job('lock away takes the page off the screen and out of the day', '', async (p) => {
  await line(p, 'rubbish').click(); await b(p, 'Lock away').click(); await b(p, 'Lock away Rivers project').click();
  await has(p, '#sheet h2', 'Now call the police'); assert.equal(await p.locator('#moment').evaluate((d) => d.open), false);
  await p.locator('#sheet').getByRole('button', { name: 'Close' }).click(); await has(p, '.look', '7 pictures locked away, Nell');
  assert.equal(await line(p, 'rubbish').count(), 0); assert.doesNotMatch(await p.locator('.day').textContent(), /Rivers project/);
});
await job('a lock that fails still clears the screen and says it is not locked', '?fail=lockAway', async (p) => {
  await line(p, 'rubbish').click(); await b(p, 'Lock away').click(); await b(p, 'Lock away Rivers project').click();
  await has(p, '#note .bad', 'Not locked'); assert.equal(await p.locator('#moment').evaluate((d) => d.open), false);
});
await job('a day that will not open never looks empty', '?fail=day', async (p) => {
  await has(p, '.card.bad', 'This says nothing about what is in it');
  assert.equal(await p.locator('h1, .film').count(), 0);
});
await job('another day with nothing in it', '', async (p) => { await b(p, 'Day before').click(); await has(p, '.day', 'No pictures on this day'); await has(p, '.look', 'not an all clear'); });
for (const width of [320, 360, 390, 768, 1280]) {
  await job(`nothing runs off the side and every button is big enough at ${width}`, '', async (p) => {
    const measure = () => p.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth, inside: (() => { const m = document.querySelector('#moment'); return m.open ? m.scrollWidth - m.clientWidth : 0; })(),
      small: [...document.querySelectorAll('button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < (x.classList.contains('link') ? 24 : 44)).map((x) => x.textContent),
      cut: [...document.querySelectorAll('.choice, .steps button, #moment > footer button')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent),
    }));
    assert.deepEqual(await measure(), { over: 0, inside: 0, small: [], cut: [] });
    await p.locator('.day .fold').first().click();
    assert.deepEqual(await measure(), { over: 0, inside: 0, small: [], cut: [] });
  }, { viewport: { width, height: 800 } });
}
await browser.close();
console.log(failed === 0 ? 'All jobs passed' : failed + ' failed');
process.exitCode = failed === 0 ? 0 : 1;
