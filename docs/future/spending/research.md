# Purchases, subscriptions and in-game spending

Research, 22 December 2026. Nothing was bought, no account or setting was touched, so **nothing here is PROVEN**. All links were opened on 22 December 2026 unless marked. Pages were read through a page summariser, and Google's help pages carry no update date, so check the words on screen before relying on them.

**DOCUMENTED** = the maker's page, the law, a named study or source code says so. **SEARCH ONLY** = seen in search summaries, page would not open or could not be read. **GUESS** = my reading, needs a test.

Not repeated here: moving games and Play balance (docs/future/family-link-exit), allowing Android apps by name (docs/future/android-apps-on-chromeos), consoles (docs/future/consoles).

## Answer

1. **Do not build a spending feature.** The best control is free and boring: no payment card anywhere a child is signed in, and gift cards of a fixed amount when a parent says yes.
2. **Moving to the managed account removes Google's purchase approval.** It only works inside a Google family group, and an organisation's account cannot join one. Decide what replaces it before 0.2, not after. This was not in our notes.
3. **Google's approval already has a hole, and it is new for the UK.** Since 30 June 2026 an app may offer its own payment beside Google's. A parent signs in once per app. After that, approval does not apply and the family manager cannot see those purchases.
4. **Pictures are not a spending control.** One a minute can miss a purchase, and Android apps are not pictured at all. The bank's own alert is faster and complete.
5. **A real gap in our code:** the 0.1 extension looks for password boxes before taking a picture, but not for card number boxes. A parent typing their card on a child's laptop could be pictured. The fix is small and is the only code this report asks for. See "One fix".
6. **New UK subscription rules start on 1 January 2027,** but only for subscriptions taken out from that day. Cancel old ones by hand.

**The one question for a parent:** which Android games does the child play, and is any card, Play balance or subscription attached to the child's account?

## What is true today

### Google Play, on Family Link accounts

| Thing | Covered by purchase approval? | Mark |
|---|---|---|
| Paid apps, in-app items, prepaid subscriptions, paid through Google | Yes. Choices: all content, paid content only, in-app only, never | [G1] DOCUMENTED |
| Ordinary renewing subscriptions, Play Books, Google TV | The child cannot send a request for these. The page does not say plainly what happens if they try to buy one | [G1] DOCUMENTED for the first part |
| Purchases where the child picks the developer's own payment | **No.** A parent must sign in the first time in each app, and not after that | [G2] DOCUMENTED |
| Can the family manager see those? | **No** | [G3] DOCUMENTED |
| Refunds for those | From the developer, not Google | [G2] DOCUMENTED |
| Installing the app in the first place | Still needs approval | [G2] DOCUMENTED |

- **The UK date is 30 June 2026.** Developers must offer the choice alongside Google's own payment, or may link out to a website. [G4], [G5] DOCUMENTED. I could not confirm which games do this. A forum report says the Roblox Android app opened a browser to sell a subscription while still using Google for its coins. SEARCH ONLY [R3].
- **More may follow.** The competition regulator proposed on 30 June 2026 that Google must let apps send people elsewhere to pay. Its case page, updated 15 December 2026, shows no decision. [U1] DOCUMENTED, treat as pending.
- **Google's monthly budget is only a reminder.** It does not stop a purchase. [G6] DOCUMENTED.
- **Verification is separate from approval.** Google always asks for it in apps made for ages 12 and under. The person's fingerprint or password is enough, so it proves who is there, not that a parent agreed. [G7] DOCUMENTED, last part GUESS.
- **Google Wallet for kids is in the UK,** for contactless in shops only. It cannot pay online, in apps, or on Play. A parent sees the payments, but Google offers no spending limit. [G8], [G9] DOCUMENTED. It needs Family Link, so it stays with the old account. When supervision ends at 13, saved cards start to work online after a check of the security code. [G8] DOCUMENTED. **Take cards off before that birthday.**

### What changes when a child moves to the managed account

