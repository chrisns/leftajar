# Help sites: the list, keeping it right, and not giving a visit away

Researched 22 December 2026. Reading, searching and ordinary page requests only. No form was filled in and no chat was opened. Nothing was run in a browser.

**PROVEN** = read in source code or seen on the live address today. **DOCUMENTED** = the owner or a named source says so. **GUESS** = my inference. Numbers in brackets are the links at the end.

## 1. The answer

1. **One gap is serious. Close it before 0.1 is used.** Report Remove is the service for a child whose own nude picture has been shared. It starts at Childline, then sends the child to the Internet Watch Foundation's site to hand over the picture. That second site is **not on our list**. If a picture fell in that minute, Leftajar could photograph the form and send it home. In 0.2 the site could also be shut. Two lines fix it (section 3).
2. **I found no published list we can simply take.** The best source is the yearly school safeguarding guidance, which names services and is free. Use it as a yearly prompt, not a feed.
3. **Keep the list short, inside the signed extension, and changed only by a release.** Twenty-three names. No feed, no parent settings page, no guessing from names.
4. **A small monthly check can spot nearly all the rot,** and it needs no pictures or browsing. The best tripwire is new: a web address keeps its first registration date for as long as it is renewed. If that date changes, it lapsed and was registered afresh, quite possibly by somebody else.
5. **Never let the check remove a site by itself.** It tells a parent. A person decides.
6. **We can hide what was visited. We cannot hide that something was not pictured.** Same words for every gap is right. Decoy pictures and made-up gaps are not.
7. **Chrome's History is the biggest leak left on the laptop.** The earlier worry about fixing it looks settled: Chrome's source says an extension installed by policy can gain a permission without being switched off (section 6).

## 2. What docs/ already covers

Not repeated here: the search that comes before the visit, one set of words for gaps, where the Childline button goes, and history sync (`swarm/redteam/7.md`). Exact matching and "the server may add but never remove" (`topics/security-privacy.md` section 8). Starting names (`topics/blocking.md` section 10). The 0.1 list is in `contract/src/private.ts`.

New or changed:

| Earlier note | Now |
|---|---|
| Report Remove is listed as advice for parents | It crosses to an address we would picture. See section 3 |
| "Leave family DNS filtering off until every help site is proven under it" | All 18 sites gave the same answers through Cloudflare's family filter as through its ordinary service today. PROVEN, one check from one place. Still open each by hand before turning it on |
| "Prove first that a policy-installed extension takes the update without being switched off" | Chrome's code treats policy installs as trusted and skips that check. PROVEN in source [12], not yet on a laptop |
| `runtime_blocked_hosts` might stop pictures of help sites | It does, for the page itself. **It does not for a help site inside another page.** Chrome's own comment says so [13]. PROVEN in source |
| Winston's Wish is a separate charity | It is now part of Child Bereavement UK. The old address only points there [6]. PROVEN |

## 3. The gap to close first

**What happens.** CEOP Education tells children the steps: choose an age range, perhaps prove your age with Yoti using a passport, make a Childline account, then go on to the IWF's own website to share the image [1]. DOCUMENTED. `reportremove.iwf.org.uk` is live and answers "Invalid session. Please request a new link" when opened cold [2], which fits a form reached only from Childline. PROVEN that it is live, GUESS that it is the form.

**What Leftajar would do.** `iwf.org.uk` and `yoti.com` are in none of the lists in `private.ts`, in 0.1 or the 0.2 trial. PROVEN. So:

- The form is an ordinary page. Any image shown on it could be photographed, stored for the days kept, and seen by a parent. A passport on the Yoti page likewise. Whether either page shows a preview is not known.
- The parent page would name the site.
- In 0.2, once fun time is gone, it could be shut part way through.

**How likely is it here?** Low at primary age. The service had 1,894 reports in 2025, 66% up, and the biggest group is boys of 14 to 17 [3]. But it takes under-13s, the harm is the worst this system could do, and the fix is free.

**The second, smaller one.** Refuge is on the list, but its live chat is on `nationaldahelpline.org.uk`, which is not [4]. PROVEN. It is a service for adults, but a child may follow the link.

**The third.** CEOP's two sites sent my plain request to a bot check at `validate.perfdrive.com`. PROVEN. A normal browser may never see it. If one does, that page could be pictured (the part of the address naming CEOP is cut off before sending) and, in 0.2, shut. Adding the check's address is harmless: it holds nothing to play with. **Childline's own bot check stays on Childline's address**, so it is safe.

