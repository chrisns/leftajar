# Help sites and private searches: never recorded

23 December 2026. Built and tried in a throwaway copy of `leftajar`. No real Chromebook was used.

**PROVEN** = run here or seen on the live site today. **DOCUMENTED** = the owner says so. **GUESS** = not tested.

## The answer

Ask two different questions, and answer them differently.

- **May we record this page?** Be generous. Leaving out one homework search costs almost nothing. Recording one cry for help cannot be taken back.
- **Is this page free and never shut?** Stay strict: the exact list, as now. Nothing below makes any new page free of limits.

Then make four small changes, all on the laptop. No new permission, no new message to the server, no new store, no money.

1. One table: each help service with its addresses **and** the words a child would type.
2. Forgive one slip of the finger, in searches and in addresses.
3. Look in the search box and its suggestions, not only the address.
4. Leave out a page that offers a quick way out, so a service we have never heard of can protect the child itself.

## What goes wrong today

PROVEN. A real Chromium ran the built extension against made-up pages, one real minute at a time. The current `leftajar` **pictured all 16** cases: 9 that should be private and 7 ordinary ones. With the change it **left out all 9 and pictured all 7**.

The private ones, today:

| On screen | Today |
|---|---|
| Google's front page with "childline" or "childl" in the box | Pictured |
| A suggestion under the box reading "childline chat" | Pictured |
| A search for "chilline" or "beat eating disorders" | Pictured |
| `childine.org.uk` | Pictured |
| A help page not on our list, with a "Quick exit" button, worded two ways | Pictured |
| Google's link page on the way to Childline (already noted in `docs/knowledge/7.md`) | Pictured |

The 7 ordinary ones, still pictured after the change: a "good samaritan" search; "minecraft" in the box; an "Exit game" button; a canvas game with an "Exit site" button, alone and inside a frame; a hidden "Quick exit"; and a box on a site that is not a search site holding "childline".

The first row matters most: the address is `/` and the title is "Google", so today's rules cannot see the words. They are in the picture.

PROVEN by running `describePage`: a search for each of these is pictured today, though the service behind most of them is on our list: beat eating disorders, child bereavement uk, talk grief, thinkuknow, refuge helpline, domestic abuse helpline, national bullying helpline, hope again cruse, childrens commissioner, iwf, runaway helpline. So are `kiddle.co` searches and the Wikipedia article for Childline.

## Exact behaviour

| Case | Picture, address, title | Free and never shut |
|---|---|---|
| Listed help site, a frame of one, a translated or archived copy | None, as now | Yes, as now |
| Address one slip from a long help name (`childine.org.uk`, `childline.com`) | None | **No** |
| Search naming a service, spelt right or one slip out: address words or title | None | No |
| Same words still in the box, or in a suggestion on show | None | No |
| First six letters or more of a long name in the box ("childl", "samari") | None | No |
| Page with a button or link reading Quick exit, Exit site, Leave website or Hide page, and no large drawing or video in any of its frames | None | No |
| Google's `/url` page leading to a help site | None | No |
| A worry search ("someone is hurting me") | Pictured. This is the standing decision, unchanged | |
| Everything else | As now | |

"None" means the same grey "Not pictured" area or gap as a bank or a new tab. No reason is kept. Typed words are read for one look, used only on search sites, and dropped. They are never stored, sent or logged.

**The slip rule.** It applies only to long, odd names: childline, samaritans, youngminds, kidscape, winstonswish, childbereavement, beateatingdisorders, giveusashout, reportremove. One letter missing, added or wrong, or two swapped (two slips for names of 12 letters or more). Short names get no slack: "tooth" is one slip from "kooth". "samaritan", "childlike", "childlink" and "child linen" are named as ordinary words.

**New names.** A new service is one line in the table and a release, which 0.1's self-update carries. The new test searches for each listed service by name, so a new service gets a line there too. A parent decides which services go in.

## What I measured

PROVEN, Node 26, the real functions.

| Invented slips, searched on Google | Variants | Left out today | Left out proposed |
|---|---|---|---|
| childline | 100 | 27 | 95 |
| samaritans | 118 | 9 | 109 |
| youngminds | 114 | 10 | 106 |
| kidscape | 93 | 9 | 88 |

Slips are: a letter dropped, doubled or swapped, a neighbouring key hit, a space put inside. All 5 childline misses are a space inside the word ("childl ine"). These are made-up slips, not a record of how children spell.

With the change, 182 contract and extension tests (6 of them new) and 101 server and release-guide tests passed, as did the type check of the two changed packages. The parent page tests were not run.

## Why a quick way out

