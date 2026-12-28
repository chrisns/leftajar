# Away from home: working and updating with no route to the home server

23 December 2026. **PROVEN** = run, or seen in this project's test machine. **DOCUMENTED** = the maker's page or source code, linked. **READ** = follows from our own code, not run. **SUM** = arithmetic. **GUESS** = nobody has checked. "Desktop test" means our real worker with a made-up Chrome and a made-up clock. "Real Chromium" means version 151 on a desktop computer, not a Chromebook. **Nothing here has been tried on a real Chromebook.**

## 1. The answer

**Build no road home. The laptop already works alone. Put in two patches that are already written, and rehearse one spare update address for the day a bad version is out.**

| Part | What to do | New work |
|---|---|---|
| **Pictures** | They wait on the laptop, up to 7 days, and go home by themselves | None. Put in `one-T5_1.patch` and `one-RT18.patch` (section 4) |
| **Limits (0.2)** | The last rules go on holding | None |
| **Updates** | None on an ordinary trip. For a bad version only: copy the signed package to a free public web page and change **one address in Google's settings** | An 8-line script and one rehearsal |
| **Parents** | One note before a trip. RT18 has it already | Two sentences more |

No tunnel, VPN, second address in the laptop's code, away mode, new server or new account on a child's laptop. This keeps the project's decision of 22 December: one name, no tunnel now, and away from home pictures and updates wait. The spare address is the only addition, and nothing uses it until a parent says so.

**Why updates need so little.** An update is two public files. The signature protects them, not the place they sit. Which place Chrome looks in is one line of Google's settings, and laptops fetch those from Google, not from home. DOCUMENTED [1], not yet tried from a strange network. So the road already exists.

## 2. Exact behaviour

### The laptop

| Where it is | Pictures | Updates | The child sees | A parent sees |
|---|---|---|---|---|
| No internet | One a minute, kept | None | "Pictures are on", and the newest 30 waiting | "Last heard from" and a time |
| Hotel or school Wi-Fi that refuses the home address | Same | None, unless the spare address is on | Same | Same |
| A network that takes the call and never answers | Same. Each try is given up after 20 seconds | Same | Same | Same |
| **Somebody else's machine at the home address** (a private address that many other networks use too) | Same. It cannot show our certificate, so **it is sent nothing** | Same | Same | Same |
| Home again | The oldest goes first. A week takes roughly 6 to 15 minutes (SUM, `tune/5b.md`) | The server's hint asks Chrome at once | The days fill in | "Still to arrive", then it goes |

The parent sees this at home. Away from home their own page does not open either.

- **Seven days is the limit, from when the picture was taken.** On a longer trip the first days go. That is the promise to the children, so it stays.
- **Limits, 0.2:** new minutes, bedtime, homework and help sites work as at home. "Stop fun", extra time and changed limits do not arrive. READ. The project's own test covers an hour offline ("away from home it carries on alone", `leftajar-next/enforce/test/home.test.ts`). A grown-up who is there talks instead.
- **Being away does not spoil the next update.** After Chrome has been *asked* to look, it refuses to be asked again for about 5 hours, even if that look failed. DOCUMENTED [2]. Our worker asks only after home has answered, so away from home it never asks. PROVEN, desktop test: an hour away, two kinds of failure, no asks.
- **An update that lands while away keeps everything.** PROVEN, desktop test: 30 waiting minutes and the laptop's place survived, and all arrived later.

### An ordinary trip

No update. Make no release in the last three days before one. Nothing else to do.

### A bad version is on the laptop, and the laptop is away

Somebody must be at the release computer, with its signing key, because an undo must be signed. That is true of every design. The extra steps:

1. **Release computer:** `npm run undo -- <good version> child-1`, as usual.
2. **Release computer:** run `spare.sh` (section 5), then publish the public folder.
3. **Release computer:** wait until the spare `update.xml` shows the new number and the package opens. Both must answer 200, not a redirect. GitHub lets a copy linger for 10 minutes (`max-age=600`. PROVEN, a look at one public site, 23 December). **Never do step 4 first:** a look that finds nothing can cost hours.
4. **Google Admin, from any phone:** in that child's unit, change Leftajar's **Installation URL** to the spare address. Leave **Update URL** on "Installation URL (see above)". Google documents both boxes [3]. **Never press Remove:** that deletes the waiting pictures.
5. **Laptop, on any internet:** open `chrome://policy`, choose **Reload policies**, see the new address, then sign out and in. If Version has not changed after five minutes, sign out and in once more: a broken version may not restart itself.
6. **Home again:** copy `staged` to the home server as usual. Put the old address back **before the next release**.

