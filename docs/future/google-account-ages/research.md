# Google account ages: under 13, 13, 16 and 18

Research, 22 December 2026. UK rules. Nothing was tested, signed in to or changed. Links were read that day unless marked.

**PROVEN** = seen working by us. Nothing here is. **DOCUMENTED** = Google, the government or the law says so. **GUESS** = my reading. This is not legal advice.

It adds to `docs/research/platform-enrolment.md` ("Children on Workspace or Cloud Identity outside Education") and `docs/topics/roadmap.md` (YouTube). It corrects the first on one important point.

## Answer

1. **New risk: Google can suspend a managed account as "underage", and then delete it after 30 days.** The trigger it describes is the user signing up for an extra Google service and entering a date of birth below the minimum age, which is 13 in the UK. Family Link may not be able to rescue it. DOCUMENTED [G1, G2]. `docs/` had not found this.
2. **So "no age ban found" is true but too comforting.** Google's terms, as read so far, do not forbid a managed account for a child under 13. Its account system can still shut one, and Google makes a special case only for schools. I found no page saying a family may do this. Treat the managed account as something that could vanish.
3. **The guard is free and takes minutes.** For each child's unit: birthday editing off, all extra Google services off, YouTube among them. Never enter an adult's birthday. Keep any Family Link account a child already has. Do this before a real child uses one.
4. **13 is not a cliff for Family Link accounts.** Supervision carries on, and a child needs a parent's approval to stop it until 18. DOCUMENTED [G3]
5. **Google's under-18 protections will not reach our managed accounts.** The admin setting is for schools only. We must set our own. DOCUMENTED [G4]
6. **The next fixed date is 26 May 2027, not a birthday.** Draft law stops under-16s using accounts on services like YouTube. Working on documents, messaging, games and education are exempt. DOCUMENTED, but not yet passed [L1]
7. **The UK age of 13 is staying for now.** Ministers can raise it to as much as 16, but said in July 2026 they will not do so at this stage. DOCUMENTED [L2, L3]

**Is this a reason to stop?** No. It is a reason to do the guard first, prove it on the pretend child, and keep a way back. If a parent cannot accept losing a managed account without warning, they should not move a child to one before 13.

## The new risk in full

Google's page for administrators lists "the user is underage" as a reason for automatic suspension [G1, updated 17 December 2026]:

- The cause it gives is an extra service, such as Google Pay, where the user typed a date of birth under the minimum age.
- It cites the US children's privacy law and says the account will be deleted after 30 days.
- An administrator can press "Update User's Birthdate", but only to correct a mistake. The other route is proof of age. Neither honestly helps a child who really is under 13.
- Schools are told to contact support instead, because they have different age rules. We are not a school.

Two more Google pages agree:

- An ordinary account gets 14 days to add a parent. An account from "work, school, or another organization" may not be able to have one, and is then disabled **immediately** [G2].
- The page on letting users edit their own profile warns that entering a birthday that is too young may disable the account [G5, updated 17 December 2026].

**Evidence the other way:**

- Google's minimum-age page says its ages "may not be applicable" to Workspace [G6]. That is "may not", and it does not name Cloud Identity.
- The extra-services terms, which name Cloud Identity, tell the customer to get parental consent for under-16s in the UK, or whatever minimum age applies here [G7]. That expects some children to be users. But those services also come under Google's ordinary terms, which carry the ordinary age rule [G7, G8].
- I found no report of this happening to a family on Cloud Identity Free. I found no report of a family safely using it for years either.

**What I could not settle:**

- Whether Google acts only on a typed birthday, or also on how an account is used. For age checks in general it says it may look at account age, activity and payment details, and may then apply safer settings [G9]. It does not say it disables accounts that way, and does not mention managed ones.
- Which services ask for a birthday. Google names only Google Pay as an example. YouTube, Play and Android set-up are the ones to test. GUESS

### The guard

All in the Admin console, on `Trial` first, then `Child 1` and `Child 2`. Steps 1 to 3 never at the top: they would reach parents' accounts.

| Step | Where | Why |
|---|---|---|
| 1. Untick **Birthday** | Directory > Users > Profile editing | Stops the child typing one there. The box exists outside Education and Nonprofits [G5]. DOCUMENTED |
| 2. Turn **off** every listed extra service | Apps > Additional Google services | Removes places that may ask. Do it for one unit, not everyone [G10]. DOCUMENTED |
| 3. Turn **off** services with no switch of their own | Same page, **Change** at the top | One switch for all of them. It can take 48 hours, and data is kept [G11]. DOCUMENTED |
| 4. Set new services to stay off when released | Account > Account settings > Preferences | Otherwise one could appear later [G12]. This is account-wide, so it affects parents' accounts too |
| 5. Tell the child: "If Google asks for your birthday, stop and get one of us" | In person | No setting is known to block every prompt |

