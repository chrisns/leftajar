# Location, arrival notices and emergencies: should Leftajar do any of it?

Research, 22 December 2026. Reading and searching only. No device, account or setting was touched, and nothing was run.

**PROVEN** = read in source code, ours or Chromium's. It does not mean it was run. **DOCUMENTED** = the maker, regulator or publisher says so, on a page opened that day. **GUESS** = my judgement. **GUESS (search)** = seen only in a search summary; the page was not opened or could not be read. Numbers like [3] are links in section 11. Web pages were read through a page summariser, so check exact words before relying on them.

This adds to the "Location" part of `topics/roadmap.md`, which already says: leave location to Google or Apple, tell the child, keep no history. That still stands. Two lines there need correcting (section 2).

## 1. Short answer

1. **No. Leftajar should not do location, arrival notices or emergencies.** Not in 0.1, 0.2 or 0.3, and not later unless something here changes.
2. **The laptop is the wrong thing to track.** It spends its life at home or in a bag. It is asleep with the lid shut, and it has no phone signal unless it is a model with its own SIM. It would tell you where a laptop was, last time someone opened it.
3. **A help button on the laptop would be worse than none.** Our server sits at home, our parent page works only at home, and 0.1 has no phone notices. A child might press it and wait.
4. **What to do instead costs nothing to £150 and no code:** a phone in the house that a child can use and has practised with, the school's own absence call, and, when a child first goes out alone, a simple 4G phone.
5. **If a child later has an Android phone or an iPhone, use Family Link or Find My.** Both already do live location and arrival alerts.
6. **One small job for us, and it takes location away:** make sure websites cannot ask the laptop where the child is. The setting is already in `swarm/redteam/11.md`, Fix 9. It should be used.
7. **One thing never to build:** "home" or "away" worked out from our own records. We could do it by accident. Section 4 says how to avoid it.

## 2. What this changes in the earlier notes

| Earlier note | Now |
|---|---|
| Apple: "each member can stop sharing at any time, so check whether a parent can lock that" (`roadmap.md`) | **A parent can.** Screen Time can stop a child changing Share My Location. DOCUMENTED [1], 28 October 2026 |
| "No phone: no live location" (`roadmap.md`) | **A watch with its own SIM does it.** The choice in the UK is narrow, and the cheap ones have a bad security record (section 5) |
| Android entry and exit alerts "typically take 2 to 3 minutes", from a search summary, in an earlier note | Now read on Google's page. Usually under 2 minutes, about 2 to 3 on average for background apps, up to 6 after a long time still. No data connection may mean no alert at all. DOCUMENTED [2] |

## 3. Could the laptop do it?

### What is possible

| Question | Answer | Mark |
|---|---|---|
| Does Family Link show a Chromebook's location? | No. Google says so plainly | DOCUMENTED [3] |
| Does Google's Find Hub show one? | I found no page saying that it does. The Chromebook's successor, Googlebook, **had support removed**: Google said laptops are mostly asleep with the lid shut, and it cannot find them like that | DOCUMENTED for Googlebook [4], 6 November 2026. GUESS for Chromebooks |
| Can Google Admin locate a lost one? | Yes, since ChromeOS 148, but only a device the organisation can **disable**. That needs enrolment, which means a wipe. The laptop is locked first, and its lock screen warns whoever tries it | DOCUMENTED for the feature [5], May and August 2026, and that disabled devices are enrolled ones [6] |
| Could our extension ask for location? | Yes. With one extra permission, Chrome gives an extension its position with no question to the child | PROVEN [7] |
| Do we ask today? | No. The permission is not in the 0.1 or 0.2 snapshot | PROVEN, both `manifest.json` files |
| How would it work out the place? | By sending Google the names of nearby Wi-Fi boxes and their signal strength. With no Wi-Fi seen, the request carries only the internet address | PROVEN [8] |
| What would it cost? | Nothing in money, as Chrome does the asking | GUESS |

### Why it would still be no use

- **Nearly every position would be "home".** We know that already.
- **On the walk to school the lid is shut.** Google gave up on its own newer laptops for this reason [4].
- **Moving is when parents want to know,** and that is when it has no internet.
- **It fails quietly.** The last known place stays on the screen looking current.
- **It is not the child.** A laptop left at a friend's house says the child is there.

**Verdict: not worth building.** This is not a hard problem saved for later. It is the wrong device.