**Why step 6 matters.** While the setting points at the spare, home's hint sends Chrome to the *spare*. A release that is only at home is then not found, and Chrome refuses to be asked again for about 5 hours. READ. Until the address is back, run `spare.sh` for every release too.

**Why step 5 needs the sign-out:**

- Chrome looks at every sign-in, then every 4 to 6 hours while in use. DOCUMENTED [4]. In the test machine a version waiting at sign-in was running **2 seconds** later. PROVEN (`docs/ship-vm-run.md`).
- **A changed address does not by itself make Chrome look.** When the settings change, Chrome goes through its list again, and for an extension already installed it stops there without asking for a look. DOCUMENTED [5], on the path I read. A plan that says "change the setting and it updates" may be hours out.
- The change does not remove the extension or its pictures. Chrome removes only what is no longer listed, and compares the ID, not the address. DOCUMENTED [5].

**Nobody can reach the release computer?** If the bad version is shutting homework, a parent can set **Installation policy** to **Block, uninstall from Chrome** from a phone, then do step 5. Leftajar goes, homework opens, and **the waiting pictures and all limits go with it**. The laptop must join again at home. Last resort only. Not tried.

If the laptop has no internet at all, nothing can update it. Pictures may stop, but 0.1 shuts nothing, so homework goes on.

## 3. What was run

All in a private copy, on 22 December. No live part was touched. The copy held my first versions of the two edits in section 4, not the final patches. I have not run it again with the real patches, so **these results have not been repeated.**

| Test | Result |
|---|---|
| **Six nights away**, 2 hours a day, lid shut between. Real worker and **real server code** | **All 734 pictures arrived.** No false "failed" or "no word" on any day |
| **Fourteen nights away**, same | 847 pictures, the last 7 days, arrived. The week before was gone, as promised. The oldest day shows one minute of "no word". Nothing stuck, still joined |
| **Real Chromium, our built extension:** another machine at home's address, with its own certificate for the same name | It got 2 connections and **0 requests**: no token, no picture. 2 pictures kept |
| **Real Chromium:** a machine that takes the call and never speaks | 2 more kept, on time. No trouble notes |
| **Real Chromium:** home comes back | All 5 arrived at the first try, at their true times. Nothing left over |
| Hotel page, 403, 404 or 502 in home's place, 3 minutes each | Nothing dropped, still joined. It leaves a note for a grown-up, which is right: that answer needs a valid certificate for our name |
| Home moves to a new address while 10 minutes wait | All go to the new address. No code change |
| Real release tool, throwaway key, `spare.sh`, then a plain file server that knows nothing of us | `update.xml` named the new version and the spare address only. The package (166 KB) came back with the right sha256 and ID. The release records and `staged` were untouched |

**To repeat them.** The nights away: `extension/test/laptop.ts` with its made-up server swapped for the real one from `server/test/helpers.ts`, on one shared clock. RT18's patch holds a fortnight test of its own, with the made-up server. Real Chromium: `extension/scripts/rig.ts`, with `--host-resolver-rules` sending `home.example:443` to a local port, and `--ignore-certificate-errors-spki-list` naming only our own test key. Then swap what listens on that port: ours, one with another key, one that never speaks, ours again. I kept the printed output of the desktop and file-server runs until this was written, but not that of the Chromium run.

Not shown by these: GitHub itself serving our files, Chrome installing from it, or anything on ChromeOS.

## 4. The two patches, already written

I first made my own versions of both. **The project's are better, so use those.**

| Patch | What it cures | State |
|---|---|---|
| `docs/swarm/patches/one-T5_1.patch` | One picture that breaks the line every time goes first every time, and holds up all the rest for up to 7 days. Fails before (6 stuck), passes after (only the bad one waits). PROVEN there. It matters most after a trip, when hundreds of pictures stand behind it | Already in `leftajar` |
| `docs/swarm/patches/one-RT18.patch` | Room for a real week, and "Before a trip" in INSTALL.md | **Not in** `leftajar/` on 23 December. That has the smaller T1.1 |

**Trap in the first:** simply moving the count in front of the send, as `tune/5b.md` and my own first try did, sends nothing when the disk is too full to save the count. T5.1 guards that.

Minutes lost before the 7 days are up. SUM, with our own dropping rule. Picture sizes are from `tune/1.md`, measured on a desktop computer:

