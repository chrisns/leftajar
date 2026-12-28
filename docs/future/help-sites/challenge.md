# Challenge: help sites

Written 22 December 2026, against `research.md` in this folder. I read the frozen code, opened most of the sources again (section 7 lists those I did not), and repeated its address checks. Nothing was run in a browser and no form or chat was opened.

**PROVEN** = read in our code, in Chromium's source, or seen on the live address today. **DOCUMENTED** = the owner or a named source says so. **GUESS** = my inference. Links are at the end.

## 1. The verdict

**The main finding stands. The patch should go in before 0.1, with one word moved** (`yoti.com`, section 5). Four things need changing.

1. **The passport half does not apply at primary age.** Under-13s skip the age check altogether. From 13 it is a choice, not a must [1][2]. The gap for primary age is `iwf.org.uk` alone.
2. **The "best tripwire" has a hole.** A lapsed name sold at the registrar's own auction **keeps its first registration date** [3]. All four monthly checks could then pass while a stranger owns the name. Three more fields from the same record mend it.
3. **Adding a name later can jam the parents' controls in 0.2.** The research never mentions this. One half is already in the queue (NC2). I found the other half, below. So add names now, before 0.2, while it is free.
4. **The History clean-up was already turned down.** `swarm/redteam/7.md` judged it "no" and gave reasons. The research calls it "a way forward" and does not say so. I side with the earlier judge, for the reasons in section 5.

It also lets its own gap overshadow a likelier one. **A child who searches "childline" is still pictured** (`FIX-QUEUE.md`, C1). That belongs in the same release. Neither should wait for the other.

## 2. Claim by claim

| Claim in the research | Verdict | What I found |
|---|---|---|
| `iwf.org.uk` is on no list, so the Report Remove form could be pictured | **Holds.** PROVEN | `mayPicture()` says yes to it, on the laptop and the server. Two sources say the child is taken to an IWF page to hand over the image [1][4]. That `reportremove.iwf.org.uk` is that page is still a GUESS |
| `yoti.com` is as urgent | **Overstated for now.** DOCUMENTED | Under-13s do not need it [1][2]. `redteam/7.md` had already found the Yoti gap. Keep the word, but in another list: section 5 |
| "One gap is serious" | **Not the only one, nor the likeliest** | C1, the search page, and C2, a help site read through a translator, are both open. Both need less bad luck than Report Remove. GUESS on likelihood |
| 1,894 reports in 2025, up 66%, mostly boys of 14 to 17 | **Holds** [5] | It counts reports, not children. One child may make several |
| Updating the server first protects old laptops | **Holds.** PROVEN | `server/src/minutes.ts` checks the page again and stores "not pictured". The picture still crosses the home network. It is not saved |
| If the first registration date has not changed, the name was not lost and resold | **Wrong for .org and .com.** DOCUMENTED | Section 3 |
| Alarm when `expiration` is more than 7 days past | **Cannot be relied on for .org and .com.** DOCUMENTED | The registry renews the name itself the day after it expires [6]. So the date can jump forward though nobody paid |
| The government's school guidance, Annex A, names Childline, CEOP, IWF and Report Remove | **Half wrong.** PROVEN | The document names them all. **Annex A does not list Report Remove, and mentions IWF only as a partner.** They are in the main text, under paragraph 554 and in the list on page 150 [7]. "In September, read Annex A" would miss the very service this report is about |
| SafeCall is for under-25s | **Its own site says 13 to 18** [8]. DOCUMENTED | The launch notice said up to 25. Harmless to add, no use to a primary-age child |
| Another project would alert the parent to each helpline visit | **Holds, and is now worse** [9]. DOCUMENTED | Confirmed on 12 December, abuse lines included. Since 14 December it also plans to shut them while paused |
| A policy-installed extension may gain a permission without being switched off | **Holds in source** [10] | Useful to know for other permissions. Still test it |
| `runtime_blocked_hosts` stops pictures of a page but not of a frame inside another | **Holds in source** [11] | No action. Our own code already checks frames |
| The family DNS filter blocks none of the listed sites | **Holds** | I repeated it for the 23 names and five working addresses. Same answers. PROVEN, once, from one place |
| The table of registration dates | **Holds.** PROVEN | All 22 dates match. So does the 30 and 95 day timetable for .uk names, which is what "monthly is enough" rests on. DOCUMENTED |
| No feed, no settings page, no decoys, no gap alarm | **Agree** | Nothing I found argues against these |

## 3. The tripwire, mended

