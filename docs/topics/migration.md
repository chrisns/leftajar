# Migration: one managed account per child

Date: 2026-12-22. Nothing was changed in any Google account, and nothing here has been tried on a real account or laptop.
Marks: **[G]** a Google page I opened today, linked. **[S]** a sibling report in `findings/` or among the other design reports. **[J]** my judgement. **[test]** must be proved in the trial.

## Answer

**It is a copy, not a move.** Google does not let a personal account hand a Drive file to a work or school account [G1]. So a child gets a new managed account, the documents are *copied* in, and the old accounts stay alive as the archive and the way back.

1. **Create the managed account beside the old ones.** Never convert or delete the Family Link account.
2. **Copy documents, bookmarks and a few passwords.** Leave Play purchases, YouTube history, photos and old mail where they are.
3. **Try one child, one laptop, one school week**, with the Family Link account still on that laptop.
4. **Before any of that, spend an hour with a pretend child account** to answer one question: can a *free* managed account create and edit Google Docs on a family domain? Google's own pages point both ways (below). The cost of the whole plan hangs on it.

If a school issues its own Google account, that account cannot be merged into a family one. "One account" then means one *laptop sign-in*, with the school account used inside it.

## First: what is the homework account, if there is one?

A child may already do homework in an account separate from the Family Link one. Its kind changes the job.

| It is | What to do | Difficulty |
|---|---|---|
| **A. A personal Google account** (Gmail or Family Link) | Copy its Drive into the new account | Moderate |
| **B. Already on a family Workspace domain** | Keep it as THE account. Copy the Family Link account's documents in. No move needed for homework. Look at its licence: if it is on the free edition and already makes Docs, the big question below is answered | Easiest |
| **C. Issued by the school** | Leave it alone. Use it as a second account inside the child's session, or keep schoolwork only there | Easy to do, but depends on school settings |

In case B, if a different account on the domain is wanted, ownership can be transferred inside one organisation, and an administrator can do it in bulk [G1].

## Free or paid

| | Cloud Identity Free, £0 | Workspace Starter, £5.90 per child per month plus tax [G2] |
|---|---|---|
| Browser policy and Chrome sync | Yes [G3] | Yes |
| Gmail and Calendar | No [G3] | Yes |
| Drive storage | None of its own, but the table says it can use the organisation's paid Workspace pool [G3] | 30 GB added to the pool [G4] |
| Docs editing | Table lists Drive and Docs features for the free edition [G3]. **[test]** | Yes |
| Shared drives inside your domain | View only as a member; may edit a file shared to them directly [G5] | Member access as usual |
| Google's import tool | Asks for a licensed user with Gmail and Drive on [G6]. **[test]** with Drive only | Yes |

**The contradiction.** The editions table [G3] says free users can draw on paid pooled storage. Another Google page gives removing a Workspace licence as an example of a user *losing* Drive, after which their files cannot be shared outside the organisation [G7]. So do not plan on "buy one month, import, then drop the licence" until a pretend account has survived exactly that.

**Billing trap.** If automatic licensing is on, every new user on the domain gets a *paid* licence. Google says to turn it off if you want free users [G8]. Check before creating the first child, and look at the bill preview after.

**If free Docs fails,** choose between paying for the children, or keeping documents in the school account (case C). Do not solve it by giving one child two accounts. Young children probably do not need Gmail [J], which is the main thing the paid tier adds.

## What moves, what does not

