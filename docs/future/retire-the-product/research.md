# How this ends: switching off, deleting, handing over, no lock-in

Research, 22 December 2026. Reading only. No account, laptop, server or setting was touched, and nothing here has been rehearsed.

**PROVEN** = read in our own frozen code or files (it does not mean anyone ran it). **SOURCE** = read in Chromium's code, version 160.0.8195.16. **DOCUMENTED** = a maker or official body says so. **SEARCH ONLY** = seen in search results, page not opened. **GUESS** = my judgement. Codes like [G1] are links at the end, opened that day. Most pages were read through a tool that summarises, so check the words on screen before pressing anything that cannot be undone.

It builds on `future/growing-up/` (when to stop), `future/backup-restore/` (copies and keys), `future/family-link-exit/` (the old accounts), `swarm/redteam/22.md` (Google closing us) and the server's removal notes. It does not repeat them.

## Answer

1. **Turn it off at Google first. Delete the server second.** Only Google's setting takes Leftajar off a laptop. With the server gone, a laptop goes on taking a picture a minute and holding up to a week of them, and the sign still says "Pictures are on". PROVEN by reading. The obvious order, "just delete it all", is the wrong one.
2. **With 0.2 it is worse.** The last saved limits go on for ever, and nobody can change them or answer the child. PROVEN by reading.
3. **There is almost nothing of ours to hand to the child, and that is right.** Pictures go after 7 days. Do not make an archive as a leaving present. Give them two things: the list of who looked, and one page saying what was done and that it has ended.
4. **The real lock-in is Google, not Leftajar.** It is the child's documents, and every website they joined with "Sign in with Google". Both can be lost for good if the managed account is deleted in a hurry.
5. **A managed account on a proved domain cannot be turned into a personal one.** Google offers that only to organisations that signed up by email address and never proved a domain. DOCUMENTED [G1, G2]. Copy out, then close.
6. **Do not delete the Google organisation.** It is free to leave empty, deleting it cannot be undone, and it would take every account in it, a parent's included.
7. **Rehearse the ending before the first real child joins.** It takes about half an hour (GUESS) on the pretend child. INSTALL.md itself says removal is unproven. We should not put on what we have never taken off.
8. **Build almost nothing.** One page on paper, one small correction to the child's sign, and one short server command that can wait until the first child leaves.

## What is true today

| If this happens | The laptop | What the child sees | Mark |
|---|---|---|---|
| Google's Leftajar row is removed | Chrome uninstalls it when the new policy arrives. Its waiting pictures, token and limits are cleared | The sign goes. Nothing says why | SOURCE [C1, C2, C6], DOCUMENTED [C3]. Not seen on a Chromebook |
| Server switched off or deleted | Goes on taking pictures, and keeps up to 7 days, 3,000 pictures or 300 million characters. **For ever** | "Pictures are on. Click to see them." | PROVEN, `worker.ts`, `shelf.ts`, `sign.ts` |
| `remove-laptop`, or the child taken out of `household.json` | The same. The code says so: "Pictures are still taken and kept" | "Pictures are not working. It is not your fault." **Not true: they are being taken** | PROVEN, `state.ts`, `sign.ts`, `laptops.ts`. Our own test expects it: "keeps pictures when the server forgets it" |
| 0.2, server gone | Limits go on from saved rules. Asks go nowhere | The same limits, and no answer | PROVEN, `enforce/README.md`, `enforce/state.ts` |
| 0.2, row removed during a game | The page's own script is still in the open page. At its deadline it asks, hears nothing, and shuts | A cover that nobody can lift until the page is reloaded | PROVEN by reading `page/main.ts`. How Chrome treats the leftover script is a GUESS |
| Child's Google account suspended or deleted first | If Google refuses to answer, the laptop keeps its old settings, **Leftajar included** | They cannot sign in again, and the pictures stay locked inside | SOURCE in `redteam/22.md`. What Google really answers is unknown |
| A laptop shut in a drawer | Nothing changes until that child signs in on it | | GUESS |

These rows are why the order below matters.

