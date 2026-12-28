# Seeing problems before the parents do

23 December 2026. No earlier output for this entry was found, so the work starts here.
**PROVEN**: run here, with a made-up household. **READ**: followed in our code by eye. **DOCUMENTED**: outside source, linked. **GUESS**: not checked.

## The answer

Do not try to work out from the children's laptops whether Leftajar works. Keep one more laptop for testing, never a child's: it is always in use, and it shows one page whose right picture we know. Every ten minutes ask one question: **did a true picture of that page come out the other end?**

No change to the server, the extension or the contract. A real child's data is never read.

## Why the children's laptops cannot answer it

On a child's laptop "no picture" has many innocent causes, and we have promised never to alarm on "Not pictured" (ACCEPTED-GAPS G6). We also cannot say what a child's picture ought to show. So three kinds of fault cannot be told for sure from real laptops by counting, without risking a false alarm about a child:

- a picture that arrives but is wrong (black, or an old one again),
- every page coming out "Not pictured" because something in Chrome changed,
- a release that crashes, so that the laptop just goes quiet, like a shut lid.

On a laptop where we know the page, the time and that somebody is "using" it, each of these is plain.

## Exact behaviour

**The test laptop**

- Chromium or Chrome on an always-on machine at home, not inside the server.
- It gets the extension by policy, from the `trial` release folder (DOCUMENTED [4][5], not tried). That it needs no Google account for this is a GUESS. One file, `/etc/chromium/policies/managed/leftajar.json`:

```json
{ "ExtensionSettings": { "ofkeiennfipdnckpebcdbkpaenmepclm": { "installation_mode": "force_installed",
    "update_url": "https://leftajar.example.com/update/trial/update.xml", "override_update_url": true } },
  "3rdparty": { "extensions": { "ofkeiennfipdnckpebcdbkpaenmepclm": {
    "serverUrl": "https://leftajar.example.com", "laptopName": "Test laptop" } } } }
```

- One line in the household file: `{ "childId": "test-laptop", "name": "Test laptop", "updates": "trial" }`. INSTALL.md step 5 already asks for a made-up child on `trial`, so this can be that one.
- A parent makes one pairing code, once. The check reads the token once at joining and then lets go of the extension, so that it can still ask after a crash and does not keep the worker awake. Reading it on a browser set up by policy is a GUESS: the run read it through the test driver.
- Its page draws the time in seconds as 32 black or white squares, with a small muted moving picture so that the laptop counts as in use.
- The machine must keep network time: the squares show its own clock, and the picture's stamp is corrected to the server's, so a drift of over 10 seconds fails every check (READ). It must never lock its screen, or nothing is pictured (READ, `minute.ts`).

**The check, every 10 minutes** (`proof.ts` below, about 30 lines)

1. Ask for the test laptop's own day with its own token.
2. There is a picture less than 3 minutes old.
3. It opens.
4. The squares in it read the time the picture says it was taken, within 10 seconds.

**The signal.** One second check on the free watcher account that `tune/23.md` already asks for.

| What happens | What is sent | What a parent gets |
|---|---|---|
| Passes | "well" | Nothing |
| Fails | Restart the test browser and try again | Nothing |
| Fails 3 times running, and `/health` still answers | `/fail`, with the reason | One email, about 30 minutes after the fault |
| Home does not answer at all | Nothing | The existing "home is down" email, at 12 hours |
| The test laptop itself dies | Nothing | One email after 24 hours of silence |

Give this check 24 hours of grace, so that a home that is down is reported first by the one email that says so. A home down for more than a day sends both.

The email is named "Leftajar could not prove a picture". It names no child. The first step on it: restart the home server, then tell whoever looks after it. Nothing is to be done to a child's laptop.

This is an email where `tune/17.md` settled "page only". That was about a child's pictures failing. This one is about our own product failing, and a parent may still say no. Then the check is run by hand before each release, and nothing else is lost but the email.

**The release rule.** `npm run release` already publishes to `trial` first. Run `npm run promote -- child-1` only after the test laptop reports the new version and has passed 3 times on it. A release that breaks capture on any Chrome then stops at our own laptop. This is a rule in INSTALL.md, not a lock in the code.

