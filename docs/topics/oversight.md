# Oversight: what parents should see, and what nobody should

Date: 22 December 2026. Design only. Nothing here has run on a Chromebook or been tried with a child.

Labels: **[read]** I opened the source and read the passage. **[tool-read]** a fetch tool summarised the page for me, so check wording before relying on it. **[source]** read in Chromium's code or policy files. **[calc]** my arithmetic. **[choice]** my judgement. **[assume]** must be proved on a real laptop.

## 1. The answer

1. **Start with a readable record, not pictures.** Sites, page titles, searches and videos, with time spent, grouped by site. That answers "can't see what they do", which Family Link does not.
2. **No periodic screenshots in the first version.** A picture every five minutes would miss most short visits and still take the most private data. The record misses far less.
3. **Second step: "Look now".** One picture, only when a parent taps, and the child is told at the same moment by name. No video, no wall, no silent option.
4. **Third step, only if a real need appears: "closer look".** Pictures every five minutes for up to seven days, for a stated reason, and it switches itself off.
5. **One short summary a day in the app.** A phone message only when there is something to ask about. One weekly talk with each child, looking at the same page.
6. **Keep the detail 14 days and any picture 1 to 7 days, then really delete it,** backups included.
7. **Help sites leave no trace in anything Leftajar builds:** no picture, title, search, count, gap or "private" label. We must be honest that Google, Chrome and the home network may still hold one.
8. **The same list for child and parent,** a permanent sign in the toolbar, and a note each time a parent looks at the screen.

**Three things for a parent to decide** (section 10): worrying searches, whether "Look now" is wanted at all, and who reviews the help list.

## 2. What the evidence supports

Little of it covers young children, and none tests a tool like this one.

| Finding | Who was studied | Use here |
|---|---|---|
| Review of 40 studies: outcomes of parental controls were mixed (good, bad, limiting, none). Little support for controls on their own; parents valued them as part of wider parenting. Some studies reported conflict and lost trust, others better communication [read, E1] | Mixed ages, many of them teenagers | No claim that monitoring makes children safer. The tool is there to start conversations |
| 9 of 12 children accepted parents seeing searches, and 7 of 12 browsing history. One feared being misread for innocent research. As a group they preferred restriction to monitoring [read, E2] | Ages 7 to 12, only 12 children, US, 2018 | Closest to young children. A record is acceptable. Show context, never an accusation. Rules first, watching second |
| 78% of parents use ongoing supervision such as checking history or asking to be shown. 46% supervise in real time, for example nearby. 98% of parents of 8 to 12s do some kind [read, E3] | UK, 2026 report | Checking history is ordinary UK parenting, not an extreme act |
| What parents knew came mainly from what the child told them [tool-read, E4] | Age 14, Sweden | The weekly talk matters more than the log |
| Restrictive monitoring was linked with more problem use, but it was a one-off survey of parents, so it cannot show cause. Family closeness was the strongest link with less [read, E5] | 227 US parents of middle-school children | Do not use this to argue that limits backfire for young children |
| Monitored students said they held back from expressing themselves and from looking for help [tool-read, E6] | US secondary pupils, school software | The reason help sites must be outside the system |
| In a reporter's scrape of app reviews by watched children, about 1 in 10 said it broke trust and about 1 in 7 were grateful. One parent called nearly all alerts rubbish [read, E7] | Self-selected reviews | No keyword or AI alerts |
| A clear sign while monitoring is on, for every age, with explanation the child can follow [read, E8] | UK regulator's code for online services | A good benchmark. I treat it as guidance, not as a duty on a household |

**Fair reading:** open, limited oversight of a young child is normal and not shown to be harmful. Hidden, constant or badly explained oversight is where the reported damage lies. As they grow, reduce it.

### What OSM does, and what to take

Read in the OSM clone (server 0.4.1.3), with findings/osm.md for the parts marked *.

| OSM | Verdict |
|---|---|
| Sends every open tab and a picture every 9 seconds by default, whether or not anyone is watching* | Reject. Record changes; take a picture only when asked |
| Does not check whether the pupil is idle* | Reject. Idle or locked means no picture |
| Tiles up to four visible windows into one picture | Reject. One window, one check. Show other windows as names |
| Marks background tabs that are playing sound | **Keep** |
| The viewer page asks for a fresh picture each second | Reject. A wall suits 30 pupils, not a home |
| "Take a screenshot" emails the picture, with every open tab, to the staff member | Reject. Pictures never travel by email |
| Viewing and taking a screenshot are logged for staff | **Keep, and show the child** |
| Investigations: closer recording of page requests or hidden-page words, with a reason, a start and a forced end of up to 90 days | **Keep the idea.** It is the parent of our "closer look", cut to 7 days and shown to the child |
| The start-up notice to the pupil is off by default | Reject. Always on |
| Expired pictures stay on disk; debug copies are on by default; history is never trimmed* | Reject all three |

