# Watches, smart speakers and headsets: what matters and what to ignore

22 December 2026. Desk research only. No device or account was touched, and nothing was measured.

**Marks.** PROVEN: read by me in our own files. DOCUMENTED: a page, slide or report says so, and the source is named. GUESS: my judgement. **No claim here about a device is PROVEN.** "Search only" means I saw it in search results but did not open the page, so treat it as weaker. Undated pages were read on 22 December 2026.

## 1. Answer

1. **Build nothing for any of these.** I found no way for our Chrome extension to picture a watch, speaker or headset, and Leftajar records no sound. It should not start. GUESS, and a firm one.
2. **One thing does touch the laptop: Alexa now runs in a browser tab.** It opened in the UK on 20 July 2026 and offers "help with homework" [A1]. It is missing from our list of chatbots to close. Fix it with settings, no code. Section 2.
3. **Do not buy a cheap "GPS watch for kids".** Researchers reported in August that about 10 million of them, under 39 brand names, sit on one badly protected system. A stranger could listen in [W1]. Section 3.
4. **A family on Family Link should not buy a watch just before leaving it** without checking which account it needs. Google's child controls for watches and speakers use the supervised account that a managed laptop moves away from. Section 5.
5. **A speaker in a shared room is fine with the maker's own child settings.** Not in a bedroom. It keeps what the child says, and parents can hear it. Tell the child. Section 4.
6. **A VR headset is not for a child under 10.** Meta allows no account below that age [H1]. From 10, Meta's own live view is good enough, and it tells the child they are being watched. Section 6.
7. **Ignore smart glasses, fitness bands and story players.** Avoid toys that chat. Section 7.

**The common rule:** if a device can listen to, watch or find the child without them knowing, that feature stays off. This is Leftajar's own promise, "no secret surveillance", applied to things we did not build.

## 2. The one gap on the laptop: Alexa in a tab

### What is true

| Fact | Mark |
|---|---|
| Alexa.com opened to all UK Alexa+ Early Access users on 20 July 2026. It answers questions, writes, takes uploaded documents and pictures, and offers homework help [A1] | DOCUMENTED |
| It can control lights, heating **and door locks**, add to a shopping basket, and show earlier chats begun on a speaker or phone [A1] | DOCUMENTED |
| `www.alexa.com` sends the browser to `alexa.amazon.com` | DOCUMENTED, seen in a page fetch today |
| Child profiles were not supported on the web version [A2] | DOCUMENTED for the US launch, search only. Not confirmed for the UK now |
| Our list in `docs/future/ai-chatbots/research.md`, section 4A, has no Alexa address | PROVEN |

**Put together:** if a parent's Amazon account were signed in on a child's browser, the same sign-in may open Alexa. The child would then have an adult chatbot, the parent's old chats and possibly the front door. GUESS. It is a two-minute check, below.

A typed Alexa chat is text on a page, so the minute pictures should catch it, as with any chatbot. GUESS. The problem is access, not sight.

### Exact change, for whoever owns those files

1. In `docs/future/ai-chatbots/research.md`, section 4A, add to the `URLBlocklist` text, after `meta.ai`:

~~~text
alexa.com
alexa.amazon.com
alexa.amazon.co.uk
~~~

   The third is a GUESS at a UK address. Adding it does no harm.
2. Closing `amazon.com` should already shut Alexa, because closing it closes names beneath it. GUESS. **Do both.** The lines above still hold if someone later opens Amazon for shopping.
3. When 0.2 takes over whole-site rules, move the names there with the other chatbots, as that file says. Use one place, not two.

### Test, on the `Trial` profile. A parent types the password

1. If a household has an Amazon account, sign in to it in that browser before any change. Open a new tab at `alexa.com`. Write down the final address, and whether it is signed in, shows old chats, or offers house controls. **Do not press any control.**
2. Add the three lines. Wait for the policy to arrive, then open all three. None may open.
3. If step 1 showed a signed-in Alexa on a child's laptop, sign that browser out of Amazon until the block is on.

## 3. Watches

### The cheap ones: no

