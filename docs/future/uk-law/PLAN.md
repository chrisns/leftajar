# Plan: UK law, and other people in the pictures

**Verdict: try first. 0.1 can carry on. The law asks for one small code change (leave out video call sites), a few house rules, and one question to a solicitor before 0.3 touches real messages. Build nothing else.**

Written 22 December 2026 from a research note and a challenge to it. Where they disagree, the challenge wins. Not legal advice, not written by a lawyer, and England only.

| Part | Verdict | When |
|---|---|---|
| A. House rules and a note to friends' parents | **Do it,** no code | Before or soon after the first real pictures |
| B. Leave out video call sites | **Build,** if a parent says yes | Before a child's first call on a pictured laptop |
| C. Messages off unless a parent turns them on | **Build once, in `../growing-up/PLAN.md` Part B** | Before the merged 0.2 and 0.3 code goes to a child |
| D. Ask a solicitor | **Wait** | Needed before 0.3 copies messages. It also covers the pictures, so the parents may want it sooner |
| Privacy policy, impact assessment, signed forms, registering with the regulator, blurring names, a visitor mode, a quiet mode, a live view of chats | **Never** | |

**PROVEN**: read in our code by me, not run. **DOCUMENTED**: an Act, judgment or official page says so. I did not reopen the legal sources: they are as the challenge reports them on 22 December. **GUESS**: judgement. **Every sentence applying the law to a family is a GUESS**: no case or guidance found covers parents taking timed pictures of a child's screen.

## Background
- Leftajar is a Chrome extension and home server. It pictures a child's Chrome windows once a minute, homework included. The child is told and sees the same pictures. It makes no sound recording.
- 0.1 is pictures. 0.2 adds limits. 0.3 copies comments out of Google documents and can search them. The 0.2 and 0.3 code now share one folder, the 0.2 trial copy.
- The code is moving. I read the live files, not the frozen copy, and they differ. Find things by name, not line.

## What the law seems to say
| Point | Position | Mark |
|---|---|---|
| Data protection | Probably does not apply, while pictures stay in the family and are for looking after your own child | GUESS, good support |
| What would break that | A public post, a demo, a work account or server, another family joining, anything done for pay or work | Mostly GUESS |
| Interception (Investigatory Powers Act 2016) | **Unsettled, and being at home is no exemption.** This is the weak point | DOCUMENTED [1] |
| Is the laptop part of the message system? | A 2022 tribunal, *Hill*, said a live phone is and a disconnected one is not. It left laptops on wifi open. No appeal found, by web search only | DOCUMENTED [2] |
| "It is our network" | If so, no crime for us, but a sender could sue. If the system is the public one, that defence goes. **Never claim the best half of each** | DOCUMENTED [1], applied by GUESS |
| A yes from a friend's parents | Good manners. As legal cover it needs the sender and **every** intended recipient, so it fails in a class document or with a teacher | DOCUMENTED [1] |
| Pictures or copied words | Purpose is not part of the interception test, so 0.1 is not clearly safer than 0.3. Copying is worse for privacy, as it keeps names and words in order | GUESS |

**Why carry on, then?** The harm is low, the child knows, pictures go within days, and prosecution needs the Director of Public Prosecutions to agree. That is a judgement, not a finding that it is lawful. Tell the parents so in those words.

## Smallest useful version
Part A, and Part B if wanted. If 0.3's copying is never turned on, Part D is optional, though the pictures stay unsettled. Part C is still needed, because today copying has no off switch.

## Prove first
| What | How | If not |
|---|---|---|
| Does a child join calls or share documents with friends on the laptop? | Ask. After a week, a parent opens 50 pictures and counts: another child's words, another child's face, an adult from outside the family. Counts only, no names | No calls: Part B can wait. No sharing: leave messages off for good |
| Does the school use Teams or Meet for homework? | A parent answers | See the Teams choice in Part B |
| Which address does a real call sit at? | Pretend child, test Chromebook: start one call on each service, read the address bar | Fix the list before release |