PROVEN from each front page's HTML, fetched 23 December. Of 13 help services **not** on our list whose pages answered, 6 carry such a button: [Men's Advice Line](https://mensadviceline.org.uk/) "Exit site now", [Stop It Now](https://www.stopitnow.org.uk/) "Quick exit", [Respect](https://www.respect.org.uk/) "Exit site", [Women's Aid](https://www.womensaid.org.uk/) "Exit Site", [Meic](https://meic.cymru/) "Hide Page", [Victim Support](https://www.victimsupport.org.uk/) "Leave website". The other 7 do not: Galop, Children 1st, Switchboard, Brook, Carers Trust, Frank, Karma Nirvana.

[Refuge](https://www.refuge.org.uk/) and [its helpline](https://www.nationaldahelpline.org.uk/) word their button "Quick exit Click to leave site immediately" (42 characters). My first limit of 40 would have missed both; it is 60 now. GOV.UK has a standard [Exit this page](https://design-system.service.gov.uk/components/exit-this-page/) button for people at risk of abuse (DOCUMENTED, opened 23 December, component dated 2023 to 2026). Whether each button is on show on a Chromebook screen is a GUESS.

So in my sample of 13 it catches about half of what the list misses, many of them services for domestic abuse, where being seen is most dangerous. It is about ten lines. The button wording was read from HTML, not tried against those live pages.

## Not worth doing

- **"The page came from a help site, so hide it too" by looking at the referrer.** It sounds cheap, but the answer from Childline's and the NSPCC's addresses (a 403 refusal to my fetch, so the real page may differ), and the front pages of The Mix and Shout, send `Referrer-Policy: same-origin` (PROVEN, 23 December). That tells the next site nothing ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy), 4 September 2026, DOCUMENTED).
- **Remembering which tab came from a help page.** It means keeping a note of the visit, and it could hide WhatsApp. Known hand-off addresses stay listed by name.
- **More misspellings by hand, a downloaded list, an AI guess.** The slip rule does the first. The others let a stranger choose what parents miss.
- **Deleting old pictures when a name is added.** They go after 7 days anyway.

## What the child is told

Proposed, not built. At the top of the child's page, the same every day:

> **Private help.** These are never pictured: [each service as a button, with its phone number]. Press a button here and there is no search to see.
> A search with a help name in it is not pictured. Other searches are.
> A page with a "Quick exit" button is not pictured.
> Chrome still keeps its own history. A phone call is the most private way. Childline: 0800 1111.

Do not show the hand-off addresses. Parents can read the same words.

## Cost

- Code: `private.ts` +100 and -36 lines, `page.ts` +21 and -3. The server gets the wider address and search rules by sharing the file. It never sees the box or the button.
- Each look at a page also reads its buttons and links. It already reads every element, so I expect no difference (GUESS, not timed on a slow Chromebook).
- Parents lose a few ordinary pages. PROVEN: of 1.25 million words, pairs and triples from 793 of the project's own documents that never mention help lines, 15 searches would newly be left out. They were the names of Refuge, the IWF and the Children's Commissioner (or scraps of their addresses), and "child mine". Those documents are not a child's homework, so treat this as a rough guide.
- Upkeep: the same two looks a year at the list.

## How to prove it

1. Tests above: `npx vitest run contract/test extension/test --maxWorkers=1`.
2. The browser cases: build, open each made-up page in its own window beside a school document, take one minute, and read which windows were pictured.
3. On the child's Chromebook, a parent: type "childl" on google.com and wait two minutes, then look for a picture. Do the same with the suggestion list open, on YouTube and on Kiddle. **The box and suggestion rules rest on Google naming its box `q` and its suggestions `option`. That is a GUESS until this is done.**
4. Open Childline, Refuge and Women's Aid and check "Not pictured". Never start a chat or a report.
5. Search what the laptop sent and the extension's storage for the word typed. Expect nothing. (The server seals its files, so searching them proves nothing.)

## What it gives up

- **A child can hide on purpose.** A results page with a help name in it is left out (already true), and now misspelt names too. Image searches included.
- **The box rule adds an easier way.** With any results already on screen, typing "childline" into the box, without pressing Enter, keeps that page out. The Leftajar sign should then change, so the child can learn it. If a parent minds, keep the box rule for the search home page only, and lose the half-typed second search.
- **A page can carry its own exit button.** A child who builds a page with "Exit site" on it keeps that page private, as a password box already does. A large canvas or video cancels it, in the page or a frame (tried with a canvas). A game built from plain page elements does not.
- **Some homework is missed**: "Chile line" reads as a slip of Childline, "report removal" of Report Remove.
- **Still recorded:** a name with a space inside ("childl ine"), two slips in one short name, other languages, worry searches, an unlisted service with no exit button (Galop, Switchboard and the rest above), and a chat on a third address we do not know.
- **Outside us:** Chrome's history, Google's account activity, the router's log, anyone in the room.
- **A gap still shows.** Every parent must promise never to ask about one.
- **Not done:** 0.2's "ask for this site" sends an address and title by its own path. It should call `describePage` first. I did not check it.