**If a prompt does appear, close it and turn that service off.** Do not enter a false date. It would be untrue, it would tell Google the child is an adult, and it may lose the account anyway. Closing a prompt is not permission from Google: this guard avoids a known trigger, nothing more.

**Keep a way back.** Keep any Google account a child already has. Keep nothing in the managed account that exists nowhere else. If one is suspended, the child goes back to the old account the same day, and the parent page shows that laptop has gone quiet.

**If the child needs an extra service,** such as Play for an Android app, try that one service on the pretend child first.

### Exact change for INSTALL.md

Not applied. In `leftajar/INSTALL.md`, step 3, after the paragraph ending "Look at **Billing** again the next day.", add:

~~~markdown
### Stop Google asking for a birthday

Google can suspend a managed account, and delete it 30 days later, if the person using it enters a date of birth under 13. Do this for `Trial` now, and for each child's unit before a real child signs in. Choose the unit on the left each time.

1. **Directory > Users > Profile editing**: untick **Birthday**.
2. **Apps > Additional Google services**: turn every service off.
3. On the same page, press **Change** at the top and turn off the services that have no switch of their own. This can take 48 hours.

If Google ever asks for a birthday, close the page. Do not enter one, and do not enter a false one.

**Unproven.** Check afterwards that Leftajar still installs and that the school account still opens.
~~~

Suggested correction for `docs/research/platform-enrolment.md`, under "No general age ban found": add "But Google can suspend and delete a managed account whose user enters a birthday under 13. See `docs/future/google-account-ages/research.md`."

## What each kind of account gets

| | Family Link, under 13 | Ordinary account, 13 to 17 | School account, marked under 18 | **Our managed account** |
|---|---|---|---|---|
| Google knows the age | Yes | Yes | The school says | **No, and no under-18 label for us to set** |
| Parent controls by Google | Yes | If supervision is kept | No, the school's | None |
| SafeSearch | Parent's setting | On by default [G9] | On by default [G4] | **We set it** (already planned) |
| Personalised ads | None [G13] | None on Search and YouTube [G9] | None on YouTube [G4] | Not promised |
| Adult-rated Play apps | Blocked for known minors in the UK [G14] | Same | Teen rating at most [G4] | Not filtered by age. Play stays off, or a short list of approved apps |
| YouTube | Supervised or YouTube Kids | Teen settings, optional supervision [G15] | No comments, uploads or live chat [G4] | Closed, and the service off |
| Location history | Off, cannot be used [G13] | Not checked for today | Off [G4] | Off with the extra services. GUESS |
| Gemini app | Not in the UK for supervised accounts [G16] | 13 and over, if not supervised [G16, G17] | School decides | **18 and over only** [G17]. Keep off |

DOCUMENTED where a source is given. In the last column, "we set it", "closed" and "keep off" are our plan.

**Services Google switches off for under-18s in schools** [G4]. This is a useful checklist, since we get none of it for free: YouTube comments, uploads, channels, live chat and casting; buying on Play; public Maps posts, Timeline and location sharing; sharing in Photos; public Google Groups; Search Labs. Google also restricts every service that has no switch of its own. Steps 2 and 3 above cover most of these by turning the services off altogether.

**One gap Google leaves too:** AI Overviews and AI Mode are available in Search to under-18 school users in most countries [G4]. `docs/topics/blocking.md` already covers this.

## Birthdays and dates

For a child of primary age, 13 is some way off.

| When | Family Link or ordinary account | Managed account |
|---|---|---|
| **26 May 2027** | Under-16s should lose signed-in YouTube, if the draft law passes. The law does not make services delete existing accounts [L1, L4] | No effect if the YouTube service is off. This law does not stop watching signed out |
| **Later in 2027** | More rules planned: persuasive features off when signed out; no contact from strangers and no livestreaming in games [L5] | Same websites, same rules |
| **13** | Google emails parent and child. If nobody acts, nothing changes. The child may update to a teen account and keep supervision [G3] | Nothing happens by itself, and the "underage" risk should end, because 13 meets the UK minimum. GUESS |
| **13, if updated** | A parent can no longer reset the password or delete the account. App, site and screen-time controls remain [G18] | A parent as administrator still can |
| **16** | May hold social media accounts. Night-time break and no autoplay by default planned [L5] | Parent's choice |
| **18** | Can end supervision alone [G3] | Google's bar on workplace AI ends. Hand over or close the account |

