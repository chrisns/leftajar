# Plan: help sites

Written 22 December 2026 from a research note and a challenge to it, then checked against the live code. Where the two disagreed, the challenge wins. Where this plan disagrees with either, the code has moved since. Nothing here has been run.

**PROVEN** = read in our code, or seen live in earlier work. **DOCUMENTED** = the owner or a named source says so. **GUESS** = needs a test. The web pages were opened for those notes on 22 December 2026, not again for this plan.

## Verdict: build the small patch, and almost nothing else

| Part | Verdict |
|---|---|
| Five names added to the lists | **Build with 0.1, before any real child joins** (suggested: no real child on 0.1) |
| Stop a later name from jamming the parents' controls | **Build before 0.2 is used** |
| A look by hand, twice a year | **Do it.** No code |
| A monthly check by script | **Wait.** Two looks a year are enough for a list this short |
| Clearing help pages from Chrome's History | **Never.** |
| A feed, a settings page, decoy pictures, made-up gaps, an alert for a long gap, a list of worry words | **Never.** Each lets a stranger choose what we miss, lies to a parent, or points at a frightened child |

## Background

Leftajar pictures a child's Chrome windows once a minute. Help sites such as Childline are never pictured, logged or, from 0.2, shut. The list is `helpSites` in `contract/src/private.ts`, built into the extension and the server. **It exists twice:** `leftajar/` (0.1) and the 0.2 trial copy (0.2 and 0.3).

- **The gap.** Report Remove helps a child whose nude picture has been shared. It starts at Childline and hands the child to the Internet Watch Foundation (IWF) to give over the picture [1]. DOCUMENTED. `iwf.org.uk` is on no list, so that page could be pictured. PROVEN. Unlikely for a young child, but the harm is the worst this system could do and the fix is free.
- Under-13s skip the Yoti age check, and from 13 it is a choice [2]. DOCUMENTED. So Yoti is not urgent, and belongs with the sign-in sites.
- Refuge's live chat is on `nationaldahelpline.org.uk`, not listed. PROVEN. SafeCall replaced the Runaway Helpline. Its site says ages 13 to 18 [3]. Add it now, because names are harder to add after 0.2.
- CEOP can show a robot check at `validate.perfdrive.com`. PROVEN for a script, GUESS for a real browser. In 0.2 it could be shut, and CEOP with it.

**Already done, so do not do it again.** The newer 0.1 file leaves out a search that names a help service, and a help page read through a translator or archive (C1 and C2 in the fix queue). The challenge calls both open: it read an older copy. **The 0.2 copy had neither on 22 December.** See step 2.

## Must anything be proven first?

**Not for step 1.** It can only leave more out, and waiting protects nobody. The walk below (W1) can add names but does not decide these. Step 2 is proven by its own tests.

## Step 1. The smallest useful version: five names, before 0.1

**Files:** `contract/src/private.ts` and `contract/test/contract.test.ts`, in both copies. No new route, message, setting or permission. Write the tests first and see them fail.

```diff
 export const helpSites = [      // same edit in both copies
-  'childrenscommissioner.gov.uk', 'coramkidscape.org.uk', 'giveusashout.org', 'hopeagain.org.uk', 'kooth.com', 'nacoa.org.uk',
-  'nationalbullyinghelpline.co.uk', 'nspcc.org.uk', 'refuge.org.uk', 'samaritans.org', 'themix.org.uk', 'winstonswish.org',
-  'youngminds.org.uk',
+  'childrenscommissioner.gov.uk', 'coramkidscape.org.uk', 'giveusashout.org', 'hopeagain.org.uk', 'iwf.org.uk', 'kooth.com', 'nacoa.org.uk',
+  'nationalbullyinghelpline.co.uk', 'nationaldahelpline.org.uk', 'nspcc.org.uk', 'refuge.org.uk', 'safecall.org.uk', 'samaritans.org',
+  'themix.org.uk', 'winstonswish.org', 'youngminds.org.uk',
+  'validate.perfdrive.com', // Not a help site: the robot check in front of CEOP. Never show this name to a child.
 ] as const;
 const signInSites = [
-  'login.live.com', 'login.microsoft.com', 'login.microsoftonline.com', 'myaccount.google.com', 'passwords.google.com',
+  'login.live.com', 'login.microsoft.com', 'login.microsoftonline.com', 'myaccount.google.com', 'passwords.google.com', 'yoti.com',
 ];
```

**Why Yoti sits apart:** help sites also count inside a frame, so an ordinary page with a Yoti age check in it would lose its picture. PROVEN in `mayPicture`. The robot check carries the same risk, but must be on the help list to stay open in 0.2. That ordinary pages do not frame it is a GUESS. If school pages lose pictures because of it, take it out and accept that CEOP's check may be shut.