### If a laptop is lost

Do this instead. No code, no wipe:

1. Ring the places it was last used.
2. In the child's Google account, open **Manage all devices**. It shows when the laptop last spoke to Google, perhaps a nearby place, and has **Sign out**. DOCUMENTED [9].
3. Leftajar's last picture time also says when it was last in use.
4. Remove that laptop from Leftajar.
5. A luggage tag with a parent's number, and no child's name, is likely to do more than any of this. GUESS.

A tracker in the laptop sleeve is reasonable, because that is an object: about £29 for an AirTag [10] or £29.99 for Google's Pixel Tag [11]. Buy the kind that matches a **parent's** phone. Read "Trackers" in section 5 first: it follows the child too.

## 4. Do we already know where the child is, by accident?

**Partly, yes.** Our server's address works only at home. So a laptop that is talking to it is at home, or on a private link. A laptop that queues pictures and sends them hours later was probably out, or home was down. GUESS, from how 0.1 is set up.

So these must not be built:

- An "at home" or "away" label on the parent page.
- A notice such as "the laptop came home at 15:40".
- A record of the internet address each picture came from. I found no such record in the snapshot, by a search for the usual names. PROVEN only to that extent.
- Any rule on fun time that depends on where the laptop is.

**Why not, if it is free?** It is wrong whenever the home internet is down, it would be believed, and nobody told the child. The page already says "No word", and that pictures may still arrive. That is enough.

**The pictures can show places too.** A map, a delivery page or an address in a school document is on screen, so it is in the picture. That is a reason to keep days short and access tight. It is not a reason to search pictures for places. **Do not add place names to the 0.3 search or to any marked words.**

### The one setting worth using

| Setting | Value | Effect | Mark |
|---|---|---|---|
| `DefaultGeolocationSetting` | `2` | No website is told where the laptop is, and none ask | DOCUMENTED [12] |
| `GoogleLocationServicesEnabled` | `2` | Only ChromeOS itself may use location: time zone, sunset and weather. Needs ChromeOS 128 | DOCUMENTED [13], effects [14]. Whether our kind of account can set it is a GUESS |

Use the first, on `Trial` first. Try the second only if it is on offer without enrolment. Even then, a site can still guess the rough area from the internet address, and Google says so [14].

**Cost to the child:** a weather or map page will not know where they are. They can type a town. If a school geography site needs it, there is a list of allowed sites. Check for one before switching on.

## 5. If a parent wants it anyway: what exists

First decide **which question** is being asked. They have different answers.

| The worry | Best answer | Needs a tracker? |
|---|---|---|
| "Did they get to school?" | The school rings. The Department for Education says a school will contact you on the **first morning** if you have not explained an absence [15] | No |
| "Can they reach me?" | A phone that makes calls | No |
| "They are 20 minutes late" | Ring them. Then ring the friend | No, though it can help |
| "Where is the bag, coat or laptop?" | A tag | Yes, on an object |
| "Are they safe?" | Nothing on this page answers that | A dot on a map does not either |

### The choices

