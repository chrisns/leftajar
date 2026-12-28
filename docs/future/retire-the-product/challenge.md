# Challenge: how this ends

22 December 2026. A second reader's check of `research.md`. **Nothing was run, and no account, laptop or server was touched.** The one command I tried ran on made-up lines.

**PROVEN** = read in our own frozen code or files, not run. **SOURCE** = read in Chromium 160.0.8195.16. **DOCUMENTED** = the maker's page says so. **GUESS** = my judgement. Numbers in brackets are links at the end.

## Verdict

The order (Google first, server last) is right, and most sources say what the report says they say. Four things need changing:

1. **The easiest ending is missing: keep the child's Google account and take only Leftajar off it.** Then no documents, logins or shared files need rescuing, and the riskiest part of the plan is not needed.
2. **The page to print has a harmful line.** "Or turn off the server computer" stops the deletion as well. Up to a week of pictures would then sit on the disk, with the key still in the cluster.
3. **"Print the list of who looked" does not work as written.** The printout mixes every child's entries, and counts looks that never happened.
4. **`forget-child` could say "Nothing is held" when something is.** Its list of tables is short.

## The main claims

| Report's claim | Verdict |
|---|---|
| 1. Google first, server second | **Holds, but the danger is overstated.** Section 5 |
| 2. In 0.2 the last limits go on for ever, with no answers | **Holds.** `enforce/README.md` says everything works from saved rules with home dead. PROVEN |
| 3. No archive of pictures | **Holds** |
| 4. The real lock-in is Google documents and logins | **Bites only if the account is closed.** Section 1 |
| 5. A managed account on a proved domain cannot become a personal one | **Holds in effect.** Google describes the change only for organisations that signed up by email address [1, 2]. DOCUMENTED. I did not see it say "cannot", so that word is a deduction. A search summary told me the opposite. It had mixed up the two kinds |
| 6. Do not delete the Google organisation | **Holds.** Google says every user, group and unit goes and cannot be restored [3]. DOCUMENTED |
| 7. Rehearse before a real child | **Holds, but not in half an hour.** Test 1 alone says to look again "an hour later". Half of it is already planned elsewhere. Section 7 |
| 8. Build almost nothing | **Holds.** Its one "worth making soon" code change was already written by somebody else. Section 6 |

## 1. The ending it skipped: keep the account

Step 9 says "Then delete, or keep it", and the report says little more about keeping it. Compare:

| | Keep the account | Close it, as the report plans |
|---|---|---|
| Documents, comments, old versions | Stay where they are | Copied one by one, or as a zip. Old versions lost |
| Websites joined with Google | Still work | Each one changed by hand, or lost |
| Files shared with friends | Still work | Vanish, unless moved |
| Leftajar | Gone | Gone |
| Cost | £0 while the free edition stays free | £0, and an evening |
| Can it be undone? | Yes | For 20 days [4] |

**Make keeping it the default.** Close it only when the child wants to leave, or both parents agree it is finished with. The free edition does not end when a paid plan does [1]. DOCUMENTED.

**What keeping it does not do, and the child should hear:**

- **A parent still runs the account.** An administrator can move its files to themselves [2, 5], and can reset its password. "It has ended" is true of the pictures, not of that. Put a line on the leaving page: "This account still belongs to the family's Google. We can reset it. We will not open it without telling you."
- **The other settings stay on.** Removing our row leaves everything else INSTALL.md sets on that unit: private windows off, Linux off, no second person signed in, and safe search or YouTube limits if chosen. PROVEN from INSTALL.md. The report never mentions them. Decide each one.
- **It still depends on the domain and the Google organisation.** So agree a date, such as leaving school, to move out properly.

**How.** For a child who should have none of the settings: make a unit called `After`, inside `Leftajar` so that licensing stays **Off**, with nothing set in it. Move the child there. Leftajar then goes for the same reason as removing the row, because nothing asks for it (SOURCE [6]), and so do the other settings. For a child who should keep them, remove only the row.

## 2. Turning the server computer off keeps the pictures

Pictures are deleted by the server program itself: once when it starts, and then every hour. PROVEN, `family-main.ts`, `clean-up.ts`. If the computer is off, nothing is deleted. Up to 7 days of pictures wait on its disk for as long as it stays off, and the cluster still holds the key.