## Order

1. Table and slip rule (shared file, server first).
2. Box and suggestions, then the hand check in step 3 above.
3. Quick exit, if a parent accepts the own-page loophole.
4. The child's words.

## The browser run

`extension/scripts/help-x.ts`, run as `node extension/scripts/help-x.ts <empty folder>`. It uses only made-up pages.

```ts
// Throwaway experiment: which of these windows does one minute picture?
import { mkdtempSync, rmSync } from 'node:fs';
import { join as path } from 'node:path';
import { buildExtension } from './build.ts';
import { join, minuteNow, openBrowser, pages, Receiver, until, worker } from './rig.ts';

const box = '<textarea name="q"></textarea><ul role="listbox" id="l"></ul><script>const [t,o]=decodeURIComponent(location.hash.slice(1)).split("|");document.querySelector("textarea").value=t||"";if(o){const i=document.createElement("li");i.setAttribute("role","option");i.textContent=o;document.getElementById("l").append(i)}</script>';
pages['www.google.com'] = '<h1>Search</h1>' + box;
pages['www.childine.org.uk'] = '<h1>Parked</h1>';
pages['unlisted-help.example'] = '<a href="https://www.google.com/" style="position:fixed;right:0;top:0">Quick exit</a><h1>Talk to us</h1><p>Our helpline is free: 0808 000 0000</p>';
pages['cannotfindit.example'] = '<h1>Volcanoes</h1><a href="#">Exit game</a><p>Hide your tracks, said the fox.</p>';
pages['panic.example'] = '<canvas width="600" height="400" style="width:600px;height:400px;background:#393"></canvas><button>Exit site</button>';

pages['sites.example'] = '<a href="#">Exit site</a><iframe src="https://panic.example/" width="480" height="300"></iframe>';
pages['hidden.example'] = '<a href="#" style="display:none">Quick exit</a><h1>Fractions</h1>';
pages['refugelike.example'] = '<button style="position:fixed;right:0;top:0"><span><span>Quick exit</span><svg aria-hidden="true" width="9" height="9"></svg><span>Click to leave site immediately</span></span></button><h1>Advice</h1>';
const cases: [string, string][] = [
  ['button worded as Refuge words it', 'https://refugelike.example/'],
  ['box holds childline', 'https://www.google.com/#childline'],
  ['box holds childl', 'https://www.google.com/#childl'],
  ['suggestion offers Childline', 'https://www.google.com/#chi|childline chat'],
  ['search chilline', 'https://www.google.com/search?q=chilline'],
  ['search beat eating disorders', 'https://www.google.com/search?q=beat+eating+disorders'],
  ['address childine.org.uk', 'https://www.childine.org.uk/'],
  ['unlisted site with Quick exit', 'https://unlisted-help.example/'],
  ['Google link page to Childline', 'https://www.google.com/url?q=https://www.childline.org.uk/'],
  ['control: good samaritan', 'https://www.google.com/search?q=the+good+samaritan'],
  ['control: box holds minecraft', 'https://www.google.com/#minecraft'],
  ['control: Exit game, Hide your tracks', 'https://cannotfindit.example/'],
  ['control: game with Exit site button', 'https://panic.example/'],
  ['control: framed game beside Exit site', 'https://sites.example/'],
  ['control: hidden Quick exit', 'https://hidden.example/'],
  ['control: childline in a game box', 'https://cannotfindit.example/#childline'],
];
const work = mkdtempSync(path(process.argv[2]!, 'run-'));
const receiver = new Receiver();
await receiver.start();
const out = path(work, 'built');
await buildExtension({ out, updateUrl: null });
const context = await openBrowser(out, path(work, 'profile'));
try {
  await join(context, receiver);
  for (let from = 0; from < cases.length; from += 4) {
    const batch: [string, string][] = [...cases.slice(from, from + 4), ['(a school document beside them)', 'https://docs.example/']];
    const ids: number[] = [];
    for (const [i, [, url]] of batch.entries()) {
      const id = await (await worker(context)).evaluate(async ([url, i]) => {
        const w = await chrome.windows.create({ url: url as string, left: ((i as number) % 3) * 450, top: Math.floor((i as number) / 3) * 380, width: 500, height: 380 });
        return w!.id!;
      }, [url, i] as const);
      ids.push(id);
    }
    await new Promise((done) => setTimeout(done, 3000));
    const before = receiver.server.minutes.length;
    await minuteNow(context);
    await until('a minute arrives', 40, () => receiver.server.minutes.length > before);
    const minute = receiver.server.minutes.at(-1)!;
    for (const [i, [what]] of batch.entries()) {
      const seen = minute.windows.find((w) => w.source.kind === 'window' && w.source.windowId === ids[i]);
      console.log((seen === undefined ? 'not listed   ' : seen.pictured ? 'PICTURED     ' : 'not pictured ') + what);
    }
    await (await worker(context)).evaluate(async (ids) => { for (const id of ids) await chrome.windows.remove(id); }, ids);
  }
} finally {
  await context.close();
  await receiver.stop();
  rmSync(work, { recursive: true, force: true });
}
```