### The patch

In `contract/src/private.ts` (0.1, and the 0.2 trial copy), replace the list. Not run.

```ts
export const helpSites = [
  'beateatingdisorders.org.uk', 'ceop.police.uk', 'ceopeducation.co.uk', 'childbereavementuk.org', 'childline.org.uk',
  'childrenscommissioner.gov.uk', 'coramkidscape.org.uk', 'giveusashout.org', 'hopeagain.org.uk', 'iwf.org.uk', 'kooth.com', 'nacoa.org.uk',
  'nationalbullyinghelpline.co.uk', 'nationaldahelpline.org.uk', 'nspcc.org.uk', 'refuge.org.uk', 'safecall.org.uk', 'samaritans.org',
  'themix.org.uk', 'winstonswish.org', 'youngminds.org.uk',
  // Not help sites, but the way through to one: age proof for Report Remove, and CEOP's bot check.
  'validate.perfdrive.com', 'yoti.com',
] as const;
```

Two follow-ons:

- The help-search pattern in `swarm/redteam/7.md` patch A should also catch `report\s*remove` and `safe\s*call`. The names in `find/src/text.ts` need the same.
- **Tests first:** `mayPicture` is false for `https://reportremove.iwf.org.uk/`, `https://age.yoti.com/` and `https://www.nationaldahelpline.org.uk/`, and true for `https://notiwf.org.uk/`. In 0.2 all three open with fun time gone.

The server re-checks each page as it arrives (`contract/src/api.ts`), so updating the server first protects laptops that have not updated yet.

## 4. Which sites belong

**The test for a new name:** a child would go there for private help, it is run by a charity or public body, and it is still running. Each extra name costs a check for ever, so "might be useful" is not enough.

| Name | Verdict | Why |
|---|---|---|
| `iwf.org.uk`, `yoti.com` | **Add now** | Section 3 |
| `nationaldahelpline.org.uk` | **Add now** | Refuge's chat |
| `safecall.org.uk` | **Add** | Missing People's service for under-25s, launched 28 January 2026 [5]. The old Runaway Helpline address now lands there. PROVEN |
| `winstonswish.org` | Keep for now | A child may hold an old leaflet. Drop it when it stops pointing to Child Bereavement UK |
| `papyrus-uk.org` | **Never add** | The charity went into administration in September 2026 and its helpline has stopped [7]. The address leads to an insolvency firm. PROVEN. Many old pages still give it |
| `kooth.com` | Keep | Usually 10 and up, and only in areas that pay for it [8]. Not much use under 10. "Soluna by Kooth" is now used as a name too, so watch for a new address |
| Wales (`meic.cymru`), Scotland (`childrenfirst.org.uk`), Northern Ireland (`lifelinehelpline.info`) | Leave out | All live today. Childline covers the whole UK. Add one for a home there |
| Helplines for LGBT young people, faith groups, addiction | **A parent decides, once** | A child may need one as they grow. A reviewer found most control apps shut such sites, reported in 2022 [9]. An unlisted one would be pictured, so silence is also a decision |
| NHS and GOV.UK | Leave out | The list takes whole sites only, and neither site is mainly private help |

Childline has a part for under-12s, with games and a "Buddy Zone" [10]. It is on Childline's own address, so it is covered. A parent should look at it, because Childline refuses automated reading. For these ages it may be a better place for our button to land than the front page.

**Tell the child what is not covered.** "Help pages like Childline" could sound like every help page. Suggested line: *"These help pages are never pictured. Other help pages might be."* Then show the names, the same every day for everyone. A list that never changes says nothing about who looked.

## 5. Keeping it current

### How fast does it rot?

Of the 18 names, three have changed hands or address in about two years: Winston's Wish merged in 2026 [6], The Mix joined Mental Health Innovations in 2024 to 2025 [11], and Kidscape moved to a Coram address first registered on 2 December 2025. PROVEN or DOCUMENTED. Papyrus, a famous one that we left off, closed this year.

The danger is real but small. An agency sampled 1,000 addresses of working charities and found 10 showing gambling. For charities struck off in the last four years it was 52 in 1,000, and at least 41 of those had been registered again by somebody else [14]. DOCUMENTED, one agency's study. A lapsed name on our list would be always open, uncounted and unseen: a perfect hiding place.

### Existing lists, and why none will do

