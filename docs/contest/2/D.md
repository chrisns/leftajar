# The parent screen for a 30 second look

23 December 2026. Built and tested on a copy of `leftajar/`. The patch is at the end. Only `parent/` changes: nothing in the extension, contract or server.

## The answer

Do not show what each child is doing now. Show **what they have done since you last looked**, as at most six pictures each, and then **stop**.

A parent who looks for 30 seconds gets a page with an end. It has no totals, no scores, no site list and no green tick. On the phone sizes tested, the "Seen" button is on the first screen (see limit 10).

## Exactly what it does

**For each child, top to bottom**

1. Name, then the stretch covered: "Today, 15:58 to 16:41", "New: Yesterday 19:00 to Today 08:01", or "Nothing new. Seen up to Today 16:41".
2. Faults, above the pictures, in today's words: pictures could not be read, pictures are not working, minutes still to arrive, silent for over two days, no laptop joined, not heard from yet.
3. Up to six tiles, three across. Each is a small picture, the page title, how long it was in front, and when it was last in front.
4. "And 3 other pages, 19 min in all". Nothing is dropped without being counted, except as said under "Which minutes count".

**Then the end, once**

"The newest, and the longest in front. Some minutes have no picture." Two buttons: **Seen** and **Everything**.

"Everything" opens the rest of today's page as it is now: date bar, strips, key, laptops, join a laptop, sign out. The two "latest picture" cards at the top are gone.

**Which pages get a tile**

- The page of the newest picture, always, even if it was there for one minute.
- Then the five in front for longest. A tie goes to the later one.
- They are shown in the order last seen, so the newest is bottom right.
- A page is its address and title. A notice count such as "(3)" is ignored. So two videos at one address are two pages.
- Time outside Chrome is one tile, "Outside Chrome", with no picture. It competes on time like any page.
- The choice uses the clock only. No site is known to it, so it cannot judge school or play.
- A tap opens the existing viewer at that minute.

**Which minutes count**

- The window in front is pictured: that page.
- An app outside Chrome is in front: "Outside Chrome". The page left behind gets nothing.
- Anything else in front (help site, bank, password page, new tab, idle, fault): **draws nothing and counts for nothing**, alone or beside another window. This follows the rule the strips already use for their site list.

**Which days**

- Before the first "Seen": today, or the last day with something if today has nothing yet (labelled "No pictures yet today").
- After it: everything not yet seen, across every kept day since the first "Seen". A look at tea time does not lose the evening.
- Pictures that arrive late (a laptop that was away) bring their whole day back onto the sheet, for days since the first "Seen".

**The Seen bookmark**

Kept on that phone only (`localStorage`): for each child and date, the time looked up to and how much pictured time came before it. The server is never told, so nobody can ask a parent why they did not look. Signing out deletes it. A session that runs out keeps it; only the "Sign out" button deletes it. More time appearing before the mark shows that date again. Less time is ignored, because the server drops pictures to the minute as they age.

## Why not "latest picture plus the day"

The current screen (a copy of `leftajar/`) and this one, on the same invented household, Chromium, sizes in CSS pixels. PROVEN with `parent/test/probe.ts` (in the patch).

| Without scrolling | Today's screen | This |
|---|---|---|
| Different child and page pairs pictured, usual day, 390x664 | 2 | 9 |
| The same, fuller afternoon | 3 | 11 |
| Page height, usual day, 390x664 | 3002 | 664 |
| Pictures fetched on opening, usual day, 390x664 | 2 full, 6 small | 9 small |

How much of what happened is on the sheet, over 320 invented sessions in `docs/context/sessions` (script at the end; PROVEN for these sessions, a GUESS for real children):

| Looked after | Median minutes | Minutes on the sheet | Pages of 5+ minutes | One minute pages | Newest picture alone: minutes |
|---|---|---|---|---|---|
| 1 session | 22 | 94% | 100% | 54% | 29% |
| 3 sessions | 71 | 70% | 97% | 1% | 9% |
| 5 sessions | 121 | 55% | 75% | 1% | 6% |
| 10 sessions | 239 | 36% | 39% | 0% | 3% |

Second look, replayed 200 times: with "Seen", 94 to 95% of the new session's minutes are on the sheet. A sheet of the whole day holds 76% after three sessions and 50% after ten. **The sheet works when it is pressed, and fades when it is not.**

Six tiles rather than more: eight or nine would hold more (78 to 81% after three sessions) but need a third row for each child, and the fuller day above only just fits with the two children of the invented household. One tile per **site** would hold more still (90% after three), but hides which document or video, so it was not taken.

## What is left out of the 30 seconds, and why

| Left out | Why |
|---|---|
| Screen time totals | A picture a minute, with gaps, is not a timer. 0.2 has the counter |
| "Homework" and "own interest" | The project has decided that context decides. Six titles and pictures let them decide |
| Scores, flags, red and green | Software may suggest, but 0.1 has nothing honest to suggest |
| "All well" | It cannot know |
| "Last heard from just now" | Still under Everything. Beside an old picture it invites guessing at a left out page |
| Version, kept days note, join a laptop, sign out | Chores, not the look. Under Everything |
| Date bar and strips | Under Everything |
| Alerts or a daily email | Nothing to build or run, and no messages to learn to ignore |

## What it costs

- Code: `look.ts` 96 lines, `seen.ts` 13, `parent-page.ts` about 64 lines added and 29 removed, CSS 18 lines added and 8 removed. Page 4.5 KB bigger.
- One tap ("Seen") from the parent.
- **More reading on opening.** After the first "Seen", it reads every kept day, once per child, each time the phone is picked up: up to 7 calls each. A 6 hour day is 151 KB uncompressed (PROVEN with `parent/test/size.ts`), or about 1 MB for each heavy user, and the first paint waits for it. Over home wifi this is likely fine (GUESS, not timed). Choosing and drawing over seven such days took 2.6 ms on a desktop computer. A server call that returns only per day totals would remove most of this; it is not worth a contract change before a real phone says so.

## Proof

Run on 23 December 2026.

- Type check: passes.
- Parent unit tests: 38 pass, 12 of them new (`look.test.ts`).
- Parent browser test: 72 checks pass, including four new ones: fits one screen, Seen is remembered and home is not told, a morning shows the last day, very big text.
- Real server test (`with-server.ts`): passes, including the check that a help site pictured by an older laptop appears nowhere.
- Each of four rules, taken out of `look.ts` in turn, makes `look.test.ts` fail: the help site rule, late pictures, the shrinking oldest day, the newest page's tile.
- The shrinking oldest day was a real fault in my first build: once the server began trimming the oldest day, that day would have come back as "new" at every look.

**Not proven:** a real phone, Safari, real children's pictures, or that a parent prefers it.

**The test that decides it (with a family, no new code).** For ten evenings a parent looks for 30 seconds, says aloud what each child did, presses "Everything", and notes anything there that mattered and was not on the sheet. If that happens on more than two evenings, or they open "Everything" first every time, delete `look.ts` and keep today's screen. It is a parent page change only, so going back is one server update.

## What it gives up

1. **It will not find an unkind comment in a shared document.** A tile shows the newest picture of a page, not every one. That needs "Everything" now, and message search in 0.3.
2. **A short visit is usually not on the sheet** after a full evening (table above). It is in the "other pages" count, unnamed. A child who knows the rule could push a page off by spending longer on six others.
3. **A left out window in front hides that minute**, including a game beside a focused new tab. The strips still show it.
4. Only the window in front is counted. In split screen the other page gets no time.
5. A title that keeps changing (a score in it) splits one page into several tiles.
6. A parent who never presses "Seen" gets one day only: yesterday evening leaves the sheet once today has a picture.
7. "Seen" marks every child at once, and each phone keeps its own.
8. A laptop that stopped an hour ago shows only as an old end time.
9. Safari on iPhone deletes this storage after seven days of Safari use without touching the site; the sheet then starts again from the newest day. A home screen web app is counted separately. DOCUMENTED: [WebKit, 24 March 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/).
10. It fits in the tests, not everywhere. The fuller afternoon needs 10 pixels of scroll at 390x664 (both buttons still show), titles drop to one line on screens 700 high or less, and faults or big text push it longer.
11. A late picture for the oldest kept day can be missed if more time was trimmed from that day than arrived.
12. The sheet can show yesterday while "Everything" opens on today.

## Check it yourself

```sh
cp -R leftajar /tmp/check-d
cd /tmp/check-d
awk '/^```diff$/{f=1;next} /^```$/{f=0} f' /path/to/docs/contest/2/D.md | patch -p1
npm run typecheck -- parent
npx vitest run parent/test --maxWorkers=1
node parent/test/browser.ts
node parent/test/with-server.ts
node parent/test/probe.ts shots      # for "today's screen", copy probe.ts alone into an unpatched copy
node parent/test/size.ts
```

For the sheet coverage numbers, save the script below as `pick.py` anywhere and run `python3 -I pick.py`. It treats a page as site and title, one window a minute.

## Coverage script