| Thing | Moves? | How, and what is lost |
|---|---|---|
| **Drive and Docs** | Copy | See next section. New copies have new links, so links already handed to a teacher still open the *old* file [J] |
| **Version history** | No | The import tool brings only the latest version, and no shortcuts [G9] |
| **Gmail** | Paid only | Import tool copies messages and labels [G9]. Otherwise keep a Takeout archive. Do not use "check mail from other accounts": it closed to new users this year and ends January 2027 [G10] |
| **New mail to the old address** | Not automatic | Tell people who write to the old address about the new one. Google's forwarding page [G11] does not say if an under-13 account may forward **[test]** |
| **Calendar, contacts** | By hand | Export through Takeout, import what matters. Contacts come out in a standard format [G12]. Often quicker to retype |
| **Photos** | Leave | Takeout, or partner sharing and then saving [G13]. Saved photos would eat into any pooled storage. Put a copy in a parent's archive instead [J]. Whether partner sharing works from a supervised child to a managed account: **[test]** |
| **School Classroom membership** | No | Belongs to the account that joined. See below |
| **Play purchases, game progress** | No | Licences do not cross Google accounts [G14, independent expert]. Apps installed under the old account will not appear for the new one [J]. List paid games *before* starting |
| **Family Library** | No | Needs a family group, which a work account cannot create [G15]; Google's YouTube page also bars it from joining a family plan [G16]. Sibling report rates membership as impossible [S1] |
| **YouTube** | No | Supervised levels, history and family-plan benefits do not come [S1, G16]. Re-subscribe to the few channels that matter, and write down playlists. I found no Google transfer route, only third-party tools: skip those |
| **Bookmarks** | Yes | Export as an HTML file, import on the Chromebook [G17] |
| **Passwords** | Yes | Export to CSV, import [G18]. The file is readable by anyone, so delete it. For fewer than ten, retype |
| **Passkeys** | Recreate | Sign in to each site and add a new one [J] |
| **"Sign in with Google" sites** | One by one | The easiest thing to forget. A learning site joined with the old Google account will see a stranger. Change the sign-in on each site *while the old account still works* [J] |
| **Family Link settings** | No | Rewrite as Leftajar's rules. Managed accounts cannot be supervised by Family Link [S1] |
| **Files saved on the laptop** | Only if copied | A factory reset erases them [G19]. Enrolment needs a reset |

### Turning the existing account into a managed one
Not possible here. Google's conversion tool works only for personal accounts whose address is on your own domain, and it refuses anyone in a family group [G20]. A child under 13 cannot be taken out of the family group without deleting the account or passing supervision to another parent [G21].

## Copying the documents

Count first. The size decides the method.

| Method | Use when | Notes |
|---|---|---|
| **1. Share, then "Make a copy"** | Up to about 50 files | Free. Stays a Google Doc. The copier owns the copy [G22]. Folders cannot be copied, so make those by hand. Comments are optional |
| **2. Google's import tool** | More files, and the target is licensed | Admin console, super administrator only. Copies personal Drive and Gmail and leaves the source untouched [G9] |
| **3. Takeout, then upload** | Safety archive; last resort for moving | Works without any licence. Docs come out as Office-style files, so layout can shift [J] |

"Transfer your content" in Google Account settings is **not** for this: only school accounts have it, and only if the school allows it [G23]. It does help in case C when a child leaves the school.

Traps in the import tool [G6]:
- The old account must approve the request within 24 hours. Whether a *supervised under-13* account can approve it is unknown **[test]**.
- A second run brings new files but **not edits** to files already copied. So stop editing in the old accounts *before* the first run.
- One import must be closed before the next starts. A child with two old accounts needs two, in turn. Re-doing a closed one can create duplicates.
- It gives itself wide access to the domain while running, and removes it when you exit. So do exit.
- External sharing must be on for it to work [G24]. "Make a copy" and going back need it too. Turn it on for the children's unit for the migration and trial only, then tighten it.
- It makes a temporary shared drive on the receiving side. Leave that alone until the import is closed [G24].
- If the old account's storage is full, Docs, Sheets and Forms are skipped [G9].

**Avoiding a muddle:** in each old account first make one top folder, "From laptop account" or "From homework account", and put everything the child owns inside. The two sets then arrive side by side. Sort them *with* the child later; do not merge by script.

**Check it worked:** same number of files per folder; open the five that matter most; edit one as the child; confirm the child is the owner; confirm anything shared by *other people* was not silently missed.

## School Classroom

- Google's join table [G25] depends on both the account type and what each organisation allows. Cloud Identity is not in the table.
- A school on the standard free Education edition can only admit its own domain or domains it has listed [G25]. A family domain would need adding by the school. Do not plan on that.
- So **leave class membership exactly where it is.** Do not leave or rejoin a class.
- If the class was joined with a *school* account: add it inside the child's browser. Allow it with the setting that lists permitted Google domains, naming only the family's and the school's [G26], and do not turn off extra accounts altogether.
- **It might be refused.** ChromeOS checks whether the school permits its account as a second one, and the Family Link path skips that check, so something that works today can stop [S1]. Prove it early.
- Never add the school account on the laptop's sign-in screen. Leftajar's controls would not run there [S2].
- If the class was joined with the old *personal homework* account, ask the teacher before moving. Until then keep that account open for school. Finish and hand in current work first.
- The school may use some other app, with its own login. Then this whole section is one check: does the child still get in?