**"Block" is not the same word as "remove".** INSTALL.md says "**Remove** (or set it to Block)". Two policy pages say that only the mode called `removed` uninstalls what is already there. `blocked` just prevents installing [C4, C5]. DOCUMENTED. Dropping an extension from the forced list also uninstalls it [C3]. Block may work too, since it also ends the forcing (GUESS). Use **Remove**.

## Three endings

| | When | What makes it different |
|---|---|---|
| **A. One child leaves, another stays** | Likely to come first where there is more than one child. Perhaps years away | The server must keep running. A few rows about the leaving child never go: see below |
| **B. Everything ends** | Not worth the bother, or every child has outgrown it | Everything can go |
| **C. Forced** | The person who looks after it is ill or gone, Google or Chrome changes, a fault nobody mends | Someone tired must do it without help. The paper page is for this |

### When to end it

`growing-up` covers ages. These are signs that the *system* should go, whatever the age. My suggestions, for a parent to change:

- Neither parent has opened a picture for a month.
- Something has been broken for a month and nobody minded.
- Nobody is left who can update it. Software that pictures children and is not looked after should be off, not left running.
- Either parent, or a child with a reason, asks.

**Before turning it off, check nothing is open.** If a school or police matter needs a picture, settle that first. See `topics/screens-custody.md`.

## The order

Steps 1 to 5 can be undone, apart from pictures still waiting on a laptop. Steps 7 to 9 cannot, except the user for 20 days.

| Step | Do | Why here |
|---|---|---|
| **1. Tell the child** | Together, with a date. "On Saturday Leftajar goes. We have stopped looking." Let them see the last week if they want to | They were told when it started |
| **2. Put the replacement on first** | If they are going back to the old account: Family Link limits on, then the old account in. Order in `family-link-exit` | Otherwise there is an evening with no limits |
| **3. Get their work out of Google** | Section "The child's own things". Only if the managed account is ending too | A suspended user cannot download with Takeout [G3]. DOCUMENTED |
| **4. Remove the row** | Admin console, that child's unit, the Leftajar row, **Remove**. On each laptop, signed in as the child: `chrome://policy`, **Reload policies**, then sign out and in | The only real off switch |
| **5. Look at each laptop** | `chrome://extensions` has no Leftajar, and the sign has gone. Tick each one off a list. **Do not go on until every laptop is ticked** | A laptop missed here keeps taking pictures |
| **6. Print the list of who looked** | `node admin.mjs record 90` | It goes with the database |
| **7. Delete at home** | Ending A: take the child out of `household.json`, restart, wait 7 days. Ending B: the commands in the server's removal notes | Pictures would go by themselves in 7 days anyway |
| **8. Delete the copies** | The table below. Ending B only: in ending A another child still needs the key | A key in a backup can still open an old disk |
| **9. Close the account** | Take the person off each laptop. Suspend for a month. Then delete, or keep it | 20 days to change your mind after deleting [G2, G4]. DOCUMENTED |

**Fast or slow?** Waiting a week between steps 5 and 7 lets the pictures expire as promised and leaves time to turn back. If the child asks for "now", do it now.

**Work in Downloads.** Taking a person off a laptop clears what was saved only there. Copy it to Drive before step 3.

### If Google's console cannot be reached

1. **Use the old account, if the child has one.** Leftajar is not in it. This works tonight, with no help from anybody.
2. **Take the managed person off the laptop** at the sign-in screen. Everything inside goes, Leftajar too. Save their work first.
3. **An "empty" release.** With the signing key and a working update address, a new version that does nothing could go out through the ordinary release tool. It would stay installed, silent. GUESS. Do not build it now: 1 and 2 are enough. The extension cannot remove itself (`vm-platform-tests.md`).

## The page to print

Each parent keeps a copy somewhere safe. No password goes on it.