```python
# How much of an evening does a first screen show? Reads the 320 invented sessions only. No labels are used to choose.
import json,glob,random,sys
base='/path/to/docs/context/'
S=[];T={}
for f in sorted(glob.glob(base+'sessions/*.json')): S+=json.load(open(f))
for f in glob.glob(base+'truth/*.json'):
  def walk(x):
    if isinstance(x,dict):
      if 'id' in x and 'stretches' in x: T[x['id']]=x
      else: [walk({'id':k,**v}) if isinstance(v,dict) and 'stretches' in v else walk(v) for k,v in x.items()]
    elif isinstance(x,list): [walk(v) for v in x]
  walk(json.load(open(f)))
def page(m): return (m['site'],m['title'])
def now(ms,k): return {page(ms[-1])}
def film(ms,k): # what the present page shows: newest picture, and the first 3 frames of the newest strip
  return {page(ms[-1])}|{page(m) for m in ms[:3]}
def newest(ms,k):
  out=[]
  for m in reversed(ms):
    if page(m) not in out: out.append(page(m))
    if len(out)==k: break
  return set(out)
def even(ms,k):
  n=len(ms); return {page(ms[min(n-1,round((i+1)*n/k)-1)]) for i in range(k)}
def longest(ms,k):
  c={};last={}
  for i,m in enumerate(ms): c[page(m)]=c.get(page(m),0)+1; last[page(m)]=i
  first=page(ms[-1]); rest=sorted((p for p in c if p!=first),key=lambda p:(-c[p],-last[p]))
  return {first,*rest[:k-1]}
def score(evs,rule,k):
  got=tot=whole=0;p5=s5=0;sch=[0,0];oth=[0,0];one=[0,0]
  for ms in evs:
    s=rule(ms,k);c={}
    for m in ms: c[page(m)]=c.get(page(m),0)+1
    tot+=len(ms);g=sum(v for p,v in c.items() if p in s);got+=g;whole+=g==len(ms)
    for p,v in c.items():
      if v>=5: s5+=1;p5+=p in s
      if v==1: one[1]+=1;one[0]+=p in s
  return got/tot,whole/len(evs),p5/max(1,s5),one[0]/max(1,one[1])
def joined(n,seed):
  R=random.Random(seed);x=S[:];R.shuffle(x);return [sum((s['minutes'] for s in x[i:i+n]),[]) for i in range(0,len(x)-n+1,n)]
for name,evs in (('one session',[s['minutes'] for s in S]),('3 joined',joined(3,1)),('5 joined',joined(5,1)),('10 joined',joined(10,1))):
  L=sorted(len(e) for e in evs);P=sorted(len({page(m) for m in e}) for e in evs)
  print('==',name,len(evs),'median minutes',L[len(L)//2],'median pages',P[len(P)//2])
  for r,k in ((now,1),(film,4),(newest,6),(even,6),(longest,4),(longest,6),(longest,8),(longest,9),(longest,12)):
    a=score(evs,r,k);print(f'{r.__name__:8} k={k:2}  minutes {a[0]:.1%}  everything {a[1]:.0%}  pages of 5+ min {a[2]:.0%}  one-minute pages {a[3]:.0%}')
def site(ms,k):
  c={};last={}
  for i,m in enumerate(ms): c[m['site']]=c.get(m['site'],0)+1; last[m['site']]=i
  f=ms[-1]['site'];keep={f,*sorted((p for p in c if p!=f),key=lambda p:(-c[p],-last[p]))[:k-1]}
  return {page(m) for m in ms if m['site'] in keep}
print('one tile a SITE, six tiles, minutes under a tile:',[f"{score([s['minutes'] for s in S] if n==1 else joined(n,1),site,6)[0]:.0%}" for n in (1,3,5,10)])
# second look: after n sessions, share of the minutes of the last one that are on the sheet
for n in (3,5,10):
  g1=g2=t=0
  for ev in range(200):
    R=random.Random(1000*n+ev);x=R.sample(S,n);ms=sum((s['minutes'] for s in x),[]);new=x[-1]['minutes']
    a=longest(ms,6);b=longest(new,6);t+=len(new);g1+=sum(page(m) in a for m in new);g2+=sum(page(m) in b for m in new)
  print('second look, sessions',n,'new minutes on a whole-day sheet',f'{g1/t:.0%}','on a since-last-look sheet',f'{g2/t:.0%}')
# mixed sessions: does the sheet show both kinds?
import datetime
print('truth files read for',len(T))
for rname,rl,k in (('now',now,1),('film',film,4),('longest',longest,6)):
  nm=ok=0
  for s in S:
    if s['id'] not in T: continue
    lab={}
    for st in T[s['id']]['stretches']:
      for m in s['minutes']:
        if st['from']<=m['time']<=st['to']: lab.setdefault(st.get('label') or st.get('kind') or str(st),set()).add(page(m))
    if 'school' in lab and 'own interest' in lab:
      nm+=1;sh=rl(s['minutes'],k);ok+=bool(sh&(lab['school']-lab['own interest'])) and bool(sh&(lab['own interest']-lab['school']))
  print('sessions with both school and own interest',nm,rname,'shows a page of each',ok)
```

## Patch