| Under Family Link | After the move | Mark |
|---|---|---|
| Parent approves Play purchases | Gone. Organisation accounts cannot join a family group | [G10] DOCUMENTED |
| Supervised account cannot use saved Wallet cards online | That protection is tied to supervision, so it goes | [G8] DOCUMENTED, result GUESS |
| Purchases blocked for under 18s | Only in Google's Education editions. **Cloud Identity is not one of them** | [G11] DOCUMENTED |
| Paid apps | A Cloud Identity user can add a card and buy for themselves, says an Android management expert | [G12], April 2026. Not a Google page |
| In-app purchases | Google says the user pays by their own card. An administrator can turn Google Pay off for the organisation | [G13] DOCUMENTED |

So a managed child with an allowed Android game and any card has **less** protection than now. With no card, they have little to spend with. That is why "no card" matters more than any setting.

### Games, by name

| Service | What a parent gets | What it misses |
|---|---|---|
| **Fortnite, if used** | A code can be required for every real-money payment to Epic. Under 13s have a 100 dollar a day line above which the code is needed. Paid random items can be switched off. [E1] DOCUMENTED | Payments through a console or Steam, and spending V-Bucks already bought [E1]. An account waiting for parental consent can still have a gift card added [E2]. DOCUMENTED |
| **Roblox, if used** | A linked parent can set a monthly limit and choose alerts for every purchase, large totals only, or none. Every help page refused to open. SEARCH ONLY [R1] | The limit does not count gift cards. The parent is not told when the limit is hit. Limits end at 13. SEARCH ONLY [R1], [R2] |

- **Set Roblox alerts to "all transactions".** The usual setting reportedly speaks up only at about 100, 250 and 500 dollars in a month. SEARCH ONLY [R1].
- **Roblox's starting limit is unclear.** One UK guide says £0 for under 13s. I could not confirm it. Set it to £0 by hand. SEARCH ONLY.
- **Epic terms change on 21 January 2027.** One games news site says a parent who accepts for a child becomes responsible for that child's purchases. [E3], 19 December 2026, one secondary source. Read Epic's own words before pressing accept.

### The bank card

A child's own bank card covers **every** website and game, for money on that card. It does nothing about a parent's card already saved somewhere, such as in a shop account. All of these are what the providers say, not a recommendation.

| Card | Monthly cost | Online payments | Notes |
|---|---|---|---|
| Starling Under 16s, ages 6 to 15 | £0 | Parent can turn off. Instant alerts, daily limit | Parent needs a Starling account [B1] |
| Monzo Under 16s, ages 6 to 15 | £0 | If the child is **not** signed in to the app, the parent is asked to approve each online payment. If they are signed in, no approval is needed | Parent needs a Monzo account [B2], 9 November 2026 |
| NatWest Rooster, ages 6 to 17 | £1.99, or £19.99 a year. Free for up to three children of NatWest customers | Parent chooses where it works. Alerts | [B3] |
| HyperJar | Not confirmed | A list of shops the money can, or can never, be used in | Whether this works on the child's own card is not confirmed [B4] |
| GoHenry | About £3.99 per child | Shop blocks and alerts | SEARCH ONLY. Barclays agreed to buy the UK business in June 2026. Prices may change |

- All DOCUMENTED except where marked. The Monzo price is from the Which? comparison below.
- **Trap in the Monzo one:** the child's own app takes away the approval step. For this age, do not sign the child in.
- A bank sees the shop's name, not the item. "A payment to a game company" is all the alert can say. GUESS from how card alerts work.

## Getting money back

**The first ten minutes matter most: stop the card, take it off the account, then ask.**