**Later, only if the first one behaves: an earlier Chrome.** A second test laptop on Chrome Beta, under the same test child. Beta comes three weeks before stable [1]. On 23 December the Linux Beta is 161 [2], while ChromeOS was on 158 (`redteam/21.md`, not checked on a real laptop). That a ChromeOS breakage would show first in Linux Chrome is a GUESS, likely only for the parts they share. Its failure goes in a weekly note, not an email.

## What was run

The real 0.1 server from `leftajar/` on a desktop computer, the real built extension in headless Chromium, a made-up household, one made-up page. One run. Faults B, C and E were put in at the edge of Chrome's own calls, so they are stand-ins. D and F are real faults. **PROVEN:**

| Case | Check | `/health` | Parent card at that moment |
|---|---|---|---|
| A. Nothing wrong, 3 times | pass, pass, pass | 200 | no alarm |
| B. Capture gives a black picture | **fail**: not the test page | 200 | no alarm, last picture 12 s ago |
| C. Capture gives the same old picture | **fail**: not the test page | 200 | no alarm, last picture 12 s ago |
| D. Server cannot write its pictures folder | **fail**: no new picture | 200 | no alarm |
| E. Chrome stops letting us look into pages | **fail**: no new picture | 200 | no alarm, nothing waiting |
| F. A release that crashes as it starts | **fail**: no new picture | 200 | no alarm |
| After putting right B, C, D, E | pass, pass, pass, pass | 200 | no alarm |

7 healthy checks, 7 passes. 5 faults, 5 failures.

The card was read within about 90 seconds of each fault. **Would it turn red later? READ: no, on the frozen code.** The red line needs ten failures in a row as the laptop counts them (`worker.ts`). In B and C the laptop counts success. In D it counts the picture as good when taken. In E it counts "nothing to picture". In F nothing is counting. A parent would find B and C by opening a picture, E by wondering about a day of "Not pictured", and F by noticing "Last heard from".

One thing differs in service: the run counted only pictures taken after the fault went in. The service rule, "less than 3 minutes old", sees D, E and F up to 3 minutes later.

## Beside the checks already planned

This does not replace them. It covers what they cannot see.

| Fault | Red line, `tune/9.md` and T23.1 (READ) | Home watcher, T23.4 (READ) | Test laptop |
|---|---|---|---|
| B, C wrong pictures | no | no | yes |
| D pictures folder alone unwritable | **yes**, as "stuck", after about 10 minutes | no: its "well" file is written beside the folder, not in it | yes |
| E nothing gets pictured | no, on purpose | no | yes |
| F release crashes | no, nothing calls | no | yes, before the children get it |
| Home, router or certificate dead | partly | **yes** | silent or fail |
| **One child's own laptop: clock, full disk, signed out, stuck** | **yes, in part** | no | **no** |
| 7 day deletion stops | no | **yes** | no |

## Cost

- **Money:** nothing. The free watcher plan has 20 checks [3].
- **Memory:** the test browser showed 958 MB summed over its processes on a desktop computer (PROVEN, but shared pages are counted twice, so the true figure is lower). CPU was not measured.
- **Disk at home:** one test picture is 11,990 bytes and its small copy 2,600 (PROVEN). At one a minute, kept 7 days, that is about 147 MB.
- **Database:** each check adds two "who looked" rows, about 290 a day, kept 90 days (READ).
- **Code:** the check is written. Still to write: join once, loop, restart the browser, ping, a time limit on each call, and a container or service file. GUESS: 50 lines and half a day.
- **Parents:** one code, one household line and a server restart, once.

## What it gives up