The printed page is for a tired person without help, so this is the line they would choose.

**Replace** "ask somebody to delete the server, or turn off the server computer" **with:**

> **Only then, leave the server running for eight more days.** The pictures delete themselves. After that, ask somebody to delete it. Do not just switch the computer off: that keeps the last week's pictures instead of deleting them.

**The same trap on a laptop.** The report says a laptop keeps "up to 7 days". Old pictures are dropped only when a **new one is added** (`shelf-database.ts`, `addMinute`). PROVEN. The page says to sign the child in to their old account "tonight". Anything unsent then stays in the managed person's files until somebody signs in there again. With home working there should be few or none. After a server fault there could be a week. **Add to the page:** "If nobody will use the Leftajar account again, save its work, then remove that person from the laptop at the sign-in screen."

"A laptop you cannot find: it stops the next time the child signs in on it" is also too simple. It stops when the new settings **arrive**. With no internet it carries on. If the account has been closed by then, the child probably cannot sign in on it at all, and what is on it stays locked there. SOURCE [6] for the first part, GUESS for the last.

## 3. The list of who looked

"Print it and give it to the child" is a good idea. The raw output of `node admin.mjs record 90` is the wrong thing to hand over. PROVEN, `admin.ts`, `handlers.ts`:

- **It prints every child.** In ending A the leaving child gets a list that includes any who stay.
- **It overstates.** A page left open for an hour writes about 120 lines, and opening one picture also records its neighbours as opened (`FIX-QUEUE.md`, S6). A child could read that a parent opened far more than they did.
- **It is not readable.** Codes, picture numbers, and times that are an hour out in summer.

`redteam/13.md`, Fix 4, already settled what a child should see: the day and the name, nothing else. This gives something close:

```sh
kubectl -n leftajar exec deploy/family -- node admin.mjs record 90 \
  | awk -F '  ' -v c=CHILD_ID '$2=="parent" && $5==c && $4 ~ /^opened-/ {n[substr($1,1,10) "  " $3]++} END {for (k in n) print k}' | sort
```

The `awk` half gave the right answer on eight made-up lines with two parents and two children. It has not run on the real server. If 0.3's search is ever used, add `searched` to the pattern. The day printed is the day they looked, not the day they looked at.

The report's "never a site" holds. I looked at every place the frozen code writes to that record. It can also show minutes given and which limits were changed.

## 4. `forget-child`: a short list, and a trap

Leave it unbuilt, as the report says. Before anyone builds it, mend this. All by reading:

- **It misses `orders` and `ask_answers`.** Both carry the child's id. Neither is tied to the laptop row, so nothing complains, and the command would report success. An order stays until 7 days after its end, and I found no longest time for "open this site until". So one can outlast the 8 days in the report's test, whose made-up child has no such order. **Add one that ends in 60 days.** PROVEN
- **"Three kinds of row stay for ever" is at least four.** `check_ins` stays with the laptop, holding when it last checked in. PROVEN
- **A possible trap.** It refuses while a call for help is unopened. But by then the child is out of the household file, which is where the parents' page gets its list of children. So a parent may have no way to open it. The message must say: "Put the child back in the file, open it, and try again." PROVEN for the list, GUESS that no other way in exists.
- **Safer design.** Do not type a list. First refuse if any picture or minute is left for that child. Then ask the database which tables have a `child_id` column and clear them all in one step, the laptops last. Test by asking the database the same question afterwards, so that a table added later is covered.

**A promise that is false in ending A.** The report offers "We have deleted it, and the key that opened it". When one child leaves and another stays, the key stays too. So traces of old files on that disk could in theory still be opened, until written over. Say: "We have deleted your pictures. The key is still in use for someone else."

## 5. "The wrong order" is untidy, not a disaster

If someone does delete the server first:

- the pictures stay in the child's own files on that laptop, and no parent can see them from their page;
- they are limited to 7 days, 3,000 pictures or 300 million characters while the account is in use;
- "Pictures are on" is **true**. `redteam/14.md` had already judged this. The fault is that it does not say they are going nowhere;
- **removing the row afterwards should still work** (SOURCE [6]). The page to print does not say so.

