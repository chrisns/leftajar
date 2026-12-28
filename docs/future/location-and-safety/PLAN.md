# Plan: location, arrival notices and emergencies

Written 22 December 2026.

**PROVEN** = read in our own code or Chromium's. It does not mean it was run. **DOCUMENTED** = the maker's or regulator's page says so. **GUESS** = not confirmed. Links marked * were opened again for this plan, through a page summariser. The rest were not opened again. All 22 December 2026.

## Verdict: never
**Leftajar does not track where a child is, does not send arrival notices, and has no emergency button.** Not in 0.1, 0.2, 0.3 or later. (Project ruling, 22 December 2026: the "Tell them" button in `../parent-phone-app/PLAN.md` is for telling, not for emergencies. It may come in 0.3 with its ring, and must never be called a help button.)

- **It is the wrong device.** A laptop is at home, or shut in a bag with no internet. It would show where a laptop was last opened, not where a child is.
- **It would fail quietly.** An old place looks current. A missing notice looks like bad news.
- **An emergency button would look like a promise.** The laptop may be asleep or offline, and the parent may not look. A child might press it and wait, when they should ring 999.
- **Phones do it already,** free: Family Link on Android, Find My on iPhone. Family Link does not show a Chromebook's place. DOCUMENTED [1]*.
- We found no good study showing that tracking keeps children safer.

These reasons hold after an away-from-home route is built. Do not lean on "our address only works at home", which will stop being true.

**Never build any of these, even as a small extra:**
- the `geolocation` permission, a map, or a place asked for by our own pages;
- an "at home" or "away" label, or a notice such as "the laptop came home at 15:40";
- a stored internet address for a laptop, or a rule on fun time that depends on where it is;
- place names in 0.3's search or marked words;
- an alarm raised from pictures or typed words;
- our own tracker on a child's phone (OwnTracks, Traccar, or a home automation system if a household has one).

## Background for a new agent
- Leftajar is a Chrome extension, a server at home and a parent page. It takes one picture a minute of a child's Chromebook, and the child can see them all. `leftajar/` is 0.1. 0.2 and 0.3 are part way through a merge. Find out which is live before changing anything.
- `Trial` is a group in Google Admin with a pretend child in it. Settings go there first (`leftajar/INSTALL.md` step 4). Only a parent changes Google Admin.
- **We already hint at home or away.** Each child's card says "Last heard from", and a laptop can show "Still to arrive". PROVEN, `leftajar/parent/src/parent-page.ts`. Keep both: they show whether pictures work. Step 3 says what they do not mean.
- The child's page gives Childline's number but not 999. PROVEN, `leftajar/parent/src/child-page.ts` line 41.

## Smallest useful version
Four small things. None is a condition for 0.1. Together they are under a day, plus one parent check on a laptop.

1. A parent's list for the house. No code. **This is worth more than the rest put together.**
2. A release check that refuses any package that asks for a place.
3. Two sentences: 999 on the child's page, and "this is about the laptop" on the parent's.
4. One Google setting that stops websites and apps getting the laptop's place, if it passes a test on `Trial`.

## Ask the parent first
1. **Which phone would a child use in an emergency with no grown-up able to help?** Recommended: a landline, or a mobile in daily use. A spare mobile is third best.
2. **May the child's page say "In danger now? Shout for help. In the UK, call 999."?** Recommended: yes. (Project ruling, 22 December 2026: "In the UK" added, because the page travels.)
3. **Should websites and Android apps on the laptop be refused its place?** Maps and weather pages would need a town typed in. No site can be excepted. Recommended: yes, unless a school site needs it. Ask the child which sites do.
4. **Does any child go out alone?** If not, nothing on phones or tags is needed now.

## Steps in order
### Step 1. The house list (parent, this week)
Give the parent this text. Do not put names, numbers or the address in any file or picture.

