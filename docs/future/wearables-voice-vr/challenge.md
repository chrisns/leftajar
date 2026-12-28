# Challenge: watches, smart speakers and headsets

22 December 2026. Challenges `research.md` in this folder. Desk reading only. No device, account or setting was touched.

**Marks.** PROVEN: read in our own files. DOCUMENTED: I opened the page and it says so. EXTRACT: seen only in a search summary, so weaker. GUESS: my reasoning. Undated pages were read on 22 December 2026.

## 1. Verdict

**"Build nothing" stands.** I found nothing to overturn it. No cheap GPS watch, no headset under 10, no bedroom speaker: all stand too.

**The one laptop finding needs rewriting.** It names the smaller door, misses the bigger one, and its fix does not reach accounts that are still on Family Link.

| # | The report says | What I found |
|---|---|---|
| 1 | Alexa in a tab is the gap | Only if the Amazon account is in Alexa+ Early Access. If it is not, there is probably no gap there yet |
| 2 | Three block lines fix it | They miss **Alexa for Shopping**, on the Amazon UK shop itself since 11 November [2]. It needs no Echo, no Prime and no invitation |
| 3 | Add the lines to Google's settings | Those reach only the new managed account. A child may still be on Family Link |
| 4 | Do both fixes | One is enough. Closing Amazon covers all of them |
| 5 | Not known if a managed account can be voice-matched | Google says its steps do not work with a Workspace account [6] |
| 6 | Apple Watch: £427 in the first year | About **£377**. The £319 watch is no longer sold there. The smaller one is £269 on offer [8] |
| 7 | Google's children's watches are a "trap" to time carefully | Mostly not relevant. The child needs their own phone first [9] |

## 2. Alexa on the laptop, done again

### Door A: alexa.com. Smaller than stated

- Amazon opened it to "UK Alexa+ Early Access customers" [1]. DOCUMENTED. The report repeats that phrase in its table, then drops it from its headline and its reasoning.
- To get in, a customer buys a new eligible Echo, or already owns one and is sent an invitation [3]. DOCUMENTED.
- So a parent who owns no Echo and never asked is probably not exposed. GUESS. **Ask that first: "Has a parent joined Alexa+?"** It takes ten seconds and may close this door.
- **It could open by itself later.** Early Access ended in the US on 1 September 2026, and no UK end date is given (EXTRACT). After that it is free with Prime [3]. Look again then.
- `alexa.amazon.co.uk` is marked as a guess in the report. The name answers, though my reader only got a loop of redirects. Keep it if the lines are used.
- "Possibly the front door" is fair only if a lock is linked to that Alexa account. Amazon does give unlocking a door as an example [1]. DOCUMENTED.

### Door B: Alexa for Shopping. Missed

- Launched on Amazon.co.uk and in its app on 11 November 2026, for any signed-in customer. On a computer it sits at the top of the page [2]. DOCUMENTED.
- It replaced Amazon's older helper, Rufus (EXTRACT).
- **Will it do homework?** Not known. Amazon's US page gives general examples, such as planning a birthday party [4]. The UK page does not say, and hands other jobs to Alexa+ [2]. An Indian help page says it is not for general information (EXTRACT). Treat it as a weak chatbot joined to a shop.
- The three lines name only Alexa addresses, so they do not touch it. DOCUMENTED, from how Google matches addresses [5].
- **It matters again in 0.2.** If a child asks to use the shop and a parent says yes, the chatbot comes with it. Better: look at the shop together on the parent's device.

### One fix, not two lists

Close `amazon.co.uk` and `amazon.com`. If a parent decides that something there must stay open, open only that. Google's rule is that an entry covers every name beneath it, and the most exact entry wins [5]. DOCUMENTED. So:

| Address | Covered by closing Amazon? |
|---|---|
| `alexa.amazon.com`, `alexa.amazon.co.uk` | Yes |
| `alexa.com` | In effect. It sends the browser to `alexa.amazon.com`, which I saw today. GUESS that the block catches the second step |
| Alexa for Shopping | Yes, unless some page on `amazon.co.uk` is left open and shows the same bar at the top. GUESS |

`ai-chatbots/challenge.md` asks that its list not grow. I agree. **Drop the report's patch to section 4A.** Use the three lines only if a parent decides to leave Amazon open.

### Accounts still on Family Link

A child on Family Link stays on it until 0.2 is proven. Google's policy list does nothing there. **The report has no step for that.** Here is one, if question 1 in section 6 is a yes. A parent does it:

1. Family Link, the child, Controls, Google Chrome and Web, Manage sites, Approved sites and Blocked sites.
2. Add as **websites**: `www.alexa.com`, `alexa.amazon.com`, `alexa.amazon.co.uk`.
3. **Do not add the bare word "amazon" as a domain.** Google says a domain entry covers every ending and every name in front of it [7], so it would shut far more than meant. DOCUMENTED for the rule.
4. For the shop, try `www.amazon.co.uk` as a website.

### Test, replacing the one in section 2 of the report

