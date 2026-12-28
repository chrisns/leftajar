# School accounts and school-run extensions on a home Chromebook

Date: 22 December 2026. Reading only. Nothing was tried on a laptop, in Google Admin or with a school account.

**PROVEN** = seen running in our own lab. **DOCUMENTED** = the vendor's page or Chromium's source code says so. **GUESS** = my reasoning, or a source I could not open in full. There is no PROVEN claim about a real school account anywhere in this file, because nobody here has tried one.

Not repeated from `topics/migration.md`, `topics/homework-model.md`, `topics/uk-school-sites.md` and `swarm/redteam/4.md`: what moves between accounts, Classroom membership, site address lists, and siblings sharing a laptop.

## The answer

**Build nothing. Add the school account inside the child's Leftajar session, and never as a person on the sign-in screen.**

- **Inside the session,** our pictures and rules carry on. The school's policies and extensions do not arrive.
- **On the sign-in screen,** it is the reverse. The school's rules and extensions run, and Leftajar sees nothing. A child who knows their school password can do this without help, so it is a **ready-made way round Leftajar**. Closing it is a laptop owner's setting, not code.
- **A Microsoft school** is only a website to us. No Google setting controls it. The one real risk is that the school refuses Chromebooks.

Three things to do, all free:

1. Close the sign-in screen (section 3).
2. Allow only the family's and the school's Google domains (section 4).
3. Ask the school six questions (section 9). Which platform it uses decides most of this.

## 1. Which rules apply where

| How the school account is used | School's policies and extensions | Leftajar | Mark |
|---|---|---|---|
| Added inside the child's session, in Settings or on a Google page | Do not apply. The policy text says a managed account receives policies only as the primary account [1] | Runs as normal | DOCUMENTED, untested |
| Added as another person on the sign-in screen | All of the school's user settings, including forced extensions | Does not run | DOCUMENTED for policies [1][2]. GUESS for each school's own extensions |
| Opened beside the child's session as a second signed-in person | Its own rules in its own windows | Cannot picture those windows. `INSTALL.md` already blocks it. Google's default also stops a managed user joining as the second person [3] | DOCUMENTED |
| Used as a Chrome profile on a parent's Windows or Mac computer | May apply, if the school manages Chrome that way | Not there | DOCUMENTED [4][5] |
| A Chromebook the school owns, or one enrolled in its scheme | The school controls the device | Do not plan on it. See section 7 | DOCUMENTED |

**One correction to our notes.** `migration.md` warns that a school may refuse its account as a second one, and that the Family Link path skips this check. The check is real: ChromeOS asks a Google server, and the source shows the Family Link path is not blocked by it [6][19]. But Google's help says the setting is **"Not available for Education domains"** [2]. So a school on Google's Education edition should not be able to refuse us this way. DOCUMENTED. The risk is lower than we wrote, not zero.

**A trap inside it.** If the check fails for any reason, ChromeOS refuses the account [7]. It calls `secureconnect-pa.clients6.google.com` [6]. If a home network has an advert blocker, and it blocks that address, that could look exactly like "the school said no". DOCUMENTED for the code, GUESS that it would ever happen. Try a phone hotspot before blaming the school.

## 2. What school software does at home

Schools' monitoring extensions follow the **account**, not the building.

| Product | What the evidence says | Mark |
|---|---|---|
| **Smoothwall Monitor** (UK) | One UK school tells parents it works on any device signed in to a school Google account, even away from school. The maker's guide says a personal Chromebook is covered too, and that schools can switch off unmanaged devices | DOCUMENTED by the school. The maker's page refused me, so that part is a search excerpt: GUESS [8] |
| **GoGuardian** | On by default all day, every day, anywhere, unless the school limits it. Chromebooks only by default. The student must be signed in to Chrome with the school account [4] | DOCUMENTED |
| **Senso** (UK) | Describes itself as for school-owned Chrome devices, with round-the-clock monitoring and a screenshot beside logged typing [9] | DOCUMENTED. Personal devices not stated |
| **Smoothwall filter, Securly, Lightspeed** | All sell an extension that keeps working off site. I found no clear maker's statement about a child's own Chromebook | GUESS |

**Evidence against the obvious answer.** "Signed in to a school account" is loose wording. A school might believe its monitoring covers homework done inside our session. Going by Google's policy text it does not, because the extension never installs. So during homework at home, **the parent is probably the only one watching the screen**. Say so to the school if it matters. The school can still look at what is stored in its own account.