## The change

Against `leftajar`, 23 December.

```diff
--- a/contract/src/private.ts
+++ b/contract/src/private.ts
@@ -1,24 +1,42 @@
 import { isOnSite, readAddress, reportableUrl, type Page } from './address.ts';
 
 /**
- * Never pictured, logged or named, even as a frame inside another page. A starter list for a parent to check by hand
- * twice a year: a charity's lapsed address in someone else's hands would be a place nobody can see.
+ * Never pictured, logged or named, even as a frame inside another page. One entry for each service: its addresses, and what
+ * a child might type to find it. Add a service here and searches for it are covered too: a test fails if it has no name.
+ * `near` is for long, odd names only, where one slip of the finger cannot turn a homework word into them.
  */
-export const helpSites = [
-  'beateatingdisorders.org.uk', 'ceop.police.uk', 'ceopeducation.co.uk', 'childbereavementuk.org', 'childline.org.uk',
-  'childrenscommissioner.gov.uk', 'coramkidscape.org.uk', 'giveusashout.org', 'hopeagain.org.uk', 'kooth.com', 'nacoa.org.uk',
-  'nationalbullyinghelpline.co.uk', 'nspcc.org.uk', 'refuge.org.uk', 'samaritans.org', 'themix.org.uk', 'winstonswish.org',
-  'youngminds.org.uk',
-  'iwf.org.uk', // Report Remove, where Childline hands a child on
-  'nationaldahelpline.org.uk', // Refuge's chat
-  'safecall.org.uk', // was Runaway Helpline
-  'solunaapp.com', // Kooth's new name and address, September 2026
-  'talkgrief.org', // Child Bereavement UK, ages 13 to 25
+const services: { hosts: string[]; names: RegExp[]; near?: string[] }[] = [
+  { hosts: ['childline.org.uk'], near: ['childline'], names: [
+    /ch[il]+d+(?:['’]?s)?l(?!ink|inea)[iy]ne?/,
+    /ch[il]+d+(?:['’]?s)?[\s-]+l[iy]n(?:es?)?\b(?!\W+(?:up|art|drawings?|graphs?|plots?|danc(?:e|es|ing)|of (?:symmetry|best))\b)/,
+    /child(?:ren)?['’]?s?\s+help\s*line/, /\b0800[\s-]*1111\b/] },
+  { hosts: ['nspcc.org.uk'], names: [/nspcc/, /\bnspc\b/, /\b0808[\s-]*800[\s-]*5000\b/] },
+  { hosts: ['samaritans.org'], near: ['samaritans'], names: [/samaritans/, /\b116\s*123\b/] },
+  { hosts: ['youngminds.org.uk'], near: ['youngminds'], names: [/young\s*minds/] },
+  { hosts: ['coramkidscape.org.uk'], near: ['kidscape'], names: [/kidscape/] },
+  { hosts: ['kooth.com', 'solunaapp.com'], names: [/kooth/, /\bsoluna\b/] },
+  { hosts: ['themix.org.uk'], names: [/\bthe\s*mix(?:\.org|\s+(?:web\s*|peer\s*)?(?:chat|help\s*line|charity|phone)\b)/] },
+  { hosts: ['giveusashout.org'], near: ['giveusashout'], names: [/give\s*us\s*a?\s*shout/, /\b85258\b/, /\bshout\s+(?:text|crisis)\b/] },
+  { hosts: ['nacoa.org.uk'], names: [/\bnacoa/] },
+  { hosts: ['childbereavementuk.org', 'winstonswish.org', 'talkgrief.org'], near: ['winstonswish', 'childbereavement'], names: [
+    /child\s*bereavement/, /winston['’]?s\s+wish(?!\s+(?:to|that)\b)/, /talk\s*grief\b/] },
+  { hosts: ['hopeagain.org.uk'], names: [/\bhopeagain\b/, /\bhope\s+again\s+(?:org|help\s*line|cruse)\b/, /\bcruse\b/] },
+  { hosts: ['ceop.police.uk', 'ceopeducation.co.uk'], names: [/\bceop\b/, /think\s*u\s*know/] },
+  { hosts: ['beateatingdisorders.org.uk'], near: ['beateatingdisorders'], names: [/\bbeat(?:['’]?s)?\s*eating\s*disorders?/] },
+  { hosts: ['childrenscommissioner.gov.uk'], names: [/children['’]?s\s+commissioner/] },
+  { hosts: ['nationalbullyinghelpline.co.uk'], names: [/bully(?:ing)?\s*help\s*line/] },
+  { hosts: ['refuge.org.uk', 'nationaldahelpline.org.uk'], names: [/\brefuge\s*(?:help\s*line|chat|charity|org)\b/, /domestic\s+(?:abuse|violence)\s+help\s*line/] },
+  { hosts: ['iwf.org.uk'], near: ['reportremove'], names: [/\breport\s*remove\b/, /\biwf\b/] },
+  { hosts: ['safecall.org.uk'], names: [/\bsafe\s?call\b/, /run\s*away\s*help\s*line/, /\b116\s*000\b/] },
+];
+
+export const helpSites: readonly string[] = [
+  ...services.flatMap((s) => s.hosts),
   // Not help sites, but where a help site sends a child. Exact hosts only. Never show these names to a child.
   'childbereavementuk.tfaforms.net', // Child Bereavement UK's message form
   'secure.callhandling.co.uk', // Beat's chat window
   'validate.perfdrive.com', // the robot check in front of CEOP
-] as const;
+];
 
 const moneySites = [
   'americanexpress.com', 'bankofscotland.co.uk', 'barclaycard.co.uk', 'barclays.co.uk', 'capitalone.co.uk', 'chase.co.uk', 'co-operativebank.co.uk',
@@ -38,36 +56,81 @@
 /** login.school.example, and others whose first name says what they are for. */
 const signInHost = /^(log-?in|log-?on|sign-?in|sign-?on|sso|auth|idp|accounts?)\.[^.]+\./i;
 
+const helpNames = new RegExp(services.flatMap((s) => s.names.map((name) => name.source)).join('|'), 'i');
+const nearNames = services.flatMap((s) => s.near ?? []);
+/** Real words one slip away from a name above. */
+const ordinary = new Set(['childlike', 'childlife', 'childlink', 'childlinks', 'childlinen', 'samaritan', 'youngmind']);
+
+/** One letter missing, added or wrong, or two swapped. Two such slips in a name of twelve letters or more. */
+function slips(a: string, b: string): number {
+  const row = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
+  for (let j = 1; j <= b.length; j++) row[0]![j] = j;
+  for (let i = 1; i <= a.length; i++) {
+    for (let j = 1; j <= b.length; j++) {
+      let best = Math.min(row[i - 1]![j]! + 1, row[i]![j - 1]! + 1, row[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
+      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, row[i - 2]![j - 2]! + 1);
+      row[i]![j] = best;
+    }
+  }
+  return row[a.length]![b.length]!;
+}
+const isNear = (word: string, name: string): boolean => {
+  const most = name.length >= 12 ? 2 : 1;
+  return !ordinary.has(word) && Math.abs(word.length - name.length) <= most && slips(word, name) <= most;
+};
+const split = (text: string): string[] => text.toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean).slice(0, 60);
+
+export function namesHelp(text: string): boolean {
+  if (helpNames.test(text)) return true;
+  const words = split(text);
+  // Each word, and each two run together. "child line ..." is left to the patterns above, which know about line drawings.
+  // Two words that make a name exactly are left to the patterns too: "kids cape" is a costume.
+  const pairs = words.slice(1).flatMap((w, i) => (/^child(ren)?$/.test(words[i]!) && /^lines?$/.test(w) ? [] : [words[i]! + w])).filter((p) => !nearNames.includes(p));
+  return words.concat(pairs).some((word) => word.length >= 7 && nearNames.some((name) => isNear(word, name)));
+}
+/** What is in a search box before Enter: a name, or the first six letters or more of one. */
+function typingHelp(text: string): boolean {
+  if (namesHelp(text)) return true;
+  const sofar = split(text).join('');
+  return sofar.length >= 6 && !ordinary.has(sofar) && nearNames.some((name) => name.startsWith(sofar));
+}
+
 /**
  * Where a search is, and which part of the address holds its words. Only here do the words and the title count: an
  * address could otherwise be made to look like a call for help, and a game played unseen.
  */
 const searches: { host: RegExp; path: RegExp; words: string }[] = [
-  { host: /^(www\.|images\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, path: /^\/search$/, words: 'q' },
-  { host: /^((www|cn)\.)?bing\.com$/, path: /^\/((images|videos|news)\/)?search$/, words: 'q' },
+  { host: /^(www\.|images\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, path: /^\/(search|webhp)?$/, words: 'q' },
+  { host: /^((www|cn)\.)?bing\.com$/, path: /^\/(((images|videos|news)\/)?search)?$/, words: 'q' },
   { host: /^((www|html|lite|noai|start)\.)?duckduckgo\.com$/, path: /^\//, words: 'q' },
-  { host: /^((www|m|music)\.)?youtube\.com$/, path: /^\/(results|search)$/, words: 'search_query' },
-  { host: /^www\.ecosia\.org$/, path: /^\/(search|images|videos|news)$/, words: 'q' },
-  { host: /^search\.brave\.com$/, path: /^\/(search|images|videos|news)$/, words: 'q' },
-  { host: /^([a-z]{2}\.)?(search|(images|video)\.search)\.yahoo\.com$/, path: /^\/search/, words: 'p' },
+  { host: /^((www|m|music)\.)?youtube\.com$/, path: /^\/(results|search)?$/, words: 'search_query' },
+  { host: /^www\.ecosia\.org$/, path: /^\/(search|images|videos|news)?$/, words: 'q' },
+  { host: /^search\.brave\.com$/, path: /^\/(search|images|videos|news)?$/, words: 'q' },
+  { host: /^([a-z]{2}\.)?(search|(images|video)\.search)\.yahoo\.com$/, path: /^\/(search.*)?$/, words: 'p' },
+  { host: /^(www\.)?kiddle\.co$/, path: /^\/(s\.php)?$/, words: 'q' },
+  { host: /^([a-z-]+\.)?(m\.)?wikipedia\.org$/, path: /^\/(w\/index\.php|wiki\/.*)?$/, words: 'search' },
 ];
-/**
- * With the usual slips of the finger, and either kind of apostrophe. Words that homework uses too need more beside them:
- * "child line" is Childline, but not before "drawing", and "the mix" is a charity only before "chat" and the like.
- */
-const helpNames = new RegExp([
-  /ch[il]+d+(?:['’]?s)?l(?!ink|inea)[iy]ne?/,
-  /ch[il]+d+(?:['’]?s)?[\s-]+l[iy]n(?:es?)?\b(?!\W+(?:up|art|drawings?|graphs?|plots?|danc(?:e|es|ing)|of (?:symmetry|best))\b)/,
-  /child(?:ren)?['’]?s?\s+help\s*line/, /nspcc|samaritans|kooth|\bceop\b|young\s*minds|\bnacoa|kidscape/, /winston['’]?s\s+wish(?!\s+(?:to|that)\b)/,
-  /\bthe\s*mix(?:\.org|\s+(?:web\s*|peer\s*)?(?:chat|help\s*line|charity|phone)\b)/, /give\s*us\s*a?\s*shout/,
-  /\breport\s*remove\b|\bsafe\s?call\b|\bsoluna\b/, /\b0800[\s-]*1111\b|\b116\s*123\b|\b85258\b/,
-].map((name) => name.source).join('|'), 'i');
-function searchesForHelp(url: string, title: string): boolean {
+const searchAt = (url: string): (typeof searches)[number] | undefined => {
   const address = readAddress(url);
-  const place = address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
-  return place !== undefined && (helpNames.test(title) || new URL(url).searchParams.getAll(place.words).some((w) => helpNames.test(w)));
+  return address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
+};
+function searchesForHelp(url: string, title: string, typed: readonly string[] = []): boolean {
+  const place = searchAt(url);
+  if (place === undefined) return false;
+  return namesHelp(title) || typed.some(typingHelp) || new URL(url).searchParams.getAll(place.words).some(namesHelp);
 }
 
+/** A site at an address one slip from a help service's: a mistyped address, or a copy of one. Never pictured, but still shut like any other. */
+function misspelt(url: string): boolean {
+  const address = readAddress(url);
+  if (address.kind !== 'web') return false;
+  const labels = address.host.split('.');
+  labels.pop();
+  if (labels.length > 1 && /^(co|org|com|net|gov)$/.test(labels.at(-1)!)) labels.pop();
+  const own = labels.at(-1) ?? '';
+  return own.length >= 7 && nearNames.some((name) => isNear(own, name));
+}
+
 /** The page that another site is showing a copy of: Google Translate, the Internet Archive or a fast copy for phones. */
 function inner(url: string): string | null {
   const address = readAddress(url);
@@ -80,6 +143,7 @@
   // The date is often left out. A first part with a dot or a colon is no date but the page itself.
   if (host === 'web.archive.org') return full(/^\/(?:web|save)\/(?:[^/.:]+\/)?(.+?)\**$/.exec(path)?.[1]?.replace(/^(https?):\/+/i, '$1://'));
   if (/(^|\.)(cdn\.ampproject\.org|bing-amp\.com)$/.test(host)) return full(/^\/\w+\/(?:s\/)?(.+)$/.exec(path)?.[1]);
+  if (/^(www\.)?google\./.test(host) && path === '/url') return full(new URL(url).searchParams.get('q') ?? new URL(url).searchParams.get('url') ?? undefined);
   if (/^www\.(google|bing)\./.test(host)) return full(/^\/amp\/(?:s\/)?(.+)$/.exec(path)?.[1]);
   return null;
 }
@@ -107,12 +171,12 @@
     if (address.kind !== 'web') return true; // a copy of nothing we can read
     const hash = /^#!?(\/[^?]*)/.exec(new URL(u.replace(/^blob:/, '')).hash)?.[1] ?? '';
     return !isOnSite(u, helpSites) && !isOnSite(u, moneySites) && !isOnSite(u, signInSites) && !isOnSite(u, callSites)
-      && !signInPath.test(address.path) && !signInPath.test(hash) && !signInHost.test(address.host) && !searchesForHelp(u, '');
+      && !signInPath.test(address.path) && !signInPath.test(hash) && !signInHost.test(address.host) && !misspelt(u) && !searchesForHelp(u, '');
   });
 }
 
 /** What to send about a page, or null if nothing may be said about it. The title counts too, where it repeats a search. */
-export function describePage(url: string, title: string, frames: readonly string[]): Page | null {
+export function describePage(url: string, title: string, frames: readonly string[], typed: readonly string[] = []): Page | null {
   const reported = reportableUrl(url);
-  return reported !== null && mayPicture(url, frames) && !searchesForHelp(url, title) ? { url: reported, title: title.slice(0, 300) } : null;
+  return reported !== null && mayPicture(url, frames) && !searchesForHelp(url, title, typed) ? { url: reported, title: title.slice(0, 300) } : null;
 }
--- a/extension/src/page.ts
+++ b/extension/src/page.ts
@@ -50,7 +50,10 @@
   function byAddress(): Page | null {
     if (tab.pendingUrl && !mayPicture(tab.pendingUrl, [])) return null;
     if ([url, tab.pendingUrl, ...inside].some((u) => u && URL.canParse(u) && ours.includes(new URL(u).origin))) return null;
-    return describePage(url, tab.title ?? '', inside);
+    // A page that offers a quick way out is one somebody may need to leave in a hurry. We do not ask why, or say so.
+    // Unless something on it is drawing a game, in this page or a page inside it.
+    if (main?.wayOut && !seen?.some((s) => s.result?.big)) return null;
+    return describePage(url, tab.title ?? '', inside, seen?.find((s) => s.frameId === 0)?.result?.typed ?? []);
   }
   function judge(): Verdict {
     if (password || !page || seen?.some((s) => !s.result)) return { may: 'no' };
@@ -63,7 +66,7 @@
 }
 
 /** Runs inside the page, in each frame, on its own: it cannot use anything outside itself. */
-function lookInside(): { url: string; hidden: boolean; ready: boolean; playing: boolean; password: boolean } {
+function lookInside(): { url: string; hidden: boolean; ready: boolean; playing: boolean; password: boolean; wayOut: boolean; big: boolean; typed: string[] } {
   let password = false;
   // A floating video that is paused is not in use. Inside a closed part of a page this is the part and not the video, and then we take it to be playing.
   const floating = document.pictureInPictureElement as HTMLVideoElement | null;
@@ -71,6 +74,12 @@
   // Kept in this page's own memory from one look to the next, out of the page's reach, and gone when it is.
   const once = (globalThis as { passwordBoxes?: WeakSet<Element> }).passwordBoxes ??= new WeakSet();
   const roots: (Document | ShadowRoot)[] = [document];
+  // What is in a search box, or offered under one. Read by us only on a search site, kept nowhere, and never sent.
+  const typed: string[] = [];
+  let wayOut = false;
+  let big = false;
+  const searching = /(^|\.)(google|bing|duckduckgo|youtube|ecosia|brave|yahoo|kiddle|wikipedia)\./.test(location.hostname);
+  const onShow = (e: Element): boolean => e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length > 0;
   for (const root of roots) { // grows as shadow roots are found
     for (const input of root.querySelectorAll('input')) {
       if (input.type === 'password') once.add(input);
@@ -86,10 +95,19 @@
     }
     // A silent loop is decoration, not something being watched.
     for (const video of root.querySelectorAll('video')) playing ||= !video.paused && !video.ended && video.readyState > 2 && !(video.muted && video.loop);
+    for (const box of searching ? root.querySelectorAll<HTMLInputElement>('input[name=q], textarea[name=q], input[name=p], input[name=search_query], input[name=search], input[type=search]') : []) {
+      if (box.value && onShow(box)) typed.push(box.value.slice(0, 200));
+    }
+    for (const offer of searching ? root.querySelectorAll('[role=option]') : []) if (typed.length < 30 && onShow(offer)) typed.push((offer.textContent ?? '').slice(0, 200));
+    for (const control of root.querySelectorAll('a, button')) {
+      const says = (control.textContent ?? '').replace(/\s+/g, ' ').trim();
+      wayOut ||= says.length <= 60 && /\b(quick(ly)? exit|exit (this )?(web)?(site|page)|leave (this )?(web)?(site|page)|hide (this )?(page|site))\b/i.test(says) && onShow(control);
+    }
+    for (const c of root.querySelectorAll('canvas, video, embed, object')) big ||= c.clientWidth * c.clientHeight > innerWidth * innerHeight / 4;
     for (const element of root.querySelectorAll('*')) {
       const inner = element instanceof HTMLElement ? chrome.dom.openOrClosedShadowRoot(element) : null;
       if (inner) roots.push(inner);
     }
   }
-  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, password };
+  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, password, wayOut, big, typed };
 }
```

