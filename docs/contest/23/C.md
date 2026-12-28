# Seeing problems before the parents do

23 December 2026. Built and run on a copy of `leftajar/` (the joined 0.1). **Nothing was tried on a real Chromebook, a home server or a watcher account.**
**PROVEN**: run or read in our code. **DOCUMENTED**: outside source. **GUESS**: not checked.

## Answer

The product already knows a lot and tells nobody unless they look. Add five small things, none of which watches the child any more closely:

| # | Add | Why | Size |
|---|---|---|---|
| 1 | Take the queued patch T23.1 (lost or stuck). Not my work | The server counts for itself | It no longer applies cleanly to the joined code: one hunk by hand. PROVEN. It is included in section 8 |
| 2 | A second red rule: 20 of the latest 60 countable minutes lost | T23.1 stays green when every other picture is lost. PROVEN | about 30 lines |
| 3 | The child's sign says what the parents' page says | Today a server-found fault is red for parents and "Pictures are on" for the child | about 10 lines |
| 4 | Home checks itself every 5 minutes; a message only if a fault stands unseen for a day, or unmended for three | A red line that nobody opens warns nobody | 75 lines and a 28 line script |
| 5 | The machine at home pings a quiet laptop (only after one real test) | The one case no plan of ours can tell apart: shut lid, or Leftajar dead | in the same script |

## 1. Behaviour, exactly

### What goes red on the parent page, and "!" on the child's sign

| Rule | Red when | Green again |
|---|---|---|
| Laptop says so (already built) | 10 failed in a row, 30 blind minutes, or storage broken | Next good picture |
| Lost (T23.1) | 10 minutes of "failed" or "no room" since the last good picture | Next good picture |
| Stuck (T23.1) | 10 or more waiting on two calls, none received for 10 minutes | Pictures move |
| **Lossy (new)** | Of the latest 60 minutes that were pictured, failed or had no room, 20 or more were lost, within the days pictures are kept. Off while 10 or more are waiting | About 40 good minutes, or the gaps age out. A shut lid does not clear it (tested) |

**Never counted, by any rule: "not pictured", "not in use", "other app", silence.** So a help page, a password box, an Android game, a film or a shut lid changes nothing. Three hours of those stays green (tested).

How often Lossy fires by chance, if losses were random (my own simulation, 4,000 made-up 3 hour days at each rate):

| Minutes lost at random | 10% | 15% | 20% | 25% | 33% |
|---|---|---|---|---|---|
| Days that go red | 0% | 0.5% | 10% | 51% | 98% |

So it means "about a quarter or worse". Our real loss rate is unknown (GUESS): read it for a week on the pretend child before any message is switched on.

### When a message is sent

Home writes one small file every 5 minutes: `look yes|no`, and for each laptop an opaque id and when it last spoke. No names, sites or pictures.

| Condition | `look` |
|---|---|
| Red, or an update not taken after 360 heartbeats (about 6 hours awake), for **24 hours with no parent page opened** | yes |
| Seen within those 24 hours, still wrong at **72 hours** | yes |
| Parent opens the page during the first 24 hours | no, until 72 hours |
| Once yes | stays yes until the fault ends. Looking does not send a false "all well" (tested) |

The file is **not** written if the database fails SQLite's quick check, or the newest picture from any laptop will not open and decrypt. An old file is itself the alarm.

The script (section 6) sends two free checks at Healthchecks:

| Check | Settings | Means |
|---|---|---|
| "Leftajar: home" | period 1 hour, grace 12 hours | Server, disk, database, key or machine |
| "Leftajar: open the page. Nothing red? See gone quiet in INSTALL" | period 1 day, grace 3 days | Something has waited for a parent |

The long second grace stops a home fault that is mended within three days sending two emails. This extends the watcher already designed in `future/reliability-week/research.md` section 5; the two checks on certificate and clock there should stay.