**What this means for the child's page.** One true sentence is worth adding when a school account is in use: "Your school can also see what is in your school account." It needs no code to detect anything.

**Two monitors at once.** Our extension and a school's would only meet if the school's were installed in our session, which we do not do. I found no reason to test it.

## 3. Close the sign-in screen

This is the most useful finding here. A child with a school Google account knows its password and sees "Add person" on the sign-in screen. Google's own page says Family Link controls do not reach a school account added there [10]. Ours would not either.

**Do:** the laptop's owner turns on **Limit who can sign in**, lists only the people who should be there, and turns guest off. It is free and needs no enrolment [11]. DOCUMENTED.

**Unknown:** what happens when the owner is a child's Family Link account. The red team already has that test (`swarm/redteam/4.md`, test 5 L). Raise its priority, and repeat it with the school account as the person being added.

**If it cannot be closed,** the parents' page is the only clue: a laptop that is in use but says "No word". That is weak, because it looks like a fault. Do not build a detector. Put the choice to a parent: talk to the child, or make a parent the owner, which needs a wipe.

**After any wipe, never let the school account be the first in.** A school can require its users to enrol an unowned device at first sign-in. It applies only to the first person on the laptop and only if that user may enrol devices [2][12]. DOCUMENTED. Pupils probably may not (GUESS), but the cost of being wrong is a home laptop under the school's control.

## 4. The setting to change

`INSTALL.md` leaves **Sign-in to secondary accounts** alone, so a school account works. It also means **any** Google account works, including one a friend leaves behind. There is a middle choice.

| Choice in Google Admin | Policy | School account | Other Google accounts |
|---|---|---|---|
| Allow any (now) | none | Yes | Yes |
| **Only the domains listed (use this)** | `AllowedDomainsForApps` | Yes, if its domain is listed | Refused by Google |
| Block all | `SecondaryGoogleAccountSigninAllowed` = false | No | No |

Exact patch for `leftajar/INSTALL.md`, for whoever owns that file:

```diff
-Leave **Sign-in to secondary accounts** as it is. Blocking it would shut out a school account.
+Set **Sign-in to secondary accounts** to **Allow users to only sign in to the Google Workspace domains set below**. List every domain of your own. Add the school's domain only if the school gives the child a Google account. **Unproven** on a laptop that is not enrolled.
+
+Do not choose "Block users from signing in to or out of secondary Google Accounts" if the child has a school account. It also removes one that is already on the laptop.
```

What to know before choosing it:

- **It covers `google.com` pages only.** Chrome adds the list to requests to `google.com` and its subdomains, and Google's servers do the refusing [13][14]. Pages that need no sign-in, YouTube included, still open. DOCUMENTED.
- **It says nothing about Microsoft.** A child can sign in to any Microsoft account, their own included. DOCUMENTED [15].
- **It should shut out a child's old personal account,** and with it "Sign in with Google" on learning sites that were joined with that account. Move those sites first. Adding `consumer_accounts` lets the old account in, but lets every Gmail account in too. DOCUMENTED for the list, GUESS for the sites.
- **"Block all" is destructive.** The source removes every other Google account from that user on the laptop [16]. Nothing is deleted at Google, but the child must add the school account again. DOCUMENTED.
- **The red team's sibling fix still fits.** "Managed account as secondary account" follows the account being added. Setting it on the children's own accounts leaves the school's alone. DOCUMENTED [1], test both.

## 5. Daily life with two Google accounts

**The likely nuisance is the wrong account, not a refusal.** Google usually treats the first account signed in as the default [17]. In our session that is the family account (GUESS). A Classroom or Docs link may then open as the wrong person and be refused: Classroom's message is "You can't use Classroom with this account" [18]. New documents can also land in the wrong Drive.

Do this, in order:

1. Show the child the round picture at the top right, and how to pick the school account. No software needed.
2. Make a bookmark **while the school account is showing**, and use only that for school. The address should hold a number such as `/u/1/`. GUESS: it can change if accounts are removed and added again.
3. Keep school work in the school account and home work in the family account. Do not copy between them each week.

**Not worth building:** switching accounts for the child, or labelling each picture "school account". The number in the address is not reliable enough, and the picture usually shows the round icon.

**The parent's approval step goes away.** Family Link asks a parent before a school account is added [10]. A managed account does not get that flow, because the source uses it only for child accounts [19]. The domain list replaces it.