> **Turning Leftajar off**
>
> The child has done nothing wrong. Say so first.
>
> **Tonight.** If the child has an old account, turn its Family Link limits back on and sign the child in to it. Leftajar is not there.
>
> **This week.** At admin.google.com: Devices, Chrome, Apps and extensions, choose the child's unit, choose the Leftajar row, **Remove**. Do it for each child's unit. Then on each laptop, signed in to the child's Leftajar account, open `chrome://policy` and choose Reload policies. Sign out and in. The Leftajar sign should have gone.
>
> **Only then,** ask somebody to delete the server, or turn off the server computer. **Not before:** the laptops would go on taking pictures.
>
> **Do not** delete the child's Google account until their schoolwork is copied. **Never** delete the whole Google organisation. **Never** let the web address lapse.
>
> A laptop you cannot find: it stops the next time the child signs in on it.

## What must be deleted, and what cannot be

| Where | What | How it goes |
|---|---|---|
| Laptops | Waiting pictures, token, limits | With the extension: Chrome's code clears its storage and its site data when it is uninstalled [C6]. SOURCE. Then again with the person's profile |
| The server, `/var/lib/leftajar` | Database, pictures | The removal command. **Deleting the namespace alone does not touch this folder.** PROVEN from `family.yaml` |
| The server's disk | Traces of old files, still sealed | Useless without the key. Wipe the disk when the machine is thrown away |
| Cluster | A Secret holding `picture.key` and the household file | With the namespace. Old copies may last in cluster snapshots: `backup-restore` |
| The computer releases are made on | `picture.key`, passphrase, household file, the never-ship list, `signing.pem` | By hand. **The never-ship list can hold names** |
| Every other place a copy was kept, backups included | Copies of the same | By hand |
| Google | Units, settings, users, logs | Delete the units and users. Leave the organisation. Google Cloud says deleted data can take about 180 days to leave its systems [G5]. DOCUMENTED. Whether this covers our accounts is a GUESS |
| Phones, mail | Any picture a parent saved or sent | Nobody can do this but a parent. Ask each other out loud |
| Certificate log | The name `leftajar.example.com`, for ever | **Cannot be deleted.** The log only ever grows [S1]. DOCUMENTED. It says nothing about the children |

**The key matters more than the files.** Every picture is sealed, so once all copies of `picture.key` have gone, leftovers cannot be opened. `backup-restore` section 5 explains why not to rely on that alone while copies exist. So do both.

**`signing.pem`:** keep it until every laptop is ticked off. After that it can do nothing here, because no laptop trusts it. Delete it unless you may start again.

**One promise not to make:** "Nobody could ever get it back". Say "We have deleted it, and the key that opened it".

### When one child leaves and another stays

After 7 days the pictures and minutes are gone, and the record of who looked after 90. Three kinds of row stay for ever. PROVEN by reading `control/rules.ts` (`cleanRules` keeps the newest), `control/clean-up.ts` and `laptops.ts`:

- the child's laptops, with their names, dates and `childId`
- their newest limits (words sealed)
- any call for help no parent has opened (sealed). **Open these before the child is removed**

This is small, but "we deleted everything about you" would be untrue.

**Do not build this until a child is about to leave.** A precise description, not a tested patch:

- New command `node admin.mjs forget-child <childId>`, in 0.2's `server/src/admin.ts`.
- Refuse if the child is still in the household file, or has a flag with no `seen_at`.
- In one transaction, delete that child's rows from `flags`, `rules`, `codes`, `searches` and `record`, then from `laptops`.
- The database already refuses to drop a laptop that still has minutes, gaps, counts, claims or asks. If it does, undo everything and say "Some days are still being kept. Try again in a week." So this command never has to delete a picture file.
- Finish with `PRAGMA wal_checkpoint(TRUNCATE)`, as clean-up does.
- **Test, failing first:** two children, one laptop each. Child one has two versions of limits, a seen flag and a picture. Take them out of the file. The command is refused, and nothing has changed. Move the clock on 8 days, clean up, run again. Expect no row in any table with that `childId`, and child two unchanged. A third run says "Nothing is held about that child".
- The household file must list at least one child, so the last one cannot be removed this way. That is ending B: delete the folder.

## The child's own things