**Searches.** In 0.1's `helpNames`, add `|\breport\s*remove\b|\bsafe\s?call\b` before the final `/i`. In `find/src/text.ts` in the 0.2 trial copy, add `'report remove', 'reportremove', 'safecall'`. Leave out "safe call" there: it would hide ordinary chat. If NF2 has made these one list, edit that.

**Words for the child.** (Project ruling, 22 December 2026: the notice is full and has one owner. Send this line to them. Do not add it yourself, and do not raise the word limit.) A joined list that already holds this is drafted, not yet agreed. Do not write a third notice. Use the drafted rewording, or today's `notice` in `parent/src/words.ts`, and add:
> Other help pages might be pictured. If a help page sends you to another app or site, that one might be too.

This covers WhatsApp, which SafeCall and Child Bereavement UK link to. **Do not list WhatsApp.** Both source files want every name shown to the child. I would not: the Leftajar sign already changes on a page that is left out. A parent may prefer the list.

**Then:** `npm run check` in `leftajar/` and the 0.2 trial copy, and update the server before the laptops (`leftajar/README.md`). The server judges each page again on arrival, so it protects a laptop that has not updated. The picture still crosses to the server, but is not kept.

## Step 2. Before 0.2: no later name may jam the controls

**2a. A gate: 0.1's file must have been brought across.** In the 0.2 trial copy, run `grep -c searchesForHelp contract/src/private.ts`. **If it prints 0, do not give 0.2 to a child:** searching "childline" would be pictured again. One writer has these files at a time. Merge, do not copy: 0.2 has its own `destination()` for links through Google, and 0.1 has `layers()` for copies of pages. Keep both. In 0.2, `server/src/minutes.ts` must call `describePage`, as 0.1's does, or the server misses a search named only in the title.

**2b. The jam.** PROVEN by reading. A parent makes a rule for a site, and later that site joins the help list. From then on `whatIsWrongWith()` refuses the whole set of rules. Changes that still carry that line, and yeses to other sites, fail. Laptops refuse new rules, and one that has just joined has no limits at all.

**Fix:** drop such a line when rules are **read**. Still refuse one that is typed in new. All in the 0.2 trial copy. Find places by text, as lines have moved.

```diff
--- contract/src/rules.ts, above whatIsWrongWith
+/** A site may have joined the help list after its rule was saved. The rule does nothing now, so leave it out. */
+export const withoutHelp = <T extends RulesDraft>(rules: T): T => ({ ...rules, sites: rules.sites.filter((s) => !coversHelp(s)) });
--- server/src/control/rules.ts (import withoutHelp)
-const draftOf = (core: ControlCore, row: Row): RulesDraft => open<RulesDraft>(core, row.sealed, about(row.child_id, row.version));
+const draftOf = (core: ControlCore, row: Row): RulesDraft => withoutHelp(open<RulesDraft>(core, row.sealed, about(row.child_id, row.version)));
--- extension/src/enforce/link.ts, in fetchRules (import withoutHelp)
-  wrong ??= reply?.rules.map(whatIsWrongWith).find((w) => w !== null) ?? null;
+  const rules = reply?.rules.map((r) => withoutHelp(r)) ?? [];
+  wrong ??= rules.map(whatIsWrongWith).find((w) => w !== null) ?? null;
-    if (wrong === null && reply) s.believe(reply.rules);
+    if (wrong === null && reply) s.believe(rules);
```

It is safe: help sites are settled before any rule (`decide.ts`, `judge.ts`). The laptop needs its own drop, since it may meet an older server. A laptop that has **already** refused a version will not ask for it again: a parent saves the limits once more.

**2c. NC2, in the same change.** In `server/src/control/asks.ts`, `asksToShow` leaves out a site ask where `isHelpSite(ask.url)`, `answerAsk` answers "No such question", and clean-up deletes it. Check for other waiting changes to the same lines first.

**2d.** If the trial copy is still being merged from a separate folder, run its `pack.ts` after either step, or the work may be lost. **Once 0.2 is in use, add no name until step 2 is live.**

## Step 3. The look by hand

A parent, 15 minutes, **March and September**, in their own calendar. First in March 2027. Open each site on the child's laptop: still the same charity, still for children, and does its chat or form move to a new address? In September also search the **whole** of that year's school safeguarding guidance for "helpline", "Childline" and "Report Remove". Annex A alone misses Report Remove [4].

**A new name must pass all three:** a child would go there for private help, a charity or public body runs it, and it is running now. Judge names found by test RG6 in the test plan this way too. Never add `papyrus-uk.org`: the charity closed in September 2026 and its address leads to an insolvency firm. PROVEN.

**If a site has changed hands,** release without it that day. A lapsed name would be a place nobody can see.

## Tests

**Fail today,** in `contract.test.ts` (step 1):
- In the "never pictured" list: `https://reportremove.iwf.org.uk/`, `https://www.nationaldahelpline.org.uk/`, `https://safecall.org.uk/`, `https://validate.perfdrive.com/x` and `https://age.yoti.com/`.
- `mayPicture('https://school.example/', ['https://reportremove.iwf.org.uk/'])` is false.
- 0.1: searches for "report remove" and "safecall" are left out. In `pages.test.ts`, the notice holds "might be pictured".

