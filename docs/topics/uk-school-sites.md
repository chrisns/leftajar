# UK primary school sites: starter catalogue

Date: 2026-12-22. Data file: `uk-school-sites.json` (53 entries, one of them retired). The tables below are generated from that file, so the two agree.

## Summary

- **24 of 53 entries rest on a vendor allowlist page we read.** The other live entries rest on what their public front pages load, which is weaker.
- **Nothing was tested signed in or on a Chromebook.** Treat every entry as a first guess to be confirmed with a child's real login.
- **One entry is retired.** EducationCity's owner closed it on 1 August 2025 ([Edmentum](https://www.edmentum.com/intl/products/educationcity/)).
- **Only addresses that open as tabs or frames need allowing in Chrome's URL policy.** Background files do not. That cuts the whole catalogue to 140 filters, against a limit of 1,000.
- **Bitesize cannot be separated from other BBC games by address alone.** Its games sit at `www.bbc.co.uk/games/embed`, outside `/bitesize`, and other BBC games use the same path.
- **Start with the sites the school really sets.** Adding all 53 would open many games sites for no reason.

## Decisions built into the file

1. **A shared host never counts as homework.** `*.googleapis.com`, `*.gstatic.com`, `cloudfront.net`, `youtube.com` and similar serve half the web. They are marked `shared_infrastructure`, and a check rejects the file if one is given the `page` role.
2. **Only the tab's own address sets the time category.** Login pages, frames and files inherit it.
3. **Set homework is never deducted, even when it is a game.** Homework sites built round games count as homework, with a `playful` flag so parents can see the minutes separately.
4. **Free-choice learning games count as "learning play".** That is free up to a daily allowance the parent sets, then leisure. Topmarks, Prodigy, Mathsframe and the Scratch editor start here. The parent can switch any site per child.
5. **Whole-domain rules for single-product domains, path rules for shared ones.** `sparx-learning.com` is allowed whole. `www.bbc.co.uk` is not.
6. **This has one more category than the homework model draft.** `homework-model.md` uses homework and fun. "Leisure" here means fun. If the build keeps two categories, treat "learning play" as fun. The Scratch editor is the exception: that draft calls it homework, this file starts it as learning play, and the parent should settle it.
7. **Childline and similar are not in this file.** They belong on a separate always-allowed, never-logged list, so a catalogue mistake cannot expose them.

## How the lists should be used