- **What was found.** Two researchers presented at Black Hat and DEF CON in August 2026. They say a free account could open a watch's microphone with no sign on the screen, take pictures, read its position and change the SOS numbers [W1]. DOCUMENTED, their claims. One system, SETracker, serves 39 brands. The slides name Wonlex, SaveFamily, Garett Kids, KidiWatch, SafeKid, Osmile, Kuus and others.
- **How sure is it?**
  - A WIRED reporter was tracked live as a demonstration (search only [W2]).
  - The numbers need care. The file name says 36 million, the title slide 26 million, and both include car trackers. About 10 million watch numbers were confirmed [W1].
  - They tested with harmless commands, on test accounts [W1].
- **Is it fixed?** Unclear. The company says so, the attack stopped working hours before the talk, and nobody has shown that every hole is shut (search only [W2]). A separate report found one brand announcing three fixes [W3].
- **Changing brand does not help.** Many brands share one server. A CE mark says nothing about it [W1].
- **UK law will not save you.** Makers must ban shared default passwords, give a way to report faults, and publish how long updates last. I found no fixed minimum length (search only [W4]). The official enforcement list I read, October 2025 to March 2026, has nothing about watches [W5].

### A bigger name is better, not safe

Xplora, sold in the UK by EE, says it has sold more than 1.5 million. In December 2025 a German university showed that a key taken from one watch opened every watch of that model: reading and sending messages in the child's name, and faking the position [W6]. Two updates did not cure it. A full fix was promised for January 2026 [W7]. **I could not confirm it arrived.** Ask Xplora in writing before buying.

### If a parent wants one anyway

The honest reason to buy is "ring me from the park", not oversight. Ordered by my preference:

| | First year, about | For | Against |
|---|---|---|---|
| **No watch.** A borrowed basic phone for the walk home | Not priced: a cheap handset and a pay-as-you-go SIM | No app, no tracking, nothing to hack from afar | A phone to lose. School rules |
| **Apple Watch**, set up for a child | £319 (44 mm SE 3) + £108 = **£427** [W8, W9] | Longest update record. App limits, a school mode, website filter | **Needs a parent's iPhone** [W10]. Apple's UK chart lists only EE and BetterRoaming for this use [W11] |
| **Garmin Bounce 2** | £259.99 + £99 = **£359** (search only [W12]) | Calls, voice messages and location. I found no report like those above, which is not proof | Only useful with the plan. Coverage not checked |
| **Xplora X6 Play** from EE | From about £120 on a £10 monthly offer (search only [W13]) | Cheapest to start | The December 2025 findings |
| **Samsung's child mode** | None | | US only [W14] |
| **Google Fitbit Ace LTE** | None | | Sold out. Support ends in 2029 [W15]. Its app was never offered in the UK (search only [W16]) |

"Preference" and "for" are GUESS where no source is given.

**Conflicts to settle before spending money:**
- Apple's pages disagree on the oldest watch allowed: Series 4 [W9b], Series 6 [W10], or SE 3 and Series 9 with watchOS 27 (search only [W17]). **Buy new or not at all.**
- Vodafone's page is said to support the child set-up (search only), but Apple's chart does not list Vodafone for it [W11]. Trust Apple's chart.
- EE's £9 family plan is monthly with unlimited data, for Apple Watch only. It says it cannot be used with Samsung or Pixel watches. It goes up by £1.50 each March [W9].

### School may settle it

England's phone guidance became statutory on 29 June 2026 and applies from 1 September. It does not name watches. It covers "smart technology with similar functionality to mobile phones", including anything that sends or receives messages over a phone network or records sound or video [W18]. DOCUMENTED. A calling watch fits that test. GUESS. **Ask the school before buying.** A watch banned from 9 to 3 loses most of its purpose for a primary-school child.

### Rules if one arrives

1. Turn off, or do without, any "listen in" or silent call feature. Germany banned watches with it in 2017, after finding parents used them to listen to lessons (search only [W19]).
2. The child knows location is on, and why. Look when there is a reason, not on a timer.
3. Never treat the SOS button as the plan. Teach a phone number by heart.
4. No watch minutes in Leftajar's budget. The numbers are tiny and there is no feed.
5. Set a date to stop. A psychologist quoted by Vodafone in 2021 warns that constant checking harms trust, and the parent quoted there saw it as temporary [W20].

