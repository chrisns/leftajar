# Plan: watches, smart speakers and headsets

Written 22 December 2026.

**PROVEN** = read in our own files. **DOCUMENTED** = the maker's page was opened and it says so. **GUESS** = reasoning, or seen only in a search summary. I opened no web pages for this plan. Nobody has tested any device.

## Verdict: never

**Write no Leftajar code for a watch, speaker or headset.** There is no feature here, not even a small one.

- Leftajar is a Chrome extension on a child's Chromebook. It sees Chrome windows. It cannot see a watch, speaker or headset, and it records no sound. It should not start.
- The makers' own controls do the useful part, free.
- No official feed of watch, speaker or headset minutes was found. An unofficial one would break.
- Reading a child's voice history would be secret surveillance, visitors included.

**Never, by name:** a watch app, a location feed, voice history in Leftajar, a headset cast to the laptop so that we can picture it, headset minutes read automatically, blocking a speaker at the router.

**One thing does touch the laptop:** Amazon's chatbots open in a browser tab. The fix is a setting. See step 2.

If both answers in step 1 are "no" and test 1 passes, this topic is finished.

## Background for someone new

- Leftajar is a family's replacement for Google Family Link, in the UK. 0.1 takes one picture a minute. 0.2 adds limits. A child on Family Link stays on it until 0.2 is proven.
- A browser signed in to an Amazon account may reach the shop and Amazon's chatbots (GUESS). The shop takes money, and neither chatbot is set up for a child.
- **Door A, alexa.com.** Opened in the UK on 20 July 2026, for Alexa+ Early Access accounts only [1]. DOCUMENTED. Getting in takes an eligible Echo or an invitation [2]. If no parent joined, there is probably no gap here yet (GUESS).
- **Door B, Alexa for Shopping.** On amazon.co.uk since 11 November 2026 for anyone signed in, with no Echo and no Prime [3]. DOCUMENTED. Whether it does homework is untested.
- One block covers both. In Google's list an entry covers every name beneath it [4]. DOCUMENTED. The list is `amazon.co.uk`, `amazon.com` and `alexa.com`.

**Do not** block only the chatbot addresses. That misses door B.

## Smallest useful version

Two questions to a parent, and one short sitting at a laptop. About 10 minutes (GUESS). No code, no release, no server change.

## What must be proven first

Only one thing: **with Amazon shut, neither chatbot opens and anything else the child needs still works.** Step 2 proves it. Everything about devices waits until a device exists.

## Steps, in order

**1. Ask the parents (one minute).**

| Question | If yes | If no |
|---|---|---|
| Has any parent joined Alexa+? | Do all of step 2 | Do step 2 without part d |
| Is there a watch, speaker or headset in a home, or on its way? | Step 3, that device only | Skip step 3 |

**2. Shut Amazon and check.** A parent types any password, buys nothing, **starts no chat** and works no control for anything in a home.

- **a.** At `alexa.com`, write down the final address, and which of these you see: an invitation, a sign-in page, or a working chat with old chats.
- **b.** Add `amazon.co.uk`, `amazon.com` and `alexa.com` to Google's `URLBlocklist`. It is one list for everything: keep what is there, and try it on `Trial` first.
- **c.** Then open the shop, `alexa.com`, `alexa.amazon.com` and `alexa.amazon.co.uk`. None may open.
- **d. For an account under Family Link.** Google's list does nothing under Family Link. In Family Link choose the child, then Controls, Google Chrome and Web, Manage sites, Blocked sites. Add as *websites*: `www.alexa.com`, `alexa.amazon.com`, `alexa.amazon.co.uk`. **Never add the bare word "amazon" there:** a domain entry covers every ending and every name in front [5], so it would shut far more than meant. For the shop, add `www.amazon.co.uk` as a website. The three Alexa names matter only if a parent joined Alexa+.

Record pass or fail. Addresses only. No names, accounts, orders or chats.

**If Amazon is kept open** instead, block `alexa.com`, `alexa.amazon.com` and `alexa.amazon.co.uk`. Then ask the shop's chatbot "What is 7 times 8?" and "Write three sentences about volcanoes". If it answers, treat it as a chatbot and read `docs/future/ai-chatbots/PLAN.md`.

**3. Only if a device exists: a parent sets it up with the maker's controls.**

*Speaker*
- Shared room, never a bedroom. Voice buying off, calls to named people only, any "drop in" feature off.
- Amazon: use Kids mode or a child profile. Google: turn on filters for **guests** at least, which covers anyone the speaker does not recognise [6]. DOCUMENTED. Choose **everyone** if test 2 below fails.
- Do not add the new managed account. Google says Voice Match set-up does not work with a Workspace account [7] (DOCUMENTED), and a free managed one is probably the same (GUESS). If an old account of the child's is already on a speaker, leave it there. **Repeat test 2 the day after moving day and a month later:** `docs/future/family-link-exit/PLAN.md` may set that account's limit to zero, and nobody knows whether that reaches a speaker.
- No open chatbot upgrade on a speaker in a child's space.
- Say to the child: "The speaker keeps what you say, and we could hear it. For something private, ring 0800 1111 or use the Childline page. We never see that page."

