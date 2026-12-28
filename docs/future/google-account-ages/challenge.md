# Challenge: Google account ages

22 December 2026. A second reader opened the sources behind `research.md` and tried to break its claims. Nothing was tested, signed in to or changed. Every link was read that day.

**PROVEN** = seen working by us. Nothing here is. **DOCUMENTED** = Google, Ofcom, the law or a named supplier says so. **GUESS** = my reading, or a search summary only.

## Verdict

**The main warning stands. I could not break it.** Google can suspend a managed account when its user gives a date of birth under the minimum age, and says it will delete it after 30 days [1]. A UK schools supplier describes the same suspension in primary schools [2]. So keep the advice: extra services off, no birthday typed, old accounts kept.

**The advice around it needs eight corrections.** The three that matter now:

1. **Do not turn every extra service off in one go.** Google warns that turning off one of them, Search and Assistant, can cause sign-outs and errors in other Google apps [3].
2. **"Off" does not mean "closed".** With the YouTube service off, Google says a non-school user can still use YouTube, much as if signed out [4]. AI Mode also stays [3].
3. **Red team 22 covers the same risk and has the better rescue.** Use one merged instruction, not two rival ones.

Nothing here is a reason to stop, and nothing here needs new code.

## Main claims, checked

| Claim in `research.md` | Verdict |
|---|---|
| Google can suspend a managed account as underage, then delete it after 30 days | **Holds.** DOCUMENTED [1][5] |
| `docs/` had not found this | **Out of date.** `docs/swarm/redteam/22.md`, from the same day, has it as its first finding |
| Guard: birthday editing off, all extra services off | **Right aim, too blunt, and one menu path is wrong.** See 1, 2 and 3 |
| No page says a family may do this | **Holds for official pages.** One forum answer says yes. See "Evidence it missed" |
| 13 is not a cliff for Family Link | **Holds for keeping supervision. Too strong for Chromebooks.** See 5 |
| Google's under-18 label is for schools only | **Holds.** DOCUMENTED [6] |
| 26 May 2027, draft only | **Holds.** The draft names no service. That YouTube is covered is what the Department for Education expects, not what the draft says [7][8] |
| UK data-consent age stays 13, movable up to 16 | **Holds.** DOCUMENTED [9][10] |
| Parental consent is ruled out as an age check | **Too strong.** It is a proposal. See 6 |
| The May 2027 checks could ask for a birthday | **Probably the wrong mechanism.** See 7 |
| Workspace for Education is not open to us | **Holds.** DOCUMENTED [11] |

## What is wrong, and what to do

### 1. Turning off every service can break ordinary use

`research.md` worries only about the Chrome Web Store switch. Google's page on **Search and Assistant** is a clearer warning. With it off, users may be signed out or see errors when they use the app launcher, and other services that lean on it for sign-in may fail. Google tells administrators to check this switch when people report sign-in trouble [3]. DOCUMENTED.

The same list also holds **Google Chrome Sync** and **Google Takeout** [12]:

- **Sync:** off probably means bookmarks do not follow the child to another laptop. GUESS.
- **Takeout:** the usual way for a person to copy out their own data. Off for a child is fine, if a parent makes the homework copy.

**Do this instead:** switch off in two groups on the pretend child.

- **Group A, off at once:** the ones that ask for money, publishing or an age, listed in the block below, and the services with no switch of their own.
- **Group B, one at a time, a day apart:** Search and Assistant, Chrome Web Store, Google Chrome Sync, then the rest.

If a Group B switch breaks something, turn it back on. That looks a small risk: Google's named example of the trigger is Google Pay [1], and I found nothing saying Search, Sync or the Web Store asks for a birthday. GUESS.

### 2. Switching a service off does not close the site

| Site | With the service off | What closes it |
|---|---|---|
| YouTube | Still usable, but nothing is saved, like a signed-out person. DOCUMENTED for non-school accounts [4]. A YouTube page describes a refusal message instead [13]. **The two disagree: test it** | Our blocking (0.2) or `URLBlocklist` |
| AI Mode, AI Overviews, Lens | Still usable without the account. DOCUMENTED [3] | The blocking rules in `blocking.md` |
| Gemini website | Some features work with nobody signed in. DOCUMENTED [14] | The same |