| Thing | Hand over? | How |
|---|---|---|
| **Documents, slides, drawings** | **Yes, all** | Below. This is the part that can go badly wrong |
| **Websites joined with "Sign in with Google"** | **Yes** | Below. Easy to forget |
| **Who looked, and when** | **Yes** | Printed at step 6. It names the parent, the time, and the date or picture number opened. Never a site. PROVEN. It reaches back 90 days at most |
| **One page saying what this was** | **Yes** | Start and end dates, what it took, who could look, what was deleted and when. Both parents sign. Ten minutes |
| **Pictures** | **No archive** | The child can open the last 7 days until step 4. If they want one, save that one |
| Pictures kept with "Keep this", if that is ever built | Ask the child. Delete unless they say otherwise or a case is open | `screens-custody.md` |
| Limits, minutes, homework claims | No | No use to anybody |

### Why not give them all their pictures?

The best case for it: it is about them, so it is theirs. UN guidance to governments says children should be able to reach stored data about them, and have it deleted if it should not be kept [L1, paragraph 72]. DOCUMENTED. Against:

- **It would need the pictures to be kept,** which breaks the 7 days they were promised.
- **It holds other children's words and faces.** A copy in a child's hands can be passed on. See `uk-law`.
- **The regulator's advice leans towards deleting.** It says a request to delete is more likely to succeed when the information was given in childhood, and that a child who understands can ask for themselves [L2]. DOCUMENTED. It is written for organisations, and probably does not bind a family (`uk-law`). It is still a good rule: **if a child who understands asks for something about them to go, it goes.**
- **I found no study of anyone being given their own monitoring record.** So this is a judgement.

### Getting documents out of the managed account

| Way | What comes | Catch |
|---|---|---|
| **Share, then copy.** Share with the new account. From there: open each file, File, Make a copy | A real Google document they own. Comments too, if the box is ticked [G6] | The old versions do not come (SEARCH ONLY). One at a time |
| **Google Takeout** | Everything, as a zip | A link lasts about 7 days and 5 downloads [G7]. Allowed by default on Workspace [G3]. The page does not name the free edition |
| **Give it all to a parent when deleting the user** | Every document they own, still live, owned by a parent in the same organisation [G2, G8] | Tick "Include files that aren't shared with anyone", or private ones may be lost. **It also hands a parent everything private.** Ask the child first, if old enough |
| Google's "Transfer your content" | Copies straight across | Schools only [G9] |
| Handing ownership to a personal account | | Not possible. Google says both owners must be in the same organisation [G8] |
| Whole-organisation export | | Drive and mail need an active Workspace subscription [G10]. Assume it will not work on the free edition alone |

DOCUMENTED unless marked. **Do the first for the documents they care about and the second for the rest.** Open the zip, and five files in it, before going on.

**Files shared with a friend or teacher vanish** when the owner is deleted, unless they were transferred. DOCUMENTED that the owner's files are deleted, and held for 20 days in case the user is restored [G2]. Tell the friend to make a copy.

**Still open:** whether free accounts can edit Docs and use Drive storage at all (`topics/migration.md`). If they cannot, there may be little to move.

### Websites joined with "Sign in with Google"

When a Google Account is deleted, that button stops working for it everywhere. The website keeps its own copy of the child's data [G11]. DOCUMENTED. So work saved on such a site can be locked away while still being held.

1. Signed in as the child, open `myaccount.google.com/linkedapps` and write the list down [G12].
2. For each one worth keeping: change the email address and set a password.
3. For each one not worth keeping: **delete the account on that site**. Unlinking does not do it [G12].

**The habit that makes this easy:** keep the list short from the start. "New website? Ask us first, and we write it down."

### Keep paying for the web address

In January 2025 a security firm showed that whoever buys a lapsed domain can make the old email addresses again and get into websites that trust "Sign in with Google" [S2]. DOCUMENTED. Google told a news site that no fix was needed, because websites should check a permanent ID instead (SEARCH ONLY). The researcher said some cannot rely on it. Two sides, one cheap answer: **renew the domain for as long as any account ever used it.** Google also says that if somebody else buys a lapsed main domain, the whole organisation must be deleted [G13].

## No lock-in: what we lean on, and the way out

