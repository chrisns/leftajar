# Moving day from Family Link

23 December 2026. Reading only: no account, laptop or setting was touched.
Marks: **PROVEN** = seen working. **DOCUMENTED** = a vendor page, Chromium source or our own code says so. **GUESS** = needs a test. Nothing about a real Google account is PROVEN.

## Answer

This is for a child who has a homework account apart from their Family Link one.

**Move nothing.** The child signs in to one new managed account. Their homework Google account is added **inside** it, as a second account (Settings, Accounts, Add Google Account). Homework stays where it is, with the same owner, links, comments and history. No copying, no import, no sharing settings, no code, no new Google setting. £0.

The laptop has one person and one password or PIN for the child. The pictures and, from 0.2, the limits belong to that person, so they should cover both Google accounts (test 3). If Google ever suspends the new account, homework held in a personal or school account is not touched by that.

## Which homework account is it?

Look first. It is the only question that changes the day.

| The homework account is | On moving day | What moves |
|---|---|---|
| On a family domain, if there is one | **It is the child's account.** Put it in the child's unit. Make no new one | Nothing |
| A personal Google account | Add it inside the new account | Nothing |
| The school's | Add it inside the new account. A school may refuse (see below) | Nothing |
| Personal or school, and it **owns** the laptop (first ever to sign in) | **Stop.** It cannot leave the sign-in screen without a wipe, so it stays an unpictured way round. A parent decides | Not solved here |

The old Family Link account is different. It stays as it is, for whatever else is in it, shut or kept small as `docs/future/family-link-exit/PLAN.md` step 2a says. If it holds some schoolwork, share those files **to the homework account** as Editor, with "Allow editors to change permissions and share" unticked [1]. Whether a supervised child may share at all is a GUESS. If refused, download them signed in as the child.

## Why this should work

| Claim | Mark | Source |
|---|---|---|
| A Chromebook can hold several Google accounts for one person, to use together on websites | DOCUMENTED | [2] |
| ChromeOS lets one be added unless `SecondaryGoogleAccountSigninAllowed` is false. Unset means allowed (child accounts excepted, and ours is not one) | DOCUMENTED | [3] |
| For an ordinary personal account, ChromeOS adds it with no further policy check (the code says that policy "does not apply to non enterprise" accounts). Google's sign-in server could still refuse: not visible in the code | DOCUMENTED, server side GUESS | [4] |
| An organisation can insist its account is only ever the main one. So a school account may be refused | DOCUMENTED | [4] |
| Our guide already leaves second accounts allowed | DOCUMENTED | `leftajar/INSTALL.md:169` |
| Leftajar pictures windows and tabs, not Google accounts. It does not ask for the `identity` permission | DOCUMENTED | `leftajar/extension/src/minute.ts:147,161`, `release/src/check-package.ts:39` |
| So a homework document opened as the second account is pictured like any other page | GUESS until test 3 | |

## Rehearsal (pretend child, one spare personal account, about 20 minutes, GUESS)

Needs test M6.1 (a managed account on that laptop) to have passed. Use a spare account, never a child's.

| # | Do | Pass |
|---|---|---|
| 1 | In the pretend child's session: Settings, Accounts, Add Google Account, the spare one | It is listed. No error page |
| 2 | In a tab, switch to it, open its Doc, type a line. Read it on another computer | The line is there |
| 3 | Wait three minutes. Look at the parent page | A picture of that Doc, words readable |
| 4 | With that account showing, open childline.org.uk | "Not pictured" |
| 5 | Restart the laptop, sign in as the pretend child, open the Doc | Still signed in to both. Repeat after a week |
| 6 | Remove the spare account in Settings, Accounts, and open the Doc on another computer | Unchanged |

**If 1 or 2 fails, do not move the homework this way.** Use "If it is refused" below, or stay on Family Link.

## Moving day

Only after 0.2 has passed its gates in `docs/swarm/TEST-PLAN.md`. One child at a time, on a weekend, with nothing due on Monday.

**Rescue first: what lives only on the laptop.**

1. On each laptop, sign in as the homework person, Wi-Fi on. Open what they last worked on and wait until it says it is saved to Drive. Offline changes may be on that laptop only.
2. Upload its Downloads and My files to that account's Drive. Open one. Do the same for the old Family Link person if it is to come off. A Google Doc "file" in Downloads is only a pointer: the document is already in Drive.

**Then move in, on every laptop the child uses.**

3. Sign in to the new account. Join Leftajar. See a picture and a limit work.
4. Settings, Accounts, Add Google Account: the homework account. A parent can type the password.
5. Bookmark that account's Drive as **My work**. Show the child the round picture at the top right. Links and `docs.new` may open as the main account (GUESS), so new homework starts from the bookmark.
6. Open three documents, old and recent. Type a word. A parent sees it on their own device, and sees a picture of it.
7. Open each school website and sign in. "Sign in with Google" can still pick the homework account.

**Only when 3 to 7 pass, shut the old doors.**

8. Take the homework person off the sign-in screen. If a parent owns the laptop, do it inside Manage other people; if not, use Remove account at the sign-in screen. This deletes its files on that laptop only, which is why step 2 came first. **Delete no Google account.**
9. Press Add Person. A laptop owned by the Family Link child must ask for a parent code. A parent's laptop must refuse (sign-in limit on, guest off).
10. Shut or shrink the old Family Link account as step 2a of the exit plan says. Set the daily limit. Do not use Lock: it ends at the daily reset.