1. **Google:** ask through Google first. After 48 hours it sends people to the developer. [G14] DOCUMENTED. A purchase made by mistake by a family member is a refund request, not an "unauthorised charge", so the 120-day route is probably not for this. [G15] DOCUMENTED, last part GUESS.
2. **Do not count on the 14-day right to cancel.** On Play it is given up once digital content is supplied at once. [G16] DOCUMENTED.
3. **The bank:** the law says that if a payment was not authorised and was made online, the customer does not bear the loss, fraud aside. [U2] DOCUMENTED. **But** ombudsman summaries say that a parent who saved a card on a child's device gave the child authority to use it, and was held to the later spending. Cases differ: some parents won because the card was saved for something else, or because purchases needed a password. SEARCH ONLY [U3]. I could not read the decisions themselves.
4. **So saving the card once "just for this" is the expensive mistake.** It weakens the refund as well as the control.
5. **Most families do not get it back.** In government research, 47.5% of parents whose child bought without permission never asked, and 18.4% completed a claim. [U4] DOCUMENTED.

## Evidence for and against controls

- **Talking is more common than settings.** 58.2% of parents rely on a spoken agreement, 21.8% use a spending limit. [U5] DOCUMENTED. This does not show which one works.
- **Settings leak.** On PC, the platform's rules stopped an under-18 buying loot boxes in only 3 of 5 games tested. [U5] DOCUMENTED.
- **Asking for the card is the usual way in.** Among children who spent on loot boxes or game currency, 52.5% had asked for a parent's card, and 65.7% said parents did not always know. These were 11 to 17 year olds in a sample that does not stand for the whole country. [U4] DOCUMENTED.
- **Game money hides the price.** In a small Australian study of 22 children aged 7 to 14, the children struggled to turn game coins into real money and spent more than they realised. [U6] DOCUMENTED. This is the best argument for one habit: **say the price in pounds before saying yes.**
- **No trial found** that compares limits, approvals and allowances. Nobody can honestly say which works best.
- **Against a total ban:** it teaches nothing about price, and it pushes the question to friends' houses. GUESS. A small, fixed, spoken budget seems the better fit, and it matches the project's rule that software suggests and parents decide.

## What is possible

### Do now, if on Family Link accounts (about 20 minutes per child, £0)

1. In Play, look at payment methods, balance and subscriptions on each child's account. Write them down. Remove any card.
2. In Family Link, set approval to **All content**. Not "in-app only".
3. Do not sign in for an app's *own* payment screen. That parent sign-in is asked for once. Later purchases there go through without asking a parent.
4. Roblox or Fortnite, if used: Roblox limit £0 and alerts for all transactions. Epic code on, random items off.
5. Agree one sentence with the child: *"Ask first. We will tell you what it costs in pounds."*
6. When the answer is yes, use a gift card for that exact amount. It cannot overspend and leaves no card behind. Keep the code with a parent and redeem it together.

### Before any child moves to the managed account (0.2)

Suggested settings, all for a parent to make in Google Admin later. None is tried on Cloud Identity Free.

| Setting | Value | Why | Mark |
|---|---|---|---|
| Google Pay, under Additional Google services | Off | Removes Google's own way to pay | Switch DOCUMENTED [G13]. Effect on Play purchases GUESS |
| AutofillSettings | `[{"url_pattern":"*","blocked_types":["payments"]}]` | Chrome will not save, offer or fill cards. Chrome 154 and later | [C1] DOCUMENTED |
| AutofillCreditCardEnabled | Do not use | Retired from Chrome 156 in favour of the line above | [C2] DOCUMENTED |
| PaymentMethodQueryEnabled | false | Sites are told no saved payment exists. Tidy, not important | [C3] DOCUMENTED |
| Android | Allow by name only, as already planned. Before adding a game, check whether it sells anything | A game that never sells is the strongest setting | GUESS |

**None of these stops someone typing a card number into a website.** Only not having the number does.