| Source | Free? | Verdict |
|---|---|---|
| **Keeping Children Safe in Education, Annex A** [15] | Yes | **Best prompt.** Government guidance, new each September. The 2026 text names Childline, CEOP, IWF and Report Remove. It is a document, not a data file |
| ThroughLine / Find a Helpline [16] | Website yes. The data feed's free trial covers only the US and New Zealand | Good for a yearly look. A feed would let a stranger decide what we never see |
| Brave's list of private sites [17] | Yes | **Dead end.** Seven addresses, none a UK service, last changed June 2023. PROVEN |
| Hub of Hope [18] | To read | Tens of thousands of services. Far too many |
| Another family-control project's helpline list [19] | Plans only | **The opposite of our promise.** It would keep helplines open but alert the parent to each visit |

No product I found says it leaves helplines out of its records. That is absence of evidence from a short search, not proof.

### The monthly check

A script run by the home server, or by hand at each release. It reads the list and a small record beside it, and never sees anything about a child. For each name:

| Check | How | Alarm when |
|---|---|---|
| **Same owner since we looked** | Public registration record (RDAP): `https://rdap.nominet.uk/uk/domain/NAME` for .uk, `https://rdap.org/domain/NAME` for the rest. Read the `registration` date | **The date differs from the one saved.** Look the same day |
| Not lapsing | Same record, `expiration` | More than 7 days in the past. Not before: most renew at the last minute |
| Same destination | Ask for the front page, follow redirects, keep the final host only | The host is not one we saved |
| Still there | Does the name resolve? | No, on three days running |

- **"Refused" is not a fault.** Childline and NSPCC answer 403 to scripts. The final host is still right. Do not try to get round it.
- Go slowly: `rdap.org` refused some of my requests after about 40.
- `ceop.police.uk` has no record of its own. Its owner is the police, so leave it out of the date check.
- `childrenscommissioner.gov.uk` works only with `www.` in front. Use that in any link.
- **The gap this leaves:** a site hacked or sold with its name keeps its date. The page-by-hand look below is for that.
- Do not have the laptop do this. It would put help-site names in the laptop's own network trail.

Dates to save as the starting point, all read today:

| Name | First registered | Name | First registered |
|---|---|---|---|
| beateatingdisorders.org.uk | 2017-03-10 | nationalbullyinghelpline.co.uk | 2005-09-28 |
| ceopeducation.co.uk | 2022-08-15 | nationaldahelpline.org.uk | 2019-10-07 |
| childbereavementuk.org | 2012-08-06 | nspcc.org.uk | 1995-05-10 |
| childline.org.uk | 1996-11-07 | refuge.org.uk | 2000-01-26 |
| childrenscommissioner.gov.uk | 2010-04-26 | safecall.org.uk | 2025-04-30 |
| coramkidscape.org.uk | 2025-12-02 | samaritans.org | 1994-07-05 |
| giveusashout.org | 2018-04-30 | themix.org.uk | 2001-12-04 |
| hopeagain.org.uk | 2014-12-10 | winstonswish.org | 2016-04-15 |
| iwf.org.uk | 1996-12-10 | youngminds.org.uk | 1997-02-17 |
| kooth.com | 2003-06-19 | yoti.com | 2002-03-24 |
| nacoa.org.uk | 2000-05-17 | perfdrive.com | 2014-09-08 |

**How long is the warning?** Today a lapsed .uk name goes dark at about 30 days and can be taken at about 95 [20]. Nominet changes this on **11 May 2027** [21]. Some websites still say 9 February. A lapsed name could then be free after roughly 80 days if its seller renews automatically, and sooner if not (GUESS from the published stages). Monthly is still enough.

### The person's part

| When | Who | What |
|---|---|---|
| At once, on an alarm | A parent | Open the site. If someone else has it, release without it that day |
| Each March and September | A parent, 15 minutes | Open every site on the child's laptop. Is it still for children? Does its chat or form go to a new address? In September, read Annex A for new names |
| Once, before 0.1 | A parent | Section 7, tests 1 and 2 |

**Why not remove automatically?** The two mistakes are unequal. Keeping a dead name a few days too long leaves a small hiding place. Removing a good one photographs a frightened child.

## 6. Not giving a visit away