**What goes wrong.** Many registrars sell an expired name before it is ever deleted. The buyer gets the same registration. NameSilo says plainly that the creation date does not change [3]. A second guide says the same of expired-name auctions at the big registrars, and gives day 26 for GoDaddy [12]. DOCUMENTED. It applies to five of our names: Child Bereavement UK, Shout, Kooth, Samaritans and Winston's Wish. Each is paid up into 2027 or later, so none is close to lapsing. PROVEN from their records.

Then the research's checks read: date the same, expiry in the future, address answers, no redirect. **No alarm.** Its note about names "sold" treats this as rare. It is an ordinary road for a lapsed .org or .com.

**The .uk names are safer today, but may not stay so.** From 11 May 2027 Nominet lets each registrar choose automatic renewal, as .org and .com do. The default is still deletion [13]. DOCUMENTED. That .uk auctions will follow is a GUESS.

**The change.** Save the first two of these, and read the third, from the record already fetched. The three status names are in the standard list [15]:

| Field | Alarm when |
|---|---|
| `nameservers` | The set differs from the one saved |
| the `registrar` entity | It differs from the one saved |
| `status` | It holds "auto renew period", "redemption period" or "pending delete" |

Keep the date check: it still catches a name that was deleted and taken again. A charity that changes its web host will set off a false alarm now and then. The cost is one parent opening one page.

**What still gets through:** a hacked site, and a buyer who keeps the same registrar and nameservers. Only the look by hand finds those.

**Test it with saved records, no network:** same date but new nameservers, alarm. Same date but "auto renew period", alarm. Nothing changed but the time of reading, silence.

## 4. Adding a name later can jam 0.2

**Known half (NC2).** A child once asked for a site that later joins the help list. The stored ask then fails its own check, and orders, asks and flags give errors for every child.

**New half. PROVEN by reading, not run.** A parent once made a rule for such a site, for example "always open". It later joins the help list. Then:

- `whatIsWrongWith()` in `contract/src/rules.ts` refuses **any** set of rules that names a help site.
- `saveRules`, `addSite` and `mustBeOpenable` in `server/src/control/rules.ts` all go through it. So every later change that still carries the old rule is refused, and so is saying yes to a different site for a while.
- The laptop asks the same question before taking new rules (`enforce/link.ts`, line 143). If it says no, it keeps the old ones. A laptop that has just joined has no old ones, and with no rules `judge.ts` shuts nothing. So it would have no limits at all.

The parent is told a help site can have no rule. They are not told which one, or that they must delete it before anything else will save.

**Smallest fix, with NC2 and before 0.2 is used.** When rules are read, drop any site where `coversHelp(site)` is true: on the server in `draftOf()` in `control/rules.ts`, which every reader there uses, and on the laptop on `reply.rules` just before line 143 of `link.ts`. The laptop needs its own, since it may be updated before the server. Keep the refusal for a rule typed in new. Dropping is safe: `decide()` settles help sites before any rule, and Chrome's own allow rule for them ranks highest.

**Tests first,** in `rules.test.ts`: put a rule for a listed help site straight in the database. Then change the fun minutes, and open another site for an hour. Expect both to work, and the old rule to be gone. On the laptop: rules holding one help site and one ordinary site are taken, and the ordinary one still counts.

**What this means for the list:** put every name you expect to want in it now. After 0.2, no new name until this fix is in.

## 5. What it missed

1. **Some help is offered through WhatsApp.** SafeCall and Child Bereavement UK both link to it from the front page. PROVEN. A chat at `web.whatsapp.com` is an ordinary page and would be pictured. Do not add WhatsApp to the list. Let the child's line say: *"If a help page sends you to another app or site, that one might be pictured."*
2. **A teenage service that is worse to reveal than most.** Annex A names `shorespace.org.uk`, for young people worried about sexual behaviour, their own included [7][14]. Not needed at primary age. Put it with the services a parent decides on once, and settle that before a child is 12 (my judgement).
3. **`yoti.com` belongs in `signInSites`, not `helpSites`.** `redteam/7.md` said so, and I agree. Help sites are checked inside frames too, so any ordinary page with a Yoti age check in it would lose its picture. PROVEN in code. How common that is, is a GUESS. In 0.2 the whole of Yoti would also be always open and never counted. In `signInSites` its pages are still never pictured. **The cost:** in 0.2 it could be shut once fun time is gone. That matters only from 13, and the age check is a choice then. So the research's test for Yoti stays for pictures and goes for "open with fun time gone".
4. **`validate.perfdrive.com` must stay in the help list,** or CEOP could be shut in 0.2. But it is not a help site. The research wants the names shown to the child: leave this one out of what is shown.
5. **The History sweep, answered.** The research has three points. *It would clear the account's copy and the Back lists too:* true in source, but the search company still has the search, and it takes away something a parent could see. *Our extension already sees every page, so it gains little:* it sees pages from now on. This would add months of past ones, and the power to delete them. *The clash with `12.md` can be settled by allowing it:* that weakens the guard against a stolen extension for good, to fix part of one leak. The child can delete history themselves today. I would leave it.
6. **The old CEOP address is still about.** `thinkuknow.co.uk` now meets the same bot check, which names `ceopeducation.co.uk` in its address. PROVEN. So it seems to lead to CEOP's pages. Nothing to add, but use it in the by-hand test, since an old leaflet may give it.

