# Plan: paid ChromeOS enrolment

Written 22 December 2026. Nothing here has been bought, enrolled, wiped or run.

**PROVEN** = read in our own code, not run. **DOCUMENTED** = a vendor page says so. **GUESS** = needs a test. A claim with a link number is DOCUMENTED: pages [1] to [5] were opened again for this plan on 22 December 2026. Other vendor claims come from the earlier research, opened the same day. Google's help pages show no edit date.

## Verdict: wait
Buy nothing. Do not start the free trial out of curiosity. 0.1, 0.2 and 0.3 all work without enrolment, and it adds nothing to the pictures.

Open this plan again only when **all three** are true:
1. The free lock below is built, live and passed.
2. A laptop was **factory reset** a second time with no good reason, or guest or a strange account was used after a reset.
3. The parents have talked with the child first, and still want it.

If that never happens, never buy. That is a good result.

**Never, enrolled or not:**
- Never use Google's device schedule as a bedtime. It closes sessions and stops sign-in [5], so Childline is shut too.
- Never build on Google's remote view of the screen. It would show a help site, and it gives the watcher the mouse. Do not list the home Wi-Fi as a "managed network": that lets the view start after 30 seconds with no answer from the child.
- Never turn on Google's website reports. A catch-all entry would log help sites.
- **Never put a joining secret in Google policy** so that a wiped laptop rejoins Leftajar by itself. The child can read policy at `chrome://policy`, and a reset would become silent. A parent types a code, every time.
- Never make product code depend on enrolment.

## Background
Leftajar is a Chrome extension forced on by a free managed Google account, plus a home server and a parent page. The laptops are not enrolled. Enrolment puts the **laptop** under Google's admin settings too. It needs a wipe and a yearly licence.

| Way round | Free set-up | Enrolled |
|---|---|---|
| Factory reset, then guest or a new account | Open. Guest and sign-in limits are lost in a reset | Closed [5], apart from published exploits. **The reason to buy** |
| Developer mode | Open | Off while forced rejoining is on [5] |
| Child removes their account at the sign-in screen and adds it again | Open until `mustJoin` is built | **Probably still open** (GUESS). Needs `mustJoin` either way |
| A game inside "homework", a parent's password, another device | Open | Open |

So the licence does **not** replace our own fix. The third row is easier than a reset (two clicks, no password to remove) and also leaves Leftajar not joined.

## Smallest useful version: free, and already designed
Do not design it again. It has two halves:
- `mustJoin` (a managed setting): fun starts shut on a laptop that has not joined. Homework, search and help stay open. Build this half first.
- `hello` (a server call): a laptop that has not joined tells the parent page so, and the set-up page tells the child that it does.

Without it, a reset looks like a shut lid. An unjoined copy sends nothing: `everyMinute()` in `leftajar/extension/src/worker.ts` returns early. PROVEN in both the live tree and the frozen copy, 22 December 2026.

**First check whether it is done:** `grep -rn mustJoin leftajar --include='*.ts' --include='*.json' --exclude-dir=node_modules`. Do not search for `hello`: `enforce/` uses that word for something else.

Two additions for whoever builds it:
- `hello` needs a new database step in `server/src/db.ts`. 0.2 also adds one. Take the next free number after the merge and never edit a step that has run.
- Joining after a reset makes a **second** laptop line with the same name, because the wipe erased `installId`. The old line says "No word" until somebody runs `admin.mjs remove-laptop <id>` (`leftajar/deploy/README.md`). Note its last date first: it is evidence.

**No code at all, today:** a parent keeps the child's Google password and the child uses a PIN; a parent's account owns the laptop; guest is off; sign-in is limited; ChromeOS updates are on.

## Tell a reset from an innocent cause
Leftajar cannot do this alone. When it asks to be joined and nobody knows why, a parent looks **before** typing a code. All three rows are GUESS until test 2:

| Look at | Reset | Account removed, by a person or by ChromeOS when the disk was full |
|---|---|---|
| Other people on the sign-in screen | All gone | Still there |
| Home Wi-Fi | Had to be typed in again | Still remembered |
| Guest and sign-in limits | Back to Google's defaults | As they were |

A removed account is **not** a reason to buy. After a real reset, a parent resets again and signs in **first**, or the child may own the laptop.

## Prove first, before any wipe or money
Parent only. An agent may prepare the sheet and read the results, and must not press anything in Google Admin.
1. On each laptop: model, ChromeOS version, date updates end, first (owner) account, and the security chip type for that model. One old public list claims an escape from enrolment on every version for the older "Cr50" chip. It is unproven, but know the chip before paying.
2. Google Admin, **Devices**, then **Chrome**. Is a "Start trial" button shown? **Do not press it.** Take a photo. Google offers the trial to Cloud Identity customers [1], without naming the free edition.
3. Read the terms for any wording that rules out a household. None was found.

**Stop here if** updates end in under two years, the chip is not known, or enrolling would need paid Workspace.

## Then, in order: one laptop, one free weekend
Every step is for a parent. Use only the laptop that was reset.
1. **Tell the child** what changes and what Google will now record (see Privacy).
2. **Decide about the old Family Link account.** On an enrolled laptop it is shut out unless a parent turns on `DeviceFamilyLinkAccountsAllowed`, with a sign-in list. It may hold Android games. Allowing it leaves an account with no pictures.
3. **Say who may enrol, before the trial.** On the child units choose "Only allow re-enrollment of existing devices" [2]. Google does not state the default. A stray laptop could add to the bill [1].
4. **Set the device policies:** guest off; sign-in limited to the exact parent and child accounts; reset refused (`DevicePowerwashAllowed` false); developer mode blocked (`DeviceBlockDevmode`); forced rejoining on; time zone Europe/London. Leave the restriction schedule, "off hours", website reports and managed networks unset. "Off hours" would lift the guest and sign-in limits for part of the week [5].
5. **Save what is on the laptop.** Copy off Downloads and Linux files. Open the parent page: if "Still to arrive" is shown for this laptop, wait, or those pictures are lost in the wipe.
6. **Start the trial with no payment details.** Write day 25 in the calendar.
7. **Wipe, then enrol before anybody signs in** [2], with a parent admin account. If somebody signs in first, wipe again.
8. **The child signs in.** Leftajar installs itself and asks to be joined. A parent types a new code, then removes the old laptop line.
9. **Run the tests below.**
10. **By day 25, choose.** Buy one year for that laptop only, or leave as in "Undo". Enrol another laptop only if it has the same trouble.

