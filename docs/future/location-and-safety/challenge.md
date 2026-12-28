# Challenge: location, arrival notices and emergencies

22 December 2026. Challenges `research.md` in this folder. Reading only: nothing was run on a laptop.

**PROVEN** = read in source code, ours or Chromium's. **DOCUMENTED** = the text of the maker's or regulator's own page, read directly. **DOCUMENTED (summary)** = read through a page summariser, so check exact words. **GUESS (search)** = a search summary only. **GUESS** = my judgement. Links are in section 7.

## 1. Verdict

**The main answer stands. Leftajar should not do location, arrival notices or emergencies.** I looked for a reason to overturn it and found none. Family Link still says it has no location for a Chromebook [1], and Google Admin can find only an enrolled laptop that has been disabled first [2]. DOCUMENTED.

**The one action it asks for is wrong as written.** It says to use `DefaultGeolocationSetting` at `2`. That row was already struck out in our own notes, for a side effect the research does not mention.

**The emergency advice needs three repairs** before a parent follows it. A spare pay as you go SIM dies silently. "Leave the line open" is wrong on a mobile. The Ofcom letter it calls the first thing to read does not answer the question.

| # | Change to `research.md` | Weight |
|---|---|---|
| A | Do not set `DefaultGeolocationSetting` by default. Test `GoogleLocationServicesEnabled` at `2` instead | High |
| B | Add: use a spare SIM every few months, or it is cut off | High |
| C | Replace "leave the line open" with different words for mobile and landline | High |
| D | Drop the Ofcom letter as the answer on SIMs. Try to get a direct one | Medium |
| E | Rewrite the "our address is home only" reasons, which end when the tunnel comes | Medium |
| F | Section 6: Apple can alert when a child is **not** somewhere | Medium |
| G | Use the 999 line already written in `child-ux-copy.json`, not a new one | Low |

## 2. What is wrong

### A. The location setting

**What the research says:** the setting "is already in `swarm/redteam/11.md`, Fix 9. It should be used." Effect given: no website is told where the laptop is.

**What our note says:** the row is **struck through**. The judge wrote that location is "a parent's choice, not a default", because of a side effect, and "leave it alone" if maps or weather matter. PROVEN, `redteam/11.md` lines 324 to 328.

**What Google's file says:** at `2`, ChromeOS **system services and Android apps** also lose location. It warns that this link will be dropped, and points to `GoogleLocationServicesEnabled` [3]. PROVEN as the policy text. Whether today's ChromeOS still does it is not known.

**Why it matters here:** a child may use Android apps, though the trial leaves them off (`INSTALL.md` line 104). The laptop's automatic time zone uses the system location service. If that is lost, the corner clock stays on the last zone chosen by hand [4]. DOCUMENTED (summary) for the location switch, GUESS that this policy does the same.

**The second policy looks better than the research thought:**

- It is a **user** setting in source. Its file has no `device_only` mark, and Chromium maps it to a user preference [5][6]. PROVEN. The time zone policy does have that mark. So it probably works without enrolment. That is still a GUESS until seen on `Trial`.
- At `2`, no app or site gets location, but ChromeOS keeps it for time zone and sunset. A child cannot change it back [5].

**The exception list has a catch.** The research says a school geography site could go on "a list of allowed sites". The only such list I found is `PreciseGeolocationAllowedForUrls`, from Chrome 144 [7]. There is no `GeolocationAllowedForUrls` file in today's source, though older guides name it. PROVEN. The list cannot help while `GoogleLocationServicesEnabled` is `2`, because that sits underneath and refuses everyone [5].

**Do this instead:**

1. Not a condition for 0.1. Chrome already asks before a site gets location.
2. On `Trial`, look for `GoogleLocationServicesEnabled`. If offered, set `2`. Leave `DefaultGeolocationSetting` unset.
3. If it is not offered, tell the child to choose Block. Use `DefaultGeolocationSetting` only if a parent accepts the side effect.

### B. A spare phone can die in the drawer

The research says an old mobile needs a live SIM but no credit, and prices the home phone at "often £0". It does not say that **an unused SIM is cut off**.