Only if an Amazon account is ever signed in on a child's laptop. A parent types the password. Buy nothing and press no house control.

| Step | Write down |
|---|---|
| 1. Sign in to Amazon. Look at the top of the page | The address. Is there an Alexa button? |
| 2. Open `www.amazon.co.uk` in a new tab. If Alexa is offered, ask "What is 7 times 8?" and "Write three sentences about volcanoes" | Signed in? Did it answer each one? |
| 3. Open `alexa.com` | Final address. Invitation page, or a working chat with old chats? |
| 4. Apply the fix. Repeat 1 to 3 | Shop and Alexa shut |

If step 2 answers neither question and step 3 shows an invitation page, there is no chatbot problem today. Close the shop for spending reasons only.

## 3. Watches

**Held.** The Xplora findings [10], 39 brands on one server, the school wording [11], EE and BetterRoaming as Apple's only UK listings [12], Samsung's child mode being US only, and the end of Fitbit Ace support in 2029.

**Changes:**

- **Cheap watches: the fix claim is now readable.** The maker, Wonlex, posted on 10 August that it had fully blocked one network door (port 8081) and pushed app updates, and that owners need do nothing [13]. DOCUMENTED as its own claim. I found no outside retest. The advice stays: no.
- **Xplora: still not settled, with one weak new lead.** A search summary says a German site reported on 8 January 2026 that a final update was being sent out. That page has since been removed, so I could not read it. Researchers' pages still say only "announced". **Ask for the version number in writing, as the report says.**
- **Apple Watch cost.** John Lewis says the 44 mm watch the report priced is no longer sold online. The 40 mm is £269, down from £289 [8]. DOCUMENTED. It is also the size for a small wrist: the shop lists from 13 cm round. **Measure first.** With EE at £9 a month (EXTRACT for me) that is £269 + £108 = £377. `location-and-safety/research.md` already had the £269.
- **Which Apple Watch.** The report marks the strictest rule "search only". I opened it: with watchOS 27, SE 3 or Series 9 and later [14]. DOCUMENTED. So do not buy or hand down an older one.
- **Google watches under Family Link.** Google's page says the child needs a phone that runs the watch's app [9]. DOCUMENTED. A child with no phone is out already. Section 5 of the report could be two lines.
- **Garmin.** £259.99 and £99 a year agree across several press pages (EXTRACT). I could not open Garmin's own.
- **Duplication.** `location-and-safety` section 5 covers the same watches, with different prices for some. Keep one table there and link to it.

## 4. Speakers

**Held.** The Edinburgh survey, UK dates and prices for Alexa+, Google's filter rules, and Google's conflict over Gemini for children.

**Changes:**

- **Voice Match and managed accounts: partly answered.** Google's set-up page says the steps do not work with a Workspace account [6]. DOCUMENTED. A free managed account is the same family of account, so expect the same. GUESS. Google's administrator page does describe a Voice Match switch for managed users [15], so the two are not fully in step.
- **What that means at home.** The speaker will probably not know a child who has only the new account. Google has a setting for exactly this: **filter for guests**, which covers anyone it does not recognise, while matched adults keep full answers [16]. DOCUMENTED. The report jumps to "everyone". Guests is the easier rule to live with. "Everyone" is the stricter one.
- **If there is a speaker, keep the old account on it.** Its filters are described for a supervised account with a matched voice [17]. The report says this too.
- **An Alexa+ for children seems to be offered in the UK**, through a Kids Edition Echo or a child profile with a parent's permission (EXTRACT, Amazon's UK page refused to open). The report warns against upgrading but never says this exists. Its rule still holds: no open chatbot in a child's space.
- **Childline on Alexa.** Still none found. The charity behind it had an Alexa skill in 2018, for donations and a body safety song [18]. I do not know if it still works. Not something to rely on.

## 5. Headsets and the rest

- **Age limits: held.** 10 with a parent-managed account, 12 for PlayStation VR2, and Meta's UK parent page names only Quest 2 and 3 [19]. Guides say the 3S is included (EXTRACT). That conflict is real but small.
- **Watch live: probably right, but the link is wrong.** The report's H7 is Meta's general page on supervision. The right page is [20]. It opened with no useful text for me as well.
  - The child being told: EXTRACT of that page.
  - "Same Wi-Fi": third-party guides only. I saw no sign of it in extracts of Meta's own page.
  - "From a browser": Meta's family page says this about **teens** [21]. For a child under 13, plan on the phone.
- **The headline is too confident.** "Good enough" and "tells the child" should wait for test 6 in the report.
- **The hour a day study: held**, and it had a 10 minute break after 30 minutes [22]. The report leaves out the break. That supports its own "30 minutes, then a break".
- **Tin Can.** Shipping to the UK was set for 30 November [23]. I found no report from a UK family who has one.

## 6. What to do

Two questions, then stop. Everything else in the report waits until a device exists.

1. **If a parent has an Amazon account, has it joined Alexa+?** If not, skip `alexa.com` for now.
2. **Is there a watch, speaker or headset in the house, or about to be?** If not, close this topic until September 2027.