| Use each day | Average picture | Shipped 0.1 | T1.1 | RT18 |
|---|---|---|---|---|
| 2 hours, two windows | 103 KB | 0 | 0 | 0 |
| 3 hours, two windows | 103 KB | 204 of 1,260 | 0 | 0 |
| 4 hours, two windows | 103 KB | 624 of 1,680 | 180 | **0** |
| 2 hours, two windows | 190 KB, the largest seen | 259 of 840 | 0 | 0 |
| 4 hours, two windows | 190 KB | 1,099 of 1,680 | 518 | 518. Accept it |

T1.1 is enough for most weeks. RT18 is worth it for its words even more than its numbers. Either must be on the laptop **before** the trip. Cost: up to 600 MB on the laptop for each child, and only on a trip.

## 5. The spare update address

A public GitHub repository named **`update`**, holding nothing but copies of the signed files. GitHub serves it at `https://OWNER.github.io/update/` [6], the same shape our release tool already writes. So it needs no domain name, DNS record, certificate, tunnel, pod or change to our code.

`release/spare.sh`, run as `sh spare.sh staged <folder of that repository> https://OWNER.github.io`:

```sh
set -eu
staged=$1 out=$2 spare=$3
for c in "$staged"/*/; do
  n=$(basename "$c"); mkdir -p "$out/$n"
  cp "$c"leftajar-*.crx "$out/$n/"
  sed "s#codebase=\"https://[^/]*/update/#codebase=\"$spare/update/#" "$c"update.xml > "$out/$n/update.xml"
done
```

- Put an empty `.nojekyll` file in the repository, so GitHub serves the files as they are [7].
- It changes no release record. The tool's rule that the main address is fixed stays as it is.
- Chrome asks for a fresh copy each time [8], and checks the signature and ID whoever hosts it.
- Any plain https host will do if GitHub does not suit. Nothing here depends on it.

**This puts something of ours in public, so it needs the parent's yes.** What becomes public: the program itself, its ID, the folder names `trial`, `child-1` and `child-2`, and the name of the GitHub account beside them. The release tool already refuses a package with a name, home address or key in it. GitHub notes the internet address of whoever asks [6]. No picture, token or child's name goes there. A parent makes the repository and turns Pages on. An agent must not.

## 6. The note for parents

Use RT18's "Before a trip". Do not write another. Add these two sentences to it:

> **While you are away,** never remove a person, reset the laptop or remove Leftajar to fix something: the waiting pictures go with it.
>
> **If a bad version is out,** ring whoever looks after Leftajar. It can be put right from away, but somebody must be at the release computer.

Leave the second out until test 3 below has passed. In 0.2, also say "set the holiday hours before you go: you cannot from the hotel".

## 7. How to prove the rest

A pretend child only.

| # | Do | Pass | Decides |
|---|---|---|---|
| 1 | Real Chromebook on a phone's hotspot for 2 hours, with one restart. Then home | 120 pictures, true times, no holes but the restart, within 5 minutes | Whether "it works alone" is true on real hardware |
| 2 | Same, on a guest Wi-Fi that uses the same private address range | Same | The stranger's machine case |
| 3 | **The rehearsal, about an hour, most of it waiting (GUESS).** On `Trial`, laptop on a hotspot with ten pictures waiting: do steps 1 to 5 of section 2 with a harmless version. Then go home | New version running after at most two sign-ins. Still joined. **All ten arrive** | Whether the spare may be relied on. **Until it passes, say "a bad version waits until home"** |

If test 3 fails, drop the spare and keep the rest. Nothing else leans on it.

## 8. What it costs

- **Money:** £0. **Pods:** none. **New code on the laptop:** none beyond the two patches. **Upkeep:** none until used.
- **Undo:** put the old address back, check that every laptop shows it, then delete the repository. If it is deleted first, those laptops only stop updating.

## 9. What it gives up

Said plainly, because each is a real loss:

1. **A parent sees no pictures until the laptop is home.** On a school trip or a stay away, a nasty comment on Monday is seen on Friday.
2. **After a week away, the oldest pictures are lost,** and the page does not say so. The note does.
3. **"Stop fun" and extra time do not reach a laptop that is away.** Two laptops away together can each spend the same day's fun (G32 in `ACCEPTED-GAPS.md`).
4. **A fix is not automatic away from home.** Somebody at the release computer and somebody at the laptop must each do something.
5. **The spare is unproven.** Each piece is seen or documented. The whole chain is not.
6. **While the spare is on, home's quick hint does not work** unless releases go to both places.
7. **Each network the laptop joins can see the name `leftajar.example.com` asked for, about once a minute.** It learns that name and nothing else. Accept it.
8. **A laptop reset or newly set up while away cannot install Leftajar** unless the spare address is on, and cannot join until it is home.

