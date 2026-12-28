# Challenge: purchases, subscriptions and in-game spending

22 December 2026. A check of `research.md` in this folder. 43 of its 47 listed pages opened for me, and I read the parts its main claims rest on. Three Roblox pages and one games news page would not open. Epic's own terms, which I tried as well, refused. I also read the picture code. Reading only: nothing was run, signed in to, bought or tried on a Chromebook.

**DOCUMENTED** = the maker's page, the law, a named study or a named news report says so, and I read it. **GUESS** = my reading, or only seen in a search summary. Our own source code, read but not run, is DOCUMENTED. **PROVEN** is used only for the box name table, which I calculated. All links were read on 22 December 2026. Google's help pages show no date of their own.

## Verdict

**Keep "build no spending feature" and "no card on a child's account". Change the way to say yes.** The research says use a gift card and "redeem it together". For Google Play cards on the child's account, Google's UK terms say 13 or over. The better answer was in the research's own source and it left it out: the child asks, and the parent pays **from the parent's account**.

| # | The research says | Finding |
|---|---|---|
| 1 | Gift cards redeemed with the child are the way to say yes | **Against Google's terms for Play cards at this age.** UK terms: users aged 13 or older only [1] |
| 2 | Lists approval settings, then gift cards | **Missed a second route.** With no family payment method set, a child's request goes to the parent, who pays from their own account [2] |
| 3 | Since 30 June 2026 approval "already has a hole" | True on phones and tablets. **The programme page limits it to those** [3]. Whether a Chromebook counts is unknown |
| 4 | Managed accounts lose approval. "This was not in our notes" | The loss is real. The facts behind it **were** in our notes, in four places |
| 5 | No check for card boxes | **Right, and still true.** But the patch misses common names, and three of its four new addresses do little |
| 6 | "Talking is more common than settings" | **Not shown.** It compared talking with the least used control and left out adult approval [4] |
| 7 | The bank's alert "is faster and complete" | **Not complete.** Spending stored money, such as Play balance or game coins, never reaches the bank. GUESS from how cards work |
| 8 | "Check whether" a card page would be free play | **Answered from the code: no.** See section 4 |

## 1. The gift card advice breaks Google's terms

- "Valid only for users who are 13 years of age or older", and UK residents. DOCUMENTED: [UK gift card terms][1]. The card also needs a UK payments account. The buyer terms I could open limit ages 13 to 17 to redeeming gift cards and name nobody younger, but they are dated 14 October 2016 and Google now has children's features they do not mention. DOCUMENTED: [UK buyer terms][5].
- I found no Google page making an exception for a supervised child. Whether Google actually refuses the code is a GUESS: forum posts disagree.
- This is about Google Play cards only. Other companies' gift cards have their own terms.
- On an organisation's account Google says "some features might not work" with gift cards. DOCUMENTED: [gift card problems][6]. So test 4 in the research ("can a managed account redeem a code?") is the wrong question. Even if the page accepts the code, the terms do not.

**What to do instead, on Family Link accounts**

1. If there is no family payment method, do not add one. This kind of request is only available without it. DOCUMENTED: [purchase approvals][2]. **If there already is one, leave it and keep approval on All content.** Approval still applies, by a parent's password on the child's device. DOCUMENTED: same page. Google ties the payment method to Family Library, and I did not check what removing it breaks.
2. The child presses buy. The request goes to the family manager.
3. The parent pays with anything on **their own** Play account, a gift card balance included. DOCUMENTED: same page.
4. It covers paid apps, in-app items and prepaid subscriptions. It does not cover Play Books, Google TV or ordinary renewing subscriptions. DOCUMENTED: same page.

This leaves no card and no balance with the child, and a parent handles each purchase. The research read this page, but used it only for approval settings and what a child cannot request.

**After the move to a managed account this route goes too,** because it needs a family group and an organisation's account cannot join one. DOCUMENTED: [joining a family group][7]. I found **no** documented way for a managed child under 13 to pay on Play without a card on their account.

**So the plain rule for 0.2 is: nothing is bought on the managed account.** If a game has its own sign-in, the parent may be able to buy for that game account on the parent's own device (GUESS, check per game). A game that can only sell through Play stays unspent, or stays on the old account. Tell the child before the move. It is a real loss.

## 2. The "hole" may not reach the Chromebooks

