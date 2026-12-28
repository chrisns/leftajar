# Challenge: school accounts on a home Chromebook

Challenges `research.md` in this folder. 22 December 2026. Reading only: nothing was tried on a laptop or with a school account. Chromium source is the main branch on that day.

**PROVEN** = seen in our own lab. **DOCUMENTED** = vendor page or source code. **GUESS** = my reasoning.

## Verdict

**Keep the main answer.** Add the school account inside the child's session, never as a person on the sign-in screen, and build no code for it. I tried to break that and could not.

**Change the first two actions.** The report's most urgent advice, "Limit who can sign in", does not work on a laptop whose owner is a child's Family Link account. On that laptop the hole is already guarded by a parent code. The report's fallback, wiping so that a parent owns it, would throw that guard away. Its second action, a list of allowed domains, should not be the default until a school Google account is known to exist.

## What is wrong

### 1. "Limit who can sign in" cannot be set when a Family Link child owns the laptop

The report lists this as unknown (sections 3 and 14.3). The source answers it.

- When the owner is a child, ChromeOS fixes three owner settings in code: guest **off**, names shown **on**, and "anyone may be added" **on** [1]. The Settings page shows those values as enforced [2]. So the limit cannot be turned on. DOCUMENTED.
- The same rule means guest is already off there. DOCUMENTED [1].
- If a parent owns the laptop, the limit works. Our lab saw the guest button go and "Add Person" greyed out. PROVEN (`docs/vm-platform-tests.md`, test 12).

**Effect:** test 6 ("Refused") can never pass on a child-owned laptop, and the report makes it a gate before any real child moves. The gate would block the project for no reason, or push a parent into a wipe.

### 2. A child cannot add the school account "without help" on a child-owned laptop

The report says a child who knows the school password "can do this without help". That depends on the owner, and the report does not say so.

| Laptop's owner | "Add person" at the sign-in screen | What to do |
|---|---|---|
| Child's Family Link account | Asks for a parent code first [3][4]. DOCUMENTED | Keep the code private. **Do not wipe** |
| A parent | Open to anyone until limited. DOCUMENTED [3] | Turn on the limit, turn guest off |
| The child's managed account | Open, and the child holds the owner settings. GUESS from the same code | Avoid. Never let this account be first after a wipe |

- Google says a parent's password is needed to add users once a child has signed in [5]. A US school district's own steps for adding its account at the sign-in screen include typing the parent code. DOCUMENTED.
- `INSTALL.md` step 5 already tells the parent to expect the code. The report missed it.

**The gaps that remain:**

- **The code is asked once, not each time.** A school account that is **already** a person on the laptop opens with its own password. Look at the sign-in screen today. This is the check that matters most, and the report has no test for it.
- If ChromeOS cannot tell who the owner is, it skips the code [3]. DOCUMENTED. Probably rare (GUESS).
- The guard rests on the owner still being a child account. When supervision ends, at 13 or later, it goes. GUESS from the code. Years away: put it in the "growing up" plan, not here.

### 3. The domain list is the wrong default

The report's patch makes the list the setting for everyone. Three problems:

- **It has less proof than the setting it beats.** In our lab, turning second accounts off greyed out the button and refused the web page. With the domain list set, **both dialogs still opened** (test 8, PROVEN). The refusal is left to Google's servers, which nobody has tested.
- **It may be for an account that does not exist.** The report admits it does not know whether the school gives out Google accounts.
- **The report ignored our own evidence.** Section 14.2 calls it unknown whether the list works on a laptop that is not enrolled. Half is known: the unenrolled lab laptop did send the header to `google.com` and `accounts.google.com` (PROVEN). Only Google's refusal is untested.

It also calls turning accounts off "destructive". True, it takes other accounts off that session [6]. A new managed session has none to lose, so for the first set-up the warning does not matter.

Replace the report's patch for `leftajar/INSTALL.md` with this:

```diff
-Leave **Sign-in to secondary accounts** as it is. Blocking it would shut out a school account.
+Set **Sign-in to secondary accounts** to **Block users from signing in to or out of secondary Google Accounts**.
+
+Change it only for a child whose school has given them a Google account they need at home. Then choose **Allow users to only sign in to the Google Workspace domains set below**, and list every domain of your own and the school's. The sign-in box still opens for other accounts. Google should then refuse them. **Unproven**: try one before trusting it.
```