## The phone or tablet problem

If a child also has an Android device under Family Link, the old account must live on there. That is fine for games, photos and location. It could quietly bring back two sets of documents, because a supervised child may only add a *school* account beside their own [G27].

**Rule: documents live in the managed account only.** Block Docs and Drive on the phone in Family Link. If the child needs to read homework there, share that folder to the old account as *view only*. If given edit rights, new files made on the phone would belong to the old account again.

## Order of work

Rules that hold throughout:
- **Copy, never move. Delete nothing.**
- **Never remove the child from the family group** and never delete the Family Link account. Under 13, removal can disable the account and lead to deletion [G28].
- Do the copying on a parent's computer, so the child's laptop is never loosened for it.
- One child at a time.

| Step | Do | Go on only if |
|---|---|---|
| **0. List** | For each account: number of files, paid apps, sites using "Sign in with Google", passwords, school logins, who emails them. Ask the school which account and system it uses | You can name case A, B or C |
| **1. Pretend child** | Check automatic licensing. Make a test user in its own organisational unit. Try: new Doc, edit, upload, share, second Google account in the browser. If tempted by the one-month licence, remove it and look again a week later. **Then probe the real Family Link account, harmlessly:** share one file to the test user and copy it; start a small Takeout; if the test user is licensed, send the import request and see if it can be approved | Docs works free, or you have decided to pay. At least one copying method works from the *real* old account |
| **2. Safety copy** | Takeout for every old account, stored by a parent, opened to prove it works. Google says it can take minutes to days [G12]. If a child account is refused Takeout, download the Drive folders by hand from drive.google.com, signed in as the child | Archive opens |
| **3. Real account** | Create the first child's account and set policies *before* first use. Turn off Gemini and unneeded services [S2] | Sign in once in a fresh Chrome profile on a parent's computer: the browser rules show in `chrome://policy` |
| **4. Freeze and copy** | Pick a weekend. Tell the child: "use nothing on the old accounts until Sunday". Copy, check, sort, move site logins | Checks above pass |
| **5. Trial** | **Only once Leftajar's control is installed and proven on the new account** (see below). One laptop, no wipe. Add the new account as another user beside the Family Link one. Five normal school days | Pass mark below |
| **6. Settle** | Wipe and enrol *if* the device licence question is answered yes. Copy laptop files off first | Second bypass check passes |
| **7. Any other child** | Repeat from step 2 | |
| **8. Retire** | After a full half term: remove the old accounts from the laptops. **Do not delete them** | |

A school break suits steps 0 to 2. Do not start step 5 in the first week of term, or before a big hand-in [J].

### During the trial
- **The new account is outside Family Link from its first minute.** Until Leftajar's time limits, blocking and activity view work on it, it is just the old unlimited homework account under a new name. Steps 0 to 4 do not need Leftajar; step 5 does. If the software is late, stop after step 4 or run a documents-only trial with a parent in the room and a short allowed-sites list set by browser policy.
- The Family Link user on the laptop is both the safety net and an escape hatch: Leftajar's extension does not follow it [S1]. Family Link limits are per device [G29], so set that laptop's leisure limit very low, and tell the child why.
- Take any separate *homework* account off the laptop, or it remains an unlimited way round. Keep its password with a parent.
- If the laptop is later enrolled, Family Link users can still be allowed on it by policy [G30]. Use that only for a short trial.

**Pass mark:** five school days; every piece of homework found and handed in from the one account; no login to either old account needed for schoolwork; every school site opens; the child can say where their work is. One missed hand-in caused by the move means stop and fix.

## Going back

| When | How | What it costs |
|---|---|---|
| Steps 0 to 4 | Carry on with the old accounts. Suspend the new one | Nothing |
| Step 5 | Sign in as the Family Link user; restore its limits; put the homework account back | Work made that week must be copied back: share it and "Make a copy" from the old account. Keep external sharing on for that |
| Step 6, enrolled | Copy files off, release the device from management *properly*, wipe, sign in with Family Link | A wipe. Wiped devices re-enrol themselves by default, so release comes first [S2] |
| Step 8 | Add the old account back, using a new wipe if it needs to be first on the laptop | Growing: two sets of documents again |
| Someone deletes the Family Link account | A parent can restore it for a limited time, unless the family group was deleted too [G19] | Possibly everything. This is why nobody deletes |