- Google's page says an app must be "an app or game on the mobile or tablet form factors". DOCUMENTED: [billing choice programme][3]. The research cites this page and does not mention the limit.
- Google does not say there whether a Chromebook counts as a tablet. GUESS either way. The research's own test 5 settles it: open each game **on the Chromebook** and look for a choice of ways to pay, then cancel. Do it on any phone or tablet a child uses as well.
- "New for the UK" is only true of games and web links. The older pilot already covered UK apps that are not games. DOCUMENTED: [user choice billing][8].
- It is optional for developers. DOCUMENTED: [programme page][3]. The hole also needs some way to pay the developer. With no card it is an inconvenience, not a loss. It belongs in the table, not in the headline.

The advice "do not sign in for an app's own payment screen" is right. Google confirms the parent is asked once per app. DOCUMENTED: [other billing systems][9].

## 3. "Not in our notes" is wrong

- `docs/research/family-link-baseline.md`: family group membership "Not possible", family sharing lost.
- `docs/topics/migration.md`: same, and never take the child out of the old group.
- `docs/future/android-apps-on-chromeos/research.md`: work accounts cannot join.
- `docs/future/android-apps-on-chromeos/challenge.md`: in-app buying is on the user's own card, an administrator can turn Google Pay off, put no card on a child's account.

What is new is the plain sentence "approval goes". Useful. Add it to the 0.2 move checklist and stop there.

That challenge also found that a paid game may not be obtainable at all on the managed account. The research's table ("can add a card and buy for themselves") should carry the same doubt. Its [source][10] says "if permitted" and does not mention Chromebooks.

## 4. The card box gap: real, small, worth fixing properly

**Confirmed (DOCUMENTED: our source, read, not run).** No card check in the frozen 0.1, in the 0.2 trial copy, or in the later working copy of `leftajar/extension/src/page.ts`. It is not in `must-fix.md`.

**One cost was missed:** the child's own page shows them the same pictures (`parent/src/child-page.ts`). So a parent's card number would be stored on the server **and shown to the child**. With "no card on the laptop" kept, this should be rare. Fix it in the next round. It is not a reason to hold 0.1.

### What is wrong with the suggested patch

I tried its name pattern on made-up box names. PROVEN for the pattern only: a small calculation, not a browser test.

| Box name | Research pattern | Pattern below |
|---|---|---|
| cardNumber, encryptedCardNumber, credit-card-number, card_cvc | caught | caught |
| cc-number, ccnumber, cc_num (as a name, with no autocomplete) | **missed** | caught |
| securityCode, security-code | **missed** | caught |
| card_no, pan, or a plain "number" | missed | missed |
| library-card-number, giftCardNumber, flashcard num | refused | refused |

The first net, the standard autocomplete words, is sound. The research could not see them. They are `cc-number`, `cc-csc`, `cc-exp`, `cc-exp-month` and `cc-exp-year`. DOCUMENTED: [WHATWG HTML][11], living standard.

Exact change to `lookInside` in `extension/src/page.ts`, for the owner of that file:

~~~diff
-      const secret = input.type === 'password' || /password|one-time-code/.test(input.autocomplete)
-        || (input.type === 'text' && /passw(or)?d|passcode/i.test(input.name + ' ' + input.id));
+      const secret = input.type === 'password' || /password|one-time-code|\bcc-(number|csc|exp)/.test(input.autocomplete)
+        || (/^(text|tel|number)$/.test(input.type) && /passw(or)?d|passcode|card.?num|cc.?num|cvc|cvv|security.?code/i.test(input.name + ' ' + input.id));
~~~

Do not go further. Checking what was typed for a valid card number would catch more, but then our picture code reads what people type. Not worth it for a rare case.

**It also refuses a page with an empty card box on show.** Two homework cases to watch: flash card pages, and phonics pages, where "CVC words" is a common term and a box might be named after it. Accept it, and look again if a parent sees odd gaps on a homework site.

### One more place, in 0.2 only

When time runs out, the 0.2 curtain copies what the child typed into a box headed "Your words are safe" (`enforce/page/curtain.ts`, `typed.ts`). It skips password boxes but not card boxes. While the card box is still on show underneath, the picture is refused anyway. But if a shop has moved to its next step and only **hidden** the card box, the curtain could show the number and be pictured. DOCUMENTED: our source, not run. Rare, and a one-line fix: add these to the `skipped` list in `typed.ts`:

~~~
,input[autocomplete~="cc-number" i],input[autocomplete~="cc-csc" i]
~~~

So the research's "the only code this report asks for" is right for 0.1 and one line short for 0.2.

### The address list

`mayPicture` checks `moneySites` against the **address bar only**, not frames. Its own comment says only help sites count inside a frame. So:

- `checkout.stripe.com` is worth adding, if it is still a full page of its own when tried (GUESS).
- `pay.google.com`, `payments.google.com` and `wallet.google.com` help only when opened directly. A Google payment box **inside** another page is not caught by them. Only the box check can catch that. Harmless to add, but do not count it as cover.
- Do not extend `moneySites` to frames. A shop page with a payment button in a frame would then go dark.

### Frames that could not be read

The research says the code "refuses if any frame cannot be read". The code refuses if a returned result is empty. It never compares the results with the list of frames it also fetched. If Chrome simply leaves a frame out, nothing notices. GUESS: I did not find which Chrome does. **Test before changing anything,** because a strict count could stop ordinary documents being pictured.

### Is a card page free play? No.

- In the trial copy, `rules/src/decide.ts` decides what uses up time by **address** (`mayPicture(url, [])`). A password or card box does not stop the clock. DOCUMENTED: our source.
- But every address added to `moneySites` **does** stop being counted, on purpose, so that a help site cannot be spotted. So never add a shop that also has things to play or watch.

### Tests, later, on the test machine

Use a published test card number only. Each is a local page. "Picture" means one arrives at the next minute.

1. A box with `autocomplete="billing cc-number"`, on show. Pass: no picture.
2. The same box in a frame from a second address, and in a closed shadow root. Pass: no picture.
3. The same box hidden. Pass: a picture.
4. A box with no autocomplete, named in turn `ccnumber`, `card_cvc` and `securityCode`. Pass: no picture for each.
5. An ordinary page with a box named `score`. Pass: a picture. Then one named `cvc-word-1`. Expected: no picture. That is the known cost.
6. A page with one frame that cannot be scripted, such as a sandboxed frame. Log how many frames `getAllFrames` lists and how many results come back. Pass: equal, or the missing one appears as empty. If neither, the frame gap is real. Then count both on a real Google document before writing a fix.
7. For 0.2: type the test number in a marked box, hide the box, let time run out. Pass: the curtain does not show the number.

## 5. Evidence and refunds, corrected

- **Talking and settings.** The [government page][4] (4 December 2026) gives 62.7% using adult approval, 58.2% a spoken agreement and 21.8% a spending limit. The research left out the first. The [full report][12] says the 62.7% and 21.8% are of parents who **knew** of that control, so the figures do not share a base. DOCUMENTED. With 83.8% knowing of approval, 62.7% of them is about 53% of all parents: close to the number who talk, not far below it. The honest line: talking and approval are both common, limits are not, and nobody shows which works.
- **Ombudsman decisions: I could read all three.** They support the research and sharpen it.
  - [DRN-4871634][13]: the parent put their card on the child's device for a couple of purchases. Over £4,000 followed. Not refunded.
  - [DRN-4499932][14]: card saved in a Play account the son could use, about £753. Not refunded. Deleting the card or securing it **with a password** would have withdrawn the authority.
  - [DRN-5017515][15]: card stored for a subscription, about £1,000. Refunded. What counted was protection on the device that the parent had never told the child.
  - All DOCUMENTED. The lesson is wider than "never save the card": **the child must not know the password that approves a purchase.**
- **Google says much the same.** It "usually can't issue a refund" if you gave someone your account or did not protect it with authentication. DOCUMENTED: [refund policies][16]. The research cites this page and leaves that line out.
- **A child's card limits the loss but does not make refunds easier.** Monzo's terms treat payments the child makes as authorised by the parent, though legal rights stay. DOCUMENTED: [Monzo Under 16s terms][17], 9 November 2026. Keep only a small amount on it.
- **HyperJar "not confirmed".** Its page does describe sharing a jar with children and blocking a gaming site from it. DOCUMENTED: [payment controls][18]. Whether this fits a child's card is still unclear.

## 6. Smaller corrections