**The 13 rule changed in January 2026.** Children could once end supervision alone at 13. After public criticism Google said it would require a parent's approval everywhere [N1]. Current help pages match [G3, G18]. Older guides are wrong. It is company policy, not law, so check again when a child is 12.

**Suggested habit:** at 12, reread three pages: Google at 13 [G3], underage suspension [G1] and minimum ages [G6].

## The law

**Age 13 matches UK data law.** It is the age at which a child can consent for themselves to an online service using their data. A 2026 Act lets ministers move it anywhere from 13 to 16, for all services or some, with Parliament's approval [L2]. In July 2026 the government said it "will not proceed at this stage" and will keep it under review [L3].

If it rose to 16, Google would probably move its UK age too. It already uses 16 in Germany, Ireland and the Netherlands [G6]. GUESS. The risk of underage suspension would then last until 16. That is the main legal change to watch.

**The under-16 rules** were laid before Parliament on 8 December 2026. Both Houses must still approve them. What the draft says [L1]:

- It covers **accounts** on services where a main function is seeing other people's posts, with features such as endless feeds or recommendations.
- It exempts services whose primary function is messaging and calls, games, audio, navigation, reviews, buying and selling, **working together on documents or software**, reference, or education and health.
- Google Docs should therefore be exempt. GUESS: the draft names no products.
- The duty is on the service, not on families.
- Services have until 29 April 2027 to report themselves. Ofcom's first list is due by 7 May 2027. The rules start on 26 May 2027. (Some law firms say 27 May. The draft itself says 26.)

The Department for Education names YouTube among the services it expects to be covered [L5]. A parent's consent is not an accepted age check: Ofcom's guidance rules it out, according to one law firm [L6]. So supervised YouTube has no obvious exemption. I found no Google statement on what it will do in the UK.

**Could the May 2027 checks touch a managed account?** Possibly. YouTube must check ages, and our managed account has none on file. If the child were signed in, a check could ask for a birthday, which is the trigger above. GUESS, and one more reason to turn the YouTube service off before then.

## What a family could do

| Choice | Cost | Verdict |
|---|---|---|
| **Managed account with the guard, old account kept** | £0 beyond the domain | **Best fit.** Not guaranteed by Google |
| Stay on Family Link until 13, no managed account | £0 | The safest account, but the child could remove the extension, so the pictures are not dependable |
| Managed account with extra services on | £0 | No. More chances of a birthday prompt, and parental consent does not remove the risk |
| Paid Workspace | £5.90 a month per person before tax (`platform-enrolment.md`) | No. The suspension page and the missing child setting apply to it as well |
| Workspace for Education | £0 | Not open to us. See dead ends |
| Ask Google in writing | £0 | Worth doing if the console offers support. Ask: "May a parent give a Cloud Identity Free account to their own child under 13, with additional services off? Will it be suspended?" A helpdesk yes is not a contract |

## What to test, and how

On the pretend child, by whoever looks after the Google set-up. No real child and no real birthday.

1. **Guard on.** Apply steps 1 to 3 to `Trial`. Wait 48 hours. Sign in on a laptop. Open Google Account > Personal info. **Pass:** birthday cannot be edited.
2. **Nothing broke.** Check that `chrome://policy` still lists Leftajar, that it installs in a fresh profile, that a picture arrives, and that a school account still opens. **Pass:** all four. This matters: Chrome Web Store is one of the listed services, and I do not know if turning it off affects a self-hosted extension.
3. **Look for prompts.** With the guard on, open YouTube, Play, Maps, Photos, Gemini and Google Search while signed in. Record each as "blocked", "opens" or "asks for a birthday". **Pass:** none asks.
4. **First sign-in.** Record every screen of a first sign-in on ChromeOS. **Pass:** no birthday question.
5. **Way back.** Suspend the pretend child by hand. **Pass:** the laptop's other accounts still work and the parent page shows the laptop has gone quiet. Record how long that takes.

**Do not test the suspension by typing a child's birthday.** It might affect the whole domain, not just one user. GUESS, but not worth finding out.

## Dead ends