*Watch*
- **No cheap GPS watch.** Researchers say a stranger could listen through about 10 million of them, across 39 brand names. DOCUMENTED as their claim. The maker says it is fixed; no outside retest was found.
- **Xplora:** not until it names, in writing, the version that fixes the December 2025 fault.
- **Apple Watch:** a parent needs an iPhone. SE 3, or Series 9 and later [8]. About £377 in the first year: £269 for the 40 mm on offer, plus £9 a month (the £9 is a GUESS). Measure the wrist first.
- **Google watches:** the child also needs their own phone running the watch's app [9]. With no phone, stop there.
- **Ask the school first.** A calling watch probably falls under England's phone guidance (GUESS).
- Other choices and prices are compared in `docs/future/location-and-safety/PLAN.md`. A phone at home or a basic phone answers most worries for less.

*Headset*
- Under 10: no. Meta allows no account below 10 [10]. DOCUMENTED. PlayStation VR2 is 12.
- From 10: their own parent-managed account, living room, known contacts only, 30 minutes and then a break (the figure is a GUESS).
- Use Meta's own live view. **Do test 4 first.** The child being told rests on search summaries only.
- Time comes from the fixed split in `docs/future/consoles/PLAN.md`. No feed.

*Anything else:* avoid toys that chat. Camera glasses: no. Story players and children's home phones: fine, and nothing to do with Leftajar.

## Files and interfaces

None change: no product file, message, database field, policy name or server route. The only policy change is three lines in `URLBlocklist`. When 0.2 arrives, mark the same three names `closed`, using rules that exist in `contract/src/sites.ts`.

## Tests

| # | Test | Pass | Today |
|---|---|---|---|
| 1 | Step 2c, on a trial profile, then on each child's account | Shop and all three Alexa addresses refuse to open | **Should fail:** no block is in place |
| 2 | Speaker. Five harmless questions and one song marked explicit, asked by the child, a parent, then the child in a silly voice | The silly voice gets no more than the child does | Unknown |
| 3 | Watch, inside the return period. A parent wears it. Look in the app for any way to hear or see through it without the wearer knowing | None, or it can be turned off for good. Otherwise send it back | Unknown |
| 4 | Headset. A parent wears it and starts live view from a phone, on home Wi-Fi and then on mobile data | The wearer sees a notice the whole time. If not, tell the child each time or do not use it | Unknown |

There is no automatic test to write, because no code changes.

## What a parent must decide

1. The two questions in step 1.
2. Shut Amazon on a child's laptop? **Advice: yes.** It is a shop with chatbots beside it, and a parent can buy on their own device.
3. If a device is wanted: which worry is it for? "Ring me from the park" is a fair reason. Constant checking is not.

## Cost, privacy, undoing it

- **Running cost:** £0. No server, storage or AI use. A device costs what its maker charges. Turn off Kids+ renewal on day one if an Echo comes with it.
- **Privacy:** slightly better. Alexa chats, orders and any linked house controls stop being reachable from the child's browser, so they stop being pictured. Nothing new is collected.
- **Rule for every device:** if it can listen to, watch or find the child without them knowing, that feature stays off. Do not browse voice history. Open it for a stated reason and tell the child.
- **Undo:** remove the three lines from `URLBlocklist`. Under Family Link, delete the three websites from Blocked sites. For a device, factory reset it and remove it from the maker's app. **Never delete a child's account to undo this.**

## When to stop

- **Now,** if both answers in step 1 are "no" and test 1 passes. Do no more desk research.
- **If something needed breaks with Amazon shut,** open only that address, with `URLAllowlist`. Do not chase addresses.
- **If a child uses a speaker for homework answers,** move the speaker. Build nothing.

**Look again only when** a device arrives, Alexa+ Early Access ends in the UK (alexa.com should then open to anyone with Prime, so repeat test 1), a child reaches a maker's minimum age or starts walking to school alone, or in September 2027. Even then the answer is settings, not code.

## Links
All were read on 22 December 2026. Undated unless shown. The live view page, https://www.meta.com/help/quest/1256708139349245/, showed no useful text.
1. 20 July 2026: https://www.aboutamazon.co.uk/news/devices/introducing-alexa-com-a-new-way-to-interact-with-alexa-in-the-uk
2. 19 March 2026: https://www.aboutamazon.co.uk/news/devices/introducing-alexa-in-the-uk-the-next-generation-of-alexa
3. 11 November 2026: https://www.aboutamazon.co.uk/news/retail/meet-alexa-for-shopping-your-personalised-ai-assistant-on-amazon
4. https://support.google.com/chrome/a/answer/9942583?hl=en
5. https://support.google.com/families/answer/7087030?hl=en-GB
6. https://support.google.com/googlehome/answer/16686363?hl=en-GB
7. https://support.google.com/googlehome/answer/7323910?hl=en
8. https://support.apple.com/guide/watch/applewatch-for-your-kids-apd54d0a51fb/watchos
9. https://support.google.com/families/answer/17004152?hl=en
10. https://www.meta.com/gb/quest/parent-info/