Healthchecks makes a notification only when a check **changes** state: repeated `/fail` calls while down send nothing more (DOCUMENTED, [source](https://raw.githubusercontent.com/healthchecks/healthchecks/master/hc/api/models.py), read 23 December 2026). So each episode is one "down" and one "up" to each parent.

### The quiet laptop

The page today says "If the laptop has been used at home since, something is wrong", and INSTALL.md asks a parent to work it out at the laptop. Both leave a family asking the child about it.

The machine at home can answer part of it. Give each laptop a fixed address on the router. If a laptop has said nothing for 10 minutes but **answers a ping on 12 runs running (one hour)**, raise `look`. It stands until the laptop speaks again.

- ChromeOS accepts ping: its firewall drops incoming traffic but has a rule to accept ICMP (DOCUMENTED, [iptables.conf](https://chromium.googlesource.com/chromiumos/overlays/chromiumos-overlay/+/master/chromeos-base/chromeos-firewall-init/files/iptables.conf), read 23 December 2026; I have not checked that this file is what today's release ships).
- **Whether a sleeping Chromebook stays silent is unknown (GUESS).** I use ping and not ARP because Wi-Fi chips can answer ARP while the machine sleeps ([general description](https://patents.google.com/patent/US9686818B2/en), seen as a search summary only).
- **Gate:** shut the lid for two hours, ping each minute. Then leave it open and signed out for two hours. Any run of replies an hour long while asleep: do not build this half. Delete the loop; the rest stands alone.
- It learns "this laptop is on, at home". Nothing else.
- Tell the child, in these words: "If your laptop is on at home and Leftajar has stopped, the grown-ups get a message so they can mend it. It learns only that the laptop is on."

## 2. Why this is the kind way

- No alarm can be set off by asking for help, or by anything a child looks at.
- Every red line about a laptop also puts "!" on that child's sign within a minute of its next call home, with "It is not your fault".
- No message ever names a child, a laptop or a site.
- Silence alone is never red and never sends anything.
- A parent who looks each evening gets no email about a fault that clears within three days.
- It takes nothing away and blocks nothing.

The existing words already fit: "Leftajar has a problem. Pictures may still be taken. It is not your fault. You can tell a grown-up." One sentence is worth adding to the parents' red text (from `tune/23.md`, not in my patch): "Open an ordinary page and wait five minutes. If this is still here, the fault may be at home."

## 3. Proof

Run on a clone, 23 December 2026.

| Check | Result |
|---|---|
| Joined code plus T23.1 alone: two hours with every other minute lost | **Stays green** (`expected false to be true`). PROVEN |
| Same, with section 8 | Red; one in ten lost stays green; 50 good minutes clear it |
| `server/test/access`, `health`, `lost-or-stuck`, all of `extension` and `parent` | 20 files, 219 tests passed |
| Type check | no errors |
| Whole `server` folder, on the final code | 21 files, 114 tests passed |
| The script, with a pretend `curl`, `ping` and clock | 5 of 5 cases |
| Lossy query over 10,080 minutes and 2,000 gaps | 0.03 ms on a desktop computer |
| Section 8 on a fresh clone of `leftajar/` | applies (dry run) |

**Before a real child, each alarm must be seen to go off once** (all GUESS until then):

| Do | Expect |
|---|---|
| On the pretend child, turn screenshots off by policy | Red and "!" within 13 minutes. Email at 24 hours if nobody opens the page |
| Same, and open the page at hour 1 | No email until hour 72 |
| Stop the server for 13 hours | One "home" email, then one "up" |
| Spoil one stored picture on a throwaway server | "Home" email; server log says a picture cannot be opened |
| Remove the extension from the pretend laptop, leave it on | Email after an hour (only if the ping gate passed) |
| Shut the lid for a weekend | Nothing |
| One week of normal use | Count lost minutes over all countable ones. Well under 15%, or do not switch the second check on |

## 4. Cost

- Money: none, on Healthchecks' free plan (as recorded in `reliability-week/research.md`; not re-opened).
- Laptops: no new permission, no new traffic, no new work. One optional field in the heartbeat reply. An older laptop ignores unknown fields (the reply is a plain `z.object`, which strips them: DOCUMENTED zod behaviour, not run here).
- Server: three new columns, one more table read or two per heartbeat, one file every 5 minutes, one picture per laptop decrypted each time.
- People: two Healthchecks checks, one fixed address per laptop, one hour of tests.
- A parent must agree to the watcher account. It learns the home's internet address, when home is up, and that "something wants a look".

## 5. What it gives up, and where it can be wrong

- **A rollback of the server stops working across this change:** an older server refuses a newer database (`db.ts`). PROVEN by reading. It already has this rule; this adds one more step.
- **One fault left standing hides the next** from email, because the check is already down. The page still shows it. An old laptop nobody uses that is stuck red must be cut off.
- **A dead extension away from home** is found only when the laptop comes back.
- **Ping false alarms:** another account or guest mode in use for an hour on a child's laptop (true that nothing is pictured, but not a fault); a laptop whose address was given to another device (use a reservation).
- **An update not taken** shows only as "not the newest" under Laptops, not in red.
- **Split view with the front half failing but the other pictured** counts as a good minute on the server. Only the laptop's own 10 in a row sees it.
- **Black or wrong pictures count as good.** I would not detect them: protected video is likely to be black (GUESS), so it would fire on films. The weekly look finds real ones.
- **Never built:** an alarm for long "not pictured", for silence, for an awake laptop with no new picture as seen by the server, a green tick, graphs, or an email at the moment a line goes red.
- A parent page left open on a screen counts as "seen". The 72 hour rule is the backstop.

## 6. The script

`/usr/local/sbin/leftajar-watch`, on the machine that holds the data, every 5 minutes by a systemd timer (units as in `reliability-week/research.md`, with `OnCalendar=*:0/5`). Settings, mode 600, in `/etc/leftajar-watch.env`: `HOST`, `PING`, `LOOK`, `HEALTH=/var/lib/leftajar/data/health`, `STATE=/var/lib/leftajar-watch`, `LAPTOPS="deviceId=address deviceId=address"`.

```sh
#!/bin/sh
# Runs every five minutes on the machine that holds Leftajar. Tells the outside watcher two things, or says nothing:
#   PING: home is well. Silence is the alarm.
#   LOOK: whether somebody should open the parent page.
. "${CONF:-/etc/leftajar-watch.env}"   # HOST PING LOOK HEALTH STATE, and LAPTOPS="deviceId=address deviceId=address"
now=$(date +%s)
curl -fsS -m 20 "https://$HOST/health" >/dev/null || exit 0
test -n "$(find "$HEALTH" -mmin -15 2>/dev/null)" || exit 0
curl -fsS -m 20 -o /dev/null "$PING"

look=$(awk '$1 == "look" { print $2 }' "$HEALTH")
mkdir -p "$STATE"
for pair in $LAPTOPS; do
  id=${pair%%=*}
  address=${pair#*=}
  heard=$(awk -v id="$id" '$1 == "laptop" && $2 == id { print $3 }' "$HEALTH")
  [ -n "$heard" ] || continue
  runs=0; quiet=0
  [ -f "$STATE/$id" ] && read -r runs quiet < "$STATE/$id"
  # Once a laptop has been found on and quiet, that stands until it speaks again, asleep or not.
  [ "$heard" -gt "$quiet" ] && quiet=0
  if [ $((now - heard)) -gt 600 ] && ping -c 3 -W 2 "$address" >/dev/null 2>&1; then runs=$((runs + 1)); else runs=0; fi
  [ "$runs" -ge 12 ] && [ "$quiet" -eq 0 ] && quiet=$now
  echo "$runs $quiet" > "$STATE/$id"
  [ "$quiet" -gt 0 ] && look=yes
done

if [ "$look" = yes ]; then curl -fsS -m 20 -o /dev/null "$LOOK/fail"; else curl -fsS -m 20 -o /dev/null "$LOOK"; fi
```

Its test (run as `sh watch-test.sh SCRATCH_DIR leftajar-watch.sh`):

```sh
#!/bin/sh
# The watcher with a pretend curl, ping and clock. No network.
set -eu
T=$(mktemp -d "$1/watch.XXXXXX"); mkdir -p "$T/bin" "$T/state"
cat > "$T/bin/curl" <<'E'
#!/bin/sh
for a; do u=$a; done; echo "$u" >> "$T/calls"
E
cat > "$T/bin/ping" <<'E'
#!/bin/sh
test -f "$T/awake"
E
cat > "$T/bin/date" <<'E'
#!/bin/sh
cat "$T/now"
E
chmod +x "$T/bin/"*
printf 'HOST=h PING=ping LOOK=look HEALTH=%s/health STATE=%s/state LAPTOPS="abc=10.0.0.5"\n' "$T" "$T" > "$T/conf"
export T CONF="$T/conf" PATH="$T/bin:$PATH"
heard=1000000
health() { printf 'look no\nlaptop abc %s\n' "$1" > "$T/health"; }
run() { echo "$1" > "$T/now"; : > "$T/calls"; sh "$2"; tail -1 "$T/calls"; }
W=$2; health $heard
expect() { got=$(run "$1" "$W"); [ "$got" = "$2" ] || { echo "FAIL $3: got $got, wanted $2"; exit 1; }; echo "ok   $3"; }
expect $((heard + 3000)) look "asleep for 50 minutes: nothing"
touch "$T/awake"
i=1; while [ $i -le 11 ]; do run $((heard + 3000 + i * 300)) "$W" >/dev/null; i=$((i + 1)); done
rm "$T/awake"; expect $((heard + 6600)) look "on for 11 runs, then off: nothing"
touch "$T/awake"
i=1; while [ $i -le 11 ]; do run $((heard + 7000 + i * 300)) "$W" >/dev/null; i=$((i + 1)); done
expect $((heard + 10600)) look/fail "on and quiet for 12 runs: look"
rm "$T/awake"; expect $((heard + 40000)) look/fail "then asleep: still look, no second notice"
health $((heard + 50000)); expect $((heard + 50100)) look "it spoke: cleared"
rm -rf "$T"
```

## 7. Order

1. Rows 1 to 3 of the answer, with the next server and extension (0.1). No parent decision needed.
2. Row 4 once a parent agrees to the watcher.
3. Row 5 only after the lid test. Then drop the "used at home since" line from the card.

Questions for a parent: may we open the watcher account? Is "told at 24 hours if no parent has looked" right, or would you rather never have email about laptops (the earlier default was page only; this sends nothing to a parent who looks)?

## 8. Patch

Against `leftajar/` as read on 23 December (`patch -p1`). It includes T23.1's change to `laptops.ts` (`stuck` and `losing`); T23.1's own test file comes from `swarm/patches/late-T23_1.patch`.

````diff
--- a/contract/src/laptop.ts
+++ b/contract/src/laptop.ts
@@ -146,5 +146,7 @@
   keptDays: Count,
   /** The household's, so that the child's page has the right times when the server cannot be reached. */
   timeZone: ShortText.optional(),
+  /** Home shows parents a red line for this laptop, so the child's sign says so too. Never send this back as picturesFailing. */
+  homeHasTrouble: z.boolean().optional(),
 });
 export type HeartbeatReply = z.infer<typeof HeartbeatReply>;
--- a/server/src/db.ts
+++ b/server/src/db.ts
@@ -39,6 +39,10 @@
 `, `
   ALTER TABLE laptops ADD COLUMN chrome TEXT;
   ALTER TABLE laptops ADD COLUMN chrome_since INTEGER;
+`, `
+  ALTER TABLE laptops ADD COLUMN trouble_since INTEGER;
+  ALTER TABLE laptops ADD COLUMN trouble_seen INTEGER NOT NULL DEFAULT 0;
+  ALTER TABLE laptops ADD COLUMN behind_beats INTEGER NOT NULL DEFAULT 0;
 `];
 
 export function openDatabase(path: string): Db {
--- a/server/src/laptops.ts
+++ b/server/src/laptops.ts
@@ -1,5 +1,5 @@
 import { ApiError, type Input, type Laptop, type LaptopView, type Output } from '@leftajar/contract';
-import { iso, minuteMs, record, type Core, type Who } from './core.ts';
+import { iso, keptSince, minuteMs, record, type Core, type Who } from './core.ts';
 import { all, get, run, transaction } from './db.ts';
 import { hash, newCode, newToken } from './secrets.ts';
 
@@ -71,9 +71,70 @@
   return row && core.household.children.some((c) => c.childId === row.child_id) ? { kind: 'laptop', deviceId: row.id, childId: row.child_id } : null;
 }
 
+/** The laptop waits the same ten minutes before it says that pictures are failing. */
+const troubleMs = 10 * minuteMs;
+const manyWaiting = 10;
+
+/**
+ * Many waiting on two calls running, and none has got in for ten minutes: we hear the laptop but its pictures do not arrive.
+ * Twice, because a laptop just home from a day out has many waiting too, and sends them straight after this call.
+ */
+function stuck(core: Core, laptop: Laptop, waiting: number): boolean {
+  const before = get<LaptopRow>(core.db, 'SELECT * FROM laptops WHERE id = ?', laptop.deviceId)!;
+  if (waiting < manyWaiting || before.waiting < manyWaiting) return false;
+  const since = core.now() - (before.last_heard_at ?? 0);
+  // After a break we cannot tell yet, so what we last said stands for one more call.
+  // So does a second call straight after: a laptop just woken calls, takes a picture and calls again before it sends any.
+  if (since < 45_000 || since > 2.5 * minuteMs) return before.pictures_failing === 1;
+  const { at } = get<{ at: number | null }>(core.db, 'SELECT MAX(received_at) AS at FROM minutes WHERE laptop_id = ?', laptop.deviceId)!;
+  return core.now() - (at ?? before.paired_at) >= troubleMs;
+}
+
+/**
+ * Ten minutes lost since the last good picture, whatever the laptop believes. With many waiting, better news may be on its way.
+ * NEVER count 'not-pictured' or 'not-in-use': that would tell on a child who had asked for help.
+ */
+function losing(core: Core, { id, child_id, last_picture_at, waiting }: LaptopRow): boolean {
+  if (waiting >= manyWaiting) return false;
+  const since = last_picture_at ?? 0;
+  return get<{ ms: number }>(core.db, `SELECT COALESCE(SUM(to_at - from_at), 0) AS ms FROM gaps
+    WHERE child_id = ? AND to_at > ? AND from_at > ? AND laptop_id = ? AND reason IN ('failed', 'no-room')`, child_id, since, since, id)!.ms >= troubleMs;
+}
+
+/** Enough lost minutes among the latest, good ones in between or not. */
+const lastMinutes = 60;
+const tooManyLost = 20;
+
+/**
+ * Of the latest hour of minutes that should have had a picture, a third or more did not. This finds what the ten minute
+ * rules cannot: every other picture lost, for hours. NEVER count 'not-pictured' or 'not-in-use', here or anywhere.
+ */
+function lossy(core: Core, { id, child_id, waiting }: LaptopRow): boolean {
+  if (waiting >= manyWaiting) return false;
+  // As far back as pictures are kept, so that red does not go away by itself while the laptop is shut.
+  const since = keptSince(core);
+  const latest = all<{ at: number; ms: number | null }>(core.db, `
+    SELECT at, NULL AS ms FROM minutes WHERE child_id = ? AND at > ? AND laptop_id = ?
+    UNION ALL
+    SELECT to_at, to_at - from_at FROM gaps WHERE child_id = ? AND to_at > ? AND laptop_id = ? AND reason IN ('failed', 'no-room')
+    ORDER BY 1 DESC LIMIT ?`, child_id, since, id, child_id, since, id, lastMinutes);
+  let counted = 0;
+  let lost = 0;
+  for (const { ms } of latest) {
+    const n = Math.min(ms === null ? 1 : Math.max(1, Math.round(ms / minuteMs)), lastMinutes - counted);
+    counted += n;
+    if (ms !== null) lost += n;
+  }
+  return lost >= tooManyLost;
+}
+
+/** What a parent is told in red, and the child on the sign. */
+export const inTrouble = (core: Core, row: LaptopRow): boolean => row.pictures_failing === 1 || losing(core, row) || lossy(core, row);
+
 export function heardFrom(core: Core, laptop: Laptop, beat: Input<'heartbeat'>): void {
+  const failing = beat.picturesFailing || stuck(core, laptop, beat.waiting);
   run(core.db, 'UPDATE laptops SET last_heard_at = ?, version = ?, waiting = ?, pictures_failing = ? WHERE id = ?',
-    core.now(), beat.version, beat.waiting, beat.picturesFailing ? 1 : 0, laptop.deviceId);
+    core.now(), beat.version, beat.waiting, failing ? 1 : 0, laptop.deviceId);
   if (beat.chrome) run(core.db, 'UPDATE laptops SET chrome = ?, chrome_since = ? WHERE id = ? AND chrome IS NOT ?', beat.chrome, core.now(), laptop.deviceId, beat.chrome);
 }
 
@@ -81,6 +142,7 @@
   id: string; child_id: string; name: string; paired_at: number; removed_at: number | null; version: string;
   last_heard_at: number | null; last_picture_at: number | null; waiting: number; pictures_failing: number;
   chrome: string | null; chrome_since: number | null;
+  trouble_since: number | null; trouble_seen: number; behind_beats: number;
 };
 /** Removed ones too, while their pictures last. */
 export const laptopsOf = (core: Core, childId: string): LaptopRow[] =>
@@ -88,7 +150,8 @@
 
 export const laptopViews = (core: Core, childId: string): LaptopView[] =>
   laptopsOf(core, childId).filter((row) => row.removed_at === null).map((row) => ({
-    deviceId: row.id, name: row.name, joinedAt: iso(row.paired_at), version: row.version, waiting: row.waiting, picturesFailing: row.pictures_failing === 1,
+    deviceId: row.id, name: row.name, joinedAt: iso(row.paired_at), version: row.version, waiting: row.waiting,
+    picturesFailing: inTrouble(core, row),
     lastHeardAt: row.last_heard_at === null ? null : iso(row.last_heard_at),
     lastPictureAt: row.last_picture_at === null ? null : iso(row.last_picture_at),
     ...(row.chrome !== null && row.chrome_since !== null && { chrome: { version: row.chrome, firstSeen: iso(row.chrome_since) } }),
--- a/server/src/health.ts
+++ b/server/src/health.ts
@@ -0,0 +1,75 @@
+import { closeSync, fsyncSync, openSync, renameSync, writeSync } from 'node:fs';
+import { join } from 'node:path';
+import { isNewer } from '@leftajar/contract';
+import { keptSince, minuteMs, type Core } from './core.ts';
+import { all, get, run } from './db.ts';
+import { inTrouble, type LaptopRow } from './laptops.ts';
+import { readPicture } from './picture-files.ts';
+
+/** About six hours awake with a newer version on offer. Chrome itself can take five to fetch one. */
+const behindBeats = 360;
+/** A parent has this long to see it on the page before anything is sent. */
+const unseenMs = 24 * 60 * minuteMs;
+/** Seen and still there: say so once more. */
+const anywayMs = 72 * 60 * minuteMs;
+
+export const healthFile = 'health';
+
+const laptops = (core: Core): LaptopRow[] => {
+  const children = new Set(core.household.children.map((c) => c.childId));
+  return all<LaptopRow>(core.db, 'SELECT * FROM laptops WHERE removed_at IS NULL ORDER BY id').filter((l) => children.has(l.child_id));
+};
+
+export function countBehind(core: Core, deviceId: string, running: string, newest: string | null): void {
+  if (newest !== null && isNewer(newest, running)) run(core.db, 'UPDATE laptops SET behind_beats = behind_beats + 1 WHERE id = ?', deviceId);
+  else run(core.db, 'UPDATE laptops SET behind_beats = 0 WHERE id = ? AND behind_beats > 0', deviceId);
+}
+
+/** Notes when each trouble began, and forgets it when it ends. */
+export function noteTrouble(core: Core): void {
+  for (const laptop of laptops(core)) {
+    if (inTrouble(core, laptop) || laptop.behind_beats >= behindBeats) {
+      run(core.db, 'UPDATE laptops SET trouble_since = ? WHERE id = ? AND trouble_since IS NULL', core.now(), laptop.id);
+    } else run(core.db, 'UPDATE laptops SET trouble_since = NULL, trouble_seen = 0 WHERE id = ? AND trouble_since IS NOT NULL', laptop.id);
+  }
+}
+
+/**
+ * A parent has the page on show, so whatever is red now has been seen. Once a message has gone, looking does not take it
+ * back: the watcher would then send "all well" while the fault stands.
+ */
+export function parentLooked(core: Core): void {
+  noteTrouble(core);
+  run(core.db, 'UPDATE laptops SET trouble_seen = 1 WHERE trouble_since > ?', core.now() - unseenMs);
+}
+
+const needsALook = (core: Core): boolean => laptops(core).some(({ trouble_since: since, trouble_seen }) =>
+  since !== null && core.now() - since >= (trouble_seen ? anywayMs : unseenMs));
+
+/** Can the newest picture from each laptop still be opened? Nothing is shown to anybody, and nothing is noted down. */
+async function picturesOpen(core: Core): Promise<boolean> {
+  for (const laptop of laptops(core)) {
+    const newest = get<{ id: string; full_file: string }>(core.db,
+      'SELECT id, full_file FROM pictures WHERE laptop_id = ? AND at > ? ORDER BY at DESC LIMIT 1', laptop.id, keptSince(core));
+    if (!newest) continue;
+    const jpeg = await readPicture(core, newest.full_file, newest.id, 'full').catch(() => null);
+    if (jpeg?.[0] !== 0xff || jpeg[1] !== 0xd8) return false;
+  }
+  return true;
+}
+
+/**
+ * One small file for the watcher on the machine: whether somebody should look, and when each laptop last spoke. No names,
+ * no sites, no pictures. It is written only when home is sound, so an old file is itself the alarm.
+ */
+export async function writeHealth(core: Core, dataDir: string, onProblem: (message: string) => void): Promise<void> {
+  noteTrouble(core);
+  if (get<{ quick_check: string }>(core.db, 'PRAGMA quick_check(1)')!.quick_check !== 'ok') return onProblem('The database is damaged. See "Rebuild"');
+  if (!await picturesOpen(core)) return onProblem('A saved picture cannot be opened. Look at the disk and the picture key');
+  const lines = [`look ${needsALook(core) ? 'yes' : 'no'}`,
+    ...laptops(core).map((l) => `laptop ${l.id} ${Math.floor((l.last_heard_at ?? l.paired_at) / 1000)}`)];
+  const path = join(dataDir, healthFile);
+  const file = openSync(path + '.new', 'w', 0o600);
+  try { writeSync(file, lines.join('\n') + '\n'); fsyncSync(file); } finally { closeSync(file); }
+  renameSync(path + '.new', path);
+}
--- a/server/src/handlers.ts
+++ b/server/src/handlers.ts
@@ -3,7 +3,8 @@
 import { iso, keptSince, record, recordLook, type Core } from './core.ts';
 import { dayView } from './day-view.ts';
 import { get } from './db.ts';
-import { childNamed, heardFrom, laptopViews, makeCode, pair, removeLaptop } from './laptops.ts';
+import { countBehind, parentLooked } from './health.ts';
+import { childNamed, heardFrom, inTrouble, laptopsOf, laptopViews, makeCode, pair, removeLaptop } from './laptops.ts';
 import { saveGaps, saveMinute } from './minutes.ts';
 import { readPicture } from './picture-files.ts';
 import { createSignIn } from './sign-in.ts';
@@ -16,7 +17,10 @@
 
     async heartbeat(beat, { caller }) {
       heardFrom(core, caller, beat);
-      return { serverTime: iso(core.now()), newestVersion: await newestVersion(caller.childId), keptDays: core.household.keptDays, timeZone: core.household.timeZone };
+      const newest = await newestVersion(caller.childId);
+      countBehind(core, caller.deviceId, beat.version, newest);
+      const laptop = laptopsOf(core, caller.childId).find((l) => l.id === caller.deviceId)!;
+      return { serverTime: iso(core.now()), newestVersion: newest, keptDays: core.household.keptDays, timeZone: core.household.timeZone, homeHasTrouble: inTrouble(core, laptop) };
     },
     async sendMinute(minute, { caller, request }) { await saveMinute(core, caller, minute, new URL(request.url).origin); return {}; },
     async sendGaps({ gaps }, { caller }) { saveGaps(core, caller, gaps); return {}; },
@@ -26,7 +30,7 @@
       return view;
     },
 
-    overview: async () => ({
+    overview: async () => (parentLooked(core), {
       serverTime: iso(core.now()), newestVersion: await newestVersion(null),
       children: await Promise.all(core.household.children.map(async ({ childId, name }) =>
         ({ childId, name, newestVersion: await newestVersion(childId), laptops: laptopViews(core, childId) }))),
--- a/server/src/family.ts
+++ b/server/src/family.ts
@@ -5,6 +5,7 @@
 import type { Core } from './core.ts';
 import { databaseFile, openDatabase } from './db.ts';
 import { createHandlers, openPicture } from './handlers.ts';
+import { writeHealth } from './health.ts';
 import type { Household } from './household.ts';
 import { identifyLaptop } from './laptops.ts';
 import { loadParentPage } from './parent-page.ts';
@@ -18,6 +19,8 @@
   /** The whole private server. A test can call it without a port. */
   fetch: (request: Request) => Promise<Response>;
   cleanUp: () => Promise<void>;
+  /** Checks that home is sound and writes the watcher's file. */
+  health: () => Promise<void>;
   /** Waits for what is under way, then closes the database. */
   close: () => Promise<void>;
 };
@@ -86,6 +89,7 @@
   return {
     fetch: (request) => track(answer(request)),
     cleanUp: () => track(cleanUp(core, strayAgeMs)),
+    health: () => track(writeHealth(core, dataDir, options.onProblem)),
     async close() {
       await Promise.allSettled(running);
       db.close();
--- a/server/src/family-main.ts
+++ b/server/src/family-main.ts
@@ -17,4 +17,7 @@
 const hourly = setInterval(() => {
   family.cleanUp().catch((error: unknown) => { logProblem('Old pictures were NOT all deleted. Trying again in an hour'); logError(error); });
 }, 3_600_000);
-serve('Family server', listen, family.fetch, async () => { clearInterval(hourly); await family.close(); });
+const look = (): void => { family.health().catch((error: unknown) => { logProblem('Home could not check itself'); logError(error); }); };
+look();
+const often = setInterval(look, 5 * 60_000);
+serve('Family server', listen, family.fetch, async () => { clearInterval(hourly); clearInterval(often); await family.close(); });
--- a/extension/src/state.ts
+++ b/extension/src/state.ts
@@ -35,6 +35,8 @@
   failedInARow: z.number().int().min(0).catch(0),
   /** Minutes since the last picture in which Chrome would not let us look inside an ordinary page. Never sent. */
   blindMinutes: z.number().int().min(0).catch(0),
+  /** Home's own verdict, for the sign. Kept apart from our count, or each would feed the other for ever. */
+  homeTrouble: z.boolean().catch(false),
   /** So a version that will not install cannot make us restart for ever. */
   restartedFor: z.object({ version: z.string(), at: Millis }).nullable().catch(null),
   /** For a grown-up mending this. Never says which page. */
--- a/extension/src/send.ts
+++ b/extension/src/send.ts
@@ -54,6 +54,7 @@
     // Small differences are the network. Following them would make minutes overlap.
     if (Math.abs(offset - d.clockOffsetMs) > 2000) d.clockOffsetMs = Math.round(offset);
     d.keptDays = reply.keptDays;
+    d.homeTrouble = reply.homeHasTrouble ?? false;
     if (reply.timeZone) d.timeZone = reply.timeZone;
   });
   await answered(true);
--- a/extension/src/sign.ts
+++ b/extension/src/sign.ts
@@ -16,7 +16,7 @@
 /** For the whole browser. A tab that is never pictured has its own, below. It is only a sign: without it, everything else goes on. */
 export async function showState(state: State): Promise<void> {
   const { data } = state;
-  const title = !data.joined ? signs.new : failing(state) ? signs.bad : data.refused ? signs.forgotten : signs.on;
+  const title = !data.joined ? signs.new : failing(state) || data.homeTrouble ? signs.bad : data.refused ? signs.forgotten : signs.on;
   try {
     await within(Promise.all([
       chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === signs.on ? '' : '!' }),
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -261,7 +261,7 @@
     // The code is used up now, so our place comes before anything else that could fail.
     await state.changeAll((d) => {
       d.joined = { deviceId: reply.deviceId, token: reply.token, childName: reply.childName, typedOrigin: typed, childId: reply.childId };
-      Object.assign(d, { refused: false, keptDays: reply.keptDays, failedInARow: 0, blindMinutes: 0, lastOrigin: origin });
+      Object.assign(d, { refused: false, keptDays: reply.keptDays, failedInARow: 0, blindMinutes: 0, homeTrouble: false, lastOrigin: origin });
       if (reply.timeZone) d.timeZone = reply.timeZone;
       const offset = reply.serverTime ? Date.parse(reply.serverTime) - (asked + deps.now()) / 2 : 0;
       if (reply.serverTime) d.clockOffsetMs = Math.abs(offset) > 2000 ? Math.round(offset) : 0;
--- a/extension/test/server.ts
+++ b/extension/test/server.ts
@@ -5,6 +5,7 @@
 /** Just enough of a server, over the real contract. In process for the fake Chrome, on a local port for the real one. */
 export class TestServer {
   newestVersion: string | null = null;
+  homeHasTrouble: boolean | undefined;
   keptDays = 7;
   codes = new Map([['ABCD2345', 'juniper'], ['WXYZ6789', 'rowan']]);
   /** Each place: a laptop belonging to one child. */
@@ -49,7 +50,7 @@
       },
       heartbeat: async (input) => {
         this.heartbeats.push(input);
-        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays, timeZone: 'Europe/London' };
+        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays, timeZone: 'Europe/London', ...(this.homeHasTrouble !== undefined && { homeHasTrouble: this.homeHasTrouble }) };
       },
       sendMinute: async (input, { caller }) => {
         const refused = this.refuse(input);
--- a/extension/test/home-sign.test.ts
+++ b/extension/test/home-sign.test.ts
@@ -0,0 +1,18 @@
+import { expect, test } from 'vitest';
+import { signs } from '../src/sign.ts';
+import { homework, Laptop } from './laptop.ts';
+
+test('the sign says what home says, and it is never sent back as our own failure', async () => {
+  const l = new Laptop();
+  l.chrome.open(homework);
+  await l.joined();
+  await l.pass(2);
+  expect(l.chrome.title).toBe(signs.on);
+  l.server.homeHasTrouble = true;
+  await l.pass(2);
+  expect(l.chrome.title).toBe(signs.bad);
+  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(false);
+  l.server.homeHasTrouble = undefined; // an older server says nothing
+  await l.pass(2);
+  expect(l.chrome.title).toBe(signs.on);
+});
--- a/server/test/access.test.ts
+++ b/server/test/access.test.ts
@@ -323,7 +323,7 @@
   await close();
   const path = join(dataDir, 'leftajar.sqlite');
   const old = openDatabase(path);
-  old.exec('ALTER TABLE laptops DROP COLUMN chrome; ALTER TABLE laptops DROP COLUMN chrome_since; PRAGMA user_version = 1');
+  old.exec('ALTER TABLE laptops DROP COLUMN chrome; ALTER TABLE laptops DROP COLUMN chrome_since; ALTER TABLE laptops DROP COLUMN trouble_since; ALTER TABLE laptops DROP COLUMN trouble_seen; ALTER TABLE laptops DROP COLUMN behind_beats; PRAGMA user_version = 1');
   old.close();
   const db = openDatabase(path);
   expect(all(db, 'SELECT id, name, chrome, chrome_since FROM laptops')).toEqual([{ id: child.deviceId, name: 'Blue laptop', chrome: null, chrome_since: null }]);
--- a/server/test/health.test.ts
+++ b/server/test/health.test.ts
@@ -0,0 +1,126 @@
+import { readFileSync, rmSync, writeFileSync } from 'node:fs';
+import { join } from 'node:path';
+import type { Gap } from '@leftajar/contract';
+import { expect, test } from 'vitest';
+import { all } from '../src/db.ts';
+import { openDatabase } from '../src/db.ts';
+import { beat, day, gap, minute, minuteAt, pictureFiles, putRelease, setUp, start } from './helpers.ts';
+
+const hour = 60 * minute;
+
+async function home() {
+  const made = await setUp();
+  const child = await made.laptop();
+  const { call } = await made.parent();
+  const red = async () => (await call('overview', {})).children[0]!.laptops[0]!.picturesFailing;
+  const at = (m: number) => start + m * minute;
+  const good = (m: number) => { made.clock.now = at(m + 1); return child.call('sendMinute', minuteAt(at(m))); };
+  const lost = (from: number, to: number, reason: Gap['reason'] = 'failed') => { made.clock.now = at(to); return child.call('sendGaps', { gaps: [gap(at(from), at(to), reason)] }); };
+  return { ...made, child, call, red, at, good, lost };
+}
+
+test('every other minute lost for two hours goes red, one in ten does not, and it clears', async () => {
+  const h = await home();
+  for (let m = 0; m < 120; m++) m % 10 === 9 ? await h.lost(m, m + 1) : await h.good(m);
+  expect(await h.red()).toBe(false);
+  for (let m = 120; m < 240; m++) m % 2 ? await h.lost(m, m + 1) : await h.good(m);
+  expect(await h.red()).toBe(true);
+  for (let m = 240; m < 290; m++) await h.good(m);
+  expect(await h.red()).toBe(false);
+});
+
+test('red does not fade because the laptop was shut for two days', async () => {
+  const h = await home();
+  for (let m = 0; m < 80; m++) m % 2 ? await h.lost(m, m + 1) : await h.good(m);
+  h.clock.now += 2 * day;
+  expect(await h.red()).toBe(true);
+});
+
+test('three hours of left out, outside Chrome and not in use are never red, and the child is never marked', async () => {
+  const h = await home();
+  await h.good(0);
+  await h.lost(1, 90, 'not-pictured');
+  await h.lost(90, 150, 'other-app');
+  await h.lost(150, 180, 'not-in-use');
+  expect(await h.red()).toBe(false);
+  expect((await h.child.call('heartbeat', beat())).homeHasTrouble).toBe(false);
+});
+
+test('the child hears what the parents see', async () => {
+  const h = await home();
+  await h.good(0);
+  await h.lost(1, 12);
+  expect(await h.red()).toBe(true);
+  expect((await h.child.call('heartbeat', beat())).homeHasTrouble).toBe(true);
+  await h.good(13);
+  expect((await h.child.call('heartbeat', beat())).homeHasTrouble).toBe(false);
+});
+
+const file = (dataDir: string) => readFileSync(join(dataDir, 'health'), 'utf8');
+
+test('somebody should look: only after a day unseen, or three days whatever', async () => {
+  const h = await home();
+  await h.good(0);
+  await h.child.call('heartbeat', beat({ picturesFailing: true }));
+  const began = h.clock.now;
+  await h.family.health();
+  h.clock.now = began + 23 * hour;
+  await h.family.health();
+  expect(file(h.dataDir)).toMatch(/^look no\n/);
+  h.clock.now = began + 24 * hour;
+  await h.family.health();
+  expect(file(h.dataDir)).toMatch(/^look yes\n/);
+  await h.red(); // a parent opens the page after the message has gone: it stands until the fault ends
+  await h.family.health();
+  expect(file(h.dataDir)).toMatch(/^look yes\n/);
+  await h.child.call('heartbeat', beat());
+  await h.family.health();
+  expect(file(h.dataDir)).toMatch(/^look no\nlaptop [0-9a-f]+ \d+\n$/);
+});
+
+test('a parent who looked in the first minutes has seen it, before any check ran', async () => {
+  const h = await home();
+  await h.child.call('heartbeat', beat({ picturesFailing: true }));
+  const began = h.clock.now;
+  await h.red();
+  h.clock.now = began + 30 * hour;
+  await h.family.health();
+  expect(file(h.dataDir)).toMatch(/^look no\n/);
+  h.clock.now = began + 72 * hour;
+  await h.family.health();
+  expect(file(h.dataDir)).toMatch(/^look yes\n/);
+});
+
+test('an update that never goes in is worth a look after six hours awake, not before', async () => {
+  const h = await home();
+  putRelease(h.trial, '0.2.0');
+  for (let i = 0; i < 359; i++) await h.child.call('heartbeat', beat());
+  await h.family.health();
+  const db = openDatabase(join(h.dataDir, 'leftajar.sqlite'));
+  const since = () => all<{ trouble_since: number | null }>(db, 'SELECT trouble_since FROM laptops')[0]!.trouble_since;
+  expect(since()).toBe(null);
+  await h.child.call('heartbeat', beat());
+  await h.family.health();
+  expect(since()).not.toBe(null);
+  expect(await h.red()).toBe(false); // the laptop line already says "not the newest"
+  await h.child.call('heartbeat', beat({ version: '0.2.0' }));
+  await h.family.health();
+  expect(since()).toBe(null);
+  db.close();
+});
+
+test('a saved picture that will not open leaves the file unwritten, so the watcher hears nothing', async () => {
+  const h = await home();
+  await h.good(0);
+  await h.family.health();
+  const before = file(h.dataDir);
+  for (const name of pictureFiles(h.dataDir)) writeFileSync(join(h.dataDir, 'pictures', name), 'spoilt');
+  h.clock.now += day;
+  await h.family.health();
+  expect(file(h.dataDir)).toBe(before);
+  expect(h.problems.at(-1)).toMatch(/cannot be opened/);
+  for (const name of pictureFiles(h.dataDir)) rmSync(join(h.dataDir, 'pictures', name));
+  h.problems.length = 0;
+  await h.family.health();
+  expect(h.problems.at(-1)).toMatch(/cannot be opened/);
+});
````