| Layer | Which roles it needs | Why |
|---|---|---|
| Chrome URL policy (managed accounts or devices) | `page`, `signin`, `frame` | It checks navigations. Google says a blocked address can still be loaded in the background by a page ([policy text](https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml)) |
| Our extension | `page` for time, `frame` to stop frames being opened as tabs | The policy check applies the same test to every navigation and has no frame exception that we could see ([source](https://chromium.googlesource.com/chromium/src/+/main/components/policy/content/policy_blocklist_navigation_throttle.cc)) |
| DNS filter at home, if any | everything except `adult_only` and `telemetry` | It sees every request, and stops working when the laptop leaves the house |

Three traps follow:

- **Frame hosts leak.** Allowing `youtube-nocookie.com` so a lesson video plays also lets a child open that player directly. The extension has to close it when it is the tab's own address. This is our reading of the source, not a test.
- **In-page address changes are invisible to the policy.** Google says it does not stop a page changing the shown address with the History API. The extension must watch for those changes, which matters for Scratch.
- **Path rules are prefixes.** The filter format has no path wildcard ([format](https://support.google.com/chrome/a/answer/9942583?hl=en)), so `/projects/<number>/editor` can only be recognised by the extension.

## The sites

In alphabetical order.

| Site | Vendor list | Open as tab | Starts as | Leisure blur |
|---|---|---|---|---|
| Accelerated Reader (Renaissance) | exists, not readable | `*.renaissance-go.com`, `*.renaissance.com`, `*.renlearn.co.uk` | homework | none (our estimate) |
| ActiveLearn Primary / Bug Club | none found | `www.activelearnprimary.co.uk` | homework | low (our estimate) |
| Atom Learning | none found | `app.atomlearning.com` | homework | none (our estimate) |
| BBC Bitesize | none found | `www.bbc.co.uk/bitesize`, `www.bbc.co.uk/games/embed`, `www.bbc.co.uk/games/interactive` | homework | high |
| BoomReader (reading record) | none found | `www.boomreader.co.uk` | homework | none (our estimate) |
| Britannica School UK | none found | `school.eb.co.uk` | homework | none (our estimate) |
| Busy Things | none found | `www.busythings.co.uk` | learning play | medium (our estimate) |
| CENTURY Tech | [read](https://support.century.tech/support/solutions/articles/44001847407-technical-requirements), 2025-09-16 | `app.century.tech` | homework | none (our estimate) |
| Charanga YUMU (music) | none found | `*.charanga.com` | homework | low (our estimate) |
| ClassDojo | [read](https://classdojo.zendesk.com/hc/en-us/articles/360048672091-Domains-to-Whitelist), undated | `*.classdojo.com` | homework | high (our estimate) |
| Code.org / Hour of Code | [read](https://code.org/en-US/about/it-requirements), undated | `www.code.org`, `*.code.org` | learning play | medium (our estimate) |
| Discovery Education (Espresso) | none found | `app.discoveryeducation.com`, `www.discoveryeducation.com` | homework | low (our estimate) |
| DoodleMaths, Tables, English, Spell | [read](https://help.doodlelearning.com/en/articles/3482362-white-listing), 2024-03-06 | `students.doodlelearning.com`, `students.doodlemaths.com`, `*.doodlemaths.com`, `www.doodlelearning.com` | homework | low |
| EducationCity | retired | none | none | none |
| Emile | none found | `*.emile-education.com` | learning play | medium (our estimate) |
| Epic (books) | [read](https://support.getepic.com/hc/en-us/articles/35337712541709-Is-my-Firewall-blocking-access-to-the-platform-or-communications-with-Epic), undated | `*.getepic.com` | homework | low (our estimate) |
| Google Classroom, Docs, Slides, Sheets, Drive | [read](https://knowledge.workspace.google.com/admin/drive/drive-and-sites-firewall-and-proxy-settings?hl=en), 2026-12-17 | `classroom.google.com`, `*.docs.google.com`, `*.drive.google.com`, `sheets.google.com`, `slides.google.com` | homework | medium (our estimate) |
| IXL UK | none found | `uk.ixl.com` | homework | none (our estimate) |
| Kahoot! | [read](https://support.kahoot.com/hc/en-us/articles/115003198708-How-to-avoid-connectivity-issues), early December 2026 | `*.kahoot.it`, `play.kahoot.it` | homework | medium (our estimate) |
| Khan Academy | [read](https://support.khanacademy.org/hc/en-us/articles/203580580-Which-sites-domains-do-I-need-to-allow-so-my-students-can-access-all-of-Khan-Academy), undated | `*.khanacademy.org` | homework | none (our estimate) |
| Letter-join | none found | `www.letterjoin.co.uk` | homework | none (our estimate) |
| Lexia Core5 Reading | [read](https://www.lexialearningresources.com/tech/Trusted_Sites.pdf), 2023-06-27 (file metadata) | `www.lexiacore5.com`, `*.mylexia.com` | homework | none (our estimate) |
| Mathletics | [read](https://support.3plearning.com/?p=3889), undated | `*.mathletics.com`, `*.3plearning.com` | homework | medium |
| Mathsframe | none found | `*.mathsframe.co.uk` | learning play | high |
| Matific | [read](https://help.matific.com/en-us/articles/15486131-configure-network-access-for-matific), 2026-09-11 | `*.matific.com`, `*.matific.eu`, `*.matific.ca` | homework | low (our estimate) |
| micro:bit and MakeCode | [read](https://support.microbit.org/support/solutions/articles/19000030385-firewall-requirements-for-micro-bit-editors), 2024-11-18 | `*.microbit.org`, `*.makecode.com` | learning play | low (our estimate) |
| Microsoft 365 and Teams for Education | [read](https://learn.microsoft.com/en-us/microsoft-365/networking/urls-and-ip-address-ranges?view=o365-worldwide), 2026-10-30 | `*.cloud.microsoft`, `*.teams.microsoft.com`, `*.online.office.com`, `office.live.com`, `*.sharepoint.com`, `*.onenote.com` | homework | medium (our estimate) |
| MyLogin (school single sign-on) | none found | none | homework | none (our estimate) |
| MyMaths | none found | `app.mymaths.co.uk`, `www.mymaths.co.uk` | homework | low (our estimate) |
| National Geographic Kids UK | none found | `www.natgeokids.com/uk` | learning play | medium (our estimate) |
| Nessy | none found | `*.nessy.com` | homework | low (our estimate) |
| NumBots | none found | `play.numbots.com` | homework | medium |
| Oak National Academy | [read](https://support.thenational.academy/how-do-i-add-oaks-website-to-our-network-allow-list), 2025-11-11 | `*.thenational.academy`, `*.video.thenational.academy` | homework | none |
| Oxford Owl | [read](https://support.oxfordowl.co.uk/technical-support/school-internet-filtering/), 2023-06-15 | `*.oxfordowl.co.uk` | homework | none (our estimate) |
| Oxford Reading Buddy | [read](https://support.oxfordreadingbuddy.com/technical-support/school-internet-filtering/), 2022-04-30 | `*.oxfordreadingbuddy.com`, `cdn-prod.oxfordreadingbuddy.com` | homework | none (our estimate) |
| PhonicsPlay | none found | `www.phonicsplay.co.uk` | learning play | medium (our estimate) |
| Prodigy Math and English | [read](https://prodigygame.zendesk.com/hc/en-us/articles/213706123-Website-Or-Website-Page-Doesn-t-Load), undated | `*.prodigygame.com` | learning play | high |
| Purple Mash (2Simple) | [read](https://help.2simple.com/troubleshooting/whitelisting), about September 2026 | `*.purplemash.com`, `static.purplemash.com`, `library.purplemash.com` | homework | medium |
| Quizlet | [read](https://help.quizlet.com/hc/en-us/articles/360030508772-Quizlet-is-blocked-or-not-loading), undated | `*.quizlet.com`, `*.quizlet.live` | homework | low (our estimate) |
| Reading Eggs, Fast Phonics, Mathseeds | [read](https://support.3plearning.com/?p=3975), undated | `*.readingeggs.co.uk`, `*.readingeggs.com`, `*.readingeggspress.com`, `*.readingeggsjunior.com`, `*.fastphonics.com`, `*.mathseeds.com`, `*.mathseedsprime.com`, `*.3plearning.com` | homework | medium (our estimate) |
| Scratch | [read](https://mitscratch.freshdesk.com/en/support/solutions/articles/4000156775-what-domains-do-i-need-to-allow-to-access-scratch-), 2025-05-12 | `*.scratch.mit.edu` | learning play | high |
| Seesaw | exists, not readable | `*.seesaw.me` | homework | low |
| SPAG.com | none found | `www.spag.com` | homework | none (our estimate) |
| Sparx Maths, Reader, Science | [read](https://check.sparx-learning.com/), undated | `*.sparx-learning.com`, `www.sparxmaths.uk` | homework | low |
| Spelling Shed / EdShed | [read](https://support.edshed.com/portal/en/kb/articles/which-domains-do-i-need-to-whitelist-in-my-firewall-so-that-i-can-access-edshed), undated | `*.edshed.com`, `www.spellingshed.com`, `www.mathshed.com`, `www.literacyshedplus.com`, `www.quizshed.com`, `www.phonicsshed.com` | homework | medium |
| Sumdog | none found | `play.sumdog.com`, `www.sumdog.com`, `students.sumdog.com`, `learn.sumdog.com` | homework | medium |
| Tapestry journal | none found | `*.tapestryjournal.com` | homework | low |
| Teach Your Monster | [read](https://help.teachyourmonster.org/en/articles/5756661-allowlisting-teach-your-monster), 2025-12-10 | `*.teachyourmonster.org`, `*.teachyourmonstertoread.com` | learning play | medium |
| Times Tables Rock Stars | none found | `play.ttrockstars.com`, `nest.ttrockstars.com`, `*.ttrockstars.com` | homework | medium |
| Timestables.co.uk | none found | `www.timestables.co.uk` | learning play | high |
| Topmarks (Hit the Button) | none found | `www.topmarks.co.uk` | learning play | high |
| Twinkl Go | none found | `www.twinkl.co.uk/go` | homework | low (our estimate) |
| White Rose Education (Infinity) | none found | `infinity.whiteroseeducation.com`, `*.whiteroseeducation.com` | homework | low (our estimate) |

"Read" means the page was opened. Some were read as raw text and some through a reader tool that summarises the page; the JSON says which for each.

Full host lists, with the evidence for each and the open questions, are in the JSON.

The Google sign-in group is `accounts.google.com`, `accounts.google.co.uk` and `accounts.youtube.com`. The Microsoft group is `login.microsoftonline.com` and `login.microsoft.com`. We gave Seesaw and Sparx both groups; Sparx has a help article titled "Logging in with a Google/Microsoft account", and Seesaw's code names both.

## What checking the vendor lists turned up

- **Spelling Shed's list is incomplete.** Its player loads five hosts the list omits: `cdn.jsdelivr.net`, `cdnjs.cloudflare.com`, `fonts.googleapis.com`, `oss.maxcdn.com`, `use.fontawesome.com`. It also loads an Amazon bot-check host. This only matters if background requests are filtered.
- **Purple Mash's list omits `www`.** The bare address redirects to `www.purplemash.com`, so a filter doing exact matching would block the login page.
- **Google Classroom's web address is on neither Google list we read.** Only `classroom.googleapis.com` is. We added `classroom.google.com` from observation.
- **Sparx depends on `challenges.cloudflare.com`.** Every Sparx app page we tried showed a bot check first, and the vendor lists that host for all users.
- **Some vendors ask for far too much.** Prodigy lists `cloudfront.net` and `s3.amazon.com`, and Khan Academy lists `youtube.com`. The file records them but does not open them as tabs.
- **Old addresses rot.** `web.seesaw.me` now goes to the marketing site, `sparxhomework.uk` did not answer, and `mybookblog.com` (an address we tried from memory, not from a source) redirects to a domain sales page. Entries need a re-check date.
- **Some vendor pages are old.** Oxford Reading Buddy's was last reviewed in April 2022 and Oxford Owl's in June 2023.

## Where learning blurs into leisure

| Site | Games | Chat or sharing | Adverts or buying | Source |
|---|---|---|---|---|
| BBC Bitesize | Many games, plus a Primary Games hub. Bitesize pages also link to CBBC (seen). | No social features. | No adverts. | [1](https://www.internetmatters.org/advice/apps-and-platforms/skills-building/bbc-bitesize/) [2](https://www.bbc.co.uk/bitesize/primary-games) |
| ClassDojo | The vendor list has separate multiplayer hosts (*.multiplayer.classdojo.com). The name suggests a shared play space; not verified. An optional block for it is included (untested). | Not verified. | Not verified. | [1](https://classdojo.zendesk.com/hc/en-us/articles/360048672091-Domains-to-Whitelist) |
| DoodleMaths, Tables, English, Spell | Games and rewards mentioned. | Not mentioned. | Not mentioned. | [1](https://doodlelearning.com/) |
| Google Classroom, Docs, Slides, Sheets, Drive | None in the products themselves. sites.google.com can carry other people's games (our judgement, not sourced). | Shared documents and comments can act as chat (our judgement). Classroom stream settings not verified. | Not checked. | None; our judgement |
| Mathletics | Live Mathletics is a 60 second race against children worldwide; Multiverse multiplayer game; points and rewards. | Chat not mentioned either way. | Not mentioned. | [1](https://www.mathletics.com/uk/for-home/) |
| Mathsframe | Self-described maths games site. | Not verified. | Not verified. | [1](https://mathsframe.co.uk/) |
| NumBots | Story and challenge games, coins, characters, optional family leaderboard. | No chat functions. | No ads or in-game purchases. | [1](https://numbots.com/families/) |
| Prodigy Math and English | A role-playing game with multiplayer worlds. Offline mode disables social elements. | Only pre-written phrases can be sent. | Not verified; payment host is on the vendor list. | [1](https://prodigygame.zendesk.com/hc/en-us/articles/115002079923-Safety-Privacy-Prodigy-Math-In-Game-Chat) |
| Purple Mash (2Simple) | Maths games including live collaborative racing (2Race), and game-making tools. | 2Email is closed to the school and off by default; 2Blog posts and comments can go through teacher approval; work can be shared by public link or QR code. | Not stated. | [1](https://static.purplemash.com/mashcontent/applications/teachers/pm_online_safety//Purple%20Mash%20and%20online%20Safety.pdf) [2](https://www.2simple.com/blog/celebrate-maths/) |
| Scratch | Unlimited games made by other users. | Public forum and comments, moderated and filtered. No parental controls; the source does not mention approval before posting. | Not checked. | [1](https://www.internetmatters.org/advice/apps-and-platforms/skills-building/scratch/) |
| Seesaw | None described. | Pupils can view, like and comment on classmates' work if the teacher allows it. Student comments need teacher approval by default (search excerpt). Some class content can be published to a public class page. | Policy says no use of child data for targeted advertising. | [1](https://seesaw.com/privacy-policy/childrens-privacy-policy/) |
| Sparx Maths, Reader, Science | The checker tests a "games" path, so some games exist; not explored. | Not checked. | Not checked. | [1](https://check.sparx-learning.com/) |
| Spelling Shed / EdShed | Games earn honeypots to change avatars; leagues and leaderboards. | Vendor: no messaging function anywhere on the platform. | Vendor: no advertisements, no in-app purchases. | [1](https://blog.edshed.com/8-ways-edshed-keeps-you-and-your-pupils-safe-online/) |
| Sumdog | 39 games, coins, class contests. | Not verified. | Not verified. | [1](https://learn.sumdog.com/en-gb/) |
| Tapestry journal | None mentioned. | Children can comment on published observations and create entries. Approval not stated. | Not verified. | [1](https://support.tapestry.info/child-login/) |
| Teach Your Monster | Whole product is games. | Not verified. | Not verified. | [1](https://help.teachyourmonster.org/en/articles/5756661-allowlisting-teach-your-monster) |
| Times Tables Rock Stars | Whole product is a game: eight modes including multiplayer, coins, avatar shop, leaderboards. Festival mode is against players worldwide, username visible. | Vendor: no chat functions. | Vendor: no adverts, no in-game purchases. | [1](https://ttrockstars.com/families/) [2](https://ttrockstars.com/4-tips-for-staying-safe-on-times-tables-rock-stars/) [3](https://www.internetmatters.org/advice/apps-and-platforms/skills-building/times-tables-rock-stars/) |
| Timestables.co.uk | Times tables games. | Not verified. | Google advertising script seen loading. | [1](https://www.timestables.co.uk/) |
| Topmarks (Hit the Button) | Free games site. | Not verified. | Google AdSense on the website; none in the apps. | [1](https://topmarks.co.uk/PrivacyPolicy) |

The safety claims are mostly the vendors' own.

Two need specific handling:

- **Bitesize.** Observed game addresses include `/games/embed/bitesize-...` but also `/games/embed/karate-cats-2` and `/games/embed/horrible-science-stinky-space`. A name test therefore fails. The hub at `/bitesize/primary-games` starts as leisure, in line with the homework model draft. Otherwise the rule is: a BBC game takes the category of the page that opened it, and is leisure if that is unknown.
- **Scratch.** The editor is mostly for making, though the homework model draft notes that "See inside" opens anyone's project there, so play can hide in it. Project pages, Explore, Studios, user pages and the forum are play or social. The file includes optional blocks for the social and browsing sections. They leave the editor and individual project pages reachable, so a child with a link can still play a project.

## The one-account problem

If the school uses Google Classroom, the child probably has a school-issued Google account as well as the family one. Homework would then live in the school account's Drive whatever we build. The design needs that school account to be usable inside the child's single Chromebook session, as a second sign-in limited to the school's domain. Whether that works on the account type you choose is not settled here and should be tested first.

## Proving it on a real laptop

1. Ask the school, or look at the book bag, for the sites actually set. Enable only those.
2. For each one, with the child's login: sign in, open one task, play one video or sound, upload or save one thing, sign out.
3. Let the extension record any blocked address during that run, on that site only, and offer it to the parent as "This site also tried to reach another address". The parent decides. Never add hosts automatically.
4. Set `enabled` and `proven_on` for that site in the JSON. Re-check each term. Rules are stored most specific first, and the first match wins.

## What was checked

- The JSON passed host-name, duplicate and "no shared host as a tab" checks.
- 25 sample addresses gave the expected allow or block result in a small model of Chrome's filter order, and nine gave the expected time category. One mistake was caught this way: an exact-host allow for `scratch.mit.edu` overrode the block on its forum. The model is ours, so it is not proof of Chrome's behaviour.

## Not verified

- No signed-in session, video playback, upload or Chromebook test on any site.
- Seesaw's own firewall article could not be opened. Its `*.seesaw.me` advice comes from a search excerpt.
- Renaissance (Accelerated Reader) has a UK allowlist page that would not render. Its three domains come from a search excerpt.
- Sites that answered our plain fetch with a refusal or bot check were not observed: Sparx, www.edshed.com, Topmarks, the Reading Eggs app and one Sumdog address. We left those app pages there. Method, plainly: the first fetches of help pages sent a ChromeOS browser name, later ones a plain survey name; and BBC pages were read by plain fetch. Several vendor help pages, including the Sparx checker, refused a plain fetch but opened normally in the reader tool, so those lists were read as that tool's summary.
- The start addresses for Matific, Epic, Quizlet, Khan Academy and ClassDojo were never opened.
- No vendor allowlist was found for Times Tables Rock Stars, NumBots or BBC Bitesize.
- Bitesize video hosts, and whether its games open in the page or a new tab.
- The roles given to frame and background hosts are partly inferred; vendors rarely say what each host is for.
- "Leisure blur" levels without a source are estimates.
- Which of these sites any particular school uses.

## Sources opened

- https://blog.edshed.com/8-ways-edshed-keeps-you-and-your-pupils-safe-online/
- https://check.sparx-learning.com/
- https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLAllowlist.yaml
- https://classdojo.zendesk.com/hc/en-us/articles/360048672091-Domains-to-Whitelist
- https://code.org/en-US/about/it-requirements
- https://doodlelearning.com/
- https://help.2simple.com/troubleshooting/whitelisting
- https://help.doodlelearning.com/en/articles/3482362-white-listing
- https://help.matific.com/en-us/articles/15486131-configure-network-access-for-matific
- https://help.quizlet.com/hc/en-us/articles/360030508772-Quizlet-is-blocked-or-not-loading
- https://help.teachyourmonster.org/en/articles/5756661-allowlisting-teach-your-monster
- https://knowledge.workspace.google.com/admin/drive/drive-and-sites-firewall-and-proxy-settings?hl=en
- https://knowledge.workspace.google.com/admin/getting-started/set-up-a-google-workspace-host-name-allowlist
- https://learn.microsoft.com/en-us/microsoft-365/networking/urls-and-ip-address-ranges?view=o365-worldwide
- https://learn.sumdog.com/en-gb/
- https://mathsframe.co.uk/
- https://mitscratch.freshdesk.com/en/support/solutions/articles/4000156775-what-domains-do-i-need-to-allow-to-access-scratch-
- https://numbots.com/families/
- https://prodigygame.zendesk.com/hc/en-us/articles/115002079923-Safety-Privacy-Prodigy-Math-In-Game-Chat
- https://prodigygame.zendesk.com/hc/en-us/articles/213706123-Website-Or-Website-Page-Doesn-t-Load
- https://seesaw.com/privacy-policy/childrens-privacy-policy/
- https://static.purplemash.com/mashcontent/applications/teachers/pm_online_safety//Purple%20Mash%20and%20online%20Safety.pdf
- https://support.3plearning.com/?p=3889
- https://support.3plearning.com/?p=3975
- https://support.century.tech/support/solutions/articles/44001847407-technical-requirements
- https://support.edshed.com/portal/en/kb/articles/which-domains-do-i-need-to-whitelist-in-my-firewall-so-that-i-can-access-edshed
- https://support.getepic.com/hc/en-us/articles/35337712541709-Is-my-Firewall-blocking-access-to-the-platform-or-communications-with-Epic
- https://support.google.com/chrome/a/answer/6334001?hl=en
- https://support.kahoot.com/hc/en-us/articles/115003198708-How-to-avoid-connectivity-issues
- https://support.khanacademy.org/hc/en-us/articles/203580580-Which-sites-domains-do-I-need-to-allow-so-my-students-can-access-all-of-Khan-Academy
- https://support.microbit.org/support/solutions/articles/19000030385-firewall-requirements-for-micro-bit-editors
- https://support.oxfordowl.co.uk/technical-support/school-internet-filtering/
- https://support.oxfordreadingbuddy.com/technical-support/school-internet-filtering/
- https://support.sparxmaths.com/en/articles/342332-technical-troubleshooting
- https://support.tapestry.info/child-login/
- https://support.thenational.academy/how-do-i-add-oaks-website-to-our-network-allow-list
- https://topmarks.co.uk/PrivacyPolicy
- https://ttrockstars.com/4-tips-for-staying-safe-on-times-tables-rock-stars/
- https://ttrockstars.com/families/
- https://www.2simple.com/blog/celebrate-maths/
- https://www.bbc.co.uk/bitesize/primary-games
- https://www.edmentum.com/intl/products/educationcity/
- https://www.internetmatters.org/advice/apps-and-platforms/skills-building/bbc-bitesize/
- https://www.internetmatters.org/advice/apps-and-platforms/skills-building/scratch/
- https://www.internetmatters.org/advice/apps-and-platforms/skills-building/times-tables-rock-stars/
- https://www.lexialearningresources.com/tech/Trusted_Sites.pdf
- https://www.mathletics.com/uk/for-home/
- https://www.thenational.academy/pupils/years
- https://www.timestables.co.uk/