Add to the page: "Server already gone? Do the Google step now. It still works." What is really lost, after 20 days, is a deleted Google account. That deserves the loudest warning, not the order of switching off. In 0.2 the order matters more, because limits nobody can change are a daily nuisance to a child.

## 6. Smaller corrections

| Report says | Correction |
|---|---|
| **"Block may work too (GUESS)"** | Chrome's side can be read. Anything no longer on the forced list is uninstalled, whichever word replaced it [6, 7, 8]. SOURCE. What the console's Block button really sends is still unknown, so still use **Remove**. Test 2 drops from "a must" to "nice to know" |
| **0.2, row removed during a game: "a cover until the page is reloaded"** | Not for a page on the parents' list of games. At its deadline the leftover script sends the page to one of Leftajar's **own** pages, which no longer exists (`page/main.ts`, `shut`). Reloading would not bring the game back. PROVEN for what it tries, GUESS for what Chrome shows. **Take the row off when no game is open** |
| **Share, then copy, "for the documents they care about"** | It needs sharing outside the family's Google to be on, and `redteam/22.md` (missed 5) already doubted that this works on the free edition. The report does not say so. The best fallback is moving the files to a parent, who then downloads them [5]. Test both on the pretend child |
| **"Change the email address and set a password" on each website** | **The free edition is for people without Gmail** [9]. DOCUMENTED. Many sites write to the old address to confirm a change (GUESS), and that letter may go nowhere. Send the child's address a test message first. If nothing arrives, set up mail for it on the domain, or make the change while "Sign in with Google" still works |
| Things to hand over | Missing: **passwords and bookmarks saved in Chrome**, Keep notes, photos and YouTube videos. The free edition includes Chrome sync [9], so passwords may be in the account. Google lists YouTube videos among what is deleted [2] |
| "Assume the whole-organisation export will not work on the free edition alone" | If the parents pay for Workspace in the same organisation, as INSTALL.md assumes, the export may work [10]. Whether it includes a free user's files is not clear to me. It takes at least 48 hours. Not worth it for one child |
| "Leave the organisation empty" | It will not be empty. By INSTALL.md the parents' own accounts are in it. One more reason never to delete it, and to take care with "Delete the units and users" |
| Google said "no fix was needed" for lapsed domains | The report's **own cited page** goes further: Google reopened the report on 19 December 2024, paid the finder, and said it was working on a fix [11]. I do not know if it came. "Keep renewing" stands |
| The change to the sign is "the only code change worth making soon" | Already proposed in `redteam/17.md`, with better words: "Pictures are on, but home has forgotten this laptop. A grown-up can click here." Clicking does open the joining page. **Use that one and drop this.** I found neither in `FIX-QUEUE.md`. The report's diff also no longer fits: the working copy of `sign.ts` now calls `failing(state)` |
| That change, beside the headline problem | It does not touch it. It covers a laptop the server has **forgotten**. With the server **gone**, the sign does not change |
| An "empty" release as a last resort | If ever used, it must also empty the laptop's shelf and change the default words, which are "Pictures are on. Click to see them." PROVEN, `manifest.json`. It also needs the update address alive: one more reason the server goes last |
| "Likeliest, and first": one child leaves | `growing-up` has a nearer ending: **pictures stop at the start of Year 9 and limits carry on.** There is no switch for that today. Removing the row ends both. Plan that switch the year before, as `growing-up/challenge.md` says |

## 7. Rehearsal: use the plan that exists

`swarm/TEST-PLAN.md` already has much of it. Do not run it twice.

| Report's test | Already there? | Do |
|---|---|---|
| 1. Off by policy | Partly, RE5 | Add to RE5: look again after signing out and in, and after an hour |
| 2. Off by Block | No | In the VM, not on a laptop. Below |
| 3. By the other parent | RE5 | Use the printed page as well as INSTALL.md |
| 4. Wrong order | Partly. The VM ran 6 minutes with no server and lost nothing | Add one step: remove the row while the server is still off |
| 5. Account first | RF1 | Nothing |
| 6. Mid-game | No | Keep, with the correction in section 6. One listed game, one page not listed |
| 7. Really gone? | No | Keep, in the VM |
| 8. Documents out | RF2, RF6 | Add one website, and one letter to the child's address. **Use a second pretend child:** bringing back a deleted user usually takes up to a day and can take 5 [4], which would hold up everything else |
| 9. Everything gone at home | No | Keep |