## 3. Useful or noise

| Item | Verdict | Why |
|---|---|---|
| Time by site, homework and play apart | **Core** | Answers the daily question |
| Page titles under each site | **Core, folded** | "How to build a drawbridge" means more than an address |
| Searches | **Core** | Few in number, and they show curiosity and worry best |
| Videos watched: title, channel, minutes | **Core** | "YouTube, 50 min" says nothing. The list says everything |
| New sites (not seen in 14 days, not yet sorted by a parent) | **Core, top of the page** | The best few lines to talk about |
| Refused pages | Count, folded list | Tells the parent the rules need fixing. Never an alert for one try |
| Laptop now: site, title, since when | **Core** | A cheap live view with no picture |
| Sound playing in a background tab or second window | Small note | OSM shows this is a real blind spot (findings/osm.md, section 3) |
| One picture on demand | Second step | For games, drawing and chat inside a page, where a title says little |
| Pictures on a timer | Off | Section 5 |
| Live video | No | Not available silently to an extension (findings/platform-apis.md, section 2), and not wanted |
| Page text, typing, messages, document contents | **Never** | Reading a diary, not oversight |
| Every background request and full address | Never stored | OSM's notes put background requests at 84% of rows in one school district (findings/osm.md, section 14) |
| Category guesses, scores, sibling comparison, AI flags | No | False alarms and unfairness. See ai-triage.md |

A gap to say out loud: chat between friends in a shared document or game is not visible in the record. The answer is a conversation, not reading documents.

### How to record it

- **Visits.** Record main page changes, plus in-page changes on sites like YouTube. Join repeat visits within two minutes. Show under a minute as "briefly".
- **Address cleaning, on the laptop, before anything is stored or sent.** Keep site and path. Throw away everything after "?" and "#", except the video ID and the search words on a short list of known search engines. Addresses can carry sign-in tokens and names.
- **Titles.** Mail, sign-in and payment pages store the site name only, because the title can contain an address or a subject line.
- **Homework sites.** One line with total time. Titles sit behind a tap. School platforms hold other children's names and work, so never picture them and never store their titles.
- **Videos.** Take the ID, title and seconds from the tab. Google offers no way to read a user's watch history through its API [read, P1], so it must be recorded as it happens. YouTube's public oEmbed address returned title and channel name for a test video with no key (tried today). That should be steadier than reading YouTube's page layout. Show Shorts as one line: "Shorts: 23 videos, 14 min", with the list behind it. Players embedded in other sites show only the host page in version one. Streaming services may give no useful title [assume].
- **Time** comes from the time ledger in the limits design. Do not build a second clock. Idle means no keyboard or mouse input, so a film looks idle [read, P2].

## 4. What the parent sees

**Now**

~~~
Juniper            BBC Bitesize, "Fractions"        since 16:02
Rowan              Laptop closed                    last seen 15:40
~~~

**Today**

~~~
Homework 45 min.  Play 50 min of 60.

NEW TODAY
  example-games.com   12 min     [Homework] [Play] [Block]

VIDEOS  6                       SEARCHES  4
  How to build a castle ...       roman soldiers shield
  + 5 more                        how long do hamsters live
                                  + 2 more
PLACES
  Scratch 19 min  >     BBC Bitesize 30 min  >
~~~

**Rules for the summary** [choice]
- It is the same page at the end of the day, not a separate email or picture attachment.
- At most three "worth asking about" lines, made by fixed rules a parent can read: a new unsorted site over ten minutes; three or more tries at refused sites; use when the laptop should have been asleep. Word them as questions: "Ask what example-games.com is".
- **One quiet phone message at a set time, only if there is such a line.** It says "3 things to look at" and names no child, site or search on the lock screen.
- Immediate messages are for requests from a child and for supervision having stopped. Those belong to parent-ux.md. Oversight adds none.
- Weekly: a five-minute look together, on the child's own page.