**Guards, should pass before and after:** `https://notiwf.org.uk/` is pictured. So is `https://school.example/` with `https://age.yoti.com/` in a frame. So is a search for "remove a report". `shutting.test.ts` already checks every name on the list with no fun left.

**Fail before step 2:**
- **Laptop,** `home.test.ts`: rules holding `childline.org.uk` and one ordinary site are taken, with only the ordinary one kept. **This fails today.** The test "rules that cannot be right are refused" uses a Childline rule as its bad example, so change that to `{ domain: 'docs.google.com', path: '/document', kind: 'closed' }` and expect "homework".
- **Server,** `control/rules.test.ts`, once step 1 is in: rules are sealed, so do not write to the database by hand. Start `setUp({ old: '0.2' })`, whose saved server has the old list. Save rules that include `iwf.org.uk`, and post an ask for it with plain `post()` (today's client would refuse to send it). If that saved server is ever rebuilt after step 1, use a name it lacks. Close, then `setUp({ dataDir, key })`. Expect: `control` works, neither is shown, the fun minutes can be changed, and another site can be opened for an hour. `migration.test.ts` shows the pattern. As a guard, a new rule for a help site is still refused.

**Later, by people.** **Never open a real chat or start a real report.**

| | Do | Pass |
|---|---|---|
| **W1** | After step 1, before 0.1 is used for real. A parent, on the child's laptop: open every listed site. On Childline go to the chat page and the Report Remove page, and **stop before signing in**. Try the old address `thinkuknow.co.uk` too | The sign says no pictures throughout. Any address not on the list is added. This cannot show the IWF step, which comes after sign-in |
| **W2** | Test laptop. Made-up copies of the IWF and Yoti pages, 5 minutes each. Then search the server's files and log and the extension's storage for "iwf" and "yoti" | Found nowhere. The gap reads the same as a new tab |
| **W3** | 0.2, fun time gone: the IWF copy, the helpline copy and the robot check | All open. Yoti may be shut: accepted |

## What needs a parent

Steps 1 and 2 need no new decision: help sites are already never to be pictured or shut. The rest does.
1. **W1, and the two dates a year.** Nobody else can do them: Childline refuses scripts.
2. **Which other help should be private?** For example helplines for LGBT young people, faith, addiction, or Shore (`shorespace.org.uk`, for young people worried about sexual behaviour). An unlisted one is pictured, so saying nothing is also a decision. Decide once, before a child is 12. That age is a judgement.
3. **Promise not to ask about gaps.** We hide which page was left out, not that something was. No code can mend that.

## Cost, privacy, undoing it

- **Running cost: £0.** No storage, model, account or extra traffic.
- **Privacy: better.** Nothing new is collected. Pictures stored **before** a name joins the list stay until their kept days end. Never count visits, even for a test.
- **What it leaves:** Chrome keeps its own History, and a home filter may log the name. Tell the child about History.
- **Undo:** release without the name. That page can then be pictured again, so do it only when the site has changed hands. Step 2 changes no database.

## When to stop, and when to look again

**Stop after step 2.** The monthly check guards a small hiding place, not a child's safety. **Build it only if** two looks by hand are missed, a listed name is found in other hands, or the list passes 40 names. Then:
- One script, `leftajar/release/src/help-list.ts`, run by a person at release. Never on a child's laptop. It reports and never edits the list.
- Read each name's public registration record: `https://rdap.nominet.uk/uk/domain/NAME` for .uk, `https://rdap.org/domain/NAME` for others. Go slowly. Skip `ceop.police.uk`, which has none.
- Alarm if the `registration` date, `nameservers` or `registrar` differs from the saved one, if `status` says "auto renew period", "redemption period" or "pending delete", or if the front page ends on a new host. A 403 is not a fault.
- **The date alone is not enough:** a .org or .com name sold at auction keeps it [5]. DOCUMENTED. Every field must be saved afresh. Test on saved records: new nameservers alarm, a new time of reading does not.

## Links

1. CEOP Education, no date: https://www.ceopeducation.co.uk/11_18/lets-talk-about/online-safety/reporting-nude-images/
2. Report Remove update, March 2023: https://www.familysupportni.gov.uk/Content/uploads/userUploads/Report%20Remove_March23_Update_V1%20(1).pdf
3. SafeCall, no date: https://safecall.org.uk/get-help/support-for-parents-and-carers/
4. Department for Education, 2026: https://assets.publishing.service.gov.uk/media/6ac3c09c11ed58342ad8e4ac/Keeping_children_safe_in_education_2026.pdf
5. NameSilo, no date: https://www.namesilo.com/support/v2/articles/account-options/expired-domain-auction-frequently-asked-questions