Set a yearly reminder to sign in to each old account. Google may delete personal accounts unused for two years; an account that has bought a digital item is among the exceptions [G31].

**Point of no return:** there is none unless something is deleted. That is the main strength of this plan.

## What to tell the child

"Your work now lives in one place. Homework does not use up your fun time. Your old account is still there with your games and photos, and we have not thrown anything away. We can see which sites are used on the laptop, and here is the list of what we see." Show them the new folder before asking them to use it.

## Questions for a parent

1. If there is a homework account, is it personal, on a family domain, or from the school?
2. Does the school use Google Classroom, or something else, and who issued the login?
3. If there is a family Workspace, which edition is it, and is automatic licensing on?
4. Does the child really need email? If not, free may be enough.
5. Which paid games or apps would be missed on the laptop?
6. Does a child also use an Android phone or tablet with Family Link?

## Not verified

- Whether Cloud Identity Free gives working Docs on the pooled storage of a paid edition, and what happens to files after a licence is removed.
- Whether a supervised under-13 account can approve the import, use Takeout, share outside the family, or forward mail. Google's restore page implies a child's data can be downloaded [G19], but does not show the steps.
- Whether the school allows its account as a second one in a managed session.
- Whether `AllowedDomainsForApps` lets the school account in and keeps others out on a ChromeOS laptop.
- Google's pages on Gmail, Photos and Classroom for supervised children (families/answer/7100427, 7103261, 7685480) and on moving YouTube content were blocked by Google's rate limit. I did not work round it. Nothing above relies on them.
- Nothing was tested in an account, the Admin console or on a Chromebook.

## Sources

Opened 2026-12-22 unless marked.

- G1 https://support.google.com/drive/answer/2494892?hl=en&co=GENIE.Platform%3DDesktop and https://developers.google.com/workspace/drive/api/guides/transfer-file
- G2 https://workspace.google.com/intl/en_uk/pricing (read through a page summariser; it also reported a half-price introductory offer from 5 January 2027, check it)
- G3 https://docs.cloud.google.com/identity/docs/editions
- G4 https://knowledge.workspace.google.com/admin/storage/google-workspace-storage-faq-for-admins
- G5 https://knowledge.workspace.google.com/admin/drive/set-up-shared-drives-for-your-organization
- G6 https://knowledge.workspace.google.com/admin/migrate/import-email-from-a-gmail-account
- G7 https://support.google.com/a/answer/60781?hl=en
- G8 https://docs.cloud.google.com/identity/docs/how-to/how-licensing-works-for-cloud-identity
- G9 https://knowledge.workspace.google.com/admin/migrate/whats-imported-from-gmail-and-google-drive
- G10 https://support.google.com/mail/answer/16604719?hl=en
- G11 https://support.google.com/mail/answer/10957?hl=en
- G12 https://support.google.com/accounts/answer/3024190?hl=en
- G13 https://support.google.com/photos/answer/7378858?hl=en
- G14 https://bayton.org/android/android-enterprise-faq/managed-play-paid-apps-no-longer-available/ (through a page summariser)
- G15 https://support.google.com/googleplay/answer/7007852?hl=en
- G16 https://support.google.com/youtube/answer/7507349?hl=en
- G17 https://support.google.com/chrome/answer/96816?hl=en
- G18 https://support.google.com/chrome/answer/13068232?hl=en
- G19 https://support.google.com/families/answer/9182020?hl=en
- G20 https://support.google.com/a/answer/6178640?hl=en
- G21 https://support.google.com/families/answer/6286986?hl=en
- G22 https://developers.google.com/workspace/drive/api/guides/create-file
- G23 https://support.google.com/accounts/answer/6386856?hl=en
- G24 https://knowledge.workspace.google.com/admin/migrate/troubleshoot-a-gmail-and-google-drive-data-import
- G25 https://support.google.com/edu/setup/answer/6173514?hl=en
- G26 https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AllowedDomainsForApps.yaml
- G27 https://families.google/intl/en_uk/familylink/faq/
- G28 https://support.google.com/families/answer/9055704?hl=en
- G29 https://support.google.com/families/answer/7103340?hl=en
- G30 https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Signin/DeviceFamilyLinkAccountsAllowed.yaml
- G31 https://support.google.com/accounts/answer/12418290?hl=en
- S1 `findings/family-link-baseline.md`, sections 6 and 7
- S2 `findings/platform-enrolment.md` and `homework-model.md` ("One thing that could undo the one account goal")