### 4. "The school's policies do not arrive" is too wide

The school's **Chrome** policies and extensions do not. Its **account** rules do, because Google applies them on its own servers.

- Under-18 school accounts have limits in some Google services when signed in [7]. DOCUMENTED. "Not available" may be the school's setting, not our fault.
- **YouTube can go the other way.** For a signed-in school user, Google says the school's YouTube level **overrides** network or device settings, and its own example is a looser one winning [8]. DOCUMENTED. So choosing the school account on YouTube may beat our `ForceYouTubeRestrict`. GUESS that this covers our setting too, which Chrome sends as a request header. `docs/future/youtube/research.md` calls our setting a floor the child cannot go below. That needs the same test.

This probably matters more for a primary-school child than the report's Microsoft section.

### 5. The Microsoft cost is understated

The report says 0.2 needs "one homework entry if `.mcas.ms` appears". The frozen 0.2 code (`leftajar-next/contract/src/sites.ts`) has **no built-in Microsoft entry at all**: only Google Docs, Drive, Classroom, sign-in and search. At a Microsoft school, Word and Teams would not count as homework until a parent listed them.

- `docs/topics/uk-school-sites.md` already lists the addresses. The report does not point to it.
- Microsoft is moving its services to `cloud.microsoft`, and says customers and outsiders cannot host there [9]. DOCUMENTED. OneDrive is going there too, with the older addresses still working [10] (a copy of Microsoft's notice).
- **Still no new code.** It is a family list entry, not a built-in one. Add it only if the school uses Microsoft: `cloud.microsoft`, `sharepoint.com`, and whatever else test 7 writes down. Leave out `live.com`, which also serves personal accounts.

### 6. The A1 date does not deserve the headline

The dates are right. The headline says the plan "retires 1 January 2028", but schools keep it until their agreement next ends [11]. DOCUMENTED. It affects a family only if the school uses Microsoft and is on that plan. Both are unknown.

One omission: A0 costs nothing per pupil, but only where staff are on a **paid** plan [11]. "Free replacement" flatters it. Cut this to one line.

## What it missed

1. **Ask the parents first.** The report leaves "a school app with its own login" to section 14, though its advice there is to ignore most of the file. It should be the **first** question, asked at home, before writing to a school.
2. **A school app is not always separate.** One such app's help says a child at home uses a personal Home Learning Code, or Google, Microsoft or email if the school allows it (search summary only: the page refused me) [12]. With a code, block second accounts and stop. With Google, use the domain list.
3. **A better source for its main claim.** Google's advice to schools says apps and extensions are installed for the child's Family Link account, **not the school account**, when the school account is added inside [13]. DOCUMENTED. The report leaned on the text of a retired policy. Google's page is about Family Link sessions, so ours still needs test 1.
4. **We would leave the arrangement Google documents.** Google describes Family Link plus a school account, with a parent approving. The source code allows a managed family account plus a school account, but I found no help page that describes it. Try it early and keep any old account ready.
5. **Android.** If Android apps are turned on, a school account may appear in Android too. The domain list works by adding a header to Chrome's requests, so do not assume it reaches Android apps. GUESS. Test again then.
6. **Accounts already there when the list is set.** "Block all" removes them. I found nothing that says the list does. Test it.

## What I checked and would keep

| Claim | Result |
|---|---|
| School Chrome policies follow only the main account of a session | Holds [14] |
| Education schools cannot refuse to be a second account | Google's page does say "Not available for Education domains" [15]. That such a school can never refuse is an inference, as the report half says |
| If the check fails, the account is refused | Holds. There is a second check, about Android apps, which fails the same way [16]. Same server, so the hotspot advice stands |
| The school enrolment prompt applies only to the first person | Holds for that prompt [17] |
| GoGuardian: Chromebooks only, all day, by default | Holds |
| Smoothwall follows the school account home | The quoted school does say so. The maker's page refused me as well |
| 15% of primaries, 72% of secondaries let devices go home | Holds. It is mostly "some pupils" (14% of primaries) |
| Safeguarding guidance, paragraph 172 | Holds |
| Setting on the children's own accounts to stop sibling mixing | Reasonable, still untested |

I did not re-check the Read&Write claims (section 8), the Classroom and Teams summary emails (section 9) or the government filtering page (section 7).

## Smaller corrections

- **"The parent is probably the only one watching."** Say "the only one seeing the screen". A school may still scan what is in its own account. GUESS for any given school.
- **The letter to school asks too much at once.** For primary age, send the first two questions. Ask about pictures only once a parent has decided how to put it. It invites a "no" to something they may prefer to decide themselves.
- **"There is no PROVEN claim about a real school account" is true,** but lab tests 8 and 12 bear directly on sections 3 and 4 and are not cited there.
- `swarm/redteam/4.md` says a child who owns the laptop "may be able to undo" the limit. By the source, it can never be set there. Its test 5 L becomes a quick check that the switch is locked.

## What to do instead

1. **Ask a parent:** how does the child sign in to homework today, and with which account?
2. **Look at each laptop's sign-in screen:** who is there, and who is the owner? If the school account is already there, make sure anything saved only on the laptop is copied, then take it off. The account itself is not deleted.
3. **Family Link child is owner:** leave it so. Do not share the parent code. **Parent is owner:** limit on, guest off.
4. **Block second accounts** for each child. Switch to the domain list only for a child who needs it.
5. Nothing else until a real piece of homework fails.

**Cost:** £0. A few minutes a laptop (GUESS). No code.

## Tests to change

Use the pretend child, on a laptop, not in a hurry. A parent types all passwords.

| Report's test | Change to | Pass |
|---|---|---|
| New, first | Read the sign-in screen. Write down each person and the owner | No school account there |
| 3 | Domain list set. Try the school account, then a spare personal one, **from Settings and again from a Google page**. Then set the list with a personal account already added, reload policy, and open Drive and YouTube as that account | School works. Personal refused every time. Note any that still opens |
| 6, child is owner | Settings, "Manage other people". Then sign out and press "Add person" | Limit and guest switches locked. Parent code asked for. Stop there |
| 6, parent is owner | As written | Refused |
| New | `ForceYouTubeRestrict` at Strict. Find a video that is hidden. Open it as the family account, then as the school account | Hidden both times. If not, do not rely on the setting while a school account is present |
| New, Android only | If Android apps are turned on, look for the school account, then try adding another | Write down what happens |

**Gate for a real child:** no school account on the sign-in screen, and whichever version of test 6 fits. Tests 1, 2, 3 and the YouTube one only if the school account is a Google one.

## Still unknown

- Whether real, branded Chromebooks match this source. The lab had no Family Link account.
- Whether Google refuses an account outside the list on our plan.
- Which system a school uses.

## Links

All opened 22 December 2026 unless marked. "No date" means I saw none.

1. Fixed settings when a child owns the laptop: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/settings/supervised_user_cros_settings_provider.cc
2. Settings page showing them as enforced: https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/api/settings_private/prefs_util.cc
3. When a parent code is needed: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc
4. Where "Add person" asks for it: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/ash/login/login_screen_client_impl.cc
5. Google, a child's account on a Chromebook: https://support.google.com/families/answer/7680868?hl=en (no date)
6. Removing second accounts: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/account_manager/account_manager_policy_controller.cc
7. Google, access by age: https://support.google.com/a/answer/10651918?hl=en (no date)
8. Google, YouTube settings for an organisation: https://support.google.com/a/answer/6212415?hl=en (no date)
9. Microsoft, the `cloud.microsoft` domain, 15 December 2026: https://learn.microsoft.com/en-us/microsoft-365/enterprise/cloud-microsoft-domain?view=o365-worldwide
10. OneDrive's move, a copy of notice MC1392563: https://mc.merill.net/message/MC1392563 (no date noted)
11. Microsoft 365 Education questions: https://learn.microsoft.com/en-us/training/educator-center/instructor-materials/microsoft-365-education-frequently-asked-questions (12 December 2026, date as given in `research.md`)
12. A school app's help page on ways to sign in (search summary only)
13. Google, Chromebooks for learning at home: https://support.google.com/chrome/a/answer/9773702?hl=en (no date)
14. Policy text, managed account as a second account: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountUsage.yaml
15. Google, Chrome policies for users: https://support.google.com/chrome/a/answer/2657289?hl=en (no date)
16. Both checks when an account is added: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/webui/signin/ash/signin_helper.cc
17. The first-person prompt: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/screens/gaia_screen.cc