| We lean on | If we want to leave | Verdict |
|---|---|---|
| Google's settings | Remove one row. No wipe, no contract, £0 | Good |
| Cloud Identity Free | Cannot be cancelled, only left empty [G14]. £0 | Fine |
| Google Docs | Copy out, as above | **The real lock-in,** and it was there before us |
| Our own server | Ordinary files: SQLite, and JPEG pictures sealed with a standard cipher | Good. Nothing in it is worth exporting |
| The extension | No store listing, so nobody else to tell | Good |
| Family Link | Kept ready on the old account, if the child has one | **Do not let this go,** or there is nothing to go back to |
| One parent's knowledge | The page above, two administrators, a copy of the key that either parent can reach | **The weakest point** |
| The habit of looking | A weekly talk instead: `growing-up` | Not a computer problem |

**How others end.** ESET turned off its Android parental control on 30 June 2026, a year after sales stopped [O1]. Its page tells parents to remove the device and then uninstall the app. I could find nothing on it about what happens to the children's data. Microsoft plans to remove its Windows family app in late 2027, but the service goes on [O2]. DOCUMENTED. Bought products end too, on the maker's date. Ours can end on ours, and can say what became of the data.

**Kept data does leak.** A July 2025 report described an open database behind an app sold as child monitoring, with data from about 26,000 devices [O3]. DOCUMENTED. Pictures already deleted cannot be in one.

## Costs

| Item | Money | A parent's time (GUESS) |
|---|---|---|
| Rehearsal on the pretend child | £0 | Half an hour |
| The printed page | £0 | Ten minutes |
| Turning it off for real | £0 | An hour, plus a week of waiting |
| Moving one child's documents and logins | £0 | An evening. More if there are hundreds |
| Leaving the Google organisation empty | £0 | None |
| The domain | The yearly renewal | None |
| Not closing it properly | £0 | The dear one: a server full of children's screens that nobody looks after |

## Clocks and dates

| | |
|---|---|
| Up to 24 hours | A settings change at Google can take this long (INSTALL.md). Reload policies is quicker |
| 7 days | Pictures, at home or waiting on a laptop. Also a Takeout link |
| 20 days | To bring back a deleted user. After that the data is gone [G4] |
| 30 days | Before a deleted address could be used for a personal account [G2]. While the domain is still proved to Google, new personal accounts on it are blocked [G15], so do not promise the child the same address |
| 90 days | The record of who looked |
| January to March 2027 | Google's free browser product changes (`redteam/22.md`). A possible cause of ending C. Have the printed page ready before it |
| 26 May 2027 | Under-16 rules are due to start. Avoid changing accounts that week (`family-link-exit`) |
| Start of Year 9, or about 13 | Pictures planned to end (`growing-up`). Read this file then |

## Changes for other files

Not applied. Each belongs to that file's owner.

1. **`extension/src/sign.ts`, 0.1 and 0.2.** The sign is untrue when the server no longer knows the laptop. This is the only code change worth making soon.
   ```diff
      bad: 'Pictures are not working. It is not your fault.',
   +  lost: 'Pictures are on, but cannot be sent. Tell a grown-up.',
   ```
   ```diff
   -  const title = !data.joined ? signs.new : data.refused || data.failedInARow >= failingAfter ? signs.bad : signs.on;
   +  const title = !data.joined ? signs.new : data.failedInARow >= failingAfter ? signs.bad : data.refused ? signs.lost : signs.on;
   ```
   **Test, failing first:** in `extension/test/worker.test.ts`, "keeps pictures when the server forgets it, and sends them after joining again" already forgets the laptop, passes three minutes and later expects the pictures to arrive. It then expects the untrue sign. Change that line (373 in the frozen copy) to `expect(l.chrome.title).toBe(signs.lost);`. The other test that expects `signs.bad` (line 268) is about real failures and must still pass. Neither patch nor test has been run.