**For this topic, only two are needed before a real child joins:** RE5 with the additions, and test 4's extra step. Allow two hours of a parent's evening, most of it waiting (GUESS). RF1 and RF2 are also wanted early, but `redteam/22.md` asks for them for another reason.

**New VM test:**

1. Pretend user, Leftajar forced and joined, five pictures waiting, server off. Note the extension's folders in that person's files.
2. Change the pretend policy server three ways, from a fresh start each time: entry absent; `blocked`; `removed`. Reload policies.
3. **Pass:** each time it is gone from `chrome://extensions` within a minute, is still gone after signing out and in, and none of its folders holds a picture.
4. If `blocked` leaves it there, switched off, with its pictures, then INSTALL.md must stop offering Block.

**Server test, on a throwaway copy with a clock that can be moved:** one made-up picture 6 days old. Stop the program, move the clock on 3 days, and look at the folder: the file should still be there. Start it: the file should go before the first page is answered. This proves section 2.

## 8. Do this

1. **Now, words only:** correct the printed page (sections 2 and 5).
2. **With the next INSTALL.md edit:** the report's change 2, but add "You need not close the account. Keeping it saves the child's work."
3. **Before a real child:** RE5 with the additions.
4. **Give `redteam/17.md`'s sign words** to whoever keeps `FIX-QUEUE.md`. Low priority.
5. **The report's changes 3 to 6:** still good. Change 1: drop.

## Not worth doing

- Building `forget-child`, an export, or a goodbye release now.
- Any software that decides when it should end. The report's four signs are for parents to notice.
- Closing Google accounts to be tidy.

## Not checked

- Anything on a real Chromebook, in the Admin console or on a running server.
- What the console's Remove and Block buttons send.
- Whether free accounts can share outside or receive mail in a family's set-up.
- Whether Google has since mended the lapsed domain problem.
- The report's "search only" items.

I opened most of the report's Google and Chromium pages, and those of ESET, Microsoft, Malwarebytes, Truffle Security, the privacy regulator and the UN text. Where I compared a claim with its page, I found none misquoted apart from the points above.

## Sources, opened 22 December 2026

1. Google, cancel Workspace (17 December 2026): https://knowledge.workspace.google.com/admin/billing/cancel-google-workspace
2. Google, delete or remove a user (17 December 2026, date from the report): https://knowledge.workspace.google.com/admin/users/delete-or-remove-a-user-from-your-organization
3. Google, delete the organisation's account (17 December 2026): https://knowledge.workspace.google.com/admin/billing/delete-your-organizations-google-account
4. Google, restore a deleted user (no date noted): https://knowledge.workspace.google.com/admin/users/restore-a-recently-deleted-user
5. Google, transfer Drive files as an administrator (17 December 2026): https://knowledge.workspace.google.com/admin/drive/transfer-drive-files-to-a-new-owner-as-an-admin
6. Chromium 160.0.8195.16, uninstalling what no policy claims: https://github.com/chromium/chromium/blob/160.0.8195.16/chrome/browser/extensions/external_provider_manager.cc
7. Chromium 160.0.8195.16, noticing what has left the forced list (`UpdatePrefs`): https://github.com/chromium/chromium/blob/160.0.8195.16/chrome/browser/extensions/external_provider_impl.cc
8. Chromium 160.0.8195.16, the forced list holds only forced entries (`GetForceInstallList`): https://github.com/chromium/chromium/blob/160.0.8195.16/chrome/browser/extensions/extension_management.cc
9. Google, Cloud Identity editions (10 December 2026): https://docs.cloud.google.com/identity/docs/editions
10. Google, export the organisation's data (17 December 2026, date from the report): https://knowledge.workspace.google.com/admin/migrate/export-all-your-organizations-data
11. Truffle Security, lapsed domains (13 January 2025): https://trufflesecurity.com/blog/millions-at-risk-due-to-google-s-oauth-flaw

Ours: `research.md`, `swarm/redteam/13.md`, `14.md`, `17.md`, `22.md`, `swarm/TEST-PLAN.md`, `swarm/FIX-QUEUE.md`, `future/growing-up/challenge.md`, and the frozen `leftajar` and `leftajar-next` files named above.