Support for bundling is indirect: adults whose phone notifications came three times a day reported less stress than a control group, while those with none at all were more anxious [read, E9]. That was ordinary phone notifications, not parental alerts.

Sibling designs differ: ai-triage.md suggests daily, parent-ux.md suggests weekly. I propose both, cheaply. Here the daily summary is a page, silent unless it has something to say, and the weekly one is a conversation.

## 5. How often to take a picture

Studies that captured screens every five seconds found people stay on one thing for a median of only 10 to 20 seconds [read, E10]. They were adults and students, not children, but the point holds: a timer samples, it does not record.

The table assumes four hours of use a day in all, about 50 KB a picture, two seconds to glance at each. [calc]

| One picture every | Pictures a day | Minutes to look through | Storage in 7 days | Chance of catching a 20 second visit | A one minute visit |
|---|---|---|---|---|---|
| 5 minutes | 48 | 1.6 | 17 MB | 7% | 20% |
| 1 minute | 240 | 8 | 84 MB | 33% | 100% |
| 9 seconds (OSM default) | 1,600 | 53 | 560 MB | 100% | 100% |
| Record only, no pictures | 0 | a quick skim | tiny | Page listed, if it loaded | Page listed |

Storage is not the limit. Attention and privacy are. Sizes come from four public pages I rendered at 1366 x 768 on a desktop computer: 42 to 60 KB at 800 pixels wide and quality 50, against 154 to 321 KB full size at quality 90. The small one I checked by eye was still readable, but it was mostly a cookie notice, so treat these as rough. At full size, OSM's rate would be about 390 MB a day.

**Settings** [choice]

| Mode | When | Rate | Kept | Child sees |
|---|---|---|---|---|
| Record | Always | On page change | 14 days | Eye sign, own list |
| Look now | Parent taps | One picture. At most one each 30 seconds | 24 hours | Banner at that moment, plus a line on their page |
| Closer look | Parent starts it, with a reason and an end | One each 5 minutes, play and unsorted sites only, never homework | 7 days | Told first, camera sign throughout, end date shown |

The platform report suggests a frame every second or two while a parent watches. It is possible, but I advise against it. A single picture answers "what is this game?" A stream is watching over a shoulder from another room.

**Look now, exactly**
- The parent sees the picture's own time, never "live".
- If the laptop does not answer within one minute the request dies. It must never fire later, when the parent has forgotten.
- Focused window only. Other windows appear as names. This drops OSM's tiling, and avoids the earlier project's fault of checking one window and photographing another (findings/old-extension-pipeline.md).
- Chrome's own pages cannot be captured this way [read, P3], and nothing outside Chrome is seen.
- Chrome allows at most two captures a second [read, P3]. We are nowhere near it.

## 6. Pages that must never be captured

Three lists, kept apart. Being on one does not put a site on another.

| | A. Help | B. Private | C. Always open |
|---|---|---|---|
| Examples | Childline, NSPCC, Samaritans, Shout | Banks, payments, sign-in, passwords, mail, health sites, video calls, school platforms | Belongs to the blocking design. Includes all of A |
| Picture | Never | Never | Normal |
| Record | **Nothing at all** | Site name and time only | Normal |
| Searches | Dropped if they name a service in A | Normal | Normal |
| Shown to parent | Same as a blank tab: "Laptop in use" | Site name | Normal |

Health sites (nhs.uk and similar) sit in B, so a parent sees "nhs.uk" but not the page. If a parent wants health to leave no trace either, move it to A. It is one line.

Video calls are in B because the picture would include other people's children. The Workspace use policy also has a rule about recording calls without consent (findings/platform-enrolment.md), which may apply.

### No trace means every channel
One function on the laptop decides, and every route must pass through it: visit, title, search, video, live status, picture, refused-page list, time total, summary, error log and debug log. Specifically:
- **Do not print "private site".** That label tells on the child. Use "Laptop in use", which also covers a new tab, settings and other unlabelled pages. This matches parent-ux.md.
- **Do not send the reason to the server.** A failed picture always says "Nothing to show", whether the cause is Childline, a locked screen or an error.
- **No unexplained gap.** Do not show a running total that fails to add up. Do not count these minutes as play.
- **The heartbeat carries on as normal,** so a help visit cannot look like tampering.
- **A help visit never triggers a line or a message.** "Used after bedtime" must ignore it, or a child who looks for help at night is given away.
- **A search for a help service disappears completely.** Treat that results page as list A: no words, no title, and no "Google" visit left behind with nothing under it.
- **No decoy entries.** The old design offered them as an option. Lying to parents is the wrong fix.