So the table entry "Closed, and the service off" is true only once blocking works. **0.1 has no blocking.** This is one more reason a real child should not move at 0.1. The switch guards the account, not the child.

There is a good side: a site used without the account has no managed account to suspend. GUESS.

### 3. The menu path for Birthday is wrong

`research.md` gives **Directory > Users > Profile editing**. Google's steps are **Directory > Users > More options** (top right) **> Allow users to edit profile**, then choose the unit, then clear **Birthday** under **Profile editing** [5]. DOCUMENTED, not seen in a console.

### 4. Android is treated as no loss

`research.md` says "Play stays off, or a short list of approved apps", and does not say what a child loses. Where a child uses Android apps, this is a real loss.

The short list looks possible even with Play off. Google says an administrator who manages Android apps on Chrome devices can still install them and decide which are allowed [15]. Its set-up page says that without the paid Chrome upgrade you can still manage Android apps for users [16]. DOCUMENTED. Three cautions:

- The set-up needs an extra "Android Enterprise" subscription in Billing [16]. I did not find its price. Stop if it is not £0.
- Whether it works on Cloud Identity Free, on an unenrolled laptop, is a GUESS.
- Whether an Android app then asks for a birthday is not known.

**Verdict:** leave Android off for the trial, as INSTALL.md says, because our pictures do not show it. The simplest answer may be the old account, or a Family Link tablet if there is one, for any apps still needed.

### 5. At 13, some Chromebook controls may stop

`research.md` says app, site and screen-time controls remain. The page it cites is general. Google's page about Chrome says its Chromebook features, which include site filters, blocked sites and extension approval, **do not apply for some supervised accounts over 13** [17]. DOCUMENTED. It does not say which accounts.

This matters only for the fallback: a child who returns to Family Link after 13 may find it weaker on a laptop. It is years away. Add that page [17] to the "reread at 12" list, and do nothing now.

### 6. Ofcom has proposed, not decided

The claim about parental consent rests on a law firm. Ofcom's own paper **proposes** that parental consent cannot count as a strong enough check at 16. The consultation is open until 27 January 2027 [18]. Expect it to stick, but write "proposes".

The same paper adds weight to "the law does not make services delete existing accounts". True, but Ofcom expects services to stop **existing** account holders found to be under 16 from getting in by the first day [18]. For a child, a kept account they cannot open is a lost one. Keep nothing in YouTube that matters, such as playlists.

### 7. The likely danger in May 2027 is a check, not a birthday box

Ofcom proposes that typing a date of birth is **not** an acceptable check. It also proposes that guessing age from behaviour cannot be the main check, though it may help catch people getting round one [18]. DOCUMENTED. So a face or identity check is the more likely prompt. GUESS.

What Google would do with a managed account that fails one is not known. Its general page says that if it has learned a user may be too young, and the account cannot have a parent added, it is disabled **at once** [19]. It says "learned", not "typed". So the risk may be wider than a birthday box. GUESS.

**Rule for the child:** widen it from "if Google asks for your birthday" to "if Google asks how old you are, for a birthday, a photo of your face or an ID, stop and get one of us. You have done nothing wrong."

### 8. "Ask Google in writing" may have nowhere to go

Red team 22 found that the free edition has only a community forum. Questions must go through the family's paid Workspace subscription, if there is one. **Plan for no clear answer.**

One awkward point is missing. Google's general UK terms define an organisation as a legal entity, not an individual person [20]. Business terms for a household are an odd fit. I found no rule against it. GUESS. The practical answer is the same: treat the account as something that could vanish.

## Evidence it missed