- **Workspace for Education for a family.** Schools must be government-recognised and accredited [G21]. Home educators need a code from a "state homeschool organization", which is a US arrangement [G19]. A search summary says Google limits it to the US.
- **Marking our users as under 18.** Schools only [G4].
- **Family Link on a managed account.** Google says such accounts may not be eligible for supervision [G2], and work or school accounts cannot run a family group [G20].
- **Entering an adult's birthday.** Dishonest, removes protections, and may still lose the account.
- **Waiting for 13 to solve it.** It should end the suspension risk, but does not lock our extension on. Those are separate problems.
- **Relying on Google guessing the age.** Searches showed rollouts announced for other countries, but no UK date.

## Not confirmed

- Every Admin console step on a real Cloud Identity Free account.
- Whether Google counts Cloud Identity Free as "Google Workspace" on its minimum-age page.
- What YouTube will do in the UK in May 2027.
- Whether Parliament will approve the draft rules.
- The full current list of limits on ordinary 13 to 17 accounts. Google's page names a few and says local law may change them.

## Sources

Google help pages show no date unless given.

- G1 Restore a suspended user, 17 December 2026: https://knowledge.workspace.google.com/admin/users/restore-a-suspended-user?hl=en
- G2 Update your account to meet age requirements: https://support.google.com/accounts/answer/1333913?hl=en-GB
- G3 When children turn 13: https://support.google.com/families/answer/7106787?hl=en-GB
- G4 Control access by age (Education), 17 December 2026: https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age?hl=en
- G5 Let users change their profile, 17 December 2026: https://knowledge.workspace.google.com/admin/users/allow-directory-users-to-change-their-profile-and-photo?hl=en
- G6 Age requirements by country: https://support.google.com/accounts/answer/1350409?hl=en-GB
- G7 Additional Product Terms, sections 2 and 8: https://workspace.google.com/terms/additional_services/
- G8 Google Terms of Service, UK: https://policies.google.com/terms?hl=en-GB&gl=GB
- G9 Age-appropriate experiences: https://support.google.com/accounts/answer/11061638?hl=en-GB
- G10 Turn additional services on or off: https://support.google.com/a/answer/181865?hl=en
- G11 Services that are not controlled individually, 17 December 2026: https://support.google.com/a/answer/7646040?hl=en
- G12 New services on or off by default: https://support.google.com/a/answer/82691?hl=en
- G13 How services change under supervision: https://support.google.com/families/answer/9468477?hl=en-GB
- G14 Play protections by region: https://developer.android.com/distribute/age-appropriate-experiences/regional-protections
- G15 YouTube choices for families: https://support.google.com/youtube/answer/10315420?hl=en-GB
- G16 Gemini for supervised accounts: https://support.google.com/gemini/answer/16109150?hl=en-GB
- G17 Who can use Gemini: https://support.google.com/gemini/answer/13278668?hl=en-GB
- G18 Supervision over 13: https://support.google.com/families/answer/9092383?hl=en-GB
- G19 Home-education set-up: https://support.google.com/edu/setup/answer/9473438?hl=en-GB
- G20 Family Link questions: https://families.google/familylink/faq/
- G21 Who qualifies for Workspace for Education: https://knowledge.workspace.google.com/admin/getting-started/editions/qualifications-for-google-workspace-for-education?hl=en
- L1 Draft Online Safety (Restriction on Access to Services by Children Under 16) Regulations 2027, laid 8 December 2026: https://www.legislation.gov.uk/ukdsi/2027/9780348289893
- L2 Children's Wellbeing and Schools Act 2026, section 72: https://www.legislation.gov.uk/ukpga/2026/21/section/72/enacted
- L3 Government response, July 2026, section 4.3: https://www.gov.uk/government/consultations/growing-up-in-the-online-world-a-national-consultation/outcome/growing-up-in-the-online-world-government-response-july-2026
- L4 Explanatory memorandum to L1: https://assets.publishing.service.gov.uk/media/6b182a5b5eec5a27d8a8f9b1/_SI_2027-XX__Explanatory_memorandum_ukdsiem_9780348289893_en_001.pdf
- L5 Department for Education guidance, 8 December 2026: https://www.gov.uk/guidance/social-media-and-under-16s-what-schools-and-colleges-should-know
- L6 Osborne Clarke, 11 December 2026: https://www.osborneclarke.com/insights/uk-online-safety-draft-regulations-ban-under-16-accounts-user-services-persuasive-design
- N1 Bitdefender on Google's reversal (news report; the January 2026 date comes from other coverage found in search): https://www.bitdefender.com/en-gb/blog/hotforsecurity/google-backtracks-on-teen-parental-controls-after-public-backlash