### Taking a picture safely
1. Is the laptop unlocked and the child active, or sound playing? If not, stop.
2. Read the focused window's front tab. Is its site on A or B? Stop.
3. Is any frame inside the page on A or B, such as a card payment box? Stop.
4. Does any frame show a password, card or one-time-code box? Stop. If a frame cannot be checked, stop.
5. Take the picture.
6. Read the tab again. If tab, address or window has changed, throw the picture away.
7. Shrink it. Send it. Keep no copy.

**A second lock, from Chrome itself.** The extension policy setting "runtime_blocked_hosts" makes Chrome refuse to capture a listed site, whatever our code does. I read this in Chromium's code [source, P4]. The same comment warns that it does not cover a listed site embedded in another page, so steps 3 and 4 still matter. It does not hide the tab's address or title from an extension with the "tabs" permission [source, P9], so the record and live line still need our own check.

**Use it for list A only, and only after a device test.** It has a side effect that matters. Chrome also ignores our blocking rules for anything *started from* a listed site [source, P8]. A link clicked on that site would open even if we normally block where it goes. On a help site that is a small hole: our tab watcher can close the page a moment later, and Google's own site-blocking policy should still apply [assume]. On mail or a school platform it would be a wide one, so **never put list B in it.** List B relies on our own checks. The blocking design needs to know this.

**Do not turn on the "DisableScreenshots" policy.** It also blocks extension capture [source, P5], so "Look now" would fail.

### What we cannot promise
Childline's own guide warns that monitoring software may let someone see the pages a child views and what they type there [tool-read, H1]. Ours will not. These still might leave a trace:
- **Chrome's history on the laptop.** Our extension should be able to remove help pages from it, but only if deleting history is left allowed. Chrome refuses the call otherwise [source, P6]. So leave that policy alone. Our record is separate and does not depend on it.
- **Google account activity,** including searches. A parent who administers the account may be able to reach it. Not checked.
- **Any logs kept by a home router, DNS filter or proxy.** Turn these off or exclude the help list, or say so to the children.

So the children are told "we do not keep it", never "nobody can ever know", and are always given the phone number. GOV.UK says the call is free and does not show on most phone bills (child-ux.md, S6).

### The help list needs an owner
Help sites change. Today **papyrus-uk.org forwards to an insolvency firm**, whose page says the charity closed and its helpline has stopped, with administrators appointed on 7 September 2026 [tool-read, H2]. Runaway Helpline's address now forwards to a different name. Older lists will still suggest Papyrus.

Starting list, each reached at its own address today: childline.org.uk, nspcc.org.uk, samaritans.org, giveusashout.org, youngminds.org.uk, kooth.com, themix.org.uk, winstonswish.org, childbereavementuk.org, refuge.org.uk, nacoa.org.uk. I did not check each one's services or age range. CEOP returned a robot check, so confirm it by hand.

Match the exact site and its subdomains, never "contains". A monthly check should warn a parent if a listed address forwards somewhere new. No link shorteners on any list. The children can see the list.

## 7. How the child is told

Wording and layout belong to child-ux.md. Oversight requires the following.

| When | What happens |
|---|---|
| Before the laptop changes over | A parent sits with each child and opens their real page. A child who cannot read it easily hears it read aloud |
| Always | The eye sign stays in the toolbar. Policy can force the button to stay pinned [source, P7] |
| A picture is taken | A banner at that moment: "Mum looked at your screen just now". The same picture is on their page for 24 hours |
| A picture was asked for on a private page | The banner says "Mum asked to look. She can not see this page". Their saved list just says "Mum looked", so it gives nothing away later |
| Closer look | Told first, in person, with the reason and the end date. Camera sign until it ends |
| Any change to what is recorded | Sign and page change before recording does. No page, no recording |
| Each birthday | Review and loosen |

**A script for the talk** [choice]

> "This laptop writes down where you go, the words you search and the videos you watch. We can see it, and so can you. It does not keep what you type in your work or your messages. We look so we can help. If something odd or scary comes up, you are not in trouble, come and tell us. The heart button is for talking to someone else. We do not keep that."

For a younger child: "The laptop has an eye. It tells us where you went. You can always tell us if something is yucky."