I found **no good study** showing that children's watches make them safer or more independent. What exists is surveys, opinion and makers' claims.

## 4. Smart speakers

### What matters

| Point | Evidence | So |
|---|---|---|
| **The child settings are tied to who is speaking or to a mode** | Amazon's "Explore with Alexa" needs a child profile with a voice ID, or the device in Kids mode [S1]. DOCUMENTED | A shared speaker that does not know the voice may treat a child as an adult. GUESS. Use a device set to Kids mode, or test it |
| **Google filters by voice too** | Children under 18 who are voice-matched always get filtered answers [S2]. Google warns that filters make mistakes [S3]. DOCUMENTED | In the Google Home app, apply filters to **everyone**, not only known children |
| **The child's words are kept** | Amazon sends parents to the Alexa app for exact voice history [S4]. In 2023 Amazon paid $25 million in the US over keeping children's recordings after parents asked for deletion [S5, search only]. DOCUMENTED | Choose the shortest storage offered. Know that switching it off can stop voice recognition (search only) |
| **Speakers wake by mistake** | One lab study counted up to 19 times a day (search only, 2020 [S6]) | Not in bedrooms |
| **Children trust it too much** | Of 166 children aged 6 to 11 surveyed by the University of Edinburgh, about 3 in 10 thought it could think for itself and 4 in 10 were unsure [S7]. DOCUMENTED, March 2024 | Say plainly: it is a machine and it is sometimes wrong |
| **Chatbots are replacing the old assistants** | Alexa+ came to the UK on 19 March 2026 [S8]. Gemini for Home reached the UK in April, with support for supervised children announced the same month [S9]. DOCUMENTED | Look at the settings again after any "upgrade". Do not accept one on a child's speaker without reading it |

**One conflict.** Google says the Gemini **app** is not available to supervised accounts in the UK [S10]. The April news says Gemini **for Home** supports supervised children, but does not say where [S9]. So a UK child may be refused Gemini on a phone and get it from the kitchen speaker. Unsettled. Test 3 below.

### Homework by voice

A child can ask a speaker for the answer to 7 times 8 and we will never see it. That is true of a calculator, or anyone else in the room. **Do not chase it.** The teacher sees the work. If it becomes a habit, move the speaker.

### Private worries

- I found no Childline service on Alexa, and nothing on what it says to a frightened child. Do not assume it helps.
- **A child may tell a speaker something they would tell Childline.** Our promise covers help sites on the laptop only. Tell the child: "The speaker keeps what you say and we could hear it. For something private, ring 0800 1111 or use the Childline page. We never see that page."
- Parents should not browse voice history for its own sake. That is secret surveillance by another door. Open it only for a stated reason, and tell the child.

### Settings to choose, no code

1. Shared room only. The microphone button is off when nobody is using it, if that suits the house.
2. Child profile or child account, with voice taught. Voice buying off. Calls only to named people.
3. **"Drop In" off**, or limited to the household and explained. It opens a speaker as an intercom without the other side answering. GUESS on exact behaviour, from general knowledge: check in the app.
4. Explicit lyrics off, filters for everyone, a night-time pause.
5. No chatbot upgrade on a device in a child's space.

**Costs.** The basic Kids mode was launched as free [S11]. A new Echo Dot Kids is £104.99, with a year of Kids+ included (search only [S12]). **Kids+ then renews.** I found £3.99 a month with Prime in one listing and £6.99 in another, and £1.99 at the 2021 launch. Turn renewal off on day one. A plain speaker with Kids mode does the job.

**A fully local speaker** exists for a home automation system, if a household has one, at about £46 to £60 (search only). It keeps speech at home if the machine running it is strong enough. A hobby, not a safety measure. Not worth starting for this.

## 5. The Family Link trap

DOCUMENTED:
- A child's Google account and voice are added to a speaker by the parent [S13], and the home controls need a family group and a supervised account [S3].
- Google's watch set-up for children runs through Family Link, on "select watches" with Wear OS 3 or later [W21].