2. **INSTALL.md, "Backing out", step 1.** Change "**Remove** (or set it to Block)" to "**Remove**". Add: "Do this before you touch the server. Without the server, a laptop goes on taking pictures. If the child has made anything in this account, copy it out before steps 2 and 3."
3. **The server's removal notes.** After "First take the extension off the laptops in Google's policy", add "and check `chrome://extensions` on every one". Add the never-ship list to the `rm` line. Replace "That is all of it" with "Then delete every other copy of these files, and the units and users in Google Admin. Keep the organisation and the domain."
4. **`server/src/admin.ts`, usage text for `remove-laptop`.** Add: "The laptop goes on taking pictures until Google's setting is removed."
5. **`redteam/22.md`, case B.** Google describes the "keep their data and delete the organisation" choice for subscriptions proved by email address, not by domain [G1]. The warning never to choose it still stands.
6. **`growing-up/research.md`, "Handing over the account".** "Probably cannot be turned into a personal one" can now be DOCUMENTED for an organisation that proved its domain [G2]. A family that proved its own domain should be that kind. **Check:** Admin console, Account, Domains, Manage domains. "Verified" beside the main domain settles it. The menu name is a GUESS.

## Rehearse it, and exactly how

On the **pretend** child. A parent does the Google and laptop tests. Tests 4, 6 and 7 use the VM. **Tests 1 to 3 before any real child joins.** Never on a child's own account.

| # | Test | Pass |
|---|---|---|
| 1 | **Off by policy.** Joined, and pictures arriving. Remove the row, Reload policies. Note the time | Sign gone within 5 minutes. Not in `chrome://extensions`. Nothing new on the server ten minutes later. Still gone after signing out and in, and an hour later |
| 2 | **Off by Block.** Put the row back, join again, then set it to Block | Write down whether it goes. If not, item 2 above is a must. If so, it is only tidier |
| 3 | **By the other parent,** with only the printed page | Done in 20 minutes with no help. Every question they ask is a fault in the page |
| 4 | **Wrong order.** In the VM: stop the server, use Chrome for 10 minutes, look at the sign and the number waiting | Expect about 10 more waiting and "Pictures are on". That confirms the warning |
| 5 | **Account first.** Suspend the user with the row still on. Same as test 1 in `redteam/22.md`. Do them together | Write down whether Leftajar stays |
| 6 | **0.2, mid-game.** In the VM: a fun page open with ten minutes left, and another already covered. Remove the row | Both usable after a reload. Write down whether the open one covers itself |
| 7 | **Is it really gone?** In the VM, before removing: note the extension's ID and find its folders in the profile. Remove, sign out. Look again | No folder with that ID holds a picture or the token |
| 8 | **Documents out.** One document with a comment, one shared file, one website joined with Google. Copy, Takeout, then delete the user and look. Restore within 20 days | The copy opens with its comment. The zip opens. Write down what the shared file and website do |
| 9 | **Everything gone at home.** On a throwaway copy with made-up pictures and its own folder and namespace, run the README's commands with those names. Then list that folder, the namespaces and the images | Nothing of the copy left. The live one untouched |

## Dead ends

- **Turning the managed account into a personal one.** Not offered for a proved domain.
- **A "goodbye" message from the extension.** Chrome gives none when a policy removes it (`redteam/22.md`).
- **A self-destruct after so many days without the server.** Tempting, but a long holiday or a dead disk would trip it, and parents would lose the pictures or the limits with no word. Removing one row does the job.
- **An export of all pictures, a "year in pictures", or a memory book.** It breaks the 7 days.
- **Shredding every file many times.** They are sealed. Destroy the key.
- **Deleting the Google organisation to be tidy.** Users, groups and units "can't be restored" [G16].
- **Giving the system to another family.** It is not a product.
- **"Circle was shut down".** A guide says so. Circle's own site says it is now part of Aura and still offers its features. I did not use it.
- **Studies of how it feels when monitoring ends.** None found that fits. Those I saw recall ordinary parenting, or are about phone location at college.

## Not confirmed

- That removal works on a real Chromebook, and how quickly.
- What Google tells a laptop whose user has been suspended or deleted.
- Whether Takeout is on by default for the free edition.
- Whether an old account supervised by Family Link can be given a shared folder and copy from it. `topics/migration.md` step 1 tests sharing the other way round, so add this.

## Sources

Opened 22 December 2026. "No date" means the page showed none, or none was noted.