- **A UK school example.** RM, a schools supplier, explains that children under 13 who typed their true date into Google+ or Google Analytics had their accounts disabled, so such apps are unsuitable for primary schools [2]. Updated 12 November 2026. It also names a second live service that asks: **Analytics**. The cure was Google's support team and a signed children's privacy agreement. That is a school route, so **do not count on it**.
- **It seems to hit one account at a time.** RM describes separate users disabled, not whole domains [2]. That weakens the fear for "the whole domain". The advice not to try it is still right.
- **A family precedent, weakly.** On Google's administrator forum in February 2024, a volunteer product expert told somebody asking about under-10s that a family can use its own paid Workspace domain. They said to leave the birthday blank, or the account would be deleted [21]. It is not official and is nearly three years old, but it fits the other pages.
- **Google's rule for extra services.** Google tells administrators to turn on extra services, YouTube being its example, only for people who meet the minimum age [12]. So "off" is not just caution. The terms also ask for a parent's consent [22]. That does not replace the age rule.
- **The rescue.** Red team 22 found that an administrator can move a child's Drive files to a parent within the 30 days. `research.md` says only to keep nothing that exists nowhere else.
- **Moving a child between units loses the guard,** if the new unit has not been set up. Set up the unit first, then move the child.

## Exact change: one merged block

This **replaces** the INSTALL.md block in `research.md`. Keep red team 22's "If Google shuts an account" section beside it. Put it after step 8, not step 3, so that Leftajar is known to work before services are switched off.

~~~markdown
### Keep Google from closing the account over age

Google can suspend a managed account, and delete it 30 days later, if the person using it gives a date of birth under 13. Do this on `Trial` now, and on each child's unit **before** you move a child into it.

1. **Directory > Users > More options** (top right) **> Allow users to edit profile**. Choose the unit. Under **Profile editing**, clear **Birthday**. Save.
2. **Apps > Additional Google services**. Choose the unit. Turn **off**: Google Pay, YouTube, Google Play, Blogger, Brand Accounts, Google Groups, Google Photos, Google Maps, Google Analytics, Google Ads, Google AdSense, AI Studio and Early Access apps.
3. On the same page, press **Change** in the message at the top, choose the unit, and turn off the services that have no switch of their own. This can take 48 hours.
4. On `Trial` only, turn off the rest **one at a time, a day apart**, checking each time that the laptop still signs in and Leftajar still sends pictures. Leave **Search and Assistant**, **Chrome Web Store** and **Google Chrome Sync** on if turning them off breaks anything. Copy the result to each child's unit.

This protects the account. It does **not** block the sites: YouTube and AI search may still open.

Tell the child: "If Google asks how old you are, for a birthday, a photo of your face or an ID, stop and get one of us. You have done nothing wrong." Never enter a false date.

**Unproven** on a real account.
~~~

For `research.md` itself:

- **Answer 1:** replace "`docs/` had not found this" with "`docs/swarm/redteam/22.md` has the same finding, and the rescue steps".
- **Answer 3:** replace "all extra Google services off" with "extra Google services off in two stages, see `challenge.md`".
- **Answer 4:** add "Some site and extension controls may stop on Chromebooks".
- **YouTube cell for our account:** "Service off. May still open until our blocking closes it".
- **The law, on parental consent:** "Ofcom proposes to rule it out", linked to Ofcom.

## What to test, and how

On the pretend child, by whoever looks after the Google set-up. Do these with the tests in `research.md`, and red team 22's tests 1 and 7. If a date-of-birth box appears in any of them, close it and submit nothing.

1. **Does YouTube still open?** Turn the YouTube service off for `Trial` and wait 24 hours. Sign out and in. Open `youtube.com`, search, and play a video. Record "plays as signed out", "refused" or "asks for age". **Pass:** no age question. Then correct the table above.
2. **Search and Assistant.** Turn it off and wait 24 hours. Use the app launcher on a Google page, then open Docs and Drive, and Classroom with a test school account if there is one. Sign out and in. **Pass:** no error and no surprise sign-out. If it fails, turn it back on and repeat, to be sure that was the cause.
3. **Chrome Web Store.** Turn it off, wait 24 hours, press **Reload policies**, then restart. **Pass:** Leftajar still runs, sends a picture and takes one update from our address. Then sign the pretend child in on a test laptop they have never used. **Pass:** Leftajar installs from nothing.
4. **A second lock on the birthday page.** Open the birthday page under Google Account > Personal info. If it opens at all, add its address to `URLBlocklist` for `Trial`. **Pass:** it cannot be opened, and signing in still works. This lock does not depend on Google's switches.