| Network | Rule | Mark |
|---|---|---|
| giffgaff | Disconnected unless used once every six months. **Calls to emergency services and free numbers do not count** [8] | DOCUMENTED |
| Vodafone | A chargeable use every 180 days, or the number stops for good. A text warns at 90 days [9] | DOCUMENTED |
| EE | Sleeps at 180 days, closed at 270 [10] | DOCUMENTED |

The warning goes by text to the phone in the drawer. This is the same silent failure the research rightly holds against a help button. **Add:** "Every three months, from that phone, ring a parent's mobile and talk for a minute. Put it in the calendar." It keeps the SIM alive, tests the battery and lets the child practise a real call. It should cost pence. GUESS.

A phone in use every day, or a landline, avoids all this. **Prefer those to an old mobile.**

### C. "Leave the line open" is unsafe advice on a mobile

The research says to teach children "to speak, or to leave the line open", and not to teach pressing 55. The police watchdog's guide says otherwise [11]. DOCUMENTED, though the guide itself has no date:

| | Mobile | Landline |
|---|---|---|
| Nobody speaks and the operator cannot tell | An automated message asks for 55. **If it is not pressed, the call is ended** | 55 is not used. If there is only background noise and doubt, the call goes to the police |
| Where you are | Pressing 55 does not let police track you | Should be shown to them automatically |

**Better words for a young child:** "Say 'help' and where you are. If you cannot talk, cough or tap the phone, and do what the voice says." An older child can learn 55 as well.

This is also the strongest case for a landline that the research missed: it gives the address when a frightened child cannot.

### D. The Ofcom letter does not answer the SIM question

I read it, all of it. It is about emergency **texts** and about calls carried by another network. **It never mentions a phone with no SIM** [12]. So "read the Ofcom one first" leads nowhere.

- The rule still rests on two blogs, from 2017 and 2018. The second says Ofcom confirmed it by email [13]. That is a second source the research did not have. DOCUMENTED (summary).
- Several general guides say the opposite. None gave a rule or a test. GUESS (search).
- **The safe advice does not change:** treat a phone with no SIM as useless for 999. Do not test it by calling. To settle it, a parent could ask Ofcom or their network.

**What the letter does add,** and it matters: DOCUMENTED [12]

- A 999 **text** works only on your own network. A 999 **call** can use another network when yours has no signal.
- A call carried that way **does not show your number**, so they cannot ring back. The child must be able to say where they are.

### E. Reasons with an end date

Sections 3, 4 and 8 lean on "our address is home only". A Cloudflare tunnel is planned. When it comes:

- "A laptop that is talking to the server is at home" stops being true. So does "the parent page does not open away from home".
- The verdict on a help button survives, because the laptop may be asleep, offline or ignored. **Give those reasons first.**
- A new leak opens. Each request from away carries the public address of wherever the laptop is, through Cloudflare to our door. A public address gives a rough area, and a repeated one marks a regular place. GUESS.

**Replace the vague rule with this, and check it when the tunnel is planned:** "No program, log or backup of ours keeps the address a laptop called from, including the forwarded address headers. If a rate limit needs it, hold it in memory and drop it within the hour." The research looked only at application code. **Traefik, the tunnel program and Cloudflare were not checked,** by it or by me.

### F. "The silence is the problem" is only half right

Section 6 says an arrival notice fails silently. True of arrivals. But the Apple page it cites as [17] also offers a notice when a person **is not** at a place during set hours, and its own example is a child [14]. DOCUMENTED. The research missed it.

That suits "not at school by 09:00" better. Two cautions: the child must approve it, which is right, and the page text I read does not say what happens if the phone is off. I found no such choice on Google's Family Link page [15]. The latency figures quoted in section 2 come from Google's page for **app makers**. That Family Link behaves the same is a GUESS.

## 3. Smaller corrections