- **It is not a Chromebook.** It says nothing about ChromeOS: the stopped clock timer, sleep, desks, split screens, a particular site. It will not notice a Chrome that goes blind on Google Docs only (G13). It narrows that gap to site-only faults.
- **It says nothing about any one child's laptop.** Keep the red line, "Last heard from" and the weekly look.
- **Not tried:** installing by policy on Linux Chromium (the off-store limits in Chrome's policy text name only Windows and macOS [4], DOCUMENTED), the managed settings there [5], the update arriving from `trial`, HTTPS, the watcher pings, and a run of more than some minutes. The run loaded the extension by hand.
- **It does not open the parent page.** It asks through the laptop's calls, so a broken parent page passes.
- **One more thing to look after,** with its own ways to fail. Before the email is switched on, run it two weeks and count failures that were its own fault. Target: none that reach an email.
- **A parent will see an extra card,** "Test laptop". Hiding it needs server code, and is not worth it.
- If the test browser is updated by hand or not at all, the release rule still works but the early warning goes stale.

## Prove it yourself

```sh
W=/tmp/check23
mkdir -p $W && cp -R leftajar $W/
# save the two files below into $W/leftajar/extension/scripts/
cd $W/leftajar/extension && node scripts/probe-run.ts
rm -rf $W
```

It takes several minutes, most of them waiting for real minutes to pass. Expect the table above. It touches nothing live.

Before the email is trusted on the real test laptop: (1) install by policy and see the extension arrive; (2) release a harmless new version to `trial` and see the check report it; (3) `chmod 500` on a **throwaway** server's pictures folder and receive one email; (4) two quiet weeks.

## Not worth doing

- Guessing from the home Wi-Fi that a child's quiet laptop was really in use. It watches the child in a new way, and a laptop left at the sign-in screen would alarm (GUESS).
- Any alarm on a child's silence or "Not pictured".
- Checking more often than every 10 minutes, graphs, or a status page.

## Sources

Opened 23 December 2026, through a summarising reader.

1. Two week releases, Beta three weeks ahead: https://developer.chrome.com/blog/chrome-two-week-release
2. Current Linux Beta: https://chromiumdash.appspot.com/fetch_releases?channel=Beta&platform=Linux&num=1 (161.0.8219.4, dated 16 December)
3. Free plan: https://healthchecks.io/pricing/ . Alerts go out when a check moves to "Down": https://healthchecks.io/docs/ . `/fail`: https://healthchecks.io/docs/signaling_failures/
4. Force install, main branch: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
5. Extension policy files on Linux: https://www.chromium.org/administrators/configuring-policy-for-extensions/

## The two files

`extension/scripts/proof.ts`, the check:

```ts
// The whole check. It holds only the test laptop's token, which opens the test "child" and nobody else.
import { fetchPicture, type Call, type ClientOptions } from '@leftajar/contract';

export type Proof = { ok: boolean; why: string };
export async function prove(o: {
  call: Call; client: ClientOptions; deviceId: string;
  /** Only a picture taken after this moment counts. In service: now minus 3 minutes. */
  since: number;
  /** The time drawn on the test page, in seconds, read from the pixels. */
  readTime: (jpeg: string) => Promise<number | null>;
}): Promise<Proof> {
  try {
    const day = await o.call('myDay', { localDate: null });
    const newest = day.laptops.find((l) => l.deviceId === o.deviceId)?.minutes
      .flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [w.picture] : []))).at(-1);
    if (!newest || Date.parse(newest.takenAt) < o.since) return { ok: false, why: 'no new picture' };
    const jpeg = Buffer.from(await (await fetchPicture(o.client, newest.id, 'full')).arrayBuffer()).toString('base64');
    const shown = await o.readTime(jpeg);
    if (shown === null || Math.abs(shown - Date.parse(newest.takenAt) / 1000) > 10) return { ok: false, why: 'picture is not the test page as it was' };
    return { ok: true, why: 'proved' };
  } catch (error) { return { ok: false, why: 'could not ask or open: ' + (error instanceof Error ? error.message : String(error)) }; }
}
```

`extension/scripts/probe-run.ts`, the experiment:

```ts
// Experiment only. Real server, real built extension in headless Chromium, one made-up page, faults put in one at a time.
import { execSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { createClient, type ClientOptions } from '@leftajar/contract';
import { createHttpServer, hashPassphrase, newPictureKey, openFamily, readPictureKey } from '@leftajar/server';
import { chromium } from 'playwright';
import { buildExtension } from './build.ts';
import { prove } from './proof.ts';
import { join, minuteNow, openBrowser, pause, until, worker } from './rig.ts';

const work = mkdtempSync(path(tmpdir(), 'probe-'));
const [out, profile, dataDir, releaseDir] = ['built', 'profile', 'data', 'releases'].map((n) => path(work, n)) as [string, string, string, string];
mkdirSync(releaseDir);
const internal: string[] = [];
const family = await openFamily({
  dataDir, releaseDir, parentDir: null, pictureKey: readPictureKey(newPictureKey()),
  household: { timeZone: 'Europe/London', keptDays: 7,
    parents: [{ name: 'Alex', passphraseHash: await hashPassphrase('made-up passphrase for this run') }],
    children: [{ childId: 'test-laptop', name: 'Test laptop', updates: null }] },
  onInternalError: (e) => { internal.push(String(e)); }, onProblem: () => undefined,
});
let origin = 'http://127.0.0.1:0';
const holder = createHttpServer({ fetch: family.fetch, origin: 'http://127.0.0.1:1', onInternalError: () => undefined });
await new Promise<void>((done) => { holder.listen(0, '127.0.0.1', done); });
const port = (holder.address() as AddressInfo).port;
await new Promise((done) => { holder.close(done); });
origin = 'http://127.0.0.1:' + port;
const server = createHttpServer({ fetch: family.fetch, origin, onInternalError: (e) => { internal.push(String(e)); } });
await new Promise<void>((done) => { server.listen(port, '127.0.0.1', done); });

let cookie = '';
const parent = createClient({ origin, token: null, fetch: async (request) => {
  if (cookie) request.headers.set('cookie', cookie);
  request.headers.set('origin', origin);
  const reply = await fetch(request);
  const set = reply.headers.getSetCookie().map((c) => c.split(';')[0]);
  if (set.length > 0) cookie = set.join('; ');
  return reply;
} });
await parent('signIn', { name: 'Alex', passphrase: 'made-up passphrase for this run' });
const { code } = await parent('makePairingCode', { childId: 'test-laptop' });

await buildExtension({ out, updateUrl: null });
const context = await openBrowser(out, profile);
const reader = await chromium.launch({ channel: 'chromium', headless: true });
const readerPage = await reader.newPage();
const readTime = (jpeg: string): Promise<number | null> => readerPage.evaluate(async (b64) => {
  const img = new Image();
  img.src = 'data:image/jpeg;base64,' + b64;
  await img.decode();
  const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
  c.drawImage(img, 0, 0);
  let n = 0;
  for (let i = 0; i < 32; i += 1) {
    const [r] = c.getImageData(Math.floor(((i % 8) + 0.5) / 8 * 0.8 * img.width), Math.floor((Math.floor(i / 8) + 0.5) / 4 * 0.6 * img.height), 1, 1).data;
    n = n * 2 + (r! < 128 ? 1 : 0);
  }
  return n;
}, jpeg);

// The test page: the time in seconds as 32 black or white blocks, and a muted moving picture so the laptop counts as in use.
const testPage = `<!doctype html><title>Leftajar test page</title><body style="margin:0;overflow:hidden;background:#fff">
<div id="g" style="position:fixed;left:0;top:0;width:80vw;height:60vh;display:grid;grid-template:repeat(4,1fr)/repeat(8,1fr)"></div>
<video autoplay muted width=2 height=2 style="position:fixed;right:0;bottom:0"></video><script>
const g=document.getElementById('g');for(let i=0;i<32;i++)g.append(document.createElement('div'));
const draw=()=>{const n=Math.floor(Date.now()/1000);[...g.children].forEach((d,i)=>d.style.background=(n/2**(31-i))%2>=1?'#000':'#fff')};draw();setInterval(draw,250);
const v=document.querySelector('video'),k=document.createElement('canvas'),d=k.getContext('2d');let t=0;setInterval(()=>{d.fillStyle=t++%2?'#000':'#111';d.fillRect(0,0,300,150)},200);v.srcObject=k.captureStream(5);v.play();
</script>`;
await context.route('https://test.example/**', (route) => route.fulfill({ contentType: 'text/html', body: testPage }));

try {
  await join(context, { origin }, code.slice(0, 4) + '-' + code.slice(4));
  for (const extra of context.pages().slice(1)) await extra.close();
  await context.pages()[0]!.goto('https://test.example/');
  const { token, deviceId } = await (await worker(context)).evaluate(async () => (await chrome.storage.local.get('joined') as { joined: { token: string; deviceId: string } }).joined);
  const client: ClientOptions = { origin, token, fetch: (r) => fetch(r) };
  const call = createClient(client);
  const check = (since: number) => prove({ call, client, deviceId, since, readTime });
  const card = async () => {
    const l = (await parent('overview', {})).children[0]!.laptops[0]!;
    const age = l.lastPictureAt ? Math.round((Date.now() - Date.parse(l.lastPictureAt)) / 1000) : null;
    return `failing=${l.picturesFailing} waiting=${l.waiting} lastPicture=${age}s ago`;
  };
  const health = async () => (await fetch(origin + '/health')).status;
  const restart = async () => { await (await worker(context)).evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined); await pause(3000); };
  const say = (name: string, more: string) => console.log(name.padEnd(44) + more);

  const healthy = async (name: string) => {
    const since = Date.now();
    await minuteNow(context);
    let p = await check(since);
    for (let i = 0; i < 40 && !p.ok; i += 1) { await pause(500); p = await check(since); }
    say(name, `check=${p.ok ? 'PASS' : 'FAIL'} (${p.why}) | health=${await health()} | card ${await card()}`);
  };
  const faulty = async (name: string, broken: () => Promise<unknown>, repair: () => Promise<unknown>, trigger = () => minuteNow(context)) => {
    const since = Date.now();
    await broken();
    await trigger();
    await pause(12_000);
    const p = await check(since);
    say(name, `check=${p.ok ? 'PASS' : 'FAIL'} (${p.why}) | health=${await health()} | card ${await card()}`);
    await repair();
  };

  await healthy('A  nothing wrong, 1');
  await healthy('A  nothing wrong, 2');
  await healthy('A  nothing wrong, 3');

  await faulty('B  capture gives a black picture', async () => (await worker(context)).evaluate(async () => {
    const c = new OffscreenCanvas(1366, 700); const d = c.getContext('2d')!; d.fillStyle = '#000'; d.fillRect(0, 0, 1366, 700);
    const bytes = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg' })).arrayBuffer());
    const url = 'data:image/jpeg;base64,' + btoa(String.fromCharCode(...bytes));
    Object.assign(chrome.tabs, { captureVisibleTab: async () => url });
  }), restart);
  await healthy('   put right');

  await faulty('C  capture gives the same old picture', async () => {
    await (await worker(context)).evaluate(async () => {
      const [w] = await chrome.windows.getAll();
      const old = await chrome.tabs.captureVisibleTab(w!.id!, { format: 'jpeg', quality: 60 });
      Object.assign(chrome.tabs, { captureVisibleTab: async () => old });
    });
    await pause(15_000);
  }, restart);
  await healthy('   put right');

  const pictures = path(dataDir, 'pictures');
  await faulty('D  server cannot write its pictures folder', async () => { chmodSync(pictures, 0o500); }, async () => { chmodSync(pictures, 0o700); });
  await healthy('   put right');

  await faulty('E  Chrome stops letting us look into pages', async () => (await worker(context)).evaluate(() => {
    Object.assign(chrome.scripting, { executeScript: async () => { throw new Error('changed in a new Chrome'); } });
  }), restart);
  await healthy('   put right');

  const full = (await call('myDay', { localDate: null })).laptops[0]!.minutes.flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [w.picture] : []))).at(-1)!;
  const bytes = (await (await fetch(origin + '/api/picture/' + full.id + '/full', { headers: { authorization: 'Bearer ' + token } })).arrayBuffer()).byteLength;
  const small = (await (await fetch(origin + '/api/picture/' + full.id + '/small', { headers: { authorization: 'Bearer ' + token } })).arrayBuffer()).byteLength;
  const rss = execSync('ps -axo rss=,command=').toString().split('\n').filter((l) => l.includes(profile)).reduce((s, l) => s + Number(l.trim().split(/\s+/)[0]), 0);
  console.log(`test picture: full ${bytes} bytes, small ${small} bytes. Test browser resident memory, summed over its processes (shared pages counted twice): ${Math.round(rss / 1024)} MB`);

  await faulty('F  a release that crashes as it starts', async () => {
    writeFileSync(path(out, 'worker.js'), 'throw new Error("bad release");');
    await restart();
  }, async () => undefined, () => pause(75_000));
  console.log('server internal errors seen: ' + [...new Set(internal.map((e) => e.split(':').slice(0, 2).join(':')))].join(' / '));
} finally {
  await context.close();
  await reader.close();
  server.closeAllConnections();
  server.close();
  await family.close();
  rmSync(work, { recursive: true, force: true });
}
```
