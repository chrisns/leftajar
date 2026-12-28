# Plan: how Leftajar ends

**Verdict: try first. Rehearse taking it off on the pretend child before a real child joins. Correct a few words. Build no software now.**

Written 22 December 2026. "New here" marks what earlier research did not say. The code is moving, so find things by name.

| Part | Verdict | When |
|---|---|---|
| Rehearse the ending | **Try first** | Before a real child joins |
| One printed page, and small corrections to two guides | **Build**, about an hour | Now. Correct again after the rehearsal |
| `forget-child`, to clear one child's last rows | **Wait** | Only when one child leaves and another stays |
| An archive of pictures, a self-destruct timer, a goodbye release, software that decides when to end, closing Google accounts to be tidy | **Never** | |

**PROVEN**: read in our code or files, not run. **DOCUMENTED**: the maker's page or published source says so, as read on 22 December by earlier readers and not reopened by me. **GUESS**: judgement. I ran one thing: the `awk` filter in step 6, on five made-up lines.

## Background
- Leftajar is a replacement for Google Family Link. A Chrome extension takes a picture a minute and sends it to a server on a computer at home. Pictures are kept `keptDays` days, now 7.
- Under this design a child has an **old** Google account, which has Family Link and is **never deleted**, and a **managed** one, which belongs to the parents' own Google organisation and has Leftajar in it.
- "The row" is Leftajar's line in Google's Admin console. It puts the extension on each laptop. The "pretend child" is a made-up managed account for tests.

**Facts that decide the order**
1. **Only Google's row takes Leftajar off.** With the server gone, laptops go on taking pictures and each holds up to 7 days of them. PROVEN: `shelf.ts`, `worker.ts`. In 0.2 the last limits also go on, and nobody can change them. PROVEN: the notes beside the 0.2 enforcement code.
2. **The server does the deleting,** when it starts and every hour. Switch the server computer off and the last pictures stay on its disk. PROVEN: `clean-up.ts`, `family-main.ts`.
3. **The real loss is a deleted managed account:** documents, and websites joined with "Sign in with Google". It can be brought back for 20 days [1]. DOCUMENTED. It cannot be turned into a personal account: Google offers that only where no domain was proved [2]. DOCUMENTED for the offer, GUESS for "cannot".
4. **So keep the managed account and take only Leftajar off it.** Nothing then needs rescuing.
5. Server deleted first by mistake? Removing the row afterwards should still work [3]. DOCUMENTED.

## Smallest useful version
The printed page, the guide corrections, and tests A and B below. No code.

## Prove first
A parent does the laptop and console tests. The VM's owner does the others. Rows named RE and RF are already listed tests: do not run them twice.

| | Test | Pass | If not |
|---|---|---|---|
| **A** | **RE5, with additions.** A second adult, alone, uses only the printed page. Look again after signing out and in, and after an hour | Sign gone, not in `chrome://extensions`, off within 15 minutes, no new picture at home, still gone an hour later | Every question they ask is a fault in the page. Mend it and repeat. No real child joins |
| **B** | **Server gone first (VM).** Stop the VM's own server, wait 10 minutes, note the sign and the number waiting. Remove the row with the server still off | About 10 waiting, sign says "Pictures are on", then it goes | The page must say "start the server first" |
| **C** | **RF3**, move to a unit without the row | Leftajar goes. Write down how long | Use Remove only, not the `After` unit |
| **D** | **RE4**, the row set to Block | It goes, and stays gone after signing in again | Block must leave every guide and drill |
| **E** | **Is it really gone? (VM.)** Five pictures waiting, server off. From a fresh start each time: row absent, `blocked`, `removed`. Look in that person's files | No Leftajar folder holds a picture | The page adds "remove the person from the laptop" for everybody |
| **F** | **Off means kept.** Throwaway server, movable clock, a picture 6 days old. Stop it, move on 3 days, look. Start it, look | File there while stopped, gone before the first page is answered | Fact 2 is wrong. Rewrite the page |

**Gate for a real child: A and B.** C to F can follow. Allow a parent two hours for A, mostly waiting (GUESS).

Block and the empty unit are already tests, RE4 and RF3.

## Steps to do now
**1. Print this page.** Each parent keeps a copy somewhere safe. No passwords on it. Its "eight" is `keptDays` plus one: reprint if `keptDays` changes. (Project decision, 22 December 2026: the line about allowing the old account was added, because moving day takes it off a parent-owned laptop. Rehearse with it already removed.)