## 6. What to do

| When | What |
|---|---|
| **Before 0.1** | The section 3 patch in the research, with `yoti.com` moved to `signInSites`. C1 (needs a parent's yes) and C2 belong in the same release, but do not hold the patch back for them |
| **Before 0.1, by a parent** | The research's test 2. A script cannot do it: Childline refuses scripts. Note each address and stop before signing in. That means it **cannot** show the IWF step, which comes after the account. The patch does not wait for proof of it |
| **Before 0.2** | Section 4 here, with NC2 |
| **When the monthly check is built** | Section 3 here. If it is never built, two looks a year by hand are enough for one home. The list is short and the likely names belong to large charities |
| **Each September** | Search the whole guidance for "helpline", "Childline" and "Report Remove", not Annex A alone |
| **Drop** | The History sweep, and the research's tests 5 and 6 with it. Tell the child that Chrome keeps its own history, as `redteam/7.md` says |

**Does it matter?** The list and the patch, yes. The monthly check, only just: it guards a small hiding place, not a child's safety. Do it after everything in `FIX-QUEUE.md` marked High.

## 7. What I could not settle

- Childline and NSPCC pages refuse scripts, so the steps come from leaflets of 2021 to 2024 and from IWF and CEOP pages with no date. IWF's current page still mentions Yoti but does not say from what age.
- Whether the IWF page shows the image after it is chosen.
- Not opened again: ThroughLine's terms page, the 2022 report on blocked LGBT sites, and Childline's under-12 page.
- Whether GoDaddy sells lapsed .uk names today without deleting them.
- I did not check the research's UK studies on why children avoid seeking help, or its claim about Facebook data. Neither changes what to build.

## Links

All opened 22 December 2026.

1. A council's schools page on Report Remove, no date.
2. Report Remove update, March 2023, age proof now optional from 13: https://www.familysupportni.gov.uk/Content/uploads/userUploads/Report%20Remove_March23_Update_V1%20(1).pdf . NSPCC, IWF and Yoti reply to a July 2021 email, under-13s do not need Yoti: https://defenddigitalme.org/wp-content/uploads/2023/06/Response-to-DDM-Email-V5-NSPCC-450415.pdf
3. NameSilo, expired domain auctions, no date: https://www.namesilo.com/support/v2/articles/account-options/expired-domain-auction-frequently-asked-questions
4. CEOP Education, no date: https://www.ceopeducation.co.uk/11_18/lets-talk-about/online-safety/reporting-nude-images/
5. IWF, 2025 figures: https://www.iwf.org.uk/annual-data-insights-report-2025/child-reporting-services/report-remove
6. .org registry agreement, appendix 7, section 3.1.3, 2013: https://icann.org/resources/unthemed-pages/org-appx-07-html-2013-09-12-en . ICANN's glossary gives the same 45 days: https://www.icann.org/en/icann-acronyms-and-terms/auto-renew-grace-period-en
7. Department for Education, Keeping children safe in education 2026: https://assets.publishing.service.gov.uk/media/6ac3c09c11ed58342ad8e4ac/Keeping_children_safe_in_education_2026.pdf
8. SafeCall, no date: https://safecall.org.uk/get-help/support-for-parents-and-carers/
9. https://github.com/handfulofluck-lab/osra/issues/1811 , comments of 12 to 14 December 2026
10. Chromium main: https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/chrome_extension_registrar_delegate.cc
11. Chromium main: https://github.com/chromium/chromium/blob/main/extensions/common/permissions/permissions_data.cc
12. Domainyze, December 2026. It sells domain tools: https://domainyze.com/domain-auctions
13. Nominet registrar site, no date: https://registrars.nominet.uk/registry/dot-uk/preparing-for-standardisation/
14. Shore, no date: https://shorespace.org.uk/
15. IANA, RDAP status values: https://www.iana.org/assignments/rdap-json-values/rdap-json-values.txt