**Promises parents make back:** we will not look secretly; we will ask before we get cross; we will not read it out to other children; we will switch closer looks off when we said we would.

## 8. Keeping, deleting and protecting it

All periods are [choice].

| Data | Kept | Why |
|---|---|---|
| Visits, titles, searches, videos, refused pages | 14 days | This week and last week, and enough to sort the first homework list together |
| Minutes per day, homework and play only | 90 days | About a school term. No site names |
| Look now picture | 24 hours | Long enough for the other parent and the child to see it |
| Closer look pictures | 7 days | One weekend to talk about it |
| Who looked, and when | 14 days | Fair to the child |
| Waiting on the laptop while offline | Up to 14 days, then oldest dropped first | Entries keep the time they happened |
| Help sites | Nothing | |

- **Delete means the file is gone.** OSM marks things expired but leaves them on disk (findings/osm.md, section 11). Run a job each hour and at start-up that removes the files and rows, and show "oldest item held" on the settings page.
- **Backups count.** Keep pictures out of backups entirely. If backups of the record live another 14 days, the true limit is 28 days, and the children should be told that figure.
- **No email, no lock screen, no home automation system** for titles, searches or pictures. No sending to an outside AI service.
- **No debug copies.** OSM writes whole check-ins to disk by default.
- **Access.** Two parent sign-ins with a second factor. Each laptop has its own key and can only add records. Each child reads only their own. The old build's rules let any signed-in user read any child's pictures (findings/old-extension-pipeline.md).
- **"Delete this now"** for parents, on any picture or line.

**One legal hazard.** Making or holding an indecent image of anyone under 18 is an offence in England and Wales [read, L1]. A timed camera could make such a copy without anybody meaning to. That is another reason for no timer and for strong adult-site blocking. If it happens, do not forward or copy it. Get advice from the police or the NSPCC. This is not legal advice.

## 9. Build order and proof

Each step waits until the children have used the last one for a week.

**Step 1. The record.** Visits, searches, videos, "now" line, Today page, child's page, eye sign, help rule, deletion job. No pictures and no picture code.

**Step 2. Look now.** Only if in two weeks a parent writes down at least one real question the record could not answer.

**Step 3. Closer look.** Only if a specific worry appears that steps 1 and 2 did not settle. It may never be built.

| Test on a real laptop | Step | Pass |
|---|---|---|
| Visit each help site, search its name and check the results page, open it in a second window, open it offline, then search server, logs, backups and parent page | 1 | No trace of any kind |
| Compare the parent's page during a help visit with a new tab | 1 | Cannot tell them apart |
| Watch a 20 minute video without touching the keyboard | 1 | Listed with about 20 minutes |
| Ten videos in a row on YouTube without a full page load | 1 | Ten titles, right order |
| Wi-Fi off for a day | 1 | Record arrives later with true times |
| Set the clock past the limit | 1 | Files gone from disk, not hidden |
| Ask each child to explain what the eye means | 1 | They can |
| Move from an ordinary page to a help page while a picture is being taken, 50 times | 2 | No help page saved |
| A page with a password box, and one with a card box in a frame | 2 | No picture |
| Look now with the lid shut, then open it two minutes later | 2 | No picture taken |

**Is it working?** After a month: did either parent open it most days, and did it start at least one good conversation a week? If a section is never opened, remove it.

### What other parts must provide
- **Limits:** the time ledger, and whether each minute was homework, play or neither.
- **Blocking:** refused-page events, and list C.
- **Platform:** a managed account with the extension forced on. Incognito, guest and Android apps off. Without these the record has holes, and a missing record proves nothing.
- **Oversight gives:** the shared "may this be recorded?" function, for every part to call.

## 10. Decisions for a parent

1. **Worrying searches.** If a child searches something like "how to hurt myself" or "someone is hurting me", should parents see it?
   *Recommended:* yes, it appears like any other search, with no alarm, because for young children parents are the main help. The children are told their searches are seen, and that the heart button is the private way. The cost is real: a child worried about someone at home would be exposed. Hiding a wider set of phrases protects that child but may keep a loving parent in the dark, and software cannot tell the two apart reliably. The old build withheld such signs from parents. That was a blanket default, so do not inherit it without thought.
2. **Is "Look now" wanted at all?** *Recommended:* leave it out until the record has been used for two weeks.
3. **Who owns the help list?** *Recommended:* one named parent, checked each term.

## 11. Not proved