## Part A. No code (parents, about 20 minutes)
1. **House rules.** Friends may sit beside the child. They sign in to nothing, and are told about the pictures (project ruling, 22 December 2026, to match `../shared-and-guest-devices/PLAN.md`). No adult from outside the family signs in on the laptop. No picture leaves the family, except the one that matters, to a school or the police. No real picture in code, documents or a demo. Never use Leftajar in a dispute between adults, or hide it from the child.
2. **A call with an adult from outside the family:** tell them first, ask their organisation, or use a device that is not pictured. Part B may not cover the site used.
3. **A parent sends this to regular friends' parents,** in their own words. Check the number against `keptDays` in your household file. Part B was turned down on 29 December 2026: calls are pictured, so the note says so.
   > Our child has a laptop that takes a picture of the screen each minute, homework included. Only our family sees them and they go after 7 days. If yours types in a shared document with ours, it may be in one. If they are on a video call with ours, their face may be in one too. Is that all right with you? If not, no problem, we will use something else. It has no sound.

   If someone says no, move that chat off the laptop. Do not build a filter. If copying is ever turned on, ask again: a yes to pictures is not a yes to that.
4. Do not look for a classmate by name. The copied comments carry names, so this is a promise, not something the software stops.

## Part B. Leave out video call sites
**The fault.** `mayPicture` has no rule for calls, so a friend's face and bedroom would be pictured each minute. PROVEN by reading. A real call has not been tried.

1. **`leftajar/contract/src/private.ts`**, after `signInSites`:
   ```ts
   /** A call shows other people's children in their homes. The page's own address only: a document may carry a hidden call frame. */
   const callSites = ['meet.google.com', 'teams.cloud.microsoft', 'teams.live.com', 'teams.microsoft.com', 'zoom.us'];
   ```
   In `mayPicture`, inside the `layers(url).every(...)` test, add `&& !isOnSite(u, callSites)` beside `signInSites`. Leave the frame check for help sites alone.
   The challenge's patch A **no longer fits this file**, and it lacks `teams.cloud.microsoft`, which Microsoft lists for Teams. DOCUMENTED [3], page updated 15 December 2026.
2. **`contract/src/private.ts` in the 0.2 trial copy:** the same list. On 22 December this was an older shape: the test is `isOnSite(url, moneySites) || isOnSite(url, signInSites) || ...`, so add `|| isOnSite(url, callSites)`. **Skip it and the rule disappears when 0.2 ships.** Best done by bringing 0.1's file across.
3. **Nothing to add on the server.** `saveMinute` in `server/src/minutes.ts` asks the same judge again, so once the server is updated an old laptop's call pictures are dropped too. PROVEN. Pictures already held stay until `keptDays`.
4. **Words, in `parent/src/words.ts`, both copies.** In `gapWords`, "sign-in pages, banks, video calls and help sites". Keep the one shared reason, `not-pictured`: a separate "video call" reason would give help sites away. In `notice`, replace the camera line with the one below. (Project ruling, 22 December 2026: the notice is full and has one owner. Send this line to them. Do not add it yourself, and do not raise the word limit.)
   > It never turns on the camera or the microphone. It leaves out Meet, Teams and Zoom. A call inside another page may be pictured, faces too.

   Other drafted changes reword this line to say calls **are** pictured. Use exactly one: theirs if the answer to Part B is no, this one if yes.
5. **Teams choice.** The Teams lines also hide Teams chat and homework. If the school uses Teams for homework, leave out the three Teams lines, and name only Meet and Zoom to the child.

**What it misses:** calls inside a Google document or a chat site (WhatsApp, Discord), and Android apps, which are never pictured anyway. A child could leave a call page in front, which hides that window only. **What it costs:** parents cannot see unkindness in a call. Say so to them.

## Part C. Messages off
**The fault.** `takeMinute`'s camera in `extension/src/minute.ts` calls `copyWords` after every kept picture of a Google document. No setting stops it; `LEFTAJAR_SEARCH` stops searching only. PROVEN.

Follow `../growing-up/PLAN.md` Part B. It uses the same name, `copyMessages`, and is fuller than patch B in the challenge. Do not build a second one. Where they differ: when off, the server must **accept the words and keep none**. The challenge says refuse, but most refusals make the laptop log a problem or try again later. PROVEN in `sendWords`, `extension/src/send.ts`.

**Gate:** the merged code must not reach a child, even just for its 0.2 limits, until this is in. Off for every child until Part D is answered.

## Part D. The solicitor's question
Someone who does interception or privacy work, not general family law. Ask for a fixed price for a short written answer. A parent sends it, with no names of children or school. This replaces the version in the research note.