```diff
--- a/parent/src/look.ts
+++ b/parent/src/look.ts
@@ -0,0 +1,96 @@
+import type { DayView } from '@leftajar/contract';
+import { html, type Html } from './html.ts';
+import { picture } from './pictures.ts';
+import { inFrontOf, siteOf, stopsOf, type MinuteStop, type Stop } from './strips.ts';
+import { clock, duration, sayDay } from './times.ts';
+import { count, gapWords } from './words.ts';
+
+const most = 6;
+const minute = 60_000;
+/**
+ * How far one child's days have been looked at, kept on this phone only. For each date: up to when, and how much time
+ * was pictured up to then, so that pictures which arrive late are noticed. Days before from count as looked at.
+ */
+export type Mark = { from: string; days: Record<string, { to: number; ms: number } | undefined> };
+/** A stretch of time and what was in front in it: a pictured page, or something outside Chrome. */
+type Piece = { date: string; laptopId: string; stop: Stop; end: number; ms: number; page: MinuteStop | null };
+/** key is the first piece's, so that a tile keeps its place and its focus as newer pictures come. */
+type Tile = { key: string; newest: Piece; ms: number };
+export type Look = { tiles: Tile[]; left: { pages: number; ms: number }; first: Piece; last: Piece; state: 'day' | 'since' | 'seen'; mark: Mark };
+
+/**
+ * Nothing else is ever a piece. A visit to a help site, whether it is a gap or a window left out in front of another,
+ * must draw nothing and count for nothing: the same rule as for the sites on a strip.
+ */
+function piecesOf(day: DayView): Piece[] {
+  return day.laptops.flatMap((laptop) => stopsOf(laptop).flatMap((stop): Piece[] => {
+    const front = stop.kind === 'minute' ? inFrontOf(stop.minute) : stop.gap.reason;
+    if (front !== null && front !== 'other-app') return [];
+    const end = stop.kind === 'minute' ? stop.from + minute : stop.to;
+    return [{ date: day.localDate, laptopId: laptop.deviceId, stop, end, ms: end - stop.from, page: stop.kind === 'minute' && front === null ? stop : null }];
+  })).sort((a, b) => a.stop.from - b.stop.from);
+}
+const timeUpTo = (pieces: Piece[], to: number): number => pieces.reduce((sum, p) => sum + Math.max(0, Math.min(p.ms, to - p.stop.from)), 0);
+/** "(3) Otters" is "Otters". YouTube gives every video one address, so the title has to match as well. */
+const pageKey = (p: Piece): string => (p.page ? p.page.main.page.url + ' ' + p.page.main.page.title.replace(/^\(\d+\+?\) /, '') : 'other-app');
+
+/**
+ * What of one date has not been looked at. All of it, if time has since appeared before the mark. Less time there is not
+ * news: the server drops pictures to the minute as they pass their days, so the oldest day shrinks while it is read.
+ */
+function fresh(pieces: Piece[], date: string, mark: Mark): Piece[] {
+  const at = mark.days[date];
+  if (!at) return date < mark.from ? [] : pieces;
+  if (timeUpTo(pieces, at.to) > at.ms) return pieces;
+  return pieces.flatMap((p) => { const ms = Math.min(p.ms, p.end - at.to); return ms > 0 ? [{ ...p, ms }] : []; });
+}
+
+/**
+ * The newest picture's page and the five in front for longest, in the order last seen. Chosen by the clock alone: it
+ * knows no site. days are one child's, oldest first: today's, and with a mark every kept day since the first mark.
+ */
+export function lookAt(days: readonly DayView[], mark: Mark | null): Look | null {
+  const dated = days.map((day) => ({ date: day.localDate, pieces: piecesOf(day) })).filter((d) => d.pieces.length > 0);
+  const newest = dated.at(-1);
+  if (!newest) return null;
+  const unlooked = mark ? dated.flatMap((d) => fresh(d.pieces, d.date, mark)) : [];
+  const shown = unlooked.length > 0 ? unlooked : newest.pieces;
+  const tiles = new Map<string, Tile>();
+  for (const piece of shown) {
+    const key = pageKey(piece);
+    const tile = tiles.get(key);
+    if (tile) { tile.newest = piece; tile.ms += piece.ms; } else tiles.set(key, { key: 'tile-' + piece.stop.key, newest: piece, ms: piece.ms });
+  }
+  const shot = shown.findLast((p) => p.page);
+  const isShot = (t: Tile): number => Number(shot !== undefined && t === tiles.get(pageKey(shot)));
+  const ranked = [...tiles.values()].sort((a, b) => isShot(b) - isShot(a) || b.ms - a.ms || b.newest.stop.from - a.newest.stop.from);
+  const left = ranked.splice(most);
+  const kept = new Set(days.at(-1)!.days);
+  const marked = Object.fromEntries(Object.entries(mark?.days ?? {}).filter(([date]) => kept.has(date)));
+  for (const { date, pieces } of dated) {
+    const to = Math.max(...pieces.map((p) => p.end));
+    marked[date] = { to, ms: timeUpTo(pieces, to) };
+  }
+  return {
+    tiles: ranked.sort((a, b) => a.newest.stop.from - b.newest.stop.from),
+    left: { pages: left.length, ms: left.reduce((sum, t) => sum + t.ms, 0) },
+    first: shown[0]!, last: shown.at(-1)!, state: !mark ? 'day' : unlooked.length > 0 ? 'since' : 'seen',
+    mark: { from: mark?.from ?? newest.date, days: marked },
+  };
+}
+
+export function drawLook(look: Look, owner: string, today: string, timeZone: string): Html {
+  const at = (ms: number): string => clock(new Date(ms).toISOString(), timeZone);
+  const { first, last, state } = look;
+  const [from, to] = [at(first.stop.from), at(last.end - minute)];
+  const when = state === 'seen' ? `Nothing new. Seen up to ${sayDay(last.date, today)} ${to}`
+    : (state === 'since' ? 'New: ' : '') + (first.date === last.date ? `${sayDay(first.date, today)}, ${from} to ${to}` : `${sayDay(first.date, today)} ${from} to ${sayDay(last.date, today)} ${to}`);
+  return html`<p class="span">${when}</p><div class="tiles">${look.tiles.map(({ key, newest: { date, laptopId, stop, page }, ms }) => {
+    const name = page ? page.main.page.title || siteOf(page.main.page.url) : gapWords('other-app').short;
+    return html`<button class="tile" data-key="${key}" data-do="open" data-look data-day="${date}" data-where="${owner}/${laptopId}" data-stop="${stop.key}" aria-label="${name}, ${duration(ms)} in all, last at ${sayDay(date, today)} ${at(stop.from)}">
+      ${page ? picture(page.main.picture.id, page.main.picture.hasSmall ? 'small' : 'full') : html`<span class="empty">No picture</span>`}
+      <b>${name}</b><small><span>${duration(ms)}</span> <time>${at(stop.from)}</time></small></button>`;
+  })}</div>${look.left.pages > 0 && html`<p class="left">And ${count(look.left.pages, 'other page')}, ${duration(look.left.ms)} in all</p>`}`;
+}
+/** Whether that day has anything the short look would draw. */
+export const hasSomething = (day: DayView): boolean => piecesOf(day).length > 0;
--- a/parent/src/seen.ts
+++ b/parent/src/seen.ts
@@ -0,0 +1,13 @@
+import type { Mark } from './look.ts';
+
+// Where this parent stopped looking. A bookmark on this phone: home is never told, so nobody can be asked why they did not look.
+const key = 'seen';
+type All = Record<string, Mark | undefined>;
+function all(): All {
+  try { return JSON.parse(localStorage.getItem(key) ?? '{}') as All; } catch { return {}; } // no storage, no bookmark
+}
+export const markOf = (childId: string): Mark | null => all()[childId] ?? null;
+export function keepMark(childId: string, mark: Mark | undefined): void {
+  if (mark) try { localStorage.setItem(key, JSON.stringify({ ...all(), [childId]: mark })); } catch { /* as above */ }
+}
+export function forgetMarks(): void { try { localStorage.removeItem(key); } catch { /* as above */ } }
--- a/parent/src/parent-page.ts
+++ b/parent/src/parent-page.ts
@@ -1,11 +1,12 @@
 import { ApiError, isNewer, localDate, type Call, type DayView, type LaptopView, type Overview } from '@leftajar/contract';
 import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
 import { html, show, type Html } from './html.ts';
-import { createPictures, picture, type LoadPicture } from './pictures.ts';
-import { inFrontOf, latestMinute, siteOf } from './strips.ts';
+import { drawLook, hasSomething, lookAt } from './look.ts';
+import { createPictures, type LoadPicture } from './pictures.ts';
+import { forgetMarks, keepMark, markOf } from './seen.ts';
 import { clock, sayDay, sayWhen } from './times.ts';
 import { createViewer, type Viewer } from './viewer.ts';
-import { count, gapWords, pageBroke } from './words.ts';
+import { count, pageBroke } from './words.ts';
 
 export type ParentPage = { root: HTMLElement; call: Call; loadPicture: LoadPicture; /** Said across the top. For the practice page. */ banner?: string };
 type Child = Overview['children'][number];
@@ -16,6 +17,7 @@
   days: Map<string, DayView>; todays: Map<string, DayView>;
   showAll: Set<string>; lost: boolean; checking: boolean; moving: boolean;
   /** Children with a day that could not be read this time. */ unread: Set<string>;
+  /** What each child's short look is drawn from, oldest first. */ looks: Map<string, DayView[]>; /** All that lies below the short look. */ everything: boolean;
 };
 const everyMinute = 60_000;
 /** What is on show has missed a refresh. */
@@ -52,6 +54,7 @@
   /** They want the pictures off this phone, so those go first, whatever home says. */
   async function signOut(): Promise<void> {
     stop();
+    forgetMarks();
     page.replaceChildren();
     show(page, html`${bannerLine}<p class="loading">One moment</p>`);
     try { await call('signOut', {}, AbortSignal.timeout(20_000)); }
@@ -96,7 +99,9 @@
   function signedIn(overview: Overview): void {
     const pictures = createPictures(options.loadPicture);
     const viewer: Viewer = createViewer(root, pictures);
-    const state: State = { overview, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() };
+    const state: State = { overview, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set(), looks: new Map(), everything: false };
+    /** Days before today, so that they are read once and not each minute. Emptied when the phone is picked up again. */
+    const past = new Map<string, DayView>();
     const ending = new AbortController();
     const { signal } = ending;
     let turn = 0;
@@ -149,9 +154,36 @@
         /** What was there before stands in for a day that failed, but only under its own date. It goes last: what came knows best what today is. */
         const fill = (fresh: Map<string, DayView>, old: Map<string, DayView>, localDate: string | undefined) =>
           new Map([...fresh, ...[...old].filter(([childId, day]) => unread.has(childId) && !fresh.has(childId) && day.localDate === localDate)]);
-        Object.assign(state, { overview: latest, lost: false, checking: false, moving: false, unread, days: fill(days, state.days, came?.localDate), todays: fill(todays ?? days, state.todays, came?.today) });
+        const looks = new Map(await Promise.all(latest.children.map(async ({ childId }): Promise<[string, DayView[]]> => {
+          const newest = (todays ?? days).get(childId) ?? state.todays.get(childId);
+          if (!newest) return [childId, []];
+          const mark = markOf(childId);
+          const got = [newest];
+          const read1 = async (localDate: string): Promise<DayView> => {
+            const key = childId + '/' + localDate;
+            const view = past.get(key) ?? await call('day', { childId, localDate }, signal);
+            past.set(key, view);
+            return view;
+          };
+          const older = newest.days.filter((d) => d < newest.today).sort();
+          try {
+            // With a mark, every day since the first one: pictures from a laptop that was away arrive late.
+            if (mark) got.unshift(...await Promise.all(older.filter((d) => d >= mark.from).map(read1)));
+            else for (const localDate of older.reverse()) {
+              if (got.some(hasSomething)) break;
+              got.unshift(await read1(localDate));
+            }
+          } catch (error) {
+            if (error instanceof ApiError && error.code === 'unauthorised') throw error;
+            console.error(error);
+            unread.add(childId);
+          }
+          return [childId, got];
+        })));
+        if (mine !== turn || signal.aborted) return;
+        Object.assign(state, { looks, overview: latest, lost: false, checking: false, moving: false, unread, days: fill(days, state.days, came?.localDate), todays: fill(todays ?? days, state.todays, came?.today) });
         if (!first) state.fetched = Date.now();
-        for (const day of [...days.values(), ...(todays?.values() ?? [])]) viewer.refresh(day);
+        for (const day of new Set([...days.values(), ...(todays?.values() ?? []), ...[...looks.values()].flat()])) viewer.refresh(day);
       } catch (error) {
         if (mine !== turn || signal.aborted) return;
         if (error instanceof ApiError && error.code === 'unauthorised') { signIn('You have been signed out. Sign in again.'); return; }
@@ -163,6 +195,7 @@
     const timer = setInterval(() => { if (!document.hidden) void refresh(); }, everyMinute);
     document.addEventListener('visibilitychange', () => {
       if (document.hidden) return;
+      past.clear();
       draw(); // so the ages are right before home answers
       void refresh();
     }, { signal });
@@ -176,14 +209,16 @@
       switch (pressed.dataset.do) {
         case 'open': {
           const [childId, laptopId] = where.split('/') as [string, string];
-          const day = (pressed.dataset.today === undefined ? state.days : state.todays).get(childId);
-          if (day) viewer.open(day, laptopId, key);
+          const day = pressed.dataset.look === undefined ? state.days.get(childId) : state.looks.get(childId)?.find((d) => d.localDate === pressed.dataset.day);
+          if (day) viewer.open({ ...day, today: dateOf(nowOf(state), zoneOf(state)) }, laptopId, key);
           break;
         }
+        case 'everything': state.everything = !state.everything; if (!state.everything && state.date) { state.date = null; void refresh(); } draw(); break;
+        case 'seen': for (const [childId, days] of state.looks) keepMark(childId, lookAt(days, markOf(childId))?.mark); draw(); break;
         case 'find': findInStrip(pressed); break;
         case 'more': state.showAll.add(owner); draw(); break;
         case 'date': state.date = date || null; state.moving = true; state.showAll.clear(); draw(); void refresh(); break;
-        case 'again': Object.assign(state, { lost: false, checking: true }); draw(); void refresh(); break;
+        case 'again': past.clear(); Object.assign(state, { lost: false, checking: true }); draw(); void refresh(); break;
         case 'join': void join(owner); break;
         case 'sign-out': void signOut(); break;
       }
@@ -236,8 +271,10 @@
     ${lost ? html`<p class="alarm" role="alert">Cannot reach home. This is how things were at ${asOf}. <button data-do="again">Try again</button></p>`
       : checking && html`<p class="checking" role="status">Checking. This is how things were at ${asOf}.</p>`}
     ${overview.children.length === 0 && html`<p class="nothing">No children yet. They are added on the server at home.</p>`}
-    <div class="now" data-key="now">${overview.children.map((child) => nowCard(child, state, now, zone))}</div>
-    ${shown && html`${dateBar(views, shown)}<div class="days" aria-busy="${String(moving)}">${overview.children.map(({ childId, name }) => {
+    <div class="looks" data-key="now">${overview.children.map((child) => lookCard(child, state, now, zone))}</div>
+    <section class="end" data-key="end" aria-label="The end"><p>The newest, and the longest in front. Some minutes have no picture.</p>
+      <div><button class="main" data-do="seen">Seen</button><button class="quiet" data-do="everything" aria-expanded="${String(state.everything)}">${state.everything ? 'Hide the rest' : 'Everything'}</button></div></section>
+    ${state.everything && html`<div data-key="everything">${shown && html`${dateBar(views, shown)}<div class="days" aria-busy="${String(moving)}">${overview.children.map(({ childId, name }) => {
       const day = days.get(childId);
       return html`<section class="day" data-key="${childId}" aria-label="${name}"><h2>${name}</h2>${day ? drawDay(day, { owner: childId, showAll: state.showAll.has(childId) }) : html`<p class="nothing">${notLoaded}</p>`}</section>`;
     })}</div>${drawKey()}`}
@@ -246,19 +283,19 @@
         ${child.laptops.map((laptop) => laptopLine(laptop, offered(child, overview), now, zone))}
         <button class="quiet" data-do="join" data-owner="${child.childId}">${child.laptops.length > 0 ? 'Join another laptop' : 'Join a laptop'}</button></div>`)}
     </section>
-    <footer>${shown && html`<p>Pictures are kept for ${count(shown.keptDays, 'day')}, then deleted. The children can see the same ones.</p>`}<button class="quiet" data-do="sign-out">Sign out</button></footer></main>`;
+    <footer>${shown && html`<p>Pictures are kept for ${count(shown.keptDays, 'day')}, then deleted. The children can see the same ones.</p>`}<button class="quiet" data-do="sign-out">Sign out</button></footer></div>`}</main>`;
 }
 
 /**
- * The first thing seen: every child, side by side, as they are now. It never says that all is well: a picture a minute
- * cannot know. And it never remarks that a laptop is awake with no new picture: that is how a visit to a help site looks.
+ * The first thing seen: what each child did, not what they are doing this second. It never says that all is well: a
+ * picture a minute cannot know. And it never sets "heard from just now" beside an old picture: that is how a visit to a
+ * help site looks.
  */
-function nowCard(child: Child, { overview, todays, unread }: State, now: number, zone: string): Html {
-  const day = todays.get(child.childId);
-  const last = day && latestMinute(day);
-  const taken = last && clockAndDay(last.minute.at, day.today, zone);
-  const other = last && inFrontOf(last.minute);
-  const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
+function lookCard(child: Child, { overview, looks, unread }: State, now: number, zone: string): Html {
+  const days = looks.get(child.childId) ?? [];
+  const newest = days.at(-1);
+  const today = dateOf(now, zone);
+  const look = lookAt(days, markOf(child.childId));
   const heard = child.laptops.map((l) => l.lastHeardAt).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
   // Set against when home answered, not against now: a page that has slept knows nothing newer.
   const silentMs = (l: LaptopView, until: string): number => (l.lastHeardAt === null ? Infinity : Date.parse(until) - Date.parse(l.lastHeardAt));
@@ -266,16 +303,14 @@
   const failing = heard !== undefined && child.laptops.some((l) => l.picturesFailing && silentMs(l, heard) < twoDaysMs);
   const behind = child.laptops.find((l) => l.waiting > 10 && silentMs(l, overview.serverTime) < freshMs);
   const longSilent = heard !== undefined && child.laptops.every((l) => silentMs(l, overview.serverTime) > twoDaysMs);
-  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><h1>${child.name}</h1>
-    ${unread.has(child.childId) && html`<p class="alarm" role="alert">Pictures could not be read.${day && ' These may be old.'} <button data-do="again">Try again</button></p>`}
+  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name}, in short"><h1>${child.name}</h1>
+    ${unread.has(child.childId) && html`<p class="alarm" role="alert">Pictures could not be read.${newest && ' These may be old.'} <button data-do="again">Try again</button></p>`}
     ${failing && html`<p class="alarm">Pictures are not working</p>`}
-    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p>
+    ${child.laptops.length === 0 ? html`<p class="heard">No laptop joined. Join one under Everything.</p>` : !heard && html`<p class="heard">Not heard from yet</p>`}
     ${behind && html`<p class="heard">${count(behind.waiting, 'minute')} of pictures still to arrive</p>`}
-    ${longSilent && html`<p class="heard">If the laptop has been used at home since, something is wrong.</p>`}
-    ${last && laptopId
-      ? html`<button class="latest" data-key="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${taken}${other && '. In front: ' + gapWords(other).short}">
-          ${picture(last.main.picture.id, 'full')}<span><time>Taken ${taken}</time><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small>${other && html`<small>In front: ${gapWords(other).short}</small>`}</span></button>`
-      : html`<p class="none">${day && day.localDate === day.today ? 'No pictures yet today' : notLoaded}</p>`}</section>`;
+    ${longSilent && html`<p class="heard">Last heard from ${sayWhen(heard, now, zone)}. If the laptop has been used at home since, something is wrong.</p>`}
+    ${!(newest && newest.localDate === today && hasSomething(newest)) && html`<p class="none">${newest && newest.localDate === today ? 'No pictures yet today' : notLoaded}</p>`}
+    ${look && drawLook(look, child.childId, today, zone)}</section>`;
 }
 
 /** Each child has their own folder of releases, so one can be tried before the rest. null means nothing is offered, so do not use ?? here. */
--- a/parent/src/style.css
+++ b/parent/src/style.css
@@ -49,17 +49,11 @@
 .sign-in input { width: 100%; min-height: 48px; border: 1px solid var(--edge); border-radius: 12px; background: var(--card); padding: 8px 12px; font-weight: 400; }
 
 /* Every child, now */
-.now { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8.5rem, 100%), 1fr)); gap: 10px; }
 .card { background: var(--card); border-radius: 16px; padding: 12px; display: flex; flex-direction: column; min-width: 0; }
 .card h1 { font-size: 1.25rem; }
 .heard { font-size: .8125rem; color: var(--soft); margin-bottom: 8px; }
 .heard b { display: block; font-size: 1rem; color: var(--ink); }
 .card .alarm { font-size: .8125rem; padding: 6px 10px; margin: 6px 0; font-weight: 600; }
-.latest { display: block; padding: 0; background: none; text-align: left; width: 100%; border-radius: 8px; }
-.latest > span:last-child { display: block; padding-top: 6px; }
-.latest b { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: .875rem; line-height: 1.3; overflow-wrap: anywhere; }
-.latest time { display: block; font-size: .875rem; font-weight: 600; }
-.latest small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
 .none { color: var(--soft); font-size: .875rem; padding: 16px 0; }
 
 .shot { display: block; position: relative; background: var(--well); overflow: hidden; border-radius: 6px; aspect-ratio: 2 / 1; }
@@ -69,6 +63,24 @@
 .shot em { display: none; position: absolute; inset: 0; place-content: center; text-align: center; padding: 4px; font-size: .75rem; line-height: 1.25; font-style: normal; font-weight: 500; color: var(--ink); }
 .shot img[data-state=gone] + em, .shot img[data-state=failed] + em { display: grid; }
 
+/* The short look: one phone screen, then it ends */
+.looks { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr)); gap: 8px; }
+.looks .card { padding: 8px 10px; display: block; }
+.looks h1 { display: inline; margin-right: 8px; }
+.looks .span { display: inline; font-size: .875rem; color: var(--soft); font-variant-numeric: tabular-nums; }
+.looks .none { padding: 4px 0; }
+/* Three across, or fewer when the words are big. */
+.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, max(5rem, (100% - 16px) / 3)), 1fr)); gap: 6px 8px; margin-top: 6px; }
+.tile { display: block; padding: 0; background: none; border-radius: 6px; text-align: left; font-weight: 400; min-width: 0; }
+.tile b { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; font-size: .8125rem; line-height: 1.2; margin-top: 3px; }
+.tile small { display: flex; flex-wrap: wrap; justify-content: space-between; line-height: 1.3; }
+.left { font-size: .8125rem; color: var(--soft); margin-top: 4px; }
+/* A short phone, or one with the browser's bars showing: one line of title, so that every child still fits. */
+@media (max-height: 700px) { .tile b { -webkit-line-clamp: 1; } }
+.end { padding: 8px 2px 0; font-size: .8125rem; color: var(--soft); }
+.end div { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
+.end button { color: var(--ink); font-size: 1rem; } .end .main { color: var(--on-main); }
+
 /* One day */
 .date { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 20px 0 14px; }
 .date h2 { font-size: 1.125rem; text-align: center; overflow-wrap: normal; flex: 1; }
@@ -166,10 +178,9 @@
 
 @media (min-width: 820px) {
   main { padding: 20px 24px 40px; }
-  .now, .days { grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr)); gap: 20px; }
+  .days { grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr)); gap: 20px; }
   .laptops { grid-template-columns: 1fr 1fr; } .laptops > h2 { grid-column: 1 / -1; }
   .date { justify-content: center; gap: 20px; } .date h2 { flex: 0 1 16rem; }
-  .latest { display: grid; grid-template-columns: 3fr 2fr; gap: 14px; align-items: start; } .latest > span:last-child { padding: 0; }
   .viewer footer { display: flex; gap: 20px; align-items: center; } .viewer footer div { flex: none; margin: 0; width: 260px; }
 }
 /* A phone on its side: the picture gets the height. */
--- a/parent/test/look.test.ts
+++ b/parent/test/look.test.ts
@@ -0,0 +1,76 @@
+import { expect, test } from 'vitest';
+import { DayView, type DayView as Day, type Minute, type ShownGap } from '@leftajar/contract';
+import { drawLook, lookAt, type Mark } from '../src/look.ts';
+import { gap, minutes, timeZone, today } from './household.ts';
+
+const laptop = (m: Minute[], gaps: ShownGap[] = [], deviceId = 'one') => ({ deviceId, name: 'One', minutes: m, gaps });
+const on = (localDate: string, ...laptops: Day['laptops']): Day => DayView.parse({ childName: 'Juniper', localDate, today, days: [today, '2026-12-21', '2026-12-20'], timeZone, keptDays: 7, laptops });
+const day = (...laptops: Day['laptops']): Day => on(today, ...laptops);
+const text = (days: Day[], mark: Mark | null = null): string => drawLook(lookAt(days, mark)!, 'j', today, timeZone).text;
+const names = (days: Day[], mark: Mark | null = null) => lookAt(days, mark)!.tiles.map(({ newest: { page }, ms }) => (page ? page.main.page.title : 'outside') + ' ' + ms / 60_000);
+/** The same minutes with a window we leave out in front of them: how a help site beside another window arrives. */
+const helpInFront = (m: Minute[]): Minute[] => m.map((one) => ({ ...one, windows: [{ pictured: false as const, source: { ...one.windows[0]!.source, windowId: 99, front: true } }, ...one.windows.map((w) => ({ ...w, source: { ...w.source, front: false } }))] }));
+
+const eight = () => [...minutes('10:00', 9, ['doc']), ...minutes('10:09', 1, ['volcano']), ...minutes('10:10', 2, ['volcano-half']), ...minutes('10:12', 8, ['film']), ...minutes('10:20', 7, ['game']),
+  ...minutes('10:27', 6, ['sums']), ...minutes('10:33', 5, ['doc-half']), ...minutes('10:38', 1, ['race'])];
+test('six tiles: the newest page, even if it was on for a minute, and the five on for longest. The rest are counted, not hidden', () => {
+  const d = day(laptop(eight()));
+  expect(names([d])).toEqual(['Rivers project - Google Docs 9', 'How to draw a guinea pig 8', 'Lava castle 7', 'Times tables practice 6', 'Volcano poster - Google Docs 5', 'Kart Cup 1']);
+  expect(text([d])).toContain('And 2 other pages, 3 min in all');
+  expect(text([d])).toContain('Today, 10:00 to 10:38');
+});
+test('a visit to a help site, a fault or a pause leaves no trace at all, alone or in front of another window', () => {
+  const m = [...minutes('10:00', 5, ['doc']), ...minutes('10:30', 5, ['film'])];
+  const plain = text([day(laptop(m))]);
+  for (const reason of ['not-pictured', 'not-in-use', 'failed', 'no-room', 'no-word'] as const) expect(text([day(laptop(m, [gap(reason, '10:05', 25), gap(reason, '10:35', 60)]))])).toBe(plain);
+  expect(text([day(laptop([...m, ...helpInFront(minutes('10:10', 9, ['game'])), ...helpInFront(minutes('10:40', 9, ['game']))]))])).toBe(plain);
+});
+test('an hour outside Chrome is as big as an hour of homework, and the page left behind it gets none of it', () => {
+  const behind = minutes('10:05', 30, ['game']).map((m) => ({ ...m, otherAppInFront: true }));
+  const d = day(laptop([...minutes('10:00', 5, ['doc']), ...behind, ...minutes('11:05', 2, ['film'])], [gap('other-app', '10:35', 30)]));
+  expect(names([d])).toEqual(['Rivers project - Google Docs 5', 'outside 60', 'How to draw a guinea pig 2']);
+  expect(text([d])).not.toContain('Lava castle');
+});
+test('an evening wholly outside Chrome is not "nothing"', () => { expect(names([day(laptop([], [gap('other-app', '10:00', 45)]))])).toEqual(['outside 45']); });
+const monday = (...m: Minute[][]): Day => on('2026-12-21', laptop(m.flat()));
+const evening = () => minutes('17:00', 4, ['doc'], '2026-12-21');
+test('looking at tea time does not lose the rest of the evening', () => {
+  const mark = lookAt([monday(evening())], null)!.mark;
+  const after = [monday(evening(), minutes('19:00', 6, ['game'], '2026-12-21')), day(laptop(minutes('08:00', 2, ['film'])))];
+  expect(names(after, mark)).toEqual(['Lava castle 6', 'How to draw a guinea pig 2']);
+  expect(text(after, mark)).toContain('New: Yesterday 19:00 to Today 08:01');
+});
+test('with nothing newer it says so', () => {
+  const d = [day(laptop(minutes('10:00', 5, ['doc'])))];
+  const mark = lookAt(d, null)!.mark;
+  expect(lookAt(d, mark)!.state).toBe('seen');
+  expect(text(d, mark)).toContain('Nothing new. Seen up to Today 10:04');
+});
+test('pictures that arrive late bring their whole day back, even a day older than the last look', () => {
+  const first = [monday(evening()), day(laptop(minutes('10:00', 5, ['doc'])))];
+  const mark = lookAt(first, lookAt([first[0]!], null)!.mark)!.mark;
+  const late = [monday(minutes('09:00', 3, ['race'], '2026-12-21'), evening()), first[1]!];
+  expect(names(late, mark)).toEqual(['Kart Cup 3', 'Rivers project - Google Docs 4']);
+});
+test('pictures passing their days off the start of the oldest day are not news', () => {
+  const mark = lookAt([monday(evening())], null)!.mark;
+  expect(lookAt([monday(evening().slice(2)), day(laptop([]))], mark)!.state).toBe('seen');
+});
+test('days from before the first look stay looked at', () => {
+  const mark = lookAt([day(laptop(minutes('10:00', 5, ['doc'])))], null)!.mark;
+  expect(lookAt([monday(evening()), day(laptop(minutes('10:00', 5, ['doc'])))], mark)!.state).toBe('seen');
+});
+test('two laptops are one child', () => {
+  const d = day(laptop(minutes('10:00', 3, ['doc'])), laptop(minutes('10:01', 4, ['doc']), [], 'two'));
+  expect(names([d])).toEqual(['Rivers project - Google Docs 7']);
+  expect(text([d])).toContain('data-where="j/two"');
+});
+test('nothing pictured is no look', () => {
+  expect(lookAt([day(laptop([], [gap('not-pictured', '10:00', 5)]))], null)).toBeNull();
+  expect(lookAt([], null)).toBeNull();
+});
+test('no long dashes and no verdicts', () => {
+  const words = text([day(laptop(eight()))]).replace(/<[^>]*>/g, ' ');
+  expect([...words].filter((c) => [0x2013, 0x2014].includes(c.codePointAt(0)!))).toEqual([]);
+  expect(words).not.toMatch(/homework|own interest|safe|flagged|risk/i);
+});
--- a/parent/test/pages.test.ts
+++ b/parent/test/pages.test.ts
@@ -118,7 +118,7 @@
   const version = (running: string, newestVersion: string | null): string | undefined => {
     const [child] = overview.children;
     const children = [{ ...child!, laptops: [{ ...child!.laptops[0]!, version: running }] }];
-    const { text } = drawHome({ overview: { ...overview, newestVersion, children }, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() });
+    const { text } = drawHome({ overview: { ...overview, newestVersion, children }, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set(), looks: new Map(), everything: true });
     return /<dt>Version<\/dt><dd>(.*?)<\/dd>/.exec(text)?.[1];
   };
   // True before a parent has promoted the version to this child as well: the page is told only the newest that anyone has.
@@ -164,7 +164,7 @@
   const { overview } = pretendHousehold(); // Juniper's laptop has 0.1.0 and Rowan's 0.0.9.
   const said = (newest: string, ...own: (string | null | undefined)[]) => {
     const children = overview.children.map((c, i) => ({ ...c, newestVersion: own[i] }));
-    const { text } = drawHome({ overview: { ...overview, newestVersion: newest, children }, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() });
+    const { text } = drawHome({ overview: { ...overview, newestVersion: newest, children }, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set(), looks: new Map(), everything: true });
     return [...text.matchAll(/<dt>Version<\/dt><dd>([^<]*)</g)].map((m) => m[1]);
   };
   const [upToDate, behind] = said('0.1.1', '0.1.0', '0.1.1');
--- a/parent/test/with-server.ts
+++ b/parent/test/with-server.ts
@@ -48,6 +48,7 @@
   await page.getByText('No laptop joined').waitFor();
   console.log('ok    signed in to the real server');
 
+  await page.getByRole('button', { name: 'Everything' }).click();
   await page.getByRole('button', { name: 'Join a laptop' }).click();
   const code = (await page.locator('.code').innerText()).replace('-', '');
   const anyone = { origin, fetch: (request: Request) => fetch(request) };
@@ -71,8 +72,10 @@
   await laptop('sendGaps', { gaps: [{ id: randomUUID(), from: at(6), to: at(12), reason: 'not-in-use' }] });
   await laptop('heartbeat', { sentAt: at(12), version: '0.1.0', waiting: 0, picturesFailing: false });
   await page.getByRole('button', { name: 'Done' }).click();
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Types of volcano').waitFor();
-  await page.getByText('Last heard from just now').first().waitFor();
+  await page.getByRole('region', { name: 'Juniper, in short' }).getByText('Page game').waitFor();
+  // The volcano page was only ever beside a help site that had the focus. The short look leaves that whole minute out.
+  assert.equal(await page.getByRole('region', { name: 'Juniper, in short' }).getByText('Types of volcano').count(), 0);
+  await page.getByRole('region', { name: 'Laptops' }).getByText('just now').first().waitFor();
   await page.getByText('Not pictured').first().waitFor();
   console.log('ok    joined a laptop with the code on the page, and its pictures arrived');
 
--- a/parent/test/browser.ts
+++ b/parent/test/browser.ts
@@ -15,7 +15,7 @@
 const phone = { width: 390, height: 844 };
 const desktop = { width: 1280, height: 900 };
 const small = { width: 320, height: 640 };
-type SetUp = { size?: typeof phone; dark?: boolean; bigText?: boolean; child?: boolean; signIn?: boolean; before?: (home: Pretend) => void; /** Console errors this job is meant to cause. */ expect?: RegExp };
+type SetUp = { size?: typeof phone; dark?: boolean; bigText?: boolean; child?: boolean; signIn?: boolean; short?: boolean; before?: (home: Pretend) => void; /** Console errors this job is meant to cause. */ expect?: RegExp };
 
 const browser = await chromium.launch();
 let failures = 0;
@@ -33,7 +33,7 @@
   try {
     await page.goto(origin + (setUp.child ? '/my-day' : '/'));
     if (setUp.bigText) await page.addStyleTag({ content: 'html { font-size: 32px !important }' });
-    if (!setUp.child && setUp.signIn !== false) await signIn(page);
+    if (!setUp.child && setUp.signIn !== false) await signIn(page, setUp.short);
     await work(page, home);
     assert.deepEqual(faults, []);
     console.log('ok    ' + name);
@@ -46,10 +46,15 @@
   close();
 }
 const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
-async function signIn(page: Page): Promise<void> {
+async function signIn(page: Page, short = false): Promise<void> {
   await page.getByLabel('Your name').fill('Alex');
   await page.getByLabel('Passphrase').fill('any words');
   await button(page, 'Sign in').click();
+  if (!short) await everything(page);
+}
+/** Opens all that lies below the short look. */
+async function everything(page: Page): Promise<void> {
+  await button(page, 'Everything').click();
   await page.getByRole('navigation', { name: 'Day' }).waitFor();
 }
 const day = (page: Page, child: string) => page.getByRole('region', { name: child, exact: true });
@@ -108,17 +113,62 @@
 });
 await check('both children on the first screen, then the whole day', {}, async (page) => {
   for (const child of ['Juniper', 'Rowan']) {
-    const box = await page.getByRole('region', { name: child + ' now' }).boundingBox();
+    const box = await page.getByRole('region', { name: child + ', in short' }).boundingBox();
     assert.ok(box && box.y + box.height < phone.height, child + ' is not on the first screen');
   }
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
-  await page.getByRole('region', { name: 'Rowan now' }).getByText('Last heard from 36 min ago').waitFor();
   await page.getByText('0.0.9, not the newest (0.1.0)').waitFor();
   await page.getByText('3 minutes of pictures').waitFor();
   await audit(page);
   await shot(page, 'home-phone');
   await shot(page, 'home-phone-full', true);
 });
+const fits = async (page: Page, where: string): Promise<void> => assert.deepEqual(await page.evaluate(() => [document.querySelector('.end')!.getBoundingClientRect().bottom <= innerHeight, document.documentElement.scrollHeight <= innerHeight + 32]), [true, true], where + ' has to scroll');
+const phones = { short: true, size: { width: 390, height: 664 } };
+/** A fuller afternoon than the usual pretend one: eight pages each. */
+const fuller = (home: Pretend): void => {
+  for (const [child, id] of [['juniper', 'juniper-laptop'], ['rowan', 'rowan-laptop']] as const) home.days[child]![today]!.find((l) => l.deviceId === id)!.minutes.push(
+    ...(['doc', 'volcano', 'volcano-half', 'doc-half', 'game', 'race', 'film', 'sums'] as const).flatMap((name, i) => minutes('17:' + String(i * 7).padStart(2, '0'), 7 - (i % 5), [name])));
+};
+await check('the short look: all of it on one phone screen, then it ends', { ...phones, before: fuller }, async (page, home) => {
+  await loaded(page);
+  assert.equal(await page.locator('.tile').count(), 12);
+  await page.getByText(/^And \d+ other pages?, .* in all$/).first().waitFor();
+  await fits(page, 'a fuller afternoon');
+  await audit(page);
+  await shot(page, 'look-phone');
+  assert.equal(home.calls.filter((c) => c.startsWith('picture')).length, 11); // "Outside Chrome" has no picture
+  assert.equal(home.calls.filter((c) => c === 'day').length, 2, 'more than today was read');
+  await page.locator('.tile').first().click();
+  await viewer(page).waitFor();
+  await page.keyboard.press('Escape');
+  await viewer(page).waitFor({ state: 'hidden' });
+  assert.equal(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.look !== undefined), true, 'focus did not come back');
+});
+await check('Seen is remembered on this phone, home is not told, and only newer pictures come after it', phones, async (page, home) => {
+  await button(page, 'Seen').click();
+  await page.getByText('Nothing new. Seen up to Today 16:41').waitFor();
+  home.days.juniper![today]![0]!.minutes.push(...minutes('16:42', 1, ['race']));
+  await page.reload();
+  const juniper = page.getByRole('region', { name: 'Juniper, in short' });
+  await juniper.getByText('New: Today, 16:42 to 16:42').waitFor();
+  assert.equal(await juniper.locator('.tile').count(), 1);
+  await page.getByRole('region', { name: 'Rowan, in short' }).getByText('Nothing new. Seen up to Today 15:45').waitFor();
+  assert.deepEqual([...new Set(home.calls)].filter((c) => !c.startsWith('picture')).sort(), ['day', 'overview', 'signIn'], 'home was told');
+  await everything(page);
+  await button(page, 'Sign out').click();
+  await page.getByLabel('Your name').waitFor();
+  assert.equal(await page.evaluate(() => localStorage.length), 0);
+});
+await check('a morning with nothing yet shows the last day before it, and says so', { ...phones, before: (home) => { for (const one of Object.values(home.days)) one[today] = one[today]!.map((l) => ({ ...l, minutes: [], gaps: [gap('no-word', '00:00', 420)] })); } }, async (page) => {
+  const rowan = page.getByRole('region', { name: 'Rowan, in short' });
+  await rowan.getByText('No pictures yet today').waitFor();
+  await rowan.getByText('Saturday 19 December, 09:00 to 09:19').waitFor();
+  await fits(page, 'a morning');
+  await shot(page, 'look-morning-phone');
+  await rowan.locator('.tile').click();
+  await viewer(page).getByText('Saturday 19 December').waitFor();
+});
+await check('the short look on a small phone, in the dark and with very big text', { short: true, dark: true, size: small, bigText: true, before: fuller }, async (page) => { await audit(page); await shot(page, 'look-big-text', true); });
 await check('home in the dark, and big', { dark: true, size: desktop }, async (page) => { await audit(page); await shot(page, 'home-desktop-dark', true); });
 await check('home on a desktop', { size: desktop }, async (page) => { await audit(page); await shot(page, 'home-desktop', true); });
 await check('a phone in the dark', { dark: true }, async (page) => { await audit(page); await shot(page, 'home-phone-dark'); });
@@ -376,7 +426,7 @@
   await button(page, 'Day before').click();
   await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
   await day(page, 'Rowan').getByText('No pictures on this day.').waitFor();
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
+  await page.getByRole('region', { name: 'Juniper, in short' }).getByText('Lava castle').waitFor();
   await audit(page);
   await button(page, 'Day before').click();
   await page.getByRole('heading', { name: 'Saturday 19 December' }).waitFor();
@@ -441,14 +491,14 @@
 await check('a minute later: new pictures, same place', {}, async (page, home) => {
   await page.clock.install();
   await page.reload();
-  await page.getByRole('navigation', { name: 'Day' }).waitFor();
+  await everything(page);
   await loaded(page);
   const film = day(page, 'Juniper').locator('.film').first();
   await film.evaluate((f) => { f.scrollLeft = 200; });
   const before = home.calls.filter((c) => c.startsWith('picture')).length;
   home.days.juniper![today]![0]!.minutes.push(...minutes('16:42', 1, ['race']));
   await page.clock.runFor(61_000);
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Kart Cup').waitFor();
+  await page.getByRole('region', { name: 'Juniper, in short' }).getByText('Kart Cup').waitFor();
   assert.equal(await film.evaluate((f) => f.scrollLeft), 200);
   await loaded(page);
   const fetched = home.calls.filter((c) => c.startsWith('picture')).length - before;
@@ -458,6 +508,7 @@
   await check('a minute later: an opened panel stays open: ' + (child ? 'child' : 'parent'), { child }, async (page, home) => {
     await page.clock.install();
     await page.reload();
+    if (!child) await everything(page);
     const panel = page.locator('details', { hasText: 'What the gaps mean' });
     const open = (): Promise<boolean> => panel.evaluate((d) => (d as HTMLDetailsElement).open);
     const aMinuteLater = async (time: string): Promise<void> => {
@@ -477,6 +528,7 @@
 await check('a minute later: a site button goes on to the next place', {}, async (page, home) => {
   await page.clock.install();
   await page.reload();
+  await everything(page);
   const strip = day(page, 'Juniper').locator('.strip').nth(1);
   const at = (): Promise<number> => strip.locator('.film').evaluate((f) => f.scrollLeft);
   const docs = strip.getByRole('button', { name: 'Find docs.google.com in this strip' });
@@ -495,6 +547,7 @@
   await check('a minute later: an open picture stays as it was: ' + (child ? 'child' : 'parent'), { child }, async (page, home) => {
     await page.clock.install();
     await page.reload();
+    if (!child) await everything(page);
     await button(page, /^16:12, /).click();
     await viewer(page).getByRole('button', { name: 'Volcano poster - Google Docs' }).last().click();
     await loaded(page);
@@ -517,7 +570,7 @@
   home.down = true;
   await button(page, 'Day before').click();
   await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
+  await page.getByRole('region', { name: 'Juniper, in short' }).getByText('Lava castle').waitFor();
   await page.evaluate(() => { scrollTo(0, 0); });
   await audit(page);
   await shot(page, 'out-of-reach-phone');
@@ -533,7 +586,6 @@
   // Three hours pass on the phone's clock and none on performance.now(), as on a phone asleep.
   await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 3 * 3_600_000; document.dispatchEvent(new Event('visibilitychange')); });
   assert.equal(await page.getByText('just now').count(), 0);
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from at 16:42').waitFor();
   await page.getByText('Checking. This is how things were at 16:42.').waitFor();
   await audit(page);
   await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor({ timeout: 25_000 });
@@ -551,7 +603,7 @@
 await check('home never answers an open page, then does', { expect: tooLong }, async (page, home) => {
   await page.clock.install();
   await page.reload();
-  await page.getByRole('navigation', { name: 'Day' }).waitFor();
+  await everything(page);
   await loaded(page);
   const film = day(page, 'Juniper').locator('.film').first();
   await film.evaluate((f) => { f.scrollLeft = 200; });
@@ -559,11 +611,11 @@
   await page.clock.runFor(60_000 + 21_000); // the next refresh, and its limit
   await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
   await page.clock.runFor(180_000);
-  await page.getByRole('region', { name: 'Juniper now' }).getByText(/Last heard from [45] min ago/).waitFor();
+  await page.getByRole('region', { name: 'Laptops' }).getByText(/^[45] min ago$/).first().waitFor();
   mend();
   await page.clock.runFor(40_000); // just past the next refresh. Any further and its limit runs out before a real answer can come
   await page.getByText(/Cannot reach home/).waitFor({ state: 'hidden' });
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
+  await page.getByRole('region', { name: 'Laptops' }).getByText('just now').first().waitFor();
   assert.equal(await film.evaluate((f) => f.scrollLeft), 200, 'the strip lost its place');
 });
 await check('home never answers from the start, nor a sign in', { signIn: false, before: (home) => { hang(home); }, expect: tooLong }, async (page, home) => {
@@ -594,16 +646,16 @@
   assert.equal(waiting(), 6, 'a browser opens six connections, and pictures should have all of them');
   mend();
   await page.clock.runFor(62_000); // a picture's own limit, and the next refresh
-  await page.getByRole('region', { name: 'Juniper now' }).locator('img[data-state=shown]').waitFor();
+  await page.getByRole('region', { name: 'Juniper, in short' }).locator('img[data-state=shown]').first().waitFor();
   assert.equal(await page.getByText(/Cannot reach home/).count(), 0);
 });
 await check('the card says what is wrong, above the picture', { before: (home) => {
   home.overview.children[0]!.laptops[0]!.waiting = 212;
   home.overview.children[1]!.laptops[0]!.picturesFailing = true;
 } }, async (page) => {
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('212 minutes of pictures still to arrive').waitFor();
-  const rowan = page.getByRole('region', { name: 'Rowan now' });
-  const [alarm, shown] = [await rowan.getByText('Pictures are not working').boundingBox(), await rowan.locator('.shot').boundingBox()];
+  await page.getByRole('region', { name: 'Juniper, in short' }).getByText('212 minutes of pictures still to arrive').waitFor();
+  const rowan = page.getByRole('region', { name: 'Rowan, in short' });
+  const [alarm, shown] = [await rowan.getByText('Pictures are not working').boundingBox(), await rowan.locator('.shot').first().boundingBox()];
   assert.ok(alarm!.y < shown!.y, 'the fault is under the picture');
   await audit(page);
 });
@@ -612,14 +664,15 @@
   juniper!.laptops.push({ ...juniper!.laptops[0]!, deviceId: 'old', name: 'Old laptop', picturesFailing: true, lastHeardAt: '2026-12-15T16:00:00Z' });
   rowan!.laptops[0]!.lastHeardAt = '2026-12-19T20:15:00Z';
 } }, async (page) => {
-  await page.getByRole('region', { name: 'Rowan now' }).getByText('If the laptop has been used at home since, something is wrong.').waitFor();
-  assert.equal(await page.getByRole('region', { name: 'Juniper now' }).locator('.alarm').count(), 0);
+  await page.getByRole('region', { name: 'Rowan, in short' }).getByText('If the laptop has been used at home since, something is wrong.').waitFor();
+  assert.equal(await page.getByRole('region', { name: 'Juniper, in short' }).locator('.alarm').count(), 0);
   await page.getByText('Pictures have not worked for at least ten minutes.').waitFor(); // still told under Laptops
   await audit(page);
 });
 await check('awake with no new picture gets no remark: a help site looks the same', { before: (home) => { home.overview.children[1]!.laptops[0]!.lastHeardAt = now; } }, async (page) => {
-  const card = await page.getByRole('region', { name: 'Rowan now' }).innerText();
-  assert.deepEqual(card.split('\n').map((l) => l.trim()).filter(Boolean), ['Rowan', 'Last heard from', 'just now', 'Taken 15:45', 'Kart Cup', 'streamgames.example']);
+  const card = await page.getByRole('region', { name: 'Rowan, in short' }).innerText();
+  assert.match(card, /Today, 10:00 to 15:45/);
+  assert.doesNotMatch(card, /just now|heard|ago/);
 });
 /** The server answers for one child's day, and not for the other's. */
 const dayFails = (page: Page, childId: string, status = 500): Promise<unknown> => page.route('**/api/day', (route) =>
@@ -633,15 +686,16 @@
 await check('a day not read yet is not a day with no pictures', already, async (page) => {
   await page.route('**/api/day', () => undefined); // taken, and never answered
   await reload(page);
-  await page.getByRole('region', { name: 'Rowan now' }).waitFor();
+  await page.getByRole('region', { name: 'Rowan, in short' }).waitFor();
   assert.equal(await page.getByText('No pictures yet today').count(), 0, 'says there are none');
   assert.equal(await page.getByText('Pictures not loaded yet').count(), 2);
 });
 await check("one child's day cannot be read: says so, and shows the other's", { ...already, expect: /status of 500|ApiError: No/ }, async (page) => {
   await dayFails(page, 'juniper');
   await reload(page);
-  const [juniper, rowan] = [page.getByRole('region', { name: 'Juniper now' }), page.getByRole('region', { name: 'Rowan now' })];
+  const [juniper, rowan] = [page.getByRole('region', { name: 'Juniper, in short' }), page.getByRole('region', { name: 'Rowan, in short' })];
   await rowan.getByText('Kart Cup').waitFor();
+  await everything(page);
   await day(page, 'Rowan').locator('.strip').first().waitFor();
   await juniper.getByText('Pictures could not be read.').waitFor();
   await day(page, 'Juniper').getByText('Pictures not loaded yet').waitFor();
@@ -659,14 +713,14 @@
 await check('a day that fails later keeps what was there, but never under another date', { expect: /status of 500|ApiError: No/ }, async (page, home) => {
   await page.clock.install();
   await page.reload();
-  await page.getByRole('navigation', { name: 'Day' }).waitFor();
+  await everything(page);
   const film = day(page, 'Juniper').locator('.film').first();
   await film.evaluate((f) => { f.scrollLeft = 200; });
   await dayFails(page, 'juniper');
   home.days.rowan![today]![0]!.minutes.push(...minutes('16:41', 1, ['sums']));
   await page.clock.runFor(61_000);
-  const juniper = page.getByRole('region', { name: 'Juniper now' });
-  await page.getByRole('region', { name: 'Rowan now' }).getByText('Times tables practice').waitFor();
+  const juniper = page.getByRole('region', { name: 'Juniper, in short' });
+  await page.getByRole('region', { name: 'Rowan, in short' }).getByText('Times tables practice').waitFor();
   await juniper.getByText('Pictures could not be read. These may be old.').waitFor();
   await juniper.getByText('Lava castle').waitFor();
   assert.equal(await film.evaluate((f) => f.scrollLeft), 200, 'the strip lost its place');
@@ -693,8 +747,8 @@
   before: (home) => { home.overview.serverTime = '2026-12-22T21:00:20Z'; for (const child of home.overview.children) child.laptops[0]!.lastHeardAt = '2026-12-22T21:00:01Z'; },
   expect: /502/,
 }, async (page, home) => {
-  const juniper = page.getByRole('region', { name: 'Juniper now' });
-  await juniper.getByText('just now').waitFor();
+  const juniper = page.getByRole('region', { name: 'Juniper, in short' });
+  await page.getByRole('region', { name: 'Laptops' }).getByText('just now').first().waitFor();
   await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
   await button(page, /^16:41, Lava castle/).click(); // left open for the night
   await viewer(page).getByText('Today').waitFor();
@@ -711,9 +765,9 @@
   await viewer(page).getByText('Yesterday').waitFor();
   await button(page, 'Close').click();
   await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
-  await juniper.getByText('Last heard from Yesterday at 21:00').waitFor();
-  await juniper.getByText('16:41 (Yesterday)').waitFor();
-  await page.getByRole('button', { name: "Juniper's latest picture, 16:41 (Yesterday)" }).waitFor();
+  await page.getByRole('region', { name: 'Laptops' }).getByText('Yesterday at 21:00').first().waitFor();
+  await juniper.getByText(/^Yesterday, .* to 16:41$/).waitFor();
+  await juniper.getByRole('button', { name: /last at Yesterday 16:41$/ }).waitFor();
   assert.deepEqual((await page.locator('body').innerText()).match(/.*(\btoday\b|just now).*/gi), null);
   await page.evaluate(() => { scrollTo(0, 0); });
   await audit(page);
@@ -778,7 +832,8 @@
     const days = child ? '**/api/myDay' : '**/api/day';
     await page.route(days, (route) => route.fulfill({ status: 502 }));
     await page.reload();
-    await page.getByRole('alert').waitFor();
+    await page.getByRole('alert').first().waitFor();
+    if (!child) await button(page, 'Everything').click();
     const under = page.locator(child ? '.told a' : '.laptops button').first();
     await under.focus();
     const it = await under.elementHandle();
--- a/parent/test/probe.ts
+++ b/parent/test/probe.ts
@@ -0,0 +1,35 @@
+// node parent/test/probe.ts <shots dir>: what one opening of the first screen costs, and how tall it is.
+import { mkdirSync } from 'node:fs';
+import { chromium } from 'playwright';
+import { buildPages } from '../scripts/build.ts';
+import { minutes, pretendHousehold, today, type Pretend } from './household.ts';
+import { serve } from './serve.ts';
+const out = process.argv[2]!; mkdirSync(out, { recursive: true });
+const fuller = (home: Pretend): void => {
+  for (const child of ['juniper', 'rowan']) home.days[child]![today]![0]!.minutes.push(
+    ...(['doc', 'volcano', 'volcano-half', 'doc-half', 'game', 'race', 'film', 'sums'] as const).flatMap((name, i) => minutes('17:' + String(i * 7).padStart(2, '0'), 7 - (i % 5), [name])));
+};
+const pages = await buildPages();
+console.log('page bytes', pages[0]!.body.length);
+const browser = await chromium.launch();
+for (const busy of [false, true]) for (const [w, h] of [[390, 664], [390, 844], [320, 640]] as const) {
+  const home = pretendHousehold(); if (busy) fuller(home);
+  const { origin, close } = await serve(pages, home.fetch);
+  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce', locale: 'en-GB' });
+  const page = await context.newPage();
+  await page.goto(origin + '/');
+  await page.getByLabel('Your name').fill('Alex'); await page.getByLabel('Passphrase').fill('any words');
+  let bytes = 0; const asked: Record<string, number> = {};
+  page.on('response', async (r) => { const p = new URL(r.url()).pathname; if (!p.startsWith('/api/')) return; const b = (await r.body().catch(() => Buffer.alloc(0))).length; bytes += b; const k = /picture/.test(p) ? 'picture ' + (/small/.test(r.url()) ? 'small' : 'full') : p.slice(5); asked[k] = (asked[k] ?? 0) + 1; });
+  await page.getByRole('button', { name: 'Sign in' }).click();
+  await page.locator('[data-picture]').first().waitFor({ state: 'attached' });
+  await page.waitForTimeout(1500);
+  const m = await page.evaluate(() => ({ tall: document.documentElement.scrollHeight,
+    end: Math.round(document.querySelector('.end')?.getBoundingClientRect().bottom ?? 0),
+    pages: new Set([...document.querySelectorAll('[data-picture]')].filter((i) => { const r = i.getBoundingClientRect(); const f = i.closest('.film')?.getBoundingClientRect() ?? { left: 0, right: innerWidth }; return r.top < innerHeight && r.bottom <= innerHeight && r.right <= f.right && r.left >= f.left; })
+      .map((i) => i.closest('section.card, section.day')!.getAttribute('aria-label') + '/' + (i.closest('.group') ?? i.closest('button')!).querySelector('b')?.textContent).map((key) => key.replace(/^(\w+)[^/]*/, '$1'))).size }));
+  console.log(busy ? 'fuller' : 'usual', w + 'x' + h, JSON.stringify({ ...m, bytes, asked }));
+  await page.screenshot({ path: `${out}/${busy ? 'fuller' : 'usual'}-${w}x${h}.png` });
+  await context.close(); close();
+}
+await browser.close();
--- a/parent/test/size.ts
+++ b/parent/test/size.ts
@@ -0,0 +1,12 @@
+// node parent/test/size.ts: how much a day weighs, and how long the short look takes over seven full ones.
+import { DayView } from '@leftajar/contract';
+import { drawLook, lookAt } from '../src/look.ts';
+import { minutes, timeZone } from './household.ts';
+const names = ['doc', 'volcano', 'game', 'race', 'film', 'sums'] as const;
+const days = [16, 17, 18, 19, 20, 21, 22].map((d) => { const date = '2026-12-' + d; return DayView.parse({ childName: 'Juniper', localDate: date, today: '2026-12-22', days: [], timeZone, keptDays: 7,
+  laptops: [{ deviceId: 'one', name: 'One', gaps: [], minutes: Array.from({ length: 36 }, (_, i) => minutes(String(10 + Math.floor(i / 6)).padStart(2, '0') + ':' + String((i % 6) * 10).padStart(2, '0'), 10, [names[i % 6]!], date)).flat() }] }); });
+const bytes = JSON.stringify(days[0]).length;
+const mark = lookAt(days.slice(0, 1), null)!.mark;
+const t = performance.now();
+for (let i = 0; i < 20; i++) drawLook(lookAt(days, mark)!, 'j', '2026-12-22', timeZone);
+console.log('one day of', days[0]!.laptops[0]!.minutes.length, 'minutes, one window each:', bytes, 'bytes. lookAt and draw over seven such days:', ((performance.now() - t) / 20).toFixed(1), 'ms on a desktop computer');
```