| Research says | Better |
|---|---|
| AutofillCreditCardEnabled is "Retired from Chrome 156" | Marked out of date, still supported. AutofillSettings is still the right choice. DOCUMENTED: [Chromium][19] |
| `["payments"]` | Right for Chrome 159, the current desktop version ([schedule][20]). The laptops' own version was not checked, so read it from the laptop (GUESS). From 161, planned for 19 January 2027, `deals_and_rewards` can be added. Versions 154 to 156 reject the **whole** policy if it is there. DOCUMENTED: [Chromium][19] |
| Wallet for kids, and cards at 13 | Needs an Android device that can tap to pay. DOCUMENTED: [Google][21]. Skip unless a child has a phone or watch |
| Epic's new terms: one secondary source | A second news site agrees: from 21 January 2027 the accepting parent answers for purchases, and "to the extent permitted by law" is gone. Epic's own page refused. DOCUMENTED only as reported: [Dexerto][22] |
| Roblox's starting limit is "unclear", maybe £0 | A search summary of Roblox's own help says the default is **no limit**, and gift cards are outside the limit. GUESS until seen on screen. Set £0 by hand |
| Only contracts made from 1 January 2027 get the new subscription rights | True of the [December regulations][23]. The research's own law firm says older contracts at renewal need [case by case checking][24]. DOCUMENTED. "Cancel old ones by hand" is still the safe habit |

## What still stands

- Build no spending feature, no receipt reader, no bank link, no shop blocklist.
- No card on a child's account. Approval set to **All content**.
- Organisation accounts cannot join a family group. The under-18 purchase block is for Education only.
- Turn Google Pay off for a managed child, and test what that really does. Unknown until tried.
- The honest line in the parent help: "Leftajar does not stop spending."

## What to do, in order

| When | Who | What |
|---|---|---|
| Now | Parent | On each child's Play account: remove cards, note any balance and subscriptions, set approval to All content, note whether a family payment method exists (add none, remove none). Do not redeem Play gift cards there |
| Now | Parent | Name any Android games in use. On the Chromebook press the cheapest item in each. Write down: request to parent, choice of payment, or card form. Cancel |
| Next fix round | Owner of `page.ts` | The card box change above, with tests 1 to 5. Then test 6. The `typed.ts` line and test 7 go with 0.2 |
| Before 0.2 | Parent | Decide out loud: nothing is bought on the managed account. Tell the child |
| Before 0.2 | Tester | Pretend child, no card: Google Pay on, then off. Press buy. Record the exact words |

**Worth no more research** unless a surprise purchase happens or a game that sells things is named.

[1]: https://play.google/intl/en_uk/card-terms/
[2]: https://support.google.com/googleplay/answer/7039872?hl=en-GB
[3]: https://support.google.com/googleplay/android-developer/answer/17161464?hl=en
[4]: https://www.gov.uk/guidance/loot-boxes-independent-research-into-industry-led-principles
[5]: https://payments.google.com/payments/apis-secure/get_legal_document?ldi=15863
[6]: https://support.google.com/googleplay/answer/11564359?hl=en-GB
[7]: https://support.google.com/families/answer/6317858?hl=en-GB
[8]: https://support.google.com/googleplay/android-developer/answer/13821247?hl=en-GB
[9]: https://support.google.com/googleplay/answer/11174377?hl=en-GB
[10]: https://bayton.org/android/android-enterprise-faq/managed-play-paid-apps-no-longer-available/
[11]: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill
[12]: https://www.gov.uk/government/publications/understanding-player-experiences-of-loot-box-protections/understanding-player-experiences-of-loot-box-protections-report
[13]: https://www.financial-ombudsman.org.uk/decision/DRN-4871634.pdf
[14]: https://www.financial-ombudsman.org.uk/decision/DRN-4499932.pdf
[15]: https://www.financial-ombudsman.org.uk/decision/DRN-5017515.pdf
[16]: https://support.google.com/googleplay/answer/2479637?hl=en-GB
[17]: https://monzo.com/legal/under-16s/terms-and-conditions
[18]: https://hyperjar.com/features/payment-controls
[19]: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AutofillCreditCardEnabled.yaml
[20]: https://chromiumdash.appspot.com/schedule
[21]: https://support.google.com/families/answer/15877353?hl=en-GB
[22]: https://www.dexerto.com/fortnite/fortnites-new-terms-hold-parents-responsible-for-everything-their-kids-do-on-their-accounts-3438137/
[23]: https://www.legislation.gov.uk/uksi/2026/1275/made
[24]: https://www.lw.com/en/insights/new-requirements-accelerated-for-uk-consumer-subscription-contracts