## 10. Left out on purpose

| Idea | Why not |
|---|---|
| **A tunnel for updates** | Another program to run and patch, a secret, network rules and a public name, all to carry two files that any web page can hold. It also fails when home is off, which the spare does not |
| **A tunnel for pictures** | Cloudflare could read them, and the parent has not agreed to that. If they ever do, the laptop needs **no code**: `serverUrl` in Google's settings moves it, waiting pictures included (section 3). So nothing is lost by not preparing |
| **Using the spare all the time** | It would work and would remove a pod. But it swaps the parent's "one name" for a second company in every update, to save steps that may never be needed. Offer it if the spare is used twice in a year |
| A home address *and* an away address in the laptop | About 40 lines (`future/tunnel-privacy/PLAN.md`) and new ways to be wrong, for a road nobody has asked to open yet |
| VPN on a child's laptop | One more thing that can break the laptop's internet |
| Slower tries when away | One small call a minute. Waiting longer only delays the return |
| A trip switch, "away" banner or location check | The laptop does the same thing either way |
| Keeping pictures longer for a trip | Breaks the 7-day promise |
| An unlock code for use offline | A secret that leaks |

**Look again only if** one of these happens: two trips in six months lose pictures that a parent missed; a parent needs "Stop fun" away from home three times in a month; or the rehearsal fails.

## 11. For the parent

1. **May RT18 go into the joined 0.1, in place of T1.1?** Suggested: yes.
2. **May the signed program sit on a public page, and will you rehearse it once?** Suggested: yes, before 0.2 goes on a trip. For 0.1 it can wait, because a bad 0.1 stops pictures but not homework.

## Sources

Source code is Chromium 159.0.8154.112, read again on 23 December 2026. Pages were opened on 22 or 23 December. None of the Google or GitHub pages shows a date.

1. The address laptops fetch settings from, `m.google.com/devicemanagement`: https://github.com/chromium/chromium/blob/159.0.8154.112/components/policy/core/browser/browser_policy_connector.cc
2. `UpdateCheckComplete` ("We always inform the BackoffEntry of a "failure" here") and `BackoffPolicy`, whose first wait is `kDefaultUpdateFrequency` (5 hours, set in `extensions/common/constants.h`): https://github.com/chromium/chromium/blob/159.0.8154.112/chrome/browser/extensions/api/runtime/chrome_runtime_api_delegate.cc
3. "Installation URL" and "Update URL", Manage Chrome app or extension updates: https://support.google.com/chrome/a/answer/11190170?hl=en-GB . That the address in the settings is the one used, `GetEffectiveUpdateURL`: https://github.com/chromium/chromium/blob/159.0.8154.112/chrome/browser/extensions/extension_management.cc
4. `Start` looks soon and sets the next look. `ScheduleNextCheck` moves the wait by up to a fifth either way: https://github.com/chromium/chromium/blob/159.0.8154.112/chrome/browser/extensions/updater/extension_updater.cc
5. `OnExtensionManagementSettingsChanged`: https://github.com/chromium/chromium/blob/159.0.8154.112/chrome/browser/extensions/external_policy_loader.cc . Then `SetPrefs`: https://github.com/chromium/chromium/blob/159.0.8154.112/chrome/browser/extensions/external_provider_impl.cc . Then `OnExternalExtensionUpdateUrlFound` (returns at "already installed", before it asks for a look), `OnAllExternalProvidersReady` and `CheckExternalUninstall`: https://github.com/chromium/chromium/blob/159.0.8154.112/chrome/browser/extensions/external_provider_manager.cc
6. Where project sites are served, and "Data collection": https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages . If the owner's main Pages site has its own domain, this address may redirect (GUESS), hence the check in step 3
7. `.nojekyll`: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site . Limits, 1 GB and about 100 GB a month: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
8. `LOAD_DISABLE_CACHE`: https://github.com/chromium/chromium/blob/159.0.8154.112/extensions/browser/updater/extension_downloader.cc

Our own: `leftajar/extension/src/` (`send.ts`, `shelf.ts`, `worker.ts`, `update.ts`, `address.ts`), `leftajar/release/src/`, `leftajar/server/src/`, `docs/ship-vm-run.md` and `docs/swarm/patches/one-T5_1.md` and `one-RT18.md`.