**Blocking the "buy" page of a site** (for example a game's page for coins, using URLBlocklist) is possible but weak. Chrome says the list does not stop a page changing its own address after it has loaded. [C4] DOCUMENTED. It would do nothing inside an Android app. Do not rely on it, and do not maintain a list of shops.

### One fix: do not picture a card number

**Read in the frozen copy, not run.** `extension/src/page.ts`, in both 0.1 and the 0.2 trial copy, refuses a picture when it sees a password or one-time code box. It has no check for card boxes. Our own design asked for one (docs/topics/oversight.md, section 6, step 4). `contract/src/private.ts` lists banks and PayPal, but not Google's payment pages or shop checkouts.

Suggested patch to `lookInside` in `extension/src/page.ts`:

~~~diff
-      const secret = input.type === 'password' || /password|one-time-code/.test(input.autocomplete)
-        || (input.type === 'text' && /passw(or)?d|passcode/i.test(input.name + ' ' + input.id));
+      const secret = input.type === 'password' || /password|one-time-code|\bcc-(number|csc|exp)/.test(input.autocomplete)
+        || (/^(text|tel|number)$/.test(input.type) && /passw(or)?d|passcode|card.?num|cvc|cvv/i.test(input.name + ' ' + input.id));
~~~

And add to `moneySites`: `pay.google.com`, `payments.google.com`, `wallet.google.com`, `checkout.stripe.com`.

- The words "cc-number", "cc-csc" and "cc-exp" are, as I understand it, the web standard's names for card boxes. I could not see that section [C5], so confirm it. Shops are free not to use them, so the name check is a second net.
- Shops often put the card box in a frame from another company. The code already looks inside every frame, and refuses if any frame cannot be read. Should work, GUESS until tested.
- **Show the usual gap and no reason.** Do not add a "payment page" label. Naming one reason makes the remaining unexplained gaps, including help sites, easier to guess.
- **Cost:** a page with a card box always on show would go unpictured. That is a small place to hide. Accept it.
- **Check also** whether 0.2 stops counting free time on a page that may not be pictured. If so, any page with a card box would be free play.

**Tests, later, on a test machine**

1. Local page with one box marked "cc-number". Pass: no picture. Repeat inside a frame from a second address, and inside a shadow root.
2. The same box hidden from view. Pass: picture taken, so ordinary shops are still seen.
3. Page with "billing cc-number". Pass: no picture. Page with a box called "discard-number". Record what happens: the pattern above would refuse it, and that is the safe way to be wrong.
4. On a real Chromebook, a shop's checkout with **no** card typed. Pass: no picture for two minutes while the box shows, then pictures again on the next page.

### Ideas considered

| Idea | Verdict |
|---|---|
| Pull the child's card payments into the parent page | **No.** Monzo's developer service allows personal use, but does not mention children's accounts, and signing in again is regular work [B5] DOCUMENTED. The bank's app already sends the alert. It would also put a bank key on our server |
| Read receipt emails | **No.** Google already emails the family manager for purchases through Google [G1]. The ones that matter most, outside Google, would be missing |
| Spot "buy" pages from titles or pictures and suggest a look | **Not now.** Comes after the money has gone. Look again only if a surprise purchase really happens |
| Block payments from the extension | **No.** Endless list, breaks school payment pages, nothing on Android |
| A pocket money ledger | **No.** Banks and paper do it |
| Two lines in the parent help text: "Leftajar does not stop spending. Keep cards off the laptop" | **Yes.** Honest and free |

## Dates

| When | What | Mark |
|---|---|---|
| 30 June 2026 | Apps can offer their own payment in the UK | [G4] DOCUMENTED |
| June 2026 | New PEGI ratings for newly submitted games: paid random items at least 16, limited-time offers at least 12. Older games are not re-rated unless updates call for it, so **an old rating may hide loot boxes** | [U7] DOCUMENTED by a law firm |
| 1 January 2027 | UK subscription rules start: clearer information, reminders, easy online cancelling, and a new cooling-off period after a free trial or on a renewal of a year or more | [U8], [U9] DOCUMENTED. Rules summary from a law firm [U10] |
| Same day | **Only contracts made from then on** are covered by the new cancellation and information regulations | [U9] DOCUMENTED |
| 21 January 2027 | Epic's new terms | [E3] one secondary source |
| Late January 2027 | Games trade body's plan on loot boxes. Progress reports 6 and 12 months later | [U5] DOCUMENTED |
| Not set | Regulator's decision on payments outside Google Play | [U1] pending |
| Each child's 13th birthday | Saved cards can work online if supervision ends. Roblox limits reportedly stop | [G8] DOCUMENTED, Roblox SEARCH ONLY |

The government's aim is that children cannot buy loot boxes unless a parent switches them on. It is an aim, not a law. [U5] DOCUMENTED. Do not plan around it.

**Subscription tip:** for anything new, waiting until 1 January 2027 gives better rights. For digital content the cooling-off right can still be lost by agreeing to start at once. [U9] DOCUMENTED.

## Tests for the managed account, before 0.2

Use the pretend child, no real card at any point.

1. **Family group.** Try to invite the pretend managed account. Pass: refused, as documented.
2. **Google Pay off.** Open an allowed Android game that sells something and press buy. **Pass:** no way to pay is offered, or it asks for a card. **Stop there.** Write down the exact words. Repeat with Google Pay on and compare.
3. **Card saving.** With AutofillSettings on, look for payment methods in Chrome settings, and submit a made-up form on a local page with a published test card number. **Pass:** Chrome never offers to save it.
4. **Gift code.** Can a managed account redeem a Play gift code? **Look at the redeem page only.** If yes, that is a way in, and it is limited to the value of the card.
5. **On the old account:** for each Android game in use, a parent opens the shop page, presses the cheapest item, and looks for a choice between Google and the developer. **Cancel before paying.** Record yes or no per game. Ten minutes each.

## Dead ends and gaps

- **Roblox's help and news pages** refused to connect every time. Everything about Roblox above needs a parent to check on screen.
- **Epic's own help and shop pages** refused. Its safety pages opened.
- **Ombudsman decisions** are PDFs I could not read. References are given so a person can.
- **Whether a child can redeem a gift code on a supervised account,** and whether spending that balance still needs approval: no clear answer from Google.
- **Which UK apps offer their own payment:** no list found.
- **Older guides saying subscriptions change in "autumn 2026" or "spring 2027" are out of date.** The commencement regulations made on 15 December 2026 settle it.
- **Google Wallet for kids:** search summaries say parents cannot see payments. The page says that only applies after supervision ends.
- **iPhone and iPad** purchase approval was not researched here, and docs/future/iphone-ipad does not cover it.

## Links

**Google**
- G1 Purchase approvals: https://support.google.com/googleplay/answer/7039872?hl=en-GB
- G2 Other ways to pay, with the section on children: https://support.google.com/googleplay/answer/11174377?hl=en-GB
- G3 Family payment method: https://support.google.com/families/answer/6294544?hl=en-GB
- G4 Billing choice programme, UK date: https://support.google.com/googleplay/android-developer/answer/17161464?hl=en
- G5 Google UK announcement, 25 June 2026: https://blog.google/company-news/inside-google/around-the-globe/google-europe/united-kingdom/google-play-updates-uk-developers/
- G6 Budget: https://support.google.com/googleplay/answer/9281767?hl=en-GB
- G7 Purchase verification: https://support.google.com/googleplay/answer/1626831?hl=en-GB
- G8 Wallet for kids, and turning 13: https://support.google.com/wallet/answer/15877348?hl=en-GB
- G9 Wallet for kids, parents' page: https://support.google.com/families/answer/15877353?hl=en-GB
- G10 Joining a family group: https://support.google.com/families/answer/6317858?hl=en-GB
- G11 Age-based access, Education only, updated 17 December 2026: https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age?hl=en
- G12 Bayton on paid apps, 9 April 2026: https://bayton.org/android/android-enterprise-faq/managed-play-paid-apps-no-longer-available/
- G13 Managed Google Play for users: https://support.google.com/work/android/answer/6190595?hl=en
- G14 Asking for a refund: https://support.google.com/googleplay/answer/15574897?hl=en-GB
- G15 Refund policies: https://support.google.com/googleplay/answer/2479637?hl=en-GB
- G16 UK and EEA refunds: https://support.google.com/googleplay/answer/15576634?hl=en-GB

**Chrome and web standards**
- C1 AutofillSettings: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AutofillSettings.yaml
- C2 AutofillCreditCardEnabled: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AutofillCreditCardEnabled.yaml
- C3 PaymentMethodQueryEnabled: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/PaymentMethodQueryEnabled.yaml
- C4 URLBlocklist: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml
- C5 Names for form boxes, WHATWG HTML (section not shown to me in full, so confirm): https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill

**Games**
- E1 Epic parental controls: https://safety.epicgames.com/parental-controls
- E2 Epic accounts awaiting consent: https://safety.epicgames.com/cabined-accounts
- E3 Epic terms, news site, 19 December 2026: https://games.gg/news/fortnite-epic-games-parental-purchase-terms/
- R1 Roblox limits and alerts (did not open): https://en.help.roblox.com/hc/en-us/articles/4409558125460-Monthly-Spending-Limits-and-Notifications-FAQ
- R2 Roblox as a child gets older (did not open): https://en.help.roblox.com/hc/en-us/articles/30428367965460-What-happens-as-my-child-or-teen-gets-older-on-Roblox
- R3 Forum report on Android payment (did not open): https://devforum.roblox.com/t/roblox-premium-purchase-forces-external-browser-instead-of-google-play-billing-android/4374488

**Banks**
- B1 Starling: https://www.starlingbank.com/current-account/under-16s-debit-card-for-kids/
- B2 Monzo terms, 9 November 2026: https://monzo.com/legal/under-16s/terms-and-conditions
- B3 NatWest Rooster: https://www.natwest.com/current-accounts/childrens-accounts/kids-pocket-money-card.html
- B4 HyperJar: https://hyperjar.com/features/payment-controls
- B5 Monzo developer service: https://docs.monzo.com/
- Comparison, Which?, figures as of 20 November 2026: https://www.which.co.uk/money/banking/bank-accounts/best-childrens-bank-accounts-aRMaB5Y7IaQO

**UK law and research**
- U1 Regulator's Google case, updated 15 December 2026: https://www.gov.uk/cma-cases/googles-mobile-platform
- U2 Payment Services Regulations 2017, regulation 77: https://www.legislation.gov.uk/uksi/2017/752/regulation/77
- U3 Ombudsman decisions. Parent held responsible: https://www.financial-ombudsman.org.uk/decision/DRN-4871634.pdf and https://www.financial-ombudsman.org.uk/decision/DRN-4499932.pdf. Refund ordered: https://www.financial-ombudsman.org.uk/decision/DRN-5017515.pdf
- U4 Player experiences of loot box protections, 4 December 2026: https://www.gov.uk/government/publications/understanding-player-experiences-of-loot-box-protections/understanding-player-experiences-of-loot-box-protections-report
- U5 Government position on loot boxes, 4 December 2026: https://www.gov.uk/guidance/loot-boxes-independent-research-into-industry-led-principles
- U6 University of Sydney, 24 March 2025: https://sydney.edu.au/news-opinion/news/2025/03/24/literally-just-child-gambling-study-urges-swift-regulation-of-roblox.html
- U7 PEGI changes, Reed Smith, 23 March 2026: https://www.reedsmith.com/articles/pegi-launches-interactive-risk-categories-overhauls-age-ratings-for-loot-boxes-in-game-spending-and-communication-features/
- U8 Commencement regulations, made 15 December 2026: https://www.legislation.gov.uk/uksi/2026/1365/made
- U9 Subscription regulations, made 3 December 2026: https://www.legislation.gov.uk/uksi/2026/1275/made
- U10 Latham and Watkins, 14 September 2026: https://www.lw.com/en/insights/new-requirements-accelerated-for-uk-consumer-subscription-contracts