Where a child's laptop moves to a managed account:

- **Keep the old accounts, as planned.** Anything set up on them should go on working. GUESS.
- **Do not add the new managed account to a speaker or watch.** I do not know whether it can be voice-matched, or whether it would be treated as an adult. GUESS: assume adult until tested.
- **Order of work:** finish leaving Family Link on the laptop, wait a month, then think about a new Google watch or speaker. Not both at once.
- Apple's watch and Amazon's speaker do not depend on Family Link. GUESS from their set-up steps, which never mention it.

## 6. Virtual reality headsets

### Age first

| Headset | Lowest age | Mark |
|---|---|---|
| Meta Quest 2 and 3 | 10, with an account a parent creates and manages. Under 10: not allowed [H1] | DOCUMENTED |
| Quest 3S | Same, by Meta's developer page (search only). The UK parent page names only 2 and 3 | Conflict. Check before buying |
| Other Meta headsets | 13 [H1] | DOCUMENTED |
| PlayStation VR2 | 12 [H2] | DOCUMENTED |

Headsets from Valve, Samsung and Apple: not settled, and too costly for this use. GUESS.

A parent's account on a young child's head defeats every control below. That is the main way round, and it is the parent who does it. GUESS.

### Why the usual worry may be the wrong one

- **Eyes and balance.** Fifty children aged 10 to 12 used a Quest 3 for about an hour a day, four days running, with no harm found to sight, movement or thinking. 22% were sore or tired somewhere at some point. **Meta paid for it.** It looked no further than a day after [H3]. US paediatricians say brief use has not been shown to cause harm, and that long-term studies are lacking [H4]. DOCUMENTED.
- **Other people.** In Ofcom's survey, children who use VR most disliked strangers or hackers joining (26%) and people being unkind (21%). 15% of children aged 8 to 17 had used VR in six months, and 18% of those aged 8 or 9, **below Meta's own limit**. Few parents reported harm: 5% of those whose child used it [H5]. DOCUMENTED. Fieldwork October to November 2025, only 230 users.
- **So voice chat is the setting that counts**, not minutes. GUESS.

### Meta's own tools are enough

DOCUMENTED, from Meta's UK family page [H6]:
- daily limits (2 hours unless changed [H1]) and times when it cannot be used;
- a parent approves apps, and each person the child may talk to;
- a parent can watch live from a phone or browser.

**Watch live is how it should be done.** Meta's help is reported to say that the child sees a notice for the whole time and cannot stop it. The parent must be on the same Wi-Fi, and it fails if the child is already casting (search only [H7]; the page itself opened with no text for me). It keeps no pictures, as far as I saw. That is honest, live and free. **Do not try to copy it into Leftajar.**

**If one arrives:** wait until the child is 10; their own managed account; living room only; known contacts only; 30 minutes, then a proper break (the paediatricians suggest about 15 minutes); start with no other players. The 30 minutes is a GUESS. Agree the rules before a headset arrives, not after. Headset time comes from the same family agreement as any console: use the fixed split in `docs/future/consoles/research.md`.

**Cost:** £287.99 for a 128 GB Quest 3S on a seasonal offer, £319.99 normally (search only [H8]), plus games.

## 7. Ignore, or avoid

| Thing | Verdict | Why |
|---|---|---|
| **Toys that chat (AI inside)** | **Avoid** | Cambridge watched 14 small children with one. It misread feelings, telling a sad three-year-old it was a happy little bot [T1]. Campaigners report far worse from others, and 52 MPs and peers asked for a ban on 20 November. The government said it was investigating [T2]. No rule yet |
| **Camera glasses** | Ignore. Say no if asked | Not a child's product. Parliament's buildings banned them from 7 December, and ministers are weighing limits in schools (search only [T3]) |
| **Story players such as Yoto** | Fine | No open chat. Yoto logs what is played, against the parent's account [T4]. No microphone or camera on the 2023 model (search only). Do not add it to the budget |
| **Home "landline" for children (Tin Can)** | Fine, optional | £100, calls to approved people. Outside numbers cost £8.99 a month [T5]. A real answer to "I want to ring my friend" without a watch or phone. UK deliveries were due in November; I did not confirm they began |
| **Fitness bands with no SIM** | Ignore | No messages, no web. Skip "calories" and sleep scores at this age. GUESS |
| **Ordinary headphones** | One rule | The World Health Organization's figure for children is 75 dB for 40 hours a week. "85 dB" children's headphones are aimed higher, and some exceeded it in tests (search only [T6]). Low volume, quiet room. Leftajar need not know |
| **Tags such as AirTag** | For bags, not children | GUESS. Same rule: never hidden |