## 6. If the school uses Microsoft

Word, Excel, PowerPoint, OneNote, OneDrive and Teams work as websites. Microsoft says the Android versions of Office are not supported on Chromebooks [20], so having Android apps off costs nothing here. DOCUMENTED.

What can go wrong, all decided by the school:

| Risk | Detail | What we can do |
|---|---|---|
| **The school refuses Chromebooks** | ChromeOS is not one of the device types Microsoft's access rules recognise. Microsoft's own page suggests a rule that blocks everything unrecognised, and names Chrome OS [21] | Nothing on our side. Ask. Do not disguise the browser |
| **The address changes** | If the school uses Microsoft's session control, pages in Chrome move to addresses ending `.mcas.ms` [22] | In 0.2, add those addresses to homework **only if the child meets them**. Otherwise Word would count as play |
| **A second sign-in step** | Microsoft advises schools not to force this on every pupil [23], but some may | A parent holds the second step |

**Files app:** ChromeOS can show OneDrive in Files. It is off for managed users unless turned on [24]. Leave it off. The website does the job.

**A date to know: 1 January 2028.** On 5 November 2026 Microsoft announced the end of its free Office 365 A1 school plan [25][26].

- A1 stops being sold through partners on **1 May 2027** and retires on **1 January 2028**. A school keeps it until its first renewal on or after that date.
- The free replacement, A0, is for pupils who use **Windows** devices, and has no email, SharePoint or Teams.
- So a school whose pupils use only Chromebooks would have to pay, or move to something else.
- Microsoft's two pages disagree about which existing agreements qualify: begun before 1 May 2027 [26] or before 1 January 2028 [25].

DOCUMENTED. The effect on any one family is a GUESS: a school may change platform during 2027 or 2028. This is the best argument for **never tying Leftajar to one school platform**.

## 7. School devices and school schemes

- **At primary age this is rare, and getting rarer.** In England, 15% of primary IT leads whose pupils had portable devices said some could take them home in 2025, down from 31% in 2023. For secondaries it was 72% [27]. DOCUMENTED.
- **A school-owned Chromebook cannot be ours.** Government guidance expects the school to filter it at home too [28]. Use the home network and house rules.
- **Read the small print of any "parent pays" scheme.** One UK school's Chromebooks belong to the parents, yet by default accept only school accounts. Parents can ask for that to change. Another school allows personal accounts outside school hours, and says its safeguards then do not apply in the same way. DOCUMENTED.
- **Before buying through a secondary school, ask:** "May the child sign in with our own managed account at home, and will the device be released when they leave?" Buying an ordinary Chromebook avoids the question.
- **Would Leftajar run on a school-enrolled laptop that allows our account?** Our user settings ought to follow the child. GUESS. Do not plan on it.

## 8. School extensions a child may need

A common one is a reading or writing aid such as Read&Write.

- With an unlimited school licence, the maker allows home use. You install it, press its icon, and sign in with the **school** Google or Microsoft account [29]. Group licences cover only the pupils the school has added [30]. DOCUMENTED.
- So it should work in our session with the licence coming from the school. GUESS until tried.
- **A trap.** At least one UK school guide tells families to make a new user at the sign-in screen instead. That is the way round in section 3. Do not follow it.
- If we block other extensions, a parent must allow this one by its ID in Google Admin, for that child only. Check the publisher and what it asks to read. It can see pages, as ours can.
- If a school insists on an extension that only its own policy can install, use a parent's computer for that task.

## 9. Better than software: ask the school

**Free summaries for parents.** These give context for "is this homework?" that no picture can.

- **Google Classroom** emails any address a daily or weekly list of missing work, upcoming work and class activity. No grades. The school must allow it and the teacher must invite you [31]. DOCUMENTED.
- **Microsoft Teams** has a weekly one. The school's IT must turn it on [32]. DOCUMENTED.
- Do **not** connect Leftajar to Classroom. It would need the school's agreement, and the email does the job.

**Schools expect the question.** The 2026 safeguarding guidance for England says parents are likely to find it helpful to know what filtering and monitoring is used, and that they should be aware of the sites children will be asked to visit (paragraph 172) [33]. DOCUMENTED.

A draft for the parent to send or bin:

> I look after our home Chromebook and would like homework to work first time. Could you tell me:
> 1. Is it Google, Microsoft or something else, and what is the sign-in domain?
> 2. Can the child use it on our own Chromebook?
> 3. Does any school monitoring follow the account home?
> 4. Do they need any extensions?
> 5. Can I have the homework summary emails?
> 6. We take regular pictures of the child's screen at home, which only we see. Is that a problem on school pages?

## 10. Pictures of school pages

The project decided that homework is pictured. The older line in `oversight.md` saying never to picture school platforms is out of date.

The regulator says data protection law does not apply to purely personal or household activity, and gives parents photographing a school event as an example. The page is under review after a change in the law [34]. DOCUMENTED. Applying that to a minute-by-minute record that sometimes shows other children's names is a GUESS. Keep it safer by keeping pictures in the family, deleting on time, and sending the school only the one picture that matters. A school's own rules may be stricter than the law, hence question 6.

## 11. Costs

| Item | Cost |
|---|---|
| School account in the session, domain list, sign-in limit, summary emails | £0 |
| Read&Write at home under an unlimited school licence | £0 to the family |
| Code in Leftajar | None for 0.1. For 0.2, one homework entry if `.mcas.ms` appears |
| Upkeep | Check the school's domain and sign-in each September, and at any change of school |

## 12. What to measure later, and how

Use the pretend child first. Only a parent types the school password. Do these in the holidays, never the night before homework is due.

| # | Test | Pass |
|---|---|---|
| 1 | Pretend child, no domain list. Settings, Accounts, add the school account. Open `chrome://policy` and `chrome://extensions` before and after | Added. Both pages unchanged: no school policy, no school extension |
| 2 | Open Classroom, or the Microsoft site, as the school account for five minutes | Five pictures, none missing except sign-in pages |
| 3 | Set the domain list to family plus school. Reload policy. Try the school account, then a spare personal Google account | First works, second gets Google's "not available" page |
| 4 | Restart the laptop, open the school bookmark | Still the school account |
| 5 | Open a real assignment link, edit, and stop before handing in | Opens as the school account, file in the school Drive |
| 6 | On the sign-in screen, Add person, school account, with the owner limit on | Refused |
| 7 | If Microsoft: open Word and Teams at home. Write down every address | Works, no `.mcas.ms`, no "you can't get there from here" |
| 8 | If an extension is needed: allow its ID, sign in with the school account | Full features, not the free tier |

If test 1 fails on the home network, repeat once on a phone hotspot (section 1). If test 6 cannot pass, tell a parent before any real child moves over.

**Gate:** tests 1, 2, 3 and 6 before a real child uses the account. The rest before the first school week.

## 13. Dead ends

- **Letting the school run our extension,** or us theirs. Neither side should agree.
- **Classroom's programming interface.** School permission needed, little gained.
- **Detecting which account a page belongs to.** Fragile, and the picture shows it.
- **The school account as the child's only account.** Leftajar would not run, and the account belongs to the school, not the child.
- **Sharing the family domain with the school's Classroom.** Already ruled out in `migration.md`.
- **A separate "homework person" for the school account.** This recreates the two-account problem the project exists to end.

## 14. Still unknown

1. Whether the school issues accounts at all. If it uses only an app with its own login, choose "Block all" in section 4 and ignore most of this file.
2. Whether the domain list works for our managed user on a laptop that is not enrolled. The policy text says "managed device" [15].
3. Whether a Family Link child who owns the laptop can have sign-in limited.
4. What Smoothwall's and Securly's own pages say about personal Chromebooks. Both refused automated reading. A parent can open [8] in a browser.
5. A search excerpt describes a teachers' forum thread in which pupils add a school account under a personal one and blocking does not help. It would support section 1, but I could not open it, so I have not relied on it.

## Links

All read on 22 December 2026 unless marked. "No date" means I saw none on the page. Source code is the main branch on that day.