| Who could notice | What they see | What to do |
|---|---|---|
| Parent page | A run with no picture | One wording (`redteam/7.md` patch B). **It hides the reason, not the gap** |
| Chrome on the laptop | The visit in History, and perhaps offered while typing | Below |
| Google account | History, if it syncs | `redteam/7.md` patch D |
| Home network | The site's name, if anything keeps a log | Do not add name logging at home. If a filter is wanted, turn its log off |
| Our server | Nothing, if the list is right | Keep the re-check on arrival |
| Someone in the room | The page | Nothing we can do. Childline and Refuge have a quick-exit button, but such buttons do not clear history |
| The site itself | An ordinary visitor | Outside our control. Several charity pages load Google's tag service (PROVEN today). A 2023 newspaper investigation found some passing data to Facebook [22] |

### Chrome's History: a way forward for 0.2

`chrome.history.deleteUrl` removes a page from the laptop **and** from the Google account's copy. Chrome's clean-up code for deleted history also clears "reopen closed tab" and tabs' Back lists. Read in source [23][24]. That the first sets off the second is a GUESS until test 6. It fails if `AllowDeletingBrowserHistory` is off, so leave that alone.

- **Do it after the child leaves the site,** not on arrival. Deleting during the visit would take pages out of their Back button.
- Sweep when the last help tab closes, when Chrome starts, and with the minute's work when no help tab is open. Look through recent history, remove what `isHelpSite` or the help-search check matches, and log nothing. An error must not name the page.
- **A conflict to settle:** `redteam/12.md` suggests a policy that forbids the `history` permission, to limit a stolen extension. This needs it. An extension that can already see every page gains little more from past ones, so I would allow it.
- **A parent must agree first.** It removes something they could otherwise see. The child's notice may then say "We also take it out of Chrome's list". Until it is proven, do not say so.
- It will not remove the copy of a **search** that Google itself keeps. GUESS.

### The gap that remains

Same words help only if long gaps are common. If a child's ordinary week has none, 25 minutes with no picture stands out whatever we call it.

**Measure this:** after two ordinary weeks, count runs of five minutes or more with no picture, for each child. Count only; do not list times. **If there are fewer than about three a week, tell a parent** and rely on the promise "we will not ask about gaps". (Three is my judgement, not a standard.)

Rejected:

- **Decoy pictures.** They lie to parents, and one found out ruins trust in all the rest. The old build planned them.
- **Random missing minutes.** They hide a minute, not half an hour, and cost real pictures.
- **Showing the gap as another app.** Untrue, and the first contradiction gives it away.
- **Alerting on long gaps.** It would point straight at the child who needs privacy.
- **A "private time" button.** Pressing it is itself a signal, and it is a gift to anyone hiding a game.

**Is this the right line to hold?** The UN's children's rights committee warns that badly set monitoring can stop a child reaching a helpline, says watching should suit the child's age, and says counselling should not need a parent's consent [25]. Fear of parents finding out is a known reason young people do not seek help. DOCUMENTED, through a search summary of UK studies I did not open.

## 7. Test later

By a parent, or in a test machine. **Never open a real chat or start a real report to test this.**

| # | Test | Pass |
|---|---|---|
| 1 | Parent, on the child's laptop: open each of the listed sites from its front page | Each opens. The sign says no pictures |
| 2 | Parent: on Childline, go to the chat page and the Report Remove page. **Stop before signing in or sending anything.** Note each address on the way | Every address ends in a listed name. Any other is added |
| 3 | VM, stand-ins for `reportremove.iwf.org.uk` and `age.yoti.com`, each on show for 5 minutes. Then search the server's files, log and the extension's storage for "iwf" and "yoti" | No picture, no name, same gap as a new tab |
| 4 | VM, 0.2, fun time gone: open the same two, and a stand-in for the domestic abuse helpline | All open |
| 5 | VM: install by policy without `history`, then update to a version with it | Still on, no prompt. **If not, drop the History idea** |
| 6 | VM, after 5: visit a stand-in, close it. Look at History, the address bar, "reopen closed tab" and another tab's Back list. Repeat with the lid shut mid-visit | Nothing within two minutes. Back works during the visit |
| 7 | The monthly check with a saved date altered by hand, a wrong host, and a 403 | Alarm, alarm, silence |

Not to be measured: how often a child visits. There must be no count, even for testing.

## 8. Cost and order

Everything here costs £0. No account, licence or key is needed.