## 8. What to do, in order

1. **Before a child's trial of 0.1, if Amazon is signed in on the browser:** run the Alexa test in section 2 and add the three lines. About 15 minutes of parent time. GUESS.
2. **When convenient:** answer section 11. If there are no such devices, close this topic.
3. **If there is a speaker:** spend 20 minutes on the settings in section 4. GUESS on the time.
4. **Look again in September 2027.**

Nothing here needs a Leftajar release.

## 9. What to test later, and exactly how

Only for devices a family already owns.

1. **Alexa in a tab.** Section 2.
2. **Does the speaker know who is asking?** Pick five harmless questions, plus one song marked explicit. A child asks all six, then a parent, then the child putting on a silly voice. Write down each answer, and which person each shows under in the history. **Pass:** the silly voice gets no more than the child does. **Fail:** set filters for everyone, or keep that speaker in Kids mode.
3. **Google only: does the child get Gemini?** Ask it to make up a story about a hamster, in the child's voice. Then look in the child's Family Link controls for a Gemini or Google Home entry. Note which exists.
4. **After a move off Family Link:** repeat test 2 the day after the laptop changes, and again a month later. Any change is a warning.
5. **Watch, before the return period ends:** from the parent's app, look for any way to hear or see through the watch without the child noticing. Try it on yourself. If it exists and cannot be turned off, send it back.
6. **Headset:** start Watch live. Write down what the child sees, how long it takes to connect, and whether it works with the phone on mobile data. **If the child sees nothing, do not use it without telling them each time.**

## 10. Dates to watch

- **26 January 2027:** the government's consultation on bringing chatbots under the online safety law closes. A law firm asks whether it could reach toys (search only [D1]).
- **After 6 October 2026:** the call for evidence on toy safety, AI toys included, has closed [D2]. No outcome seen.
- **End of Alexa+ Early Access in the UK:** no date found. After it, £19.99 a month, or free with Prime [S8].
- **2029:** end of support for the Fitbit Ace LTE [W15].

## 11. Questions to ask first

1. Is there a speaker, watch or headset, or one planned? Which one?
2. If a household has an Amazon account, is it signed in on a child's browser? Whose is it?
3. Is the child 10 or over?
4. Does a parent have an iPhone? Without one, the Apple Watch is out.
5. What does the school say about watches?

## 12. Dead ends

- **A feed of watch, speaker or headset minutes into the shared budget.** I found no official one for families. The consoles report shows how such unofficial feeds break. Not worth a search party.
- **Reading Alexa or Google voice history into Leftajar.** It would be a covert record of a child's speech, visitors included. No.
- **Casting a headset to the child's Chromebook so our pictures catch it.** Possible on paper, since Meta casts to a browser on the same account and Wi-Fi (search only). It ties up a laptop, needs the child to start it, and is worse than Watch live.
- **Blocking a speaker at the router.** All or nothing. The microphone button is quicker. GUESS.
- **Building a watch app.** No.
- **Waiting for the law** to make cheap watches safe. No sign of it.

## 13. What I could not check

- Whether Xplora's January 2026 fix shipped. Three searches found nothing either way.
- WIRED's own article, and Meta's help pages on Watch live and casting.
- Amazon's UK product pages, which refused to open. Prices come from press and shop listings.
- UK coverage and plan terms for Garmin.
- Ofcom's figures for children's watches and speakers. The 2025 children's report has no mention of either that my text search could find.
- Whether a managed Google account can be voice-matched.
- One fetched page (W20) came back with text addressed to a "Search Assistant". I ignored it.

