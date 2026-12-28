# Plan: school accounts on a home Chromebook

## Verdict: NEVER build code for this

One guide change and a short checklist for a parent do the whole job, at no cost. The school account, if there is one, goes **inside** the child's Leftajar session. It never becomes a person on the sign-in screen, because Leftajar sees nothing there.

Written 22 December 2026 from a research note and a challenge to it. Where they differ, the challenge wins. Nobody has tried a real school account.
**PROVEN** = seen in our own lab or read in our code. **DOCUMENTED** = a vendor page or Chromium source says so. **GUESS** = reasoning. Links are at the end, all read 22 December 2026.

## What you need to know first

- Leftajar is a replacement for Google Family Link: a Chrome extension put on Chromebooks by policy, a server at home and a parent web page. It takes one picture a minute. The laptops are not enrolled, so the child's managed family account carries the policy.
- A child stays on Family Link until version 0.2 (limits and blocking) is proven. The old account is never deleted.

| Where the school account is used | School's Chrome rules and extensions | Leftajar | Mark |
|---|---|---|---|
| Added inside the child's session | Do not arrive | Carries on | DOCUMENTED [1], untested by us |
| A person on the sign-in screen | Run | **Does not run. No pictures, no limits** | DOCUMENTED [1] |
| A Microsoft account | It is only a website to us | Carries on | DOCUMENTED [2] |

The school's **account** rules still apply inside our session, because Google applies them on its servers. So "not available" may be the school's choice. DOCUMENTED [3].

**The laptop's owner decides how the sign-in screen is guarded:**

| Owner | "Add person" | Do |
|---|---|---|
| Child's Family Link account | Asks for a parent code. Guest is fixed off. "Limit who can sign in" cannot be turned on. DOCUMENTED [4][5] | Leave it. Keep the code private. **Do not wipe** |
| A parent | Open until limited. DOCUMENTED [5] | Limit on, guest off. Both held in our lab. PROVEN (VM test 12) |
| Child's managed account | Open, and the child holds the switches. GUESS | Avoid. After any wipe, a parent signs in first |

The code is asked for when a person is **added**, not each time they sign in. A school account that is already on the sign-in screen is an open way round Leftajar. That is why step 1 matters most.

## Smallest useful version

A parent looks at each sign-in screen (step 1), and second Google accounts are blocked by default (steps 2 and 3). If the school uses its own login, or Microsoft, no other Google setting is needed. The block covers Google accounts only. DOCUMENTED [6].

## Steps, in order

### Step 1. A parent looks. Now, about ten minutes

Ask at home before writing to the school: how does the child sign in to homework today, with a Google account, a Microsoft account or a code? Has any homework at home not worked?

On each laptop, at the sign-in screen, note each person, and which one is the owner (Settings, Privacy and security, Manage other people names them).

Write it down, with a letter for each laptop and the date. No names, school, domain, email or serial number. **If nothing is written, this step is not done. Ask for it before anything else.**

**If the school account is already there:** a parent copies anything saved only on the laptop, then removes that person from the sign-in screen. This clears their files on that laptop. It does not delete the account.

**If a child's old account owns the laptop, keep it on the laptop.** The parent code depends on it. Take an old account off a laptop only if it is not the owner.

### Step 2. Change the guide. Any time

Find every copy, in `leftajar/` and in the 0.2 trial copy: `grep -rn "Leave \*\*Sign-in to secondary accounts" leftajar --include='*.md' --exclude-dir=node_modules`
On 22 December there were two: `leftajar/INSTALL.md` line 104 and the trial copy's `INSTALL.md` line 102. Both need this:

```diff
-Leave **Sign-in to secondary accounts** as it is. Blocking it would shut out a school account.
+Set **Sign-in to secondary accounts** to **Block users from signing in to or out of secondary Google Accounts**. In `chrome://policy` this is `SecondaryGoogleAccountSigninAllowed`, `false`. Sign out and in again for it to take hold. It takes any other Google account off this person's session. Nothing is deleted at Google.
+
+Change it only for a child who needs a school Google account at home. Then choose **Allow users to only sign in to the Google Workspace domains set below** (`AllowedDomainsForApps`), and list every domain of your own and the school's. The sign-in box still opens for other accounts. Google should then refuse them. **Unproven**: try one before trusting it.
+
+Never add a school account at the sign-in screen. Leftajar does not run there. After any wipe, a parent signs in first.
```

Blocking is the default because it is the better proven of the two. In our lab it greyed out the button and refused the web page; with the domain list both sign-in boxes still opened. PROVEN (test 8). It also shuts out any brother's or sister's account.

### Step 3. A parent sets it, on `Trial` first

Google Admin: Devices, Chrome, Settings, Users & browsers, unit `Trial`. A parent does this by hand. Run test A. Then set the same on the shared `Leftajar` unit, and see **Inherited** on a child's unit (project ruling, 22 December 2026), **before** the real child's first sign-in, when there is no second account to lose.

**Stop here unless a child has a school Google account that they need at home. A Microsoft school goes to step 5.**

### Step 4. Only for a school Google account

1. A parent changes `Trial` to the domain list and runs tests B to F with the pretend child. The parent types every password. Do it in the holidays, never the night before homework is due.
2. If they pass, set that one child's unit the same way. Any other child stays blocked.
3. In the child's session, add the school account in Settings, Accounts.
4. With the school account showing, make one bookmark for school. Show the child the round picture at the top right. The likely nuisance is a page opening as the wrong account. GUESS.
5. Tell the child: "Your school can also see what is in your school account."
6. If adding fails, try once on a phone hotspot. ChromeOS asks a Google server first and refuses if it gets no answer [7]. An advert blocker on the network, where there is one, could look like the school saying no. GUESS.

### Step 5. Only for a Microsoft school, and only once 0.2 is in use

Version 0.2 has no built-in Microsoft homework sites. PROVEN (`builtInSites` in `contract/src/sites.ts`, in the 0.2 trial copy). Word and Teams would follow the "unlisted" rule and could use up fun time.

A parent adds them in the parent page, "Homework and other sites", as homework. That stores `{ domain, path: null, kind: 'school' }` in `RulesDraft.sites`. No code. **Never put them in `builtInSites`**: that package is public.

- Open the child's real work and write down each address. Add only those seen. Expect `cloud.microsoft` and the school's own `something.sharepoint.com`.
- Use the school's own SharePoint address, not all of `sharepoint.com`. Leave out `live.com`, which serves personal accounts too.
- If addresses end in `.mcas.ms`, the school is passing pages through Microsoft's control [8]. Add the full address, not all of `mcas.ms`. If the school refuses Chromebooks, ask. Do not disguise the browser.

## Tests

**Fail today:**

| Check | Today | Pass |
|---|---|---|
| The grep in step 2 | Two lines | None, and `grep -l SecondaryGoogleAccountSigninAllowed` finds both guides |
| A note lists each sign-in screen | No note | Every laptop listed, no school account as a person |

No code changes, so no unit test is proposed. **Not known today**, on a real Chromebook with the pretend child:

| # | Do | Pass |
|---|---|---|
| A | Block set. Settings, Accounts, then `accounts.google.com/AddSession` in a tab | Button grey, page refuses |
| B | Domain list set. Note `chrome://policy` and `chrome://extensions`. Add the school account. Look again | Added. No school rule or extension appears |
| C | Try a spare personal account, from Settings and from a Google page. Then set the list with that account **already** added, sign out and in, open Drive | Refused every time. **If not, stop: go back to blocking** |
| D | Use Classroom as the school account for five minutes, restart, open the bookmark, open a real task, do not hand it in | Five pictures, none missing but sign-in pages. Still the school account |
| E | `ForceYouTubeRestrict` at 2. Find a hidden video. Open it as the family account, then as the school account | Hidden both times |
| F | Child owns the laptop: look at "Limit who can sign in" and guest, then sign out and press "Add person". Parent owns it: try to add the school account | Child: switches locked, code asked for, stop there. Parent: refused |

Test E matters because Google says a school's YouTube level overrides network or device settings for its signed-in pupils, and its example is a looser one winning. DOCUMENTED [9]. That it beats our setting is a GUESS. If it fails, close YouTube for that child or accept it knowingly. See `../youtube/`.

**Gate before a real child moves:** step 1 done, and tests A and F pass. With a school Google account, B, C and E too.

## What a parent must decide

1. Does any child need a school Google account at home? If unsure, no. If test E then fails: close YouTube, or accept the school's level?
2. Whether to write to the school. Send only two questions: "Which system and sign-in do you use?" and "Can it be used on our own Chromebook?" Do not raise the pictures until the parents agree how to put it. Google Classroom can also email parents a summary of missing work, if the school allows it [10].

## Cost, privacy and undoing it

- **Cost:** £0 to set up and to run. Look again each September and at a change of school.
- **Privacy:** blocking collects nothing. Adding a school account means pictures will show school pages, and sometimes other children's names. Keep them in the family, delete on time, and send a school only the one picture that matters. The school's own monitoring extension should not arrive in our session, so a parent may be the only one seeing the screen. GUESS. Help sites stay unpictured whichever account is in use.
- **Undo the block:** choose "Allow users to sign-in to any secondary Google Accounts". Accounts it removed do not come back by themselves. A parent adds them again. **Undo a school account:** remove it in Settings, Accounts, and block again. Its work is untouched.
- **If homework breaks:** the child uses a parent's computer that evening, or their old Family Link account. For the old account, a parent first puts its limits back, and on a parent-owned laptop allows it and adds it again. (Project ruling, 22 December 2026.) Sort it out later.

## When to stop

- After step 3, if no child needs a school Google account. This is the likely end.
- If test C fails. Do not build an account detector to make up for it. Use a parent's computer for that work.
- If the school insists that its own extensions run, or lends its own Chromebook. That laptop is the school's. Use house rules.
- Never build account switching, picture labels by account, a link to Classroom, or a detector for the sign-in screen.
- Look at this again only if a child changes school, Android apps are turned on (the domain list may not reach them, GUESS), or supervision of an owner's old account ends, which would probably end the parent code (GUESS).

## Links

"No date" means none was seen. Chromium files are the main branch, read 22 December 2026. Items marked * were read by the earlier agents, not again for this plan.

1. Google, extensions follow the family account, written about Family Link: https://support.google.com/chrome/a/answer/9773702?hl=en (no date). Policy text*: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountUsage.yaml
2. Domain list, Google addresses only: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AllowedDomainsForApps.yaml
3. Google, access by age*: https://support.google.com/a/answer/10651918?hl=en (no date)
4. Owner switches fixed for a child: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/settings/supervised_user_cros_settings_provider.cc
5. When the code is asked for: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc . If ChromeOS cannot tell who the owner is, it skips the code
6. Removing second accounts: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/account_manager/account_manager_policy_controller.cc . The three choices: https://support.google.com/chrome/a/answer/2657289?hl=en (no date)
7. The check on adding*: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/webui/signin/ash/signin_helper.cc
8. Microsoft, session control*: https://learn.microsoft.com/en-us/defender-cloud-apps/proxy-intro-aad
9. Google, YouTube settings: https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings?hl=en (no date)
10. Google Classroom summaries*: https://support.google.com/edu/classroom/answer/6388136?hl=en (no date)