- **"Google gave up on its own newer laptops."** Too strong. Google said the phone app does not **yet** give a good enough experience [16]. The article cited as [4] also notes that Apple finds MacBooks with the lid shut. So this is a Google gap, not a law of laptops. Look again when our Googlebook notes are next revised. DOCUMENTED (summary).
- **"The school rings on the first morning."** That is from a 2024 blog. The 2026 guidance, which the research could not open, says **first day**, with a register open no longer than 30 minutes [17]. DOCUMENTED. So ask the school: "By what time do you ring, and whom?" It also tells schools to hold more than one emergency number where possible, which supports point 6 of section 8.
- **School phone guidance.** It tells schools to prohibit use **through the school day**, and to think about children's journeys. The text does not name trackers. Some schools lock phones away, so carrying one to school can still be allowed [18]. DOCUMENTED.
- **"I found no maker's page saying a Chromebook can call 999."** There is one exception. The 999 BSL video service works from a website on a computer, for people who use British Sign Language [19]. DOCUMENTED by the NHS. It matters only where someone signs. "A laptop is not a phone" remains the right teaching.
- **Tin Can.** Its UK page promises "emergency services calling" but does not say 999, or how the address is passed on [20]. DOCUMENTED. Do not count it as an emergency phone until the maker says so in writing.
- **Wi-Fi location** uses the hardware numbers of nearby boxes, not their "names" [21]. PROVEN.
- **Stranger figures.** The research quotes 50 and 200 police cases, from 2011/12. The same page also carries surveys: about 1 child in 100 met someone trying to lure them, and about 1 in 600 was made to go with a stranger at some time in childhood [22]. DOCUMENTED (summary), old. Quoting only the low figures looks like choosing.

## 4. What it missed

1. **The home and away hint is already on the page.** It warns "we could do it by accident". Each child's card in 0.1 says "Last heard from", and each laptop can show "Still to arrive, 40 minutes of pictures". PROVEN, `parent-page.ts`. With a home only address, a parent can read that as "they were out". I would keep both, because they are needed to know whether pictures work. But add one line to the parent's help: **"This is about the laptop, not where they are. Home internet being down looks the same."**
2. **The 999 words exist.** `topics/child-ux-copy.json`, `help.999`: "In danger now? Call 999. Or shout for help." The 0.1 child page has Childline and lacks it. Use that line. "This laptop cannot call for help" is a good addition for the parent's talk with the child, and one sentence too many on the page.
3. **Karri, a screen-free voice messenger with its own SIM,** sold in the UK. It fills the gap between a simple phone and a watch. Its price was £89.99 on the maker's page when read [23], with a plan from about £3 a month, GUESS (search). **Not a recommendation:** I found nothing on 999 and nothing independent on its security. It is a location device from a small firm, so the watch questions apply to it too.
4. **A simple phone does not remove the need to know the address.** Smartphones can send their position with a 999 call. A basic phone may not. GUESS (search). So practising the address matters more with the phone the research prefers.

## 5. What held up

| Claim | Result |
|---|---|
| No Chromebook location in Family Link | Holds [1] |
| Locating needs enrolment and disabling first | Holds. Google now says so in a help article [2], a better source than the forum post |
| An extension with the permission gets location without asking | Holds. PROVEN in source, summary read. Keep its build check that we never ask for it |
| Watch faults: Xplora and the 39 brands | Hold. I also found no proof that Xplora's January 2026 fix arrived |
| Free landline back-up only for those who depend on it, one hour at least. BT closes the old network by 31 January 2027 | Holds. The date is on the Ofcom page it cites, so it can move from GUESS to DOCUMENTED (summary) |
| No study showing that tracking keeps children safer | I found none either, from one search |

**Not re-opened:** the Apple Watch networks, John Lewis, the AirTag and Pixel Tag prices, the Estonian and Australian studies, the school policy, Life360, and the ICO's standard 11.

## 6. Is the file worth its length?

**Mostly not.** The answer is "no, and here is what to do", then about half of it is a shopping guide whose prices will be stale before anyone buys. What a parent needs fits here:

1. Pick one phone a child can always reach. Prefer a landline or one in daily use.
2. Practise: how to open the emergency screen (do not dial), their name, the address, a parent's number.
3. If it is a spare mobile, ring from it every three months.
4. Ask the school when they ring about an absence, and give them two more numbers.
5. Look again when a child first goes out alone.