## Links

Read 22 December 2026 unless a date is given.

**Alexa in a browser**
- A1 Amazon UK, 20 July 2026: https://www.aboutamazon.co.uk/news/devices/introducing-alexa-com-a-new-way-to-interact-with-alexa-in-the-uk
- A2 Search only, US launch: https://www.notebookcheck.net/Amazon-brings-Alexa-to-the-web-with-Alexa-com.1208857.0.html

**Watches**
- W1 The researchers' slides, version 1, file dated July 2026, talk given August 2026: https://media.defcon.org/DEF%20CON%2034/DEF%20CON%2034%20presentations/ (file "Tracking the Trackers"). Summary, 7 August 2026: https://www.digitaltrends.com/wearables/kids-smartwatches-are-meant-to-keep-children-safe-but-hackers-can-turn-them-into-stalking-devices/
- W2 Search only, about the WIRED report of 6 August 2026: https://www.secnews.gr/en/725838/paidiko-smartwatch-hackers-parakoloutsis-wired/
- W3 Notebookcheck, 13 or 14 August 2026: https://www.notebookcheck.net/Your-child-s-GPS-watch-tells-everyone-where-they-are.1367794.0.html
- W4 Search only, UK rules since 29 April 2024: https://www.gov.uk/guidance/regulations-consumer-connectable-product-security
- W5 Enforcement list, October 2025 to March 2026: https://www.gov.uk/government/publications/opss-enforcement-actions/opss-enforcement-actions-1-october-2025-to-31-march-2026
- W6 TU Darmstadt, 29 December 2025: https://www.tu-darmstadt.de/universitaet/aktuelles_meldungen/einzelansicht_541248.en.jsp and the talk: https://media.ccc.de/v/39c3-watch-your-kids-inside-a-children-s-smartwatch
- W7 heise, 30 December 2025: https://heise.de/-11126151
- W8 Search only, £319 for 44 mm: https://www.johnlewis.com/apple-watch-se-3-gps-cellular-44mm-sport-band/midnight/p114323122
- W9 EE watch plan terms, from 27 August 2026: https://ee.co.uk/content/dam/help/terms-and-conditions/mobile/smartwatch/smartwatch-plans/EE-Smartwatch-SIM-Only-plan-T-and-Cs-from-27-August-2026.pdf
- W9b Apple, 27 October 2026: https://support.apple.com/en-gb/109036
- W10 Apple's UK family guide: https://support.apple.com/en-gb/guide/child-safety/jk2lp15vpt5r/web
- W11 Apple UK network chart: https://www.apple.com/uk/watch/cellular/
- W12 Search only: https://www.notebookcheck.net/Garmin-releases-new-LTE-smartwatch-with-redesign-at-higher-price.1117044.0.html
- W13 Search only for the price: https://ee.co.uk/smart-tech/pay-monthly-wearables-gallery/xplora-x6-play-details
- W14 Google, Galaxy Watch for Kids: https://support.google.com/families/answer/15843593
- W15 Google, Fitbit Ace LTE: https://support.google.com/fitbitacelte/answer/14953243?hl=en
- W16 Search only, forum moderator, about 2025: https://community.fitbit.com/t5/Fitbit-Ace-LTE/Fitbit-Ace-LTE-UK-release/td-p/5710451
- W17 Search only: https://support.apple.com/guide/watch/applewatch-for-your-kids-apd54d0a51fb/watchos
- W18 Department for Education, updated 29 June 2026: https://www.gov.uk/government/publications/mobile-phones-in-schools/mobile-phones-in-schools
- W19 Search only, German regulator, 17 November 2017: https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/EN/2017/17112017_Verbraucherschutz.html?nn=404422
- W20 Vodafone, 19 April 2021: https://www.vodafone.co.uk/newscentre/smart-living/digital-parenting/gps-tracker-smartwatches-for-kids-whats-the-best-way-to-use-them/
- W21 Google, Wear OS for a child: https://support.google.com/families/answer/17004152?hl=en