> We are parents. Our child knows that a laptop we own and manage takes a still picture of the Chrome windows every minute, without sound. One aim is to notice unkind comments in shared documents. Pictures stay on a server in our home for a few days. Later software might also copy the comments, with names, into a list only we can search. (a) After Hill [2022] UKIPTrib 6, paragraphs 64 to 68, is a Chromebook on wifi part of a telecommunication system, and does taking a picture of a page already on its screen count as a relevant act under section 4 of the Investigatory Powers Act 2016? (b) Does it matter that the comment is still stored by Google? (c) Is the system ours or public, at home and on other wifi, and so which of sections 3(2) and 8 applies? (d) Is copying the text any different in law from the picture? (e) Can other parents, and we ourselves, consent for children under section 44(1), and what about a document with many people or a teacher in it? (f) What one change would lower the risk most?

| Answer | Do |
|---|---|
| Both are fine | Tell the child, ask friends' parents again, then turn copying on |
| Pictures fine, copying not | Leave `copyMessages` off for good. Look by eye |
| Pictures are a problem too | Stop picturing shared documents that day (add `docs.google.com` to the list in Part B, knowing homework goes with it) and ask what would put it right |
| Unclear | Copying stays off. Pictures carry on only if the parents agree, having read the answer |

## Tests that fail today
| File | Test | Today |
|---|---|---|
| `leftajar/contract/test/contract.test.ts`, "pages that are never pictured", and the trial copy | Each address in Part B, plus `https://us02web.zoom.us/j/1`: `mayPicture` false, `describePage` null | Pictured |
| `leftajar/server/test/pictures.test.ts`, beside "the server refuses private pages again" | A minute with a call window and a homework window: only homework is kept, and the call's address and title are nowhere on disk | Both kept |
| `leftajar/parent/test/pages.test.ts`, and the trial copy | `gapWords('not-pictured')` and `notice` name video calls as in step 4 | Neither does |

**Guards that pass today and must still pass:** a Google document with a `meet.google.com` frame is pictured; `https://notzoom.us/` is pictured. Once Part B is in: a call alone and a help page alone give the same gap, word for word.
**By eye, pretend child, real Chromebook:** a test call alone, then beside homework, two minutes each. Pass: the call is "Not pictured", homework is pictured. Then start a call inside a test document and note whether it shows. Expected: it does.

## Parent decisions
1. **Leave video calls out?** *Suggested: yes.* This is question 8 in `docs/design-v3.md`, still open. If the school uses Teams, keep Teams pictured?
2. Carry on with 0.1 knowing interception is unsettled? *Suggested: yes.*
3. Who writes to friends' parents, and when?
4. Is copied, searchable text worth a solicitor's fee? *Suggested: not until a month of looking by eye has missed something.* The same answer covers the pictures, so ask now if the open question worries you.

## Running cost
£0 a month. Part D is a single fee; no reliable price was found. The upkeep is checking the call addresses twice a year with the help-site list.

## Privacy
Every part collects less or tells more people. Part A tells other parents that you monitor your child. A friend's words still show in ordinary pictures. We make no backup of pictures (`../backup-restore/PLAN.md`), but check that nothing else copies the server. (Project ruling, 22 December 2026.)

## Undo
- **Part B:** take the lines out, put the old words back, release a **new** version number. Missed pictures cannot be recovered. Tell the child and friends' parents **before** calls are pictured again.
- **Part C:** see the growing-up plan. Take the key out of the household file before going back to an older server.

## When to stop
- A friend's parent, the school or a solicitor objects: stop that kind of picture first, talk second. If a formal letter arrives, get advice the same day, because pictures delete themselves.
- A relationship breaks down, or a court or other authority is involved: stop, and get advice before using any picture.
- Part B grows past one list, for example into spotting faces: stop. It would fail quietly.
- Look at the law again in June 2027, if *Hill* is appealed or followed, and before a child turns 13. By 16 the pictures should have ended: the growing-up plan suggests Year 9.

Links, 22 December 2026: [1] Investigatory Powers Act 2016, sections [3](https://www.legislation.gov.uk/ukpga/2016/25/section/3), [4](https://www.legislation.gov.uk/ukpga/2016/25/section/4), [8](https://www.legislation.gov.uk/ukpga/2016/25/section/8), [44](https://www.legislation.gov.uk/ukpga/2016/25/section/44). [2] [Hill v Metropolitan Police and IOPC, December 2022](https://investigatorypowerstribunal.org.uk/wp-content/uploads/2023/02/Hill-v-IOPC-and-MPS-judgment.pdf). [3] [Microsoft 365 addresses](https://learn.microsoft.com/en-us/microsoft-365/networking/urls-and-ip-address-ranges?view=o365-worldwide), opened by me.