1. **Pick the phone** from question 1. Keep it charged, in one place.
2. **Check it opens an emergency call while locked. Look only. Do not dial.**
3. **Practise, pretending:** which number, full name, address, a parent's number by heart. Tape the address beside the phone.
4. **If they cannot talk:** "Say 'help' and where you are. If you can't, cough or tap the phone, and do what the voice says." On a mobile a voice may ask for 55. A child old enough can learn that. DOCUMENTED [2]*. Never teach "leave the line open": the police watchdog's guide says a silent mobile call ends if 55 is not pressed. DOCUMENTED [3]. Pressing 55 does not send a location.
5. **A spare mobile needs a live SIM. Treat one with no SIM as useless for 999.** That rests on two old blogs, so GUESS, but it is the safe way to be wrong. Do not test it by ringing.
6. **Ring a parent from the spare every three months.** Put it in the calendar. An unused pay as you go SIM is cut off after about six months on giffgaff, where 999 calls do not count as use [4]*, and on Vodafone [5]*. EE sleeps it at 180 days and closes it at 270 [6]*. DOCUMENTED.
7. **Check a digital landline in a power cut.** A free back-up is only for people who rely on it. BT plans to close its old network by 31 January 2027. DOCUMENTED [7]*.
8. **Ask the school** by what time they ring about an absence, and whom. Give them two more numbers.
9. **Say it once to each child:** "Leftajar cannot call for help. Nobody is watching it live."

**Done when** each child finds the emergency screen and says the address alone, and again a week later. No code waits for this.

### Step 2. The release check
In `leftajar/release/src/check-package.ts`, add one entry to `searches` in `problemsIn()`. It reads `manifest.json` and every script, so it covers the permission and the web call:

```ts
    ['a request for where the laptop is', /\bgeolocation\b/i],
```

No source file in `leftajar` or the 0.2 code holds the word today. PROVEN by search. If 0.2 has its own copy of this file by then, change both.

### Step 3. Two sentences
- **Child.** In `parent/src/child-page.ts`, straight after the "Go to Childline" link and before the tag that closes its block: `<p>In danger now? Shout for help. In the UK, call 999.</p>`. T12.2 (a queued change) moves Childline to the top of the page. **Apply that first.** There the link sits inside a paragraph, so put this line after that paragraph's `</p>`, not straight after the link. No button and no link.
- **Parent.** In `parent/src/parent-page.ts`, straight after `<h2>Laptops</h2>`: `<p>These times are about the laptop, not where a child is. If the internet at home is down, it looks the same.</p>`
- Change 0.1 and 0.2 alike, or whichever still exist.

### Step 4. The Google setting (parent, on `Trial`)
Set `GoogleLocationServicesEnabled` to `2`. No app or website gets a place. ChromeOS keeps it for time zone and sunset, and a child cannot change it. Needs ChromeOS 128. DOCUMENTED [8]*. Whether Google offers it to a free account with no enrolment is a GUESS, so test A decides.

**Do not set `DefaultGeolocationSetting` to `2`.** Google's file says that also cuts off ChromeOS's own services and Android apps [9]*.

If test A passes, tell the child, then add this row to the table in `leftajar/INSTALL.md` step 4, with the console's own name for it:

```
| (name seen in the console) | Only for system services | `GoogleLocationServicesEnabled` | `2` | No website or app is told where the laptop is |
```

If it is not offered, set nothing. Chrome asks before a website gets a place, so tell the child to choose **Block**.

### Step 5. Hand over two notes
- **To whoever builds the away route** (the away-from-home route work). Add this rule: "No program, log or backup of ours keeps the address a laptop called from, including forwarded address headers, or which way a minute came in. A rate limit may hold an address in memory for an hour at most." Our server never reads the caller's address today. PROVEN, `server/src/http.ts` and `serve.ts`. A web proxy, if one is put in front of the server, may keep caller addresses in its log unless told to drop them. A relay company, if one is used, sees addresses whatever we do.
- **For whoever writes the iPhone advice.** A parent can lock location sharing in Screen Time [11]. Find My can also say when a child is **not** at a place in set hours. The child must approve it [12]*. Both DOCUMENTED.

## What must be proven first
One test on `Trial`, about 20 minutes, on a real Chromebook with the pretend child.

| # | Do | Pass |
|---|---|---|
| A0 | **Before** the setting: open a map site, press "my location", choose Allow | It shows a place. If it does not, test A proves nothing: stop and find out why |
| A1 | Parent sets `2` on `Trial` only. Choose **Reload policies** on `chrome://policy` | `GoogleLocationServicesEnabled` shows `2` and OK |
| A2 | Repeat A0 | No place, though the site still has Allow |
| A3 | Settings, Privacy, Location | The choice is locked |
| A4 | Set the time zone to Paris by hand, then back to automatic. Wait 10 minutes | It returns to London with no error. Starting from London would hide a failure |
| A5 | Leave it for 10 minutes in a document | 10 pictures arrive, with the right times |