**Speakers**
- S1 Amazon UK help, Explore with Alexa: https://digprjsurvey.amazon.co.uk/csad/help/node/TGP0QGRmXh78KbB9vL
- S2 Google, answer filters: https://support.google.com/googlehome/answer/16686363?hl=en-GB
- S3 Google, home controls: https://support.google.com/googlehome/answer/16686287?hl=en-GB
- S4 Amazon UK help, Parent Dashboard: https://digprjsurvey.amazon.co.uk/csad/help/node/GFQM4P4F8Q2YKGNC
- S5 Search only, US Department of Justice, 2023: https://www.justice.gov/opa/pr/amazon-agrees-injunctive-relief-and-25-million-civil-penalty-alleged-violations-childrens
- S6 Search only: https://www.sophos.com/en-gb/blog/smart-speakers-mistakenly-eavesdrop-up-to-19-times-a-day
- S7 University of Edinburgh, 20 March 2024: https://www.ed.ac.uk/news/2024/children-may-overestimate-smart-speakers-abilities
- S8 Amazon UK, 19 March 2026: https://www.aboutamazon.co.uk/news/devices/introducing-alexa-in-the-uk-the-next-generation-of-alexa
- S9 9to5Google, 8 April 2026: https://9to5google.com/2026/04/08/google-home-expands-gemini-access-globally-as-the-assistant-replacement-improves
- S10 Google, Gemini app for children: https://support.google.com/gemini/answer/16109150?hl=en-GB
- S11 Amazon UK, 30 June 2021: https://www.aboutamazon.co.uk/news/innovation/amazon-announces-all-new-alexa-experiences-built-for-kids-in-the-uk
- S12 Search only, T3: https://www.t3.com/home-living/smart-home/amazon-expands-echo-lineup-with-5-new-speakers-including-one-designed-for-your-bedside
- S13 Google, a child on shared devices: https://support.google.com/families/answer/9071584?hl=en-GB

**Headsets**
- H1 Meta UK, parents' page: https://www.meta.com/gb/quest/parent-info/
- H2 Sony: https://www.playstation.com/en-gb/support/hardware/ps-vr2-safety/
- H3 Study, 2 July 2025: https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2025.1547198/full
- H4 American Academy of Pediatrics, updated 2026, given as 02/09/2026: https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/virtual-reality-use-and-children/
- H5 Ofcom data summary, part 2, dated 9 September 2026 in search results: https://www.ofcom.org.uk/siteassets/resources/documents/online-safety/research-statistics-and-data/protecting-children/data-summary---childrens-interaction-with-online-functionalities-part-2.pdf
- H6 Meta UK Family Centre: https://familycenter.meta.com/uk/our-products/horizon-and-quest/
- H7 Search only, Meta help: https://www.meta.com/en-gb/help/quest/431201291704430/
- H8 Search only: https://www.meta.com/gb/quest/quest-3s/buy-128gb/

**Everything else**
- T1 University of Cambridge, 13 March 2026: https://www.cam.ac.uk/stories/ai-toys-study-play
- T2 Novara Media, 10 December 2026, a campaigning outlet: https://novaramedia.com/2026/12/10/ban-sex-and-suicide-ai-toys-for-children-uk-urged/
- T3 Search only: https://www.digitaltrends.com/uk/no-more-smart-glasses-in-parliament-westminster-cracks-down-on-covert-filming/ and https://www.lbc.co.uk/article/smart-glasses-should-be-forbidden-schools-education-minister-5HjdmDf_2/
- T4 Yoto privacy policy, 22 October 2026: https://uk.yotoplay.com/legal/privacy-policy
- T5 MadeForMums, 21 May 2026: https://www.madeformums.com/news/product-news/popular-us-kids-phone-promoting-a-90s-style-childhood-is-launching-in-the-uk/
- T6 Search only, 2019 study: https://pmc.ncbi.nlm.nih.gov/articles/PMC6928536
- D1 Search only, 10 December 2026: https://www.lewissilkin.com/insights/2026/12/10/uk-government-consults-on-regulating-ai-chatbots-102oeh5
- D2 GOV.UK, 6 July 2026: https://www.gov.uk/government/news/government-steps-up-action-to-protect-children-as-ai-enabled-toys-emerge