> **Turning Leftajar off**
>
> The child has done nothing wrong. Say so first.
>
> **Tonight, if there is a hurry.** Turn Family Link's limits back on. If a parent owns the laptop, that parent must first allow the old account and add it back (Settings, Privacy and security, Manage other people). Then sign the child in to their old account, and see a limit work. Leftajar is not there.
>
> **This week.** At admin.google.com: Devices, Chrome, Apps and extensions. Choose the child's unit, choose the Leftajar row, **Remove**. Close any game first. On each laptop, signed in to the child's Leftajar account, open `chrome://policy` and choose Reload policies. Sign out and in. The Leftajar sign should have gone. Tick off every laptop. One you cannot find goes on until it next gets Google's settings.
>
> **If nobody will use that account again,** save its work, Downloads too, then remove that person from the laptop at the sign-in screen.
>
> **Then leave the server running for eight more days.** The pictures delete themselves. Do not just switch the computer off: that keeps the last week instead of deleting it. After that, ask somebody to delete it.
>
> **Server already gone?** Do the Google step now. It should still work.
>
> **Keep the child's Google account.** If it must go, copy their work out first. **Never** delete the old account or the whole Google organisation. **Never** let the web address lapse.

**2. Two guides.** Their owners apply these.

| File | Change |
|---|---|
| `leftajar/INSTALL.md`, "Backing out", step 1 | "**Remove** (or set it to Block)" becomes "**Remove**". Add: "Do this before you touch the server: without it, a laptop goes on taking pictures. You need not close the account. Keeping it saves the child's work." |
| The server's deploy notes, "Remove it completely" | After "in Google's policy" add ", look at `chrome://extensions` on every one, then wait `keptDays` and one more day". Add the list of words that must never ship to the `rm` line: it can hold names. Replace "That is all of it." with "Then delete the other copies: `docs/future/retire-the-product/PLAN.md`, step 7." |

**3. Tests.** Add the extras in A, and test rows for B, E and F.

**4. The sign (build once, before a real child, as `docs/future/child-experience/PLAN.md` says. Project decision, 22 December 2026).** When home has forgotten a laptop, the sign says pictures "are not working", but they are being taken. Use new wording that says so. An earlier suggested version no longer fits `showState` in `extension/src/sign.ts`. It does nothing when the server is gone.

## Steps on the day
A parent does every one. Steps 1 to 4 can be undone, except pictures still waiting on a laptop.

1. **Check nothing is open.** Read every unopened call for help: those never expire. Settle any school or police matter first.
2. **Tell the child,** with a date. If they are going back to the old account, put Family Link's limits on first (`docs/future/family-link-exit/PLAN.md`).
3. **Take Leftajar off,** by the printed page. *If the child should keep the other settings:* remove the row only. Those settings stay: no private windows, no Linux, no second person signed in, and any safe search. *If not:* after test C, make a unit `After` inside `Leftajar`, check it says licensing **Off**, and move the child there. (Project decision, 22 December 2026: shared settings now sit on `Leftajar`, so `After` inherits them. Set each one you want gone to override in `After`, then check `chrome://policy`. Setting nothing there leaves them all on.)
4. **Tick off every laptop.** Then `node admin.mjs laptops`, and `remove-laptop <id>` for each. Not before: it does not stop pictures.
5. **Wait `keptDays` and one more day, server running.** Leave the child in `household.json` meanwhile, or their calls for help may have no page to open on. Then check the server log has no "NOT all deleted".
6. **Give the child two things.** One page: when it began and ended, what it took, who could look, what was deleted, and "This account still belongs to your parents' Google organisation. We can reset it. We will not open it without telling you." And the days somebody looked:
```sh
# run where the server runs
node admin.mjs record 90 \
  | awk -F '  ' -v c=CHILD_ID '$2=="parent" && $5==c && $4 ~ /^opened-/ {n[substr($1,1,10) "  " $3]++} END {for (k in n) print k}' | sort
```
   Never hand over the raw list: it can cover other children and counts refreshes and pictures nobody saw (fix S6). The day is the day they looked, by UTC. If 0.3's search was used, add `searched` to the pattern.
7. **Only if no child is still using Leftajar:** run "Remove it completely", then delete the other copies. Removing the server program alone leaves the pictures folder.
   - Every place a copy was kept, and every backup or snapshot: `picture.key`, `household.json`, the never-ship list, the passphrase.
   - *New here:* any copy of the data folder made when moving to 0.2.
   - `signing.pem` and `signing.last-version`, or `signing-locked.pem` and `signing-locked.last-version` once the key has been changed, in every place they were kept: last, once every laptop is ticked. Keep them if you may start again.
   - Pictures a parent saved or sent: ask each other out loud.

   Say "We have deleted it, and the key that opened it." If another child stays, the key stays, so say only "We have deleted your pictures."