A1, A2 or A3 fails: remove the setting and use "choose Block". A4 fails: remove it too, as a wrong clock would upset bedtimes in 0.2.

## Tests that would fail today
| File | Test | Why it fails now |
|---|---|---|
| `leftajar/release/test/release.test.ts`, "what may not be inside" | New row in `test.each`: `['where the laptop is', 'navigator.geolocation.getCurrentPosition(x)']` | Nothing looks for it |
| same | `expect(check('', { permissions: ['geolocation'] })).toHaveLength(1)`, and again with `optional_permissions` | Same |
| `leftajar/parent/test/browser.ts`, "the child's page" and "...when home is out of reach" | `await page.getByText('In danger now? Shout for help. In the UK, call 999.').waitFor()` | The words are not there |
| same, the test of the first screen and then the whole day | `await page.getByText(/not where a child is/).waitFor()` | Same |

**A guard for the away route. It should pass today, so it is not proof of work:** send a minute with `X-Forwarded-For: 203.0.113.7`, then search the database, the picture folder and the program's output for `203.0.113.7`. Found nowhere. Put it with the server tests when that route is built. Then, once it is live, load the parent page over mobile data and search the logs of the server and of anything in front of it, and any backup, for that phone's address. The parent must agree to that look. Do not write the address in a file.

Run `npm run check` in `leftajar/`, then `node parent/test/browser.ts`. One at a time.

## If a parent asks for tracking anyway
Ask which worry it is. The answer is still not Leftajar.

| Worry | Use |
|---|---|
| Did they get to school? | The school's absence call, or Find My's "not at" alert if the child has an iPhone |
| Can they reach me? They are late | A simple 4G phone and "ring me when you get there" |
| Where is the bag or laptop? | A tag that matches the parents' phones. Tell the child, and ask the school first |
| First smartphone | Family Link or Find My. See [Android phone](../android-phone/PLAN.md), [iPhone and iPad](../iphone-ipad/PLAN.md) and [growing up](../growing-up/PLAN.md) |

**Do not buy a children's GPS watch now.** Researchers took over Xplora watches in December 2025, and we found no proof that the promised fix arrived [13]. Prices in the research will be stale: check again.

## Cost, privacy and undo
- **Running cost: £0.** No server work, storage or AI. A spare phone costs a few pence each quarter (GUESS).
- **Privacy: better.** Leftajar learns nothing new. Websites and apps learn less. A site can still guess a rough area from the internet address. Pictures can still show a map or an address on screen, which is a reason to keep few days, not to search them.
- **Undo.** Setting: put it back to not set on `Trial`, then reload policies. Words and check: revert the commit and release as usual. Nothing is stored, so nothing needs deleting.

## When to stop
- **Stop after step 5.** Close this topic. There is no second version.
- **Stop step 4** if it needs enrolment, a wipe or a paid licence, or if it takes a second evening.
- **Refuse the job** if a request turns into one from the "never" list, however easy it looks. Point to this file.
- **Look again only when** something changes about a child going out alone or having a phone, or the away route is about to be built. New facts about laptops are not a reason.

## Links
Dates: [2] 14 April 2020, [11] 28 October 2026, [13] 30 December 2025. [8] and [9] are the main branch as read. The others show no date.
- [1] https://support.google.com/families/answer/9116646?hl=en , [2] https://fullfact.org/crime/dial-999-silent-call-hang-up/ , [3] https://www.policeconduct.gov.uk/sites/default/files/documents/Silent_solution_guide.pdf , [4] https://www.giffgaff.com/terms , [5] https://www.vodafone.co.uk/help/plans/how-do-i-reactivate-my-pay-as-you-go-number , [6] https://ee.co.uk/help/mobile/manage-use/pay-as-you-go/pay-as-you-go-credit-run-out-when-i-havent-made-calls , [7] https://www.ofcom.org.uk/phones-and-broadband/landline-phones/future-of-landline-calls
- [8] https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/GoogleLocationServicesEnabled.yaml , [9] https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/ContentSettings/DefaultGeolocationSetting.yaml  , [11] https://support.apple.com/en-gb/108806 , [12] https://support.apple.com/guide/findmy-mac/notified-friends-change-location-fmm9ba4ceb0d/mac , [13] https://heise.de/-11126151