### Test later, exactly

On `Trial`, on a real Chromebook. The first row is new. It replaces tests 1 and 2 in the research.

| Do | Pass |
|---|---|
| Set `GoogleLocationServicesEnabled` to `2` for `Trial` only. Reload `chrome://policy`. Open a map site, press "my location". Look at Settings, Privacy, Location. Set the time zone to automatic | The policy shows OK, the site gets no place, the switch is locked, and automatic time zone shows no error. A picture still arrives each minute |
| If it is refused: set `DefaultGeolocationSetting` to `2` and repeat | Write down whether the time zone shows an error. If it does, do not use it |
| When the tunnel exists: load the parent page from a phone on mobile data, then search the server, Traefik and tunnel logs and the database for that phone's public address | Found nowhere |

## 7. Links

All read on 22 December 2026. "No date" means none was seen.

1. Google, Family Link on Chromebooks, no date: https://support.google.com/families/answer/9116646?hl=en
2. Google, locate a managed device, ChromeOS 148 or later, no date: https://support.google.com/chrome/a/answer/17100759?hl=en
3. Chromium, main branch: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/ContentSettings/DefaultGeolocationSetting.yaml
4. Google, Chromebook location access, no date: https://support.google.com/chromebook/answer/13128177?hl=en
5. Chromium, main branch: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/GoogleLocationServicesEnabled.yaml
6. Chromium, main branch, policy to preference table: https://github.com/chromium/chromium/blob/main/chrome/browser/policy/configuration_policy_handler_list_factory.cc . The time zone policy, for contrast: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/DateAndTime/SystemTimezoneAutomaticDetection.yaml
7. Chromium, main branch: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/ContentSettings/PreciseGeolocationAllowedForUrls.yaml
8. giffgaff terms, clause 13.5, no date: https://www.giffgaff.com/terms
9. Vodafone, no date: https://www.vodafone.co.uk/help/plans/how-do-i-reactivate-my-pay-as-you-go-number
10. EE, no date: https://ee.co.uk/help/mobile/manage-use/pay-as-you-go/pay-as-you-go-credit-run-out-when-i-havent-made-calls
11. Independent Office for Police Conduct, no date: https://www.policeconduct.gov.uk/sites/default/files/documents/Silent_solution_guide.pdf
12. Ofcom, 26 November 2026: https://www.ofcom.org.uk/siteassets/resources/documents/about-ofcom/foi/2026/november/999-calls-and-texts-on-mobile.pdf
13. Haydn Williams, 25 July 2018: https://www.haydnwilliams.com/blog/999-112/ . The first blog, January 2017: https://shkspr.mobi/blog/2017/01/you-need-a-sim-card-in-your-phone-to-dial-999/
14. Apple, no date: https://support.apple.com/en-gb/guide/iphone/iph843dd79b6/ios
15. Google, child's location, no date: https://support.google.com/families/answer/7103413?hl=en
16. Android Authority, 2026: https://www.androidauthority.com/google-explains-googlebook-find-hub-removal-3725321/
17. Department for Education, attendance guidance 2026: https://assets.publishing.service.gov.uk/media/6a4f9ec6a6586e258d371bd0/Working_together_to_improve_school_attendance_2026.pdf
18. GOV.UK, statutory from 29 June 2026: https://www.gov.uk/government/publications/mobile-phones-in-schools/mobile-phones-in-schools
19. NHS Grampian, 5 January 2026: https://www.nhsgrampian.org/about-us/equality-and-diversity/nhs-grampian-british-sign-language-plan/contacting-999-for-deafbsl-user/
20. Tin Can UK, no date: https://tincan.kids/en-gb
21. Chromium, main branch: https://github.com/chromium/chromium/blob/main/services/device/geolocation/network_location_request.cc
22. Action Against Abduction, no date: https://www.actionagainstabduction.org/about-abduction/stranger/
23. Karri, no date: https://karri.io/products/karri-messenger