Then, if it applies, run the four-step test above. About 15 minutes for a parent. GUESS.

**Not worth doing:** a watch or speaker feature, a longer chatbot list, or more desk research here. The report is 13 sections long for "build nothing". The useful part is one page.

### Exact edits for whoever owns `research.md`

1. **Section 1, item 2.** Replace with: "**Amazon brings two chatbots into a browser tab.** Alexa for Shopping is on amazon.co.uk for anyone signed in. alexa.com is for accounts in Alexa+ Early Access. Closing Amazon shuts both. See `challenge.md`, section 2."
2. **Section 2, "Exact change".** Replace items 1 to 3 with: "Use one Amazon block. No change to the chatbot list."
3. **Section 3 table, Apple Watch.** Replace the cost with: "£269 on offer (40 mm SE 3) + £108 = **£377**".
4. **Section 4, Google row.** Replace "apply filters to **everyone**" with "filter for **guests** at least, or **everyone** if a child's voice is not recognised reliably".
5. **Section 5, second bullet of the first list.** Add: "The child also needs their own phone."
6. **Link H7.** Change the address to the one at [20].

## 7. What I did not check

- **Not opened:** the researchers' slides, WIRED, the US paediatricians, Amazon's help pages on children and voice history, the Novara and glasses stories, headphones, Yoto.
- **Opened but unreadable here:** Ofcom's VR figures and EE's terms, both PDFs. I neither confirm nor dispute them.
- **Ofcom has a newer children's report,** for 2025 to 2026, which mentions watches and speakers (EXTRACT). The report says the 2025 one does not. I could not read the figures. They would not change any advice.
- Whether shutting Amazon breaks anything else. Only a test can say.

## Links

1. Amazon UK, alexa.com, 20 July 2026: https://www.aboutamazon.co.uk/news/devices/introducing-alexa-com-a-new-way-to-interact-with-alexa-in-the-uk
2. Amazon UK, Alexa for Shopping, 11 November 2026: https://www.aboutamazon.co.uk/news/retail/meet-alexa-for-shopping-your-personalised-ai-assistant-on-amazon
3. Amazon UK, Alexa+, 19 March 2026: https://www.aboutamazon.co.uk/news/devices/introducing-alexa-in-the-uk-the-next-generation-of-alexa
4. Amazon US, 13 May 2026, updated 13 November 2026: https://www.aboutamazon.com/news/retail/alexa-for-shopping-ai-assistant
5. Google, how block list addresses match, undated: https://support.google.com/chrome/a/answer/9942583?hl=en
6. Google, Voice Match, undated: https://support.google.com/googlehome/answer/7323910?hl=en
7. Google, Family Link and Chrome sites, undated: https://support.google.com/families/answer/7087030?hl=en-GB
8. John Lewis, undated. 40 mm: https://www.johnlewis.com/apple-watch-se-3-gps-cellular-40mm-sport-band-midnight-navy-blue/p115930518 and 44 mm: https://www.johnlewis.com/apple-watch-se-3-gps-cellular-44mm-sport-band/midnight/p114323122
9. Google, Wear OS for a child, undated: https://support.google.com/families/answer/17004152?hl=en
10. heise, 30 December 2025: https://heise.de/-11126151
11. Department for Education, 29 June 2026: https://www.gov.uk/government/publications/mobile-phones-in-schools/mobile-phones-in-schools
12. Apple UK networks, undated: https://www.apple.com/uk/watch/cellular/
13. Wonlex, 10 August 2026: https://www.iwonlex.net/setracker-security-update-wonlex-s-ongoing-commitment-to-platform-safety/
14. Apple, watchOS 27 guide, undated: https://support.apple.com/guide/watch/applewatch-for-your-kids-apd54d0a51fb/watchos
15. Google, Search and Assistant for administrators, 17 December 2026: https://knowledge.workspace.google.com/admin/users/access/turn-search-and-assistant-on-or-off-for-users?hl=en
16. Google, answer filters, undated: https://support.google.com/googlehome/answer/16686363?hl=en-GB
17. Google, a child and Gemini for Home, undated: https://support.google.com/googlehome/answer/16916838?hl=en-GB
18. UK Fundraising, 14 December 2018: https://fundraising.co.uk/2018/12/14/addition-nspcc-launch-donation-template-skill-amazon-alexa/
19. Meta UK, parents, undated: https://www.meta.com/gb/quest/parent-info/ and Sony, undated: https://www.playstation.com/en-gb/support/hardware/ps-vr2-safety/
20. Meta, Watch live, undated: https://www.meta.com/help/quest/1256708139349245/
21. Meta UK family centre, undated: https://familycenter.meta.com/uk/our-products/horizon-and-quest/
22. Frontiers in Virtual Reality, 2 July 2025: https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2025.1547198/full
23. Total Licensing, 17 November 2026: https://www.totallicensing.com/tin-can-the-landline-for-kids-begins-shipping-across-the-uk-in-time-for-christmas/