New test, `contract/test/help.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { describePage, helpSites, mayPicture, namesHelp } from '../src/private.ts';

const home = 'https://www.google.com/';
const results = (words: string) => describePage('https://www.google.com/search?q=' + encodeURIComponent(words), words + ' - Google Search', []);

describe('help, new and misspelt', () => {
  test('every listed help site can be searched for by its everyday name', () => {
    for (const words of ['childline', 'nspcc', 'samaritans', 'young minds', 'kidscape', 'kooth', 'soluna', 'the mix chat', 'give us a shout', 'nacoa',
      'child bereavement uk', 'winstons wish', 'talk grief', 'hope again cruse', 'ceop', 'thinkuknow', 'beat eating disorders', 'childrens commissioner',
      'national bullying helpline', 'refuge helpline', 'domestic abuse helpline', 'report remove', 'safecall', 'runaway helpline']) {
      expect(results(words), words).toBeNull();
    }
  });
  test('slips of the finger', () => {
    for (const words of ['chilline', 'shildline', 'chyldline', 'childine', 'chiled line', 'childlien', 'childlin', 'samartians', 'samaritins', 'yongminds', 'kidscpe', 'report remvoe', 'winstons wsh']) {
      expect(results(words), words).toBeNull();
    }
  });
  test('homework stays pictured', () => {
    for (const words of ['the good samaritan', 'why is my childlike drawing', 'child line drawing', 'child lines up', 'coastline erosion', 'shoreline facts', 'childline' === '' ? '' : 'guidelines for a fair test',
      'children in victorian times', 'growth mindset young mind', 'safety in the home', 'kids cape pattern free', 'children of the new forest', 'the mix of colours', 'refuge in the blitz', 'how to beat an egg', 'hope again lyrics']) {
      expect(results(words), words).not.toBeNull();
    }
  });
  test('before Enter: in the box, or offered under it', () => {
    for (const typed of ['childl', 'childline', 'chidline', 'samari', 'nspcc']) expect(describePage(home, 'Google', [], [typed]), typed).toBeNull();
    for (const typed of ['child', 'childhood', 'child labour', 'samaritan', 'minecraft', 'the good samaritan']) expect(describePage(home, 'Google', [], [typed]), typed).not.toBeNull();
    // Only on a search site: a game cannot hide by putting a name in a box of its own.
    expect(describePage('https://game.example/', 'Game', [], ['childline'])).not.toBeNull();
  });
  test('addresses one slip out, and Google\'s own link page', () => {
    for (const url of ['https://childine.org.uk/', 'https://www.childline.com/', 'https://chidline.co.uk/x', 'https://samaritan.example.org/', 'https://www.google.com/url?q=https://www.childline.org.uk/&sa=U']) {
      expect(mayPicture(url, []), url).toBe(url.includes('samaritan.example'));
    }
    for (const url of ['https://childlike.com/', 'https://samaritan.org.uk/', 'https://coastline.co.uk/', 'https://childline.games.example/']) expect(mayPicture(url, []), url).toBe(true);
  });
  test('the list is what it was, or longer', () => {
    for (const host of ['childline.org.uk', 'iwf.org.uk', 'solunaapp.com', 'talkgrief.org', 'secure.callhandling.co.uk']) expect(helpSites).toContain(host);
    expect(helpSites.length).toBe(26);
    expect(namesHelp('volcanoes')).toBe(false);
  });
});
```