- G1 Cancel Google Workspace, 17 December 2026: https://knowledge.workspace.google.com/admin/billing/cancel-google-workspace
- G2 Delete or remove a user, 17 December 2026: https://knowledge.workspace.google.com/admin/users/delete-or-remove-a-user-from-your-organization
- G3 Allow or block Takeout, 17 December 2026: https://knowledge.workspace.google.com/admin/users/advanced/allow-or-block-google-takeout?hl=en
- G4 Restore a deleted user, no date: https://knowledge.workspace.google.com/admin/users/restore-a-recently-deleted-user
- G5 How Google Cloud deletes data, October 2026 (date from `backup-restore`): https://docs.cloud.google.com/docs/security/deletion
- G6 Copying comments with a document, November 2017: https://workspaceupdates.googleblog.com/2017/11/copy-comments-and-suggestions-in-docs.html
- G7 Download your data, no date: https://support.google.com/accounts/answer/3024190?hl=en-GB
- G8 Transfer Drive files as an administrator, 17 December 2026: https://knowledge.workspace.google.com/admin/drive/transfer-drive-files-to-a-new-owner-as-an-admin
- G9 Copy content from a school account, no date: https://support.google.com/accounts/answer/6386856?hl=en-GB
- G10 Export the organisation's data, 17 December 2026: https://knowledge.workspace.google.com/admin/migrate/export-all-your-organizations-data
- G11 Deleting an account and Sign in with Google, no date: https://support.google.com/accounts/answer/12917337?hl=en
- G12 See and remove Sign in with Google links, no date: https://support.google.com/accounts/answer/13533235?hl=en-GB
- G13 If a domain expires, 17 December 2026 (date from `redteam/22.md`): https://knowledge.workspace.google.com/admin/support/troubleshooting/what-if-my-domain-expires
- G14 Cancel Cloud Identity, no date: https://docs.cloud.google.com/identity/docs/how-to/cancel-cloud-identity
- G15 Google identities explained, no date: https://docs.cloud.google.com/architecture/identity/overview-google-authentication
- G16 Delete the organisation's Google Account, 17 December 2026: https://knowledge.workspace.google.com/admin/billing/delete-your-organizations-google-account
- C1 Chromium, removing an extension no policy claims: https://github.com/chromium/chromium/blob/160.0.8195.16/chrome/browser/extensions/external_provider_manager.cc
- C2 Chromium, what may uninstall a locked extension: https://github.com/chromium/chromium/blob/160.0.8195.16/extensions/browser/extension_registrar.cc
- C3 Chromium, the forced list policy, main branch: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
- C4 Chromium, extension settings in full, no date: https://www.chromium.org/administrators/policy-list-3/extension-settings-full/
- C5 Google, extension settings by policy, no date: https://support.google.com/chrome/a/answer/9867568?hl=en
- C6 Chromium, what is cleared on uninstall. It names extension storage without listing each kind: https://github.com/chromium/chromium/blob/160.0.8195.16/chrome/browser/extensions/data_deleter.cc
- L1 UN General Comment 25, 2021, read on a children's rights site: https://www.childrens-rights.digital/background/detail/material/1731
- L2 ICO, children's data rights, no date: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/children-and-the-uk-gdpr/what-data-protection-rights-do-children-have/
- O1 ESET, end of its Android parental control, 26 June 2026: https://support-eol.eset.com/en/epca_discontinuation.html
- O2 Microsoft, Family Safety app for Windows, November 2026: https://support.microsoft.com/en-us/servicing/os/windows/docs/2026/11/microsoft-family-safety-app-for-windows-deprecation
- O3 Malwarebytes on Catwatchful, July 2025: https://www.malwarebytes.com/blog/news/2025/07/catwatchful-child-monitoring-app-exposes-victims-data
- S1 Certificate Transparency, RFC 9162, no date noted: https://datatracker.ietf.org/doc/html/rfc9162
- S2 Truffle Security on lapsed domains, 13 January 2025: https://trufflesecurity.com/blog/millions-at-risk-due-to-google-s-oauth-flaw
