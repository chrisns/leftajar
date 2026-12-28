# Plan: purchases, subscriptions and in-game spending

Written 22 December 2026 from a research note and a challenge to it. Where they disagree, the challenge wins, except where this says "new here". The code is moving: find things by name, not by line.

**PROVEN** = our code was read, or a small sum was done, as said. **DOCUMENTED** = the maker's page or source says so. **GUESS** = needs a test. Nothing here has been run, bought or tried on a Chromebook. Links marked * were opened again on 22 December 2026 for this plan. Google's help pages show no date.

## Verdict: never build a spending feature
The best control is free: **no payment card on any account a child uses, and a parent pays from the parent's own account.** Software would arrive after the money had gone.

Three small jobs are worth doing. None is a feature: a parent looks at the child's account (now), a page with a card number box stops being pictured (next fix round), and one paragraph goes in the install guide (before a real child moves).

**Never:**
- A bank link, receipt reader, pocket money ledger, "buy page" spotter or list of blocked shops. Each is regular work, and none sees a purchase inside an Android app.
- Checking whether typed digits are a real card number. Our picture code would then be reading what people type.
- A reason on the gap ("payment page"). Naming one reason makes the unexplained gaps, help sites included, easier to guess.
- Google Play gift cards redeemed by a child. The UK terms say 13 or over [1]*. DOCUMENTED.

## Background
- Leftajar is a Chrome extension on a child's Chromebook, a home server and a parent page. 0.1 takes one picture a minute. 0.2 adds limits. Until 0.2 is proven a child stays on Family Link.
- Any Android games stay on the **old** Family Link account (`docs/future/android-apps-on-chromeos/PLAN.md`).

| | Old Family Link account | New managed account |
|---|---|---|
| Child asks, parent approves | Yes, for paid apps, in-app items and prepaid subscriptions. Not Play Books, Google TV or renewing subscriptions [2]*. DOCUMENTED | **Gone.** It needs a family group, and an organisation's account cannot join one [3]*. DOCUMENTED |
| Who pays | With no family payment method, the parent, from their own Play account, gift card balance included [2]*. DOCUMENTED | The user, by their own card [4]*. DOCUMENTED. No other way was found for an under-13 |
| App uses its own payment, not Google's | A parent signs in once per app. After that nobody is asked [5]. DOCUMENTED. Whether this reaches Chromebooks is unknown | Same risk, if a card is typed |

**So the rule for 0.2 is: nothing is bought on the managed account.** A game left on the old account can still be paid for in the old way. Never take a child out of the family group.

## Smallest useful version
Step 1 alone. It protects a child today, and it needs no Leftajar.

**What must be proven first**

| Unknown | How to settle it | If it fails |
|---|---|---|
| Is any card, balance or subscription on a child's account now? | Step 1 | Remove the card. Cancel the subscription |
| Does the child's request really reach a parent, from a Chromebook? | Step 1, row 5 | Buy only from a phone or tablet, or not at all |
| Does our picture code catch real card boxes? | Tests 1 and 4 | See "When to stop" |

## Steps, in order

### 1. A parent looks (now, about 20 minutes a child: GUESS)
No agent does this. **Buy nothing. Type no card number.** Keep the notes out of git: yes or no per line only.

| # | On a child's old account | Then |
|---|---|---|
| 1 | Play Store > Payments and subscriptions: any card, balance, subscription? | Remove cards. Cancel what is not wanted |
| 2 | Is there a family payment method? | **None: do not add one,** as it turns off paying from the parent's account [2]*. **There is one: leave it.** What removing it breaks was not checked |
| 3 | Family Link > purchase approval | **All content** |
| 4 | Name the Android games | Note which sell anything |
| 5 | On the Chromebook, open each game that sells and press the cheapest item | Write down which appears: a request to a parent, a choice of ways to pay, or a card form. **Cancel** |
| 6 | Any shop, console or game account a child is signed in to: is a card saved? | Remove it, or keep the child off that account |

Two habits matter more than any setting:
- **A child must not know the password that approves a purchase.** Approving can mean typing it on the child's own device [2]*, so shield it. Ombudsman cases turned on this.
- **Never save a card "just this once",** and do not sign in for an app's own payment screen.