| When | What |
|---|---|
| **Before 0.1 is used** | Section 3 patch and tests. Tests 1 and 2 |
| With 0.1's first tidy-up | The names on the child's page. The monthly check, about 60 lines |
| 0.2 | History sweep, only if test 5 passes and a parent agrees |
| March 2027 | First look by hand |
| May 2027 | Re-read Nominet's new rules |
| September 2027 | New Annex A |
| **Not worth doing** | A feed, a settings page for the list, cleverer matching, decoys, part-of-a-site rules |

## 9. What I could not settle

- **Childline and NSPCC pages were not read.** Both refuse scripts. Their steps come from CEOP, IWF and search summaries. Test 2 matters because of this.
- Which exact Yoti address is used, and whether the report form shows the image on screen.
- Whether a normal browser ever meets CEOP's bot check.
- The History findings are from Chromium's current main source, not the version on a child's laptop.
- Nominet's public policy page refused me. The change of date comes from its registrar site.

## Links

All opened 22 December 2026 unless marked. "No date" means the page shows none.

1. CEOP Education, reporting nude images, no date: https://www.ceopeducation.co.uk/11_18/lets-talk-about/online-safety/reporting-nude-images/ . Under-13s and optional ID: Report Remove update, March 2023, https://www.familysupportni.gov.uk/Content/uploads/userUploads/Report%20Remove_March23_Update_V1%20(1).pdf
2. IWF form address: https://reportremove.iwf.org.uk/ . IWF's description, no date: https://www.iwf.org.uk/our-technology/report-remove/
3. IWF, figures for 2025: https://www.iwf.org.uk/annual-data-insights-report-2025/child-reporting-services/report-remove
4. Refuge: https://refuge.org.uk/ and https://www.nationaldahelpline.org.uk/Chat-to-us-online , no date
5. Missing People, 28 January 2026: https://www.missingpeople.org.uk/missing-people-and-the-independent-launch-safecall-a-lifeline-for-children-and-young-people-at-risk
6. Winston's Wish: https://winstonswish.org/ . Merger page, updated 13 May 2026: https://www.childbereavementuk.org/merger
7. An NHS trust's notice, 11 September 2026.
8. Kooth questions and answers, no date: https://connect.kooth.com/FAQs
9. Search summary only; the original study would not open. Report of 19 January 2022: https://www.gaytimes.com/life/92-of-lgbtq-and-sex-ed-websites-blocked-by-parental-control-apps/
10. Search summary only: https://www.childline.org.uk/toolbox/buddy-zone-under12service/
11. Mental Health Innovations, no date: https://mentalhealthinnovations.org/
12. Chromium, `is_trusted_location`: https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/chrome_extension_registrar_delegate.cc
13. Chromium, `CanCaptureVisiblePage`: https://github.com/chromium/chromium/blob/main/extensions/common/permissions/permissions_data.cc
14. Civil Society, 25 November 2026: https://www.civilsociety.co.uk/news/some-charities-websites-used-to-promote-gambling-analysis-finds.html
15. Department for Education, 2026: https://assets.publishing.service.gov.uk/media/6ac3c09c11ed58342ad8e4ac/Keeping_children_safe_in_education_2026.pdf
16. https://developer.throughlinecare.com/overview and https://findahelpline.com/countries/gb , no date
17. Brave's list: https://github.com/brave/adblock-lists/blob/master/brave-lists/request-otr.json . The idea, 24 May 2023: https://brave.com/privacy-updates/26-request-off-the-record/ . It says it does not hide a visit from extensions
18. https://hubofhope.co.uk/ , no date
19. https://github.com/handfulofluck-lab/osra/issues/1811 , open drafts
20. Hosting firm's guide, 23 September 2026: https://hostworld.uk/guides/domains/the-expiry-grace-and-redemption-timeline/
21. Nominet registrar site: https://registrars.nominet.uk/registry/dot-uk/preparing-for-standardisation/ . The stages come from a search summary
22. Search summary only: https://londondaily.com/uk-mental-health-charities-handed-sensitive-data-to-facebook-for-targeted-ads
23. Chromium, `DeleteLocalAndRemoteUrl`: https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/api/history/history_api.cc
24. Chromium, back lists and closed tabs: https://github.com/chromium/chromium/blob/main/chrome/browser/browsing_data/navigation_entry_remover.cc
25. UN Committee on the Rights of the Child, General Comment 25, 2021, paragraphs 75 to 78: https://conf.unog.ch/ls-cts/sites/ls-cts/files/2021-06/CRC_C_GC_25_ENG-CHI_BT.html