**What the child is told:** "Your work has not moved. It is inside your new name, under My work. We can see it in the pictures, the same as anything else on the screen."

## The way back

Nothing was moved, so there is nothing to carry back. In this order, so there is never a gap:

1. Put the old Family Link limits back.
2. Sign in to the old account and **see the limits work**.
3. Add the homework account back as a person (parent code, or allow it in the sign-in list). Open the last thing they did: it is there.
4. Look in the new account's Drive and Downloads for anything made there by mistake, and copy it out.
5. On the parent page, check **Last heard from** is now **and** there is no "Still to arrive". The second alone is not enough: it is the laptop's last report, so it says nothing about minutes taken since the laptop went quiet (`leftajar/parent/src/parent-page.ts:309`, DOCUMENTED).
6. Only then remove the new account from the laptop. Keep it at Google.

Target: under ten minutes (row RF4). GUESS.

## If it is refused

Still do not copy. **Share.** In the homework account, select the school folders and files, Share, the new account as Editor, "Allow editors to change permissions and share" unticked [1].

- The files stay the homework account's. Their space is counted only against the owner [5]. So a free account with no space of its own should be able to edit them (GUESS: test it).
- Someone who does not own a file cannot delete it, only remove it from their own Drive [6].
- The child's unit must accept files from outside. Do **not** use "Allowlisted domains": it shuts out personal accounts [7].
- New work: a parent makes a few blank Docs in a shared folder, from the homework account. The child renames one and writes in it. It should cost the child's account no space (GUESS).
- A school that blocks outside sharing blocks this too. Then school work stays where it is, on a parent's computer or on Family Link.

## Why not copy the documents

`docs/topics/migration.md` copies them. That is more work and more to go wrong:

- A copy is a new file with a new link. Old versions stay behind, and folders are made by hand (`docs/platform/25.md`, DOCUMENTED).
- A copy needs somewhere to live. Google lists a free account's storage as "None" unless paid licences elsewhere lend it [8]. Whether a free account can hold a new Doc is still open (test M6.3). Adding the homework account does not depend on it.
- There are then two sets of documents, and going back means copying again. Ownership cannot be handed from a work account back to a personal one [9].

## What it gives up

- **Two Google accounts, not one.** One sign-in and one set of rules, but the brief says one account per child. A parent must accept that reading.
- **Offline homework.** Docs allows one offline account in each browser profile, and switches it on by itself on ChromeOS [10], most likely for the main one (GUESS). With no internet, documents in the second account would not open. If a child needs that on trips, test it first or do not use this.
- **The Files app shows the main account's Drive only** (GUESS). Homework is opened in the browser.
- **The door for second accounts stays open.** A child can add any Google account, someone else's included. It should still be pictured and limited (GUESS, test 3). `docs/platform/13.md` advises blocking. Applying that block would take the homework account off the laptop, so do not, for a child who uses this.
- **The homework account keeps its own Google settings.** Its mail and chat, if it has them, open inside the session. They are pictured.
- It does nothing for Android games. Any there are stay with the old account.

## Lines to change elsewhere (not made)

1. `leftajar/INSTALL.md:371`: replace "copy out what is wanted, then take it off each laptop" with "add it inside the child's new account, open a document there, then take it off each sign-in screen".
2. `leftajar/INSTALL.md:368`: drop "lock each of the child's laptops in Family Link, or". A lock ends at the daily reset (the exit plan, source 3).
3. `docs/future/family-link-exit/PLAN.md` step 2a: "once its files are copied" becomes "once it works inside the new account".

## Cost

£0. About 20 minutes to rehearse, about 45 for a first child and less for any after (GUESS). Once each half term a parent downloads the homework account's Drive, because an account we did not set up may not last (GUESS).

## Sources

All read 23 December 2026. Google help pages show no date. Chromium is tag 158.0.8127.138.

1. Share files: https://support.google.com/drive/answer/2494822?hl=en-GB
2. Accounts on a Chromebook: https://support.google.com/chromebook/answer/9255194?hl=en-GB
3. https://chromium.googlesource.com/chromium/src/+/refs/tags/158.0.8127.138/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountSigninAllowed.yaml
4. https://chromium.googlesource.com/chromium/src/+/refs/tags/158.0.8127.138/chrome/browser/ui/webui/signin/ash/signin_helper.cc (lines 102 to 195), and `inline_login_handler_impl.cc` beside it
5. Storage questions, 17 December 2026: https://knowledge.workspace.google.com/admin/storage/google-workspace-storage-faq-for-admins
6. Delete files: https://support.google.com/drive/answer/2375102?hl=en-GB
7. External sharing, 17 December 2026: https://knowledge.workspace.google.com/admin/drive/manage-external-sharing-for-your-organization
8. Editions: https://docs.cloud.google.com/identity/docs/editions
9. Transfer ownership: https://support.google.com/drive/answer/2494892?hl=en
10. Work offline: https://support.google.com/docs/answer/6388102?hl=en-GB