| | Live place | Arrival alert | Child can call | Cost | Main catch |
|---|---|---|---|---|---|
| Home phone (landline or a parent's old mobile **with a live SIM**) | No | No | Yes | Often £0 | Someone must practise with it |
| Tin Can, a children's Wi-Fi phone | No | No | Approved numbers and emergency services | £100, then £8.99 a month or £89.99 a year for ordinary numbers [16] | Needs Wi-Fi, so it is dead in a power cut. GUESS. New to the UK this winter, no track record |
| Simple 4G phone | No | No | Yes | Nokia 110 4G about £40, GUESS (search). Pay as you go | Can be lost or flat |
| Android phone on Family Link | Yes | Yes | Yes | The phone and a SIM | It is a smartphone, see below |
| iPhone with Find My | Yes | Yes, up to 25 [17] | Yes | The phone and a SIM | Same |
| Apple Watch for a child | Yes | Yes | Yes, and SOS | £269 on offer at John Lewis [18], plus a plan. EE's was £7 a month in an April 2024 document, GUESS (search) | A **parent needs an iPhone** [19]. Apple lists only EE and BetterRoaming in the UK [20]. Charged nightly |
| Google or Samsung children's watches | Yes | Unclear | Yes | Not sold for this here | Samsung's children's mode is US only [21]. I found no UK sale of Fitbit Ace LTE |
| Children's GPS watch (Xplora One) | Yes | Not checked | Yes | £149, plus £9.99 a month on a 24-month plan [22]. **About £389 over two years** | Security, below |
| Tag in a bag | Sometimes, when phones pass by | Not for a person | No | About £29 | For objects. Many schools object |

### Children's GPS watches: do not buy one now

This is the obvious answer for a child with no phone, and the evidence is against it.

- **Xplora, one of the better known makes.** Researchers in Darmstadt showed in December 2025 that they could read and send messages, fake a watch's location and reset watches from afar. Two updates had not fixed the cause. A full fix was promised for January 2026 [23]. DOCUMENTED. **I could not find proof that it arrived.** Ask Xplora for it in writing before buying.
- **The cheap ones.** At a security conference in August 2026, researchers reported taking control of watches sold under 39 brand names that share one server: place, messages, silent listening and camera, with nothing showing on the watch [24]. DOCUMENTED as reported by a news site. The total of 36 million devices across three systems is called an unverified estimate there.
- **So the device meant to keep a stranger away may let one in.** Germany bans children's watches with a listening function [24].
- **Old network.** Avoid anything that is 2G only. UK networks start switching 2G off from 2029 [25]. DOCUMENTED.

### Trackers in a bag or shoe

- Apple's position, already in `roadmap.md`, is that AirTags are for objects.
- If the child has their own phone, a tag can set off "someone is following you" alerts. Sharing it inside the Apple group stops those for the people in it. The limit is five others [26]. DOCUMENTED.
- **A hidden tag breaks our own rule** against secret watching.
- **Ask the school first.** Several UK primaries ban tags in school and on trips, because they show where a whole class is. One school policy says so. GUESS (search). England's phone guidance became statutory on 29 June 2026, and tells schools to prohibit other smart devices that can send or receive messages. It also asks them to think about children who travel alone [27]. DOCUMENTED. One primary school bans watches with calls, camera or messages outright.

## 6. Arrival notices: why the silence is the problem

An arrival notice comforts only when it comes. When it fails, a parent sees nothing and fears the worst. It fails for dull reasons: a flat battery, no signal, airplane mode, a phone left at home.

**A sum, to show the shape. The 1% is made up.** Two alerts a day over 190 school days is 380. If 1 in 100 goes missing, that is about 4 false scares a year for each child. If 1 in 1,000 truly signals trouble, nobody will believe it.

- Family Link shows nothing if the phone is off, offline or not used recently, and turns alerts off if Location Accuracy is off [28]. DOCUMENTED.
- Two family places too close together are refused [28]. So "school gate" and "school hall" will not both work. DOCUMENTED.
- Google's guide to building these advises a circle at least 100 metres wide in radius. GUESS (search). That can include the bus stop outside.
- Apple tells the other person when an arrival alert is set, and they must approve one that repeats [17]. DOCUMENTED. **That is a good model:** the child knows and agrees.

**Better, free and more reliable: "ring me when you get there".** It teaches the child to tell you. A failed call also starts a conversation, not a search.

## 7. Does tracking keep children safer?

**I found no good study that says it does.** I also found none that proves it harms children this young.

| Finding | Who | Mark |
|---|---|---|
| Half of families used location tracking. Links with how teenagers were doing did **not** hold up when checked other ways | 729 US teenagers, average age 15, 2023 [29] | DOCUMENTED, abstract |
| Children did not feel invaded, but expected a say in the limits. Many found it reassuring | 20 Estonian children, 8 to 13, 2021 [30] | GUESS (search). The nearest in age, and tiny |
| Tracking is said to support children's freedom to roam. Parents themselves feel torn | 112 Australian parents, 2023, as reported in October 2026 [31] | DOCUMENTED, second hand. Opinions, not outcomes |
| Nearly all US parents who track grown-up children said it eases worry. About a quarter said it sometimes adds to it | University of Michigan poll, 2026 | GUESS (search). Children of 18 to 25 |
| Any fair trial of tracking apps cutting harm to children | Nothing found | Absence of evidence |

**The best case for it, put fairly:** if a map is what lets a parent say "yes, walk to the park", the child gains freedom. That is a real benefit, and the parent is the one who has to feel it. It is an argument for an ordinary phone with Family Link or Find My. It is not an argument for us to write it.

### What the real risks look like

- **Roads.** In 2025, 46% of weekday child deaths and serious injuries on the road came between 3pm and 6pm. Pedestrians were half of the year's total. For ages 6 to 11 in England, 70% were within 500 metres of a school, though the count does not say whether it was the child's own school or the journey there [32]. DOCUMENTED. A tracker does nothing about a car. Walking the route together does.
- **Strangers.** One analysis of police records counted about 50 completed abductions by a stranger in the UK in 2011/12, and about 200 attempts [33]. DOCUMENTED, **old**. I found no newer national figure. Rare, and worst when it happens.
- **Missing children.** Figures for 2023/24 say 81% were found within 24 hours [34]. DOCUMENTED. Most cases are teenagers and many involve trouble at home, so this says little about a younger child who is late.

### Age

There is no legal age for going out alone. NSPCC staff are quoted as saying that under-eights should mostly not be out alone, and that many children start walking to school at about 9 to 11. GUESS (search), because NSPCC's own page refused to open.

### The law and official advice are moving

- The privacy regulator's code for online services says location should be **off by default**, a child must see when it is on, and sharing it with others should switch off after each use [35]. It asks for an obvious sign whenever a parent can track a child, at every age [36]. It is written for companies. It is still the right standard for us. DOCUMENTED.
- On 17 December 2026 the government said it will consult on advising that primary-age children should not have smartphones [37]. DOCUMENTED. No date yet. **So "buy a smartphone so we can see them" now runs against the likely official advice.** A simple phone does not.
- **83% of 11-year-olds and 56% of 10-year-olds have a smartphone** (Ofcom, 21 May 2026) [38]. The question will come up around the move to secondary school. Look at it then.

## 8. Emergencies

### Nothing of ours belongs in the chain

- **A Chromebook is not a phone.** I found no maker's page saying that one can call 999. Google's own page on emergency calls does not mention Chromebooks, and its home speakers need a US address [39]. DOCUMENTED that it is absent, GUESS that it cannot.
- **An SOS button in Leftajar would look like a promise.** To work it needs: laptop awake, internet up, our server up, the notice sent, the parent's phone on and not silenced, and the parent to look. In 0.1 the notice does not exist, and away from home the parent page does not open (`future/parent-phone-app/`).
- **Asking for help must not go into a queue** with "15 more minutes, please".
- **No automatic alarm from pictures or typed words.** It would miss real cases, cry wolf, and tell a parent about a child who may be afraid of them. `design-draft.md` already leaves this out.
- **Say it in words, not a feature.** Parents and the child should know: "Leftajar cannot call for help. Nobody is watching it live."

### What to do instead, this week, for nothing

1. **Choose the phone a child would use** if a grown-up at home could not wake up. Keep it charged, in one place, and usable without a code. On most mobiles the emergency call screen works while locked. Check yours by looking. **Do not dial.**
2. **An old mobile with no SIM is not a 999 phone in the UK.** It must have a live SIM, though it needs no credit [40]. The source is a well-argued blog from 2017 pointing to an Ofcom paper. An Ofcom official is quoted in November 2025 saying that a working SIM is needed, GUESS (search). **Many people believe the opposite, so this matters.**
3. **Check a home phone, if there is one, in a power cut.** Digital landlines need mains power. A provider must supply a free back-up of at least one hour, but only if you depend on the landline, for example with no working mobile or no signal [41]. DOCUMENTED, updated 26 August 2026. The old network is due to close on 31 January 2027, GUESS (search), so an older line may change within weeks.
4. **Practise with the child, pretending:** which number, their full name, the address, and a parent's number by heart. Tape the address beside the phone.
5. **Texting 999 works only if that mobile registered beforehand.** Text the word "register" to 999 and follow the reply [42]. DOCUMENTED. A parent can do this once.
6. **Give the school at least two other people to ring** who are not parents.
7. **If a child is missing, do not wait 24 hours.** GOV.UK says there is no need to [43]. DOCUMENTED. In immediate danger, 999. Look in the house and garden and ring friends at the same time. GUESS.

### What our pages say now

Our pages show Childline's number. A search of the snapshot found no 999 line in the shipped pages. The design has 999 beside it on the heart page, and that page works offline.

**Suggested text, if a parent agrees.** Put it once, on the child's own page, below the Childline line. Plain words, no button:

> In danger right now? Use a phone and call 999, or shout for a grown-up. This laptop cannot call for help.

It needs no permission, no server and no new record. It is not a reason to hold up 0.1.

## 9. Dead ends

- **Location from the laptop,** by extension, Android app or browser page. Section 3.
- **Enrolling the laptop to get Google's locate button.** It costs a wipe and takes the laptop out of use before it helps.
- **Our own map from OwnTracks, Traccar, or a home automation system if a household has one, on a child's phone.** They work. But our address is home-only, the child's phone needs an extra app kept alive, and we would then hold a diary of a child's movements. Family Link and Find My need none of that.
- **Our own arrival notice from Wi-Fi.** Section 4.
- **A paid family tracking app such as Life360.** No gain over the free ones. A 2024 leak of over 400,000 customers' details was reported, and there are court claims about selling location. GUESS (search), and the sources disagree on where the cases stand.
- **Pressing 55 on a silent 999 call** as something to teach young children. It is for mobiles only and does not send your location. GUESS (search). Teach them to speak, or to leave the line open.

## 10. When to look again, and what to check

| When | Look at |
|---|---|
| January 2027 | A home landline, if there is one and it is being moved to digital. The new government screen advice for ages 5 to 18, due "in the New Year", GUESS (search) |
| Before a child first walks alone | Section 5. Ask the school about phones, watches and tags |
| About Year 6 | First phone: `future/android-phone/`, `future/iphone-ipad/`, `future/growing-up/` |
| If a parent asks for tracking | Which worry in section 5 is it? What will the child be told? When does it stop? |

**Tests for later.**

| # | Test | Pass |
|---|---|---|
| 1 | `Trial` account, `DefaultGeolocationSetting` at `2`. Open a map site and press "my location" | No question appears and no place is shown. Pictures and updates still work |
| 2 | Same account: is `GoogleLocationServicesEnabled` on offer, and does `chrome://policy` show it as OK without enrolment? | Either answer is useful. If refused, a parent can set "Only allowed for system services" by hand, though the child might change it back |
| 3 | On every release, a build check that `geolocation` is not in the extension's permissions | The build fails if it is added |
| 4 | Parent and child: with the phone locked, find the emergency call screen. **Stop before dialling** | The child finds it alone, a week later |
| 5 | If a child gets a phone: Family Link or Find My alerts at home and school for 20 school days. Write down each one, on time, late or missing | None missing, and none later than 10 minutes. If it fails, turn the alerts off and use "ring me" |

**If a parent overrules this and wants something:** choose from the table in section 5. The answer is still not Leftajar.

### What I could not check

- NSPCC, the Met Police and several shop pages refused to open.
- Ofcom's 26 November 2026 reply on 999 calls from mobiles, and the full 2026 attendance guidance, are PDFs that my reader could not read. **Read the Ofcom one first**, as point 2 of section 8 rests on weaker sources: https://www.ofcom.org.uk/siteassets/resources/documents/about-ofcom/foi/2026/november/999-calls-and-texts-on-mobile.pdf
- Which rows matter depends on the phones in a home, whether there is a landline, and whether a child goes anywhere alone yet.

## 11. Links

All opened on 22 December 2026 unless marked. "No date" means the page shows none.

1. Apple, parental controls, 28 October 2026: https://support.apple.com/en-gb/108806 . Members can otherwise stop sharing, 16 September 2026: https://support.apple.com/en-gb/105107
2. Android, geofencing, no date read: https://developer.android.com/develop/sensors-and-location/location/geofencing
3. Google, Family Link on Chromebooks, no date: https://support.google.com/families/answer/9116646?hl=en
4. Android Authority, 6 November 2026: https://www.androidauthority.com/googlebook-omission-find-hub-app-3730390/
5. Google staff post, 19 May 2026, general release noted 26 August 2026: https://www.androidenterprise.community/product-updates/locate-disabled-chromeos-devices-tt-2584
6. Google, disabling devices, no date: https://support.google.com/chrome/a/answer/3523633?hl=en
7. Chromium source, main branch: https://github.com/chromium/chromium/blob/main/chrome/browser/geolocation/geolocation_permission_context_extensions.cc . The permission, no date: https://developer.chrome.com/docs/extensions/reference/permissions-list
8. Chromium source, main branch: https://github.com/chromium/chromium/blob/main/services/device/geolocation/network_location_request.cc
9. Google, devices on your account, no date: https://support.google.com/accounts/answer/3067630?hl=en
10. Apple, 26 January 2026. Price seen in search summary only: https://www.apple.com/uk/newsroom/2026/01/apple-introduces-new-airtag-with-expanded-range-and-improved-findability/
11. EE shop, no date, out of stock when read: https://ee.co.uk/products/google-pixel-tag
12. Chromium policy source: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/ContentSettings/DefaultGeolocationSetting.yaml
13. Chromium policy source: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/GoogleLocationServicesEnabled.yaml
14. Google, Chromebook location access, no date: https://support.google.com/chromebook/answer/13128177?hl=en
15. Department for Education blog, updated 29 February 2024: https://educationhub.blog.gov.uk/2024/01/improving-school-attendance/ . Current guidance, updated 9 July 2026, body not read: https://www.gov.uk/government/publications/working-together-to-improve-school-attendance
16. MadeForMums, 21 May 2026: https://www.madeformums.com/news/product-news/popular-us-kids-phone-promoting-a-90s-style-childhood-is-launching-in-the-uk/ . Maker, no date: https://tincan.kids/en-gb
17. Apple, Find My alerts, no date: https://support.apple.com/en-gb/guide/iphone/iph843dd79b6/ios
18. John Lewis, no date: https://www.johnlewis.com/apple-watch-se-3-gps-cellular-40mm-sport-band-midnight-navy-blue/p115930518
19. Apple, 27 October 2026: https://support.apple.com/en-gb/109036
20. Apple, UK networks, no date: https://www.apple.com/uk/watch/cellular/
21. Google, no date: https://support.google.com/families/answer/15843593
22. Xplora UK, no date: https://xplora.co.uk/
23. Heise, 30 December 2025: https://heise.de/-11126151
24. Notebookcheck, 14 August 2026: https://www.notebookcheck.net/Your-child-s-GPS-watch-tells-everyone-where-they-are.1367794.0.html
25. GOV.UK, updated 10 December 2026: https://www.gov.uk/guidance/preparing-for-the-2g-switch-off-mobile-phones-and-smart-devices
26. Apple, September 2026: https://support.apple.com/en-gb/guide/personal-safety/ips0c073d231/web
27. GOV.UK, 29 June 2026: https://www.gov.uk/government/publications/mobile-phones-in-schools/mobile-phones-in-schools
28. Google, child's location, no date: https://support.google.com/families/answer/7103413?hl=en
29. Burnell and others, June 2023: https://scholars.duke.edu/publication/1571716
30. Sukk and Siibak, 2021, not opened: https://doi.org/10.1080/17482798.2021.2014646
31. University of Melbourne, 2 October 2026: https://findanexpert.unimelb.edu.au/news/158427-what-should-parents-consider-when-tracking-their-child%E2%80%99s-location%3F
32. Department for Transport, 24 September 2026: https://www.gov.uk/government/statistics/reported-road-casualties-great-britain-child-casualty-factsheet/reported-road-casualties-great-britain-child-casualty-factsheet-2025
33. Action Against Abduction, no date, figures 2011/12: https://www.actionagainstabduction.org/about-abduction/stranger/
34. Missing People, no date, figures 2023/24: https://www.missingpeople.org.uk/?p=39369
35. Information Commissioner, standard 10, no date: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/10-geolocation/
36. The same, standard 11: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/
37. CP24, 17 December 2026: https://www.cp24.com/news/world/2026/12/17/britain-considers-advising-smartphone-ban-for-under-11s/
38. Ofcom, 21 May 2026: https://www.ofcom.org.uk/online-safety/protecting-children/younger-phone-owners-the-rise-of-ai-and-consumption-over-creation-our-latest-look-at-uk-childrens-media-lives
39. Google, emergency calls, no date: https://support.google.com/product-documentation/answer/18791804?hl=en-GB
40. Terence Eden, January 2017: https://shkspr.mobi/blog/2017/01/you-need-a-sim-card-in-your-phone-to-dial-999/
41. Ofcom, updated 26 August 2026: https://www.ofcom.org.uk/phones-and-broadband/landline-phones/future-of-landline-calls
42. Relay UK, no date: https://www.relayuk.bt.com/how-to-use-relay-uk/contact-999-using-relay-uk.html
43. GOV.UK, no date: https://www.gov.uk/report-missing-person