## Not settled

- Whether Google acts only on a typed date, or also on what it works out.
- Whether an administrator's file transfer works after an age suspension on the free edition.
- What YouTube will do in the UK. A Google manager called its inclusion disappointing in June 2026 and said they were waiting for detail [23]. I found no plan for supervised accounts.
- Whether YouTube Kids is covered. Search summaries disagree. GUESS.
- Which services ask for a birthday today. Google Pay and Analytics are the only live ones named in what I read.

**Tried and could not read:** the government's Kids Online Safety Hub (the address I tried failed), Google's old article on editing birthdays in school accounts (withdrawn), and one YouTube help page (gone). I found no Google page dating the January 2026 change at 13. The current rule is on its help page.

## Sources

All read 22 December 2026. A date is given where I noted one on the page.

1. Google, Restore a suspended user, 17 December 2026: https://knowledge.workspace.google.com/admin/users/restore-a-suspended-user?hl=en
2. RM, account suspended after an age-restricted app, 12 November 2026: https://help.rm.com/TechnicalArticle.asp?cref=TEC7303037
3. Google, Search and Assistant on or off: https://knowledge.workspace.google.com/admin/users/access/turn-search-and-assistant-on-or-off-for-users?hl=en
4. Google, YouTube on or off: https://knowledge.workspace.google.com/admin/users/access/turn-youtube-on-or-off-for-users?hl=en
5. Google, Let users change their profile, 17 December 2026: https://knowledge.workspace.google.com/admin/users/allow-directory-users-to-change-their-profile-and-photo?hl=en
6. Google, Control access by age: https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age?hl=en
7. Draft under-16 Regulations, laid 8 December 2026: https://www.legislation.gov.uk/ukdsi/2027/9780348289893
8. Department for Education, 8 December 2026: https://www.gov.uk/guidance/social-media-and-under-16s-what-schools-and-colleges-should-know
9. Children's Wellbeing and Schools Act 2026, section 72: https://www.legislation.gov.uk/ukpga/2026/21/section/72/enacted
10. Government response, July 2026: https://www.gov.uk/government/consultations/growing-up-in-the-online-world-a-national-consultation/outcome/growing-up-in-the-online-world-government-response-july-2026
11. Google, Who qualifies for Workspace for Education, 17 December 2026: https://knowledge.workspace.google.com/admin/getting-started/editions/qualifications-for-google-workspace-for-education?hl=en
12. Google, Additional services list: https://knowledge.workspace.google.com/admin/users/advanced/turn-on-or-off-additional-google-services?hl=en
13. YouTube Help, Can't access YouTube with Google account: https://support.google.com/youtube/answer/1074205?hl=en
14. Google, What you need for Gemini: https://support.google.com/gemini/answer/13278668?hl=en-GB
15. Google, Google Play on or off: https://knowledge.workspace.google.com/admin/users/access/turn-google-play-on-or-off-for-users?hl=en
16. Google, Android apps for managed users on ChromeOS: https://support.google.com/chrome/a/answer/7131624?hl=en
17. Google, Chrome and your child's account: https://support.google.com/families/answer/7087030?hl=en-GB
18. Ofcom consultation, 10 December 2026: https://www.ofcom.org.uk/online-safety/protecting-children/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-user-age-to-16 and its PDF, paragraphs 2.24 and 4.41 to 4.57: https://www.ofcom.org.uk/siteassets/resources/documents/consultations/category-3-4-weeks/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-age-for-accounts-to-16/consultation-on-restriction-on-access-to-services-for-children-under-16.pdf?v=430246
19. Google, Meet age requirements: https://support.google.com/accounts/answer/1333913?hl=en-GB
20. Google Terms of Service, UK: https://policies.google.com/terms?hl=en-GB&gl=GB
21. Google administrator forum, February 2024: https://support.google.com/a/thread/258284460/create-accounts-for-children
22. Google, Additional Product Terms, section 8: https://workspace.google.com/terms/additional_services/
23. City AM, 30 June 2026: https://www.cityam.com/google-disappointed-as-youtube-swept-into-uk-social-media-ban/