Words for the child: "Ask first. We will tell you what it costs in pounds."

### 2. Do not picture a card number (an agent, next fix round)
**The fault.** `lookInside()` in `leftajar/extension/src/page.ts`, and in the same file in the 0.2 trial copy, looks for password boxes but not card boxes. PROVEN by reading. The design asked for both. A parent's card typed on a child's laptop could be kept for 7 days **and shown on the child's own page**. With no card used there it is rare, so it does not hold up 0.1.

**New here: do it with item E3 of the fix queue.** E3 changes the same line, for boxes named `pwd` or `pin`. One person does both. The change below adds its own line, so it fits however E3 is written:

~~~diff
+      // The web's own names for card boxes, then what shops call them when they leave those out.
+      const card = /\bcc-(number|csc|exp)/.test(input.autocomplete)
+        || (/^(text|tel|number)$/.test(input.type) && /card.?num|cc.?num|cvc|cvv|security.?code/i.test(input.name + ' ' + input.id));
       // Only boxes on show: many ordinary pages carry a sign-in form they have not opened.
-      if (secret && input.checkVisibility({ visibilityProperty: true }) && input.getClientRects().length > 0) password = true;
+      if ((secret || card) && input.checkVisibility({ visibilityProperty: true }) && input.getClientRects().length > 0) password = true;
~~~

- **Interfaces: none change.** The answer keeps its name, `password`, and the server still hears only `not-pictured`. `lookInside` runs inside the page, so it may use nothing outside itself.
- The `cc-` names are the web standard's [6]. DOCUMENTED. I tried the second pattern on made-up names: it catches `cardNumber`, `ccnumber`, `card_cvc` and `securityCode`, and misses `card_no` and a plain `number`. PROVEN for the pattern only. Accept the misses.
- **Accepted cost:** any page with an empty card box on show goes unpictured. So does a page with a box named `cvc-word-1`, or a box named `flashcard-number`. Time on such a page is still counted: `usesOf()` in `rules/src/decide.ts` goes by address. PROVEN by reading. So it is not free play.
- **Add no addresses to `moneySites`** (new here: both source files would add some). They work only when opened directly, and any address there stops counting as fun time.
- **Tell the child the truth.** (Project ruling, 22 December 2026: the notice is full and has one owner. Send this line to them. Do not add it yourself, and do not raise the word limit.) In `notice()` in `parent/src/words.ts`, both copies, change "pages where you type a password" to "pages where you type a password or a card number". Another waiting change rewords the same line: add the words to whichever is there.

**In 0.2 only.** When time runs out, the cover shows the child what they typed. It leaves out passwords, not cards. If a shop has already hidden its card box, the number could be shown and pictured. PROVEN by reading. In `extension/src/enforce/page/typed.ts` in the 0.2 trial copy, add to the end of the `skipped` text:

~~~
,input[autocomplete~="cc-number" i],input[autocomplete~="cc-csc" i]
~~~

**Before you start:** 0.1 first, then the trial copy, and `merge/pack.ts` afterwards or the trial change is lost. Ship it inside the next ordinary release, not one of its own.

### 3. The install guide (before a real child moves)
In `leftajar/INSTALL.md` and the trial copy's `INSTALL.md`, after the paragraph that begins "Before a real child uses an account like this":

~~~markdown
**Leftajar does not stop spending.** On this account nobody is asked before a purchase, so buy nothing here and never type or save a card. Set `AutofillSettings` to `[{"url_pattern":"*","blocked_types":["payments"]}]`, so Chrome does not offer to save one. It needs Chrome 154 or later. If you ever turn Android on, first turn off Google Pay for the unit, under Additional Google services.
~~~

The setting and its version are DOCUMENTED [7]*. That Google Pay can be turned off is DOCUMENTED [4]*. What that does to a purchase is a GUESS. Neither stops a person typing a card into a website. If the console has no such setting, take the sentence out: it is a tidy extra, not the protection. Do not use `deals_and_rewards`: some older versions then reject the whole setting.

## Tests
Use only the published test number 4111 1111 1111 1111.

**1. Fails today: `leftajar/extension/scripts/rig.ts` and `browser.ts`.** The stand-in Chrome in `test/` is simply told "password: yes", so it cannot test this. Add to `pages` in `rig.ts`:

~~~ts
'card-marked.example': '<input autocomplete="billing cc-number" value="4111 1111 1111 1111">',
'card-named.example': '<input name="securityCode" value="123">',
'card-framed.example': '<iframe src="https://card-marked.example/"></iframe>',
'card-closed.example': '<my-box></my-box><script>document.querySelector("my-box").attachShadow({mode:"closed"}).innerHTML="<input name=ccnumber>"</script>',
'shop.example': '<h1>Shop</h1><input autocomplete="cc-number" style="display:none">',
'score.example': '<h1>Quiz</h1><input name="score">',
~~~

In `browser.ts`, repeat the "seven windows on show" check with these six, after its extra windows are closed. **Expect pictures of `docs.example`, `score.example` and `shop.example` only,** and no `card-` in `server.sent`. Today all seven should be pictured. Copy both edits to the trial copy. Run `npm run check`, then `npm run browser`, in `leftajar/`.

**2. Fails today, 0.2: `extension/scripts/enforce-browser.ts` in the trial copy.** Beside "half-typed words are covered", give the hamsters page a second box, `<input id="card" autocomplete="cc-number">`. Type the test number in it with the keyboard, hide it with `evaluate`, then let the stop arrive. Expect "Hamsters sleep all day" in the cover and no `4111`. Today the number is there. Do not run it between 23:00 and 04:00: fun is shut then.

**3. Fails today, anywhere:** `grep -c 'does not stop spending' leftajar/INSTALL.md` prints 0, and the same on the trial copy's guide. Each should print 1.

**4. By hand on the pretend child's laptop, after release.** Open one real shop's payment page and type nothing. Two minutes: no picture. Then two minutes on an ordinary page of the same shop: pictures. **New here:** if the ordinary page is dark too, suspect a payment frame that the shop keeps hidden from outside. A box inside such a frame may think it is on show. GUESS. Record it and go to "When to stop".

**5. By hand, the setting.** `chrome://policy` shows `AutofillSettings` as OK. On a made-up local form, submit the test number. Chrome must not offer to save it.

**Not part of this job:** whether Chrome quietly leaves out a frame it cannot read. That could affect password boxes too. Add it to the test plan. Change no code before that result.

## What a parent must decide
1. **Nothing is bought on the managed account?** My advice: yes. Say it to the child before the move. It is a real loss.
2. **A game that sells things: keep it on the old account, or let it go?** Decide per game, once named.
3. **Is it fine that a page with a card box is not pictured?** My advice: yes.

## Cost, privacy, undoing it
- **Running cost:** £0. No server work, storage, AI or new service. The page search gains two short text checks for each box: too small to measure, a GUESS.
- **Privacy:** better. Card numbers stop being kept or shown. We collect nothing new, and no bank or shop key ever sits on our server. The parent sees slightly fewer pictures.
- **Undo:** put back the old lines and release again under a new number. No data changes. Remove `AutofillSettings` from the unit. In Play, a parent can set approval back or add a card again.

## When to stop
- **After steps 1 to 3, close this topic.** Do no more research.
- **If ordinary homework or shop pages go dark,** take out the second pattern (the shops' own names) and keep the `cc-` one. If a hidden frame is the cause, take the card line out and rely on "never type a card here". A hidden page is worse than this rare risk.
- **If a real shop's card box is still pictured,** add its name to the pattern once. Do not chase shops.
- **Look again only if** a surprise purchase happens, a new game that sells things appears, Android is turned on for the managed account, or a child nears 13. Then take off every card before the birthday.
- **If money does go:** stop the card, take it off the account, then ask Google. Do it at once. After 48 hours Google sends people to the developer.

## Links
1. Play gift card terms, UK*: https://play.google/intl/en_uk/card-terms/
2. Purchase approvals*: https://support.google.com/googleplay/answer/7039872?hl=en-GB
3. Joining a family group*: https://support.google.com/families/answer/6317858?hl=en-GB
4. Managed Google Play for users*: https://support.google.com/work/android/answer/6190595?hl=en
5. Other billing systems, and children: https://support.google.com/googleplay/answer/11174377?hl=en-GB
6. Names for form boxes, WHATWG: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill
7. AutofillSettings, Chromium*: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AutofillSettings.yaml