- Nothing was run on a Chromebook, and no Google Admin account was available.
- That Chrome's site block (runtime_blocked_hosts) behaves on a real device as its code reads, can be set on the account type chosen, and leaves only the small hole described in section 6.
- That our extension can remove help pages from Chrome's history, and whether Google keeps its own copy.
- Whether every video in a YouTube session is caught, and what streaming services put in the title.
- Whether full-screen games hide the "looked" banner. If they do, take no picture unless the banner can be shown.
- Real picture sizes and battery cost on a real laptop.
- Whether the children accept it. Ask them.
- Two studies often quoted here, on privacy invasion in families (Hawk and others) and on children aged 5 to 11 (Kumar and others), could not be opened, so they are not used as evidence.

## Sources

All opened 22 December 2026.

**Evidence**
- E1. Stoilova, Bulger and Livingstone, 2023, review of 40 studies: https://researchonline.lse.ac.uk/id/eprint/120219/
- E2. McNally and others, CHI 2018: https://www.eecis.udel.edu/~mlm/docs/2018-McNally-CHI-ParentalMobileMonitoring-Paper.pdf
- E3. Ofcom, Children and Parents: Media Use and Attitudes 2025-6, "Parental supervision": https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/children/2026-children-and-parents-report/children-and-parents-media-use-and-attitudes-report-2025-6.pdf?v=418231
- E4. Stattin and Kerr, 2000, abstract: https://eric.ed.gov/?id=EJ620380
- E5. Survey of parents of early adolescents: https://pmc.ncbi.nlm.nih.gov/articles/PMC12227363/
- E6. Center for Democracy and Technology, Hidden Harms, summary page only: https://cdt.org/insights/report-hidden-harms-the-misleading-promise-of-monitoring-students-online/
- E7. MIT Technology Review, 19 August 2026: https://www.technologyreview.com/2026/08/19/1141623/child-monitoring-apps-need-reboot/
- E8. ICO children's code, standard 11: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/
- E9. Fitz and others, 2019, abstract: https://scholars.duke.edu/publication/1402953
- E10. Reeves and others, Screenomics (reports earlier studies at 10 to 20 seconds, and 20 seconds for 30 student laptops): https://jenpan.com/jen_pan/screenomics.pdf

**Family Link.** Google's page on adding supervision to an existing account lists past searches, Chrome history and YouTube history among things a parent cannot check: https://support.google.com/families/answer/9055704?hl=en [read]. For the product as a whole, see findings/family-link-baseline.md, section 3.1.

**Platform**
- P1. YouTube Data API revision history: https://developers.google.com/youtube/data/revision_history
- P2. chrome.idle: https://developer.chrome.com/docs/extensions/reference/api/idle
- P3. chrome.tabs, captureVisibleTab: https://developer.chrome.com/docs/extensions/reference/api/tabs
- P4. Function CanCaptureVisiblePage: https://raw.githubusercontent.com/chromium/chromium/main/extensions/common/permissions/permissions_data.cc , called from https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/api/tabs/tabs_api.cc
- P8. CanExtensionAccessURLInternal, same text at version 158.0.8127.138: https://raw.githubusercontent.com/chromium/chromium/main/extensions/browser/api/web_request/web_request_permissions.cc , used for blocking rules in https://raw.githubusercontent.com/chromium/chromium/main/extensions/browser/api/declarative_net_request/ruleset_manager.cc
- P9. GetScrubTabBehaviorImpl: https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/extension_tab_util.cc
- P5. DisableScreenshots policy: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/DisableScreenshots.yaml
- P6. History API, VerifyDeleteAllowed: https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/api/history/history_api.cc
- P7. toolbar_pin in ExtensionSettings: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionSettings.yaml

**Help and law**
- H1. Childline, Cover your tracks: https://www.childline.org.uk/info-advice/bullying-abuse-safety/online-mobile-safety/cover-tracks/
- H2. Papyrus in administration: https://opusllp.com/restructuring-insolvency/case-papyrus-in-administration/
- L1. GOV.UK, sharing nudes and semi-nudes: https://www.gov.uk/government/publications/sharing-nudes-and-semi-nudes-advice-for-education-settings-working-with-children-and-young-people/sharing-nudes-and-semi-nudes-advice-for-education-settings-working-with-children-and-young-people

**OSM.** Ideas and measured behaviour only, taken from findings/osm.md and my own reading of the clone. No code or wording is reused.