1. Policy text, managed account as secondary: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountUsage.yaml
2. Google, set Chrome policies for users ("Managed account as secondary account", "Sign-in to secondary accounts", "Initial sign-in"): https://support.google.com/chrome/a/answer/2657289?hl=en (no date)
3. Policy text, several people signed in at once: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ChromeOsMultiProfileUserBehavior.yaml
4. GoGuardian, at-home filtering: https://docs.goguardian.com/products/admin/configure-at-home-filtering (no date)
5. GoGuardian, installing its extensions: https://docs.goguardian.com/products/admin/install-extensions (no date)
6. ChromeOS source, the check made when an account is added: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/webui/signin/ash/user_cloud_signin_restriction_policy_fetcher.cc
7. ChromeOS source, refusing on failure: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/webui/signin/ash/signin_helper.cc
8. Smoothwall Monitor, install through Google (refused me, search excerpt only): https://monitorhelp.smoothwall.com/hc/en-gb/articles/6815284366492-Install-the-Monitor-Chrome-extension-via-Google-Workspace
9. Senso extension listing: https://chromewebstore.google.com/detail/senso-extension/gkncegdiihdghhkfpnnodppcbjeeimkc
10. Google, school account for a Family Link child: https://support.google.com/chromebook/answer/9900467?hl=en (no date)
11. Google, owner settings: https://support.google.com/chromebook/answer/1059252?hl=en-GB (no date)
12. ChromeOS source, first-person enrolment prompt: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/screens/gaia_screen.cc
13. Chrome source, where the domain list is added: https://github.com/chromium/chromium/blob/main/chrome/common/google_url_loader_throttle.cc
14. Google, block access to consumer accounts: https://knowledge.workspace.google.com/admin/security/block-access-to-consumer-accounts (no date)
15. Policy text, allowed domains (Google only): https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AllowedDomainsForApps.yaml. A Microsoft forum reply agrees that Microsoft's sign-in does not enforce ChromeOS rules, March 2026: https://learn.microsoft.com/en-us/answers/questions/5831286/unmanaged-microsoft-account-in-a-managed-google-ac
16. ChromeOS source, removing secondary accounts: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/account_manager/account_manager_policy_controller.cc
17. Google, several accounts and the default: https://support.google.com/accounts/answer/1721977?hl=en (no date)
18. Google Classroom sign-in: https://support.google.com/edu/classroom/answer/6072460?hl=en&co=GENIE.Platform%3DDesktop (no date)
19. ChromeOS source, separate flow for child accounts: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/webui/signin/ash/inline_login_handler_impl.cc
20. Microsoft 365 on a Chromebook: https://support.microsoft.com/en-us/office/lifecycle/how-to-access-microsoft-365-on-a-chromebook (no date)
21. Microsoft, access conditions, 28 September 2026: https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-conditions
22. Microsoft, session control and `.mcas.ms`: https://learn.microsoft.com/en-us/defender-cloud-apps/proxy-intro-aad
23. Microsoft, sign-in security for schools, 10 December 2026: https://learn.microsoft.com/en-us/microsoft-365/education/guide/2-baseline/identity/baseline-identity-security
24. OneDrive in Files, default for managed users (a mirror of the policy text, October 2024): https://instinctive.app/chromesettings/microsoftonedrivemount
25. Microsoft 365 Education portfolio, 12 December 2026: https://learn.microsoft.com/en-us/training/educator-center/instructor-materials/microsoft-365-education-portfolio
26. Microsoft 365 Education questions, 12 December 2026: https://learn.microsoft.com/en-us/training/educator-center/instructor-materials/microsoft-365-education-frequently-asked-questions
27. Department for Education, Technology in schools survey 2024 to 2025, November 2025, table 3.5: https://assets.publishing.service.gov.uk/media/692834a6ce50d215cae9610e/Technology_in_schools_survey_2024_to_2025_research_report.pdf
28. Department for Education, filtering and monitoring standard: https://www.gov.uk/guidance/meeting-digital-and-technology-standards-in-schools-and-colleges/filtering-and-monitoring-core-standard
29. Read&Write at home, from its maker: https://help.everway.com/read-and-write/guides/using-readwrite-at-home/ (no date, 2026 footer)
30. Read&Write take-home licences, 23 March 2026: https://support.texthelp.com/help/accessing-the-take-home-version-of-readwrite
31. Google Classroom summaries for guardians: https://support.google.com/edu/classroom/answer/6388136?hl=en (no date)
32. Microsoft weekly assignment summaries: https://support.microsoft.com/en-us/topic/send-weekly-assignment-summaries-to-parents-and-guardians-bfdd9cd9-e542-46b6-9d46-94dda373a1cd (no date)
33. Keeping children safe in education 2026, paragraph 172: https://assets.publishing.service.gov.uk/media/6a9081309a177a1decf97b00/Keeping_children_safe_in_education_2026.pdf
34. Information Commissioner, photos in schools: https://ico.org.uk/for-the-public/schools/photos/ (no date, marked under review)