**If the managed account must close** (the child asks, or the parents agree): do it a month later, not that day. Share and copy the documents they care about, use Google Takeout for the rest, and open the zip. Save Chrome passwords, bookmarks, Keep notes, photos and videos. List the sites at `myaccount.google.com/linkedapps` and give each a new email and password while Google sign-in still works: the free edition has no Gmail [4], so confirmation letters may go nowhere. Suspend for a month, then delete. **Run RF2 and RF6 first.** Sharing outside may be off, and suspended accounts cannot use Takeout [5].

## Later: `forget-child` (only when one child leaves)
**Why:** the child's laptops, newest limits, and any order with a far end date stay after the wait. PROVEN: `control/rules.ts`, `control/clean-up.ts`. They are few, and the words are sealed. Doing nothing and saying so is also fine.

**Interface:** `node admin.mjs forget-child <childId>`, in `server/src/admin.ts` in the 0.2 trial copy. Do step 6 first, as this deletes that record.
1. Refuse if the child is still in the household file, or any picture or minute is left ("Try again in a week"), or a call for help is unopened ("Put the child back in the file, open it, and try again").
2. In one `transaction`: ask the database which tables have a `child_id` column, and delete that child's rows from each, `laptops` last. **Never type the list:** the first draft missed `orders` and `ask_answers`.
3. Ask again. Any row left: undo it all and fail. Then `PRAGMA wal_checkpoint(TRUNCATE)`.

It cannot remove the last child, because the household file needs one. That is step 7.

## Tests that fail today
| Where | Test | Today |
|---|---|---|
| `INSTALL.md` | `grep "or set it to Block"` finds nothing | Finds it |
| The server's deploy notes | `grep never-ship` finds the `rm` line | Finds nothing there |
| `extension/test/worker.test.ts`, "keeps pictures when the server forgets it" | Expects the new sign | Expects "not working" |
| New `server/test/control/forget-child.test.ts`, when built | Two made-up children. One has two versions of limits, a seen call for help, an answered ask, a picture, and **an order ending in 60 days**. Refused while in the file, and before 8 days. Then no table with `child_id` holds them, the other child is unchanged, and a second run says "Nothing is held" | No such command |

## Parent decisions
1. Keep the managed account by default? *Suggested: yes, until they leave school, then move out properly.*
2. May either parent turn it off alone? *Suggested: yes. Back on only when the parents agree.*
3. Should the child get the list of days somebody looked? *Suggested: yes.*

## Running cost
£0. Keep the domain renewed while any managed account exists. A parent's time (GUESS): two hours to rehearse, an hour plus the wait to end it, and an evening for each account closed.

## Privacy
Better. Pictures go when promised, and the child hears what was held. No archive: it would break the 7 days and hold other children's words. Two honest limits: the parents still control a kept account, and the web address stays in a public certificate log for ever.

## Undo
- **Words:** put the old ones back.
- **Leftajar off:** put the row back, or move the child back, and join again with a new code. It counts as a new laptop. Unsent pictures are lost.
- **After step 7, or `forget-child`:** no way back. Start again from an empty server.
- **A deleted managed account:** 20 days, and it may take some days to return [6]. DOCUMENTED.

## When to stop
- **This plan:** once A and B pass and the page is printed, close it. Reopen it when a child nears Year 9 (`docs/future/growing-up/PLAN.md`, Part D), or Google changes the free edition.
- **Test A fails twice:** no real child joins. We do not put on what we cannot take off.
- **Leftajar itself:** end it when neither parent has opened a picture for a month, something has been broken for a month and nobody minded, nobody is left to update it, or either parent asks.

## Sources
Read by earlier readers on 22 December 2026. 1, 2 and 5 are dated 17 December 2026, 4 is dated 10 December 2026, 6 has no date.
1. https://knowledge.workspace.google.com/admin/users/delete-or-remove-a-user-from-your-organization
2. https://knowledge.workspace.google.com/admin/billing/cancel-google-workspace
3. Chromium 160.0.8195.16: https://github.com/chromium/chromium/blob/160.0.8195.16/chrome/browser/extensions/external_provider_manager.cc
4. https://docs.cloud.google.com/identity/docs/editions
5. https://knowledge.workspace.google.com/admin/users/advanced/allow-or-block-google-takeout?hl=en
6. https://knowledge.workspace.google.com/admin/users/restore-a-recently-deleted-user