**Files and interfaces:** none of ours change. If it passes, add a short optional heading "If the laptop is enrolled" to `leftajar/INSTALL.md` with the settings from step 4. No serial numbers or accounts in it.

## Tests
"Today" is what reading suggests, not a run. Tests 2 to 8 need a real laptop: our ChromiumOS VM cannot test enrolment, and a Flex computer rejoins differently [5].

| # | Do | Pass | Today |
|---|---|---|---|
| 1 | Unit and VM tests for `mustJoin` and `hello` | As described above | **Fails.** Not built |
| 2 | Spare laptop, **not** enrolled: reset, use guest, then sign in as the test child. Look at the parent page after 10 minutes and a day. Repeat, removing only the account | The page says a laptop is waiting to be joined. The table above tells the two apart | **Fails.** Only an older "Last heard from" |
| 3 | Enrolled: guest, a strange account, the reset keys, the developer mode keys | All refused | **Fails** |
| 4 | Enrolled: allow resets for a moment, reset, reconnect, child signs in | Rejoins Google with no password. Leftajar returns. Pictures arrive within two minutes of a **parent's new code**, and not before | **Fails** |
| 5 | The same with Wi-Fi off | No way in until it is online | Not known |
| 6 | Enrolled: child removes their account and adds it again | `mustJoin` keeps fun shut | **Fails** |
| 7 | Enrolled: open the Childline page, late in the evening too | Opens. Not pictured, and not in any Google report we can find | Opens. Reports not relevant |
| 8 | Undo it as below | Ordinary sign-in. A parent is the owner | Not relevant |

Test 4 and test 5 include the parent's new code. Do not test the device schedule: it is ruled out.

## Parent decisions
| Question | Suggested |
|---|---|
| Buy after the first unexplained reset, or the second? | Second. The first may be a repair or curiosity. Choosing the first is not wrong |
| May the old Family Link account stay on an enrolled laptop? | No, unless there is a good reason. Then with a small limit |
| Renew automatically? | Yes, with a calendar date 30 days before to decide. Google wants 15 days' notice. An unwanted £48 does less harm than losing the lock unnoticed |
| Keep Google's record of recent users and active times? | Only if the child is told. It helps tell a reset from a shut lid |
| Who are the admins? | The parents, each with printed recovery codes. A lost admin account or domain could leave a laptop nobody can manage |

## Running cost
- **£0** while waiting. `hello` is at most one small request every ten minutes, from an unjoined laptop only.
- **£48 a laptop a year with VAT** (£40 before VAT, Google's UK list price). Renewal is at the price on the day. The trial is £0 for 30 days if no payment details are added [1].
- **Used "Enterprise" Chromebook:** the built-in licence moves with the laptop once the old owner releases it [3]. Consider one only when replacing a laptop anyway, with written proof of release, at least four years of updates left, and an extra price under £48 for each of those years. Not the education kind. Test it inside the return period.
- Do not pay for a lifetime licence. Laptops moved to Googlebook OS will need a new licence with no price yet ([Google](https://support.google.com/chrome/a/answer/16634428?hl=en), 23 September 2026). Refuse that move on an enrolled laptop until it is priced.

## Privacy
- Google gains a record of the laptop: recent users by default [5], and active times too. A parent admin could also start a remote view. Agree out loud that nobody will.
- `hello` tells home that the child's account is on an unjoined laptop, and when. No page, title or picture.
- Words for the child: "If this laptop is wiped, it still belongs to our family. Google tells us who used it and when. We have not asked it for the sites you visit. Childline still works, and Leftajar never tells us about it."

## Undo
1. If "Still to arrive" is shown, wait. Copy files off.
2. In Google Admin, **deprovision** the laptop with factory reset set to **Yes**, which also clears its enrolment [4]. Turning off forced rejoining is not enough.
3. A parent signs in **first**, then turns guest off and limits sign-in. Add the child, and join with a new code.
4. Only then cancel the trial or the renewal. Cancelling a paid year early still costs the rest of it.

If payment lapses by accident, the laptop shows as "Suspended", and Google lists Deprovision as the action [4]. What it does after a wipe in that state is unknown. A wipe should not delete anybody's Google account (GUESS from Google's reset page), so check first that the child's account opens elsewhere.

## When to stop
- A check under "Prove first" fails, or test 3, 4, 7 or 8 fails. Undo and do not pay.
- Day 25 comes and nobody has decided. Undo.
- A year passes with no trouble on that laptop. Consider not renewing.
- Review, without buying by default, in the second half of 2027 when Google's new licences are due, and when a child nears secondary school.

[1]: https://support.google.com/chrome/a/answer/7679452?hl=en
[2]: https://support.google.com/chrome/a/answer/1360534?hl=en
[3]: https://support.google.com/chrome/a/answer/9773699?hl=en
[4]: https://support.google.com/chrome/a/answer/3523633?hl=en
[5]: https://support.google.com/chrome/a/answer/1375678?hl=en
