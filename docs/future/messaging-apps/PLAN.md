# Plan: children's messaging

Written 22 December 2026 from research and a challenge of it. Where this file differs from both, it says "new here". Nothing here has been run.

**PROVEN** = read in our own code, not run. **DOCUMENTED** = the maker's page says so. **REPORTED** = other people say so. **GUESS** = needs a test. Links were read through an automatic page summary on 22 December 2026. Most show no date. Code paths with no top folder are in the 0.2 trial copy: that code is moving, so find things by name.

## Verdict: try first, with no code

Find out whether Google Chat is already open on a child's laptop. Then stop, unless a child asks to message a friend.

| Part | Verdict |
|---|---|
| The Google Chat check on each account a child has today | **Try first.** About 20 minutes, £0 |
| Chat off on the new managed accounts | Already planned: A7, T11.1 and M6.8. Do not plan it again |
| Chat websites on "Ask first" in 0.2 | **Wait** for 0.2. Then a parent's setting, not code |
| A messenger with one friend's family | **Wait** until a child asks *and* that family says yes |
| Our own messenger, or hosting one | **Never.** Friends will not be on it, and we would hold other families' children's messages |
| Reading, copying or mirroring WhatsApp; an alert when a chat site opens | **Never** |
| A list of chat sites in our code (`chatSites`, `suggestedChatSites`) | **Never.** See "Do not build" |

## Background
- Leftajar is a Chrome extension on a primary-age child's Chromebook, a server at home and a parent page. It pictures visible Chrome windows once a minute. It does not see Android apps, phones or sound.
- **A child may have more than one account,** for example a Family Link one and a school one. **Check every one.** Family Link's limits do not reach an account outside it. A child moves to a **new** managed account (Cloud Identity Free) only when 0.2 is proven.
- **No service found has all three: friends already on it, a website for a Chromebook, and a parent who can read it.** The first is what we cannot change.
- **Google Chat may already be there.** Google says a child can use Chat in Gmail "even if the Chat app is blocked" [1]. Family Link's contact limits do not cover it [2]. DOCUMENTED.
- **WhatsApp's under-13 account** gives control, not reading. UK parents report it working since October 2026. REPORTED. WhatsApp says it "may not be available in your region yet" [3].
- Groups are the main risk *in messaging*. At primary age games may matter more: in an Ofcom pilot of 190 children aged 8 to 11, those who had seen harmful content named an online game (38%) far more than a group chat (3%). It does not represent the UK. Game chat belongs to `docs/future/abuse-detection/PLAN.md`.

## Smallest useful version
1. The Google Chat check below, on **each** account the child has now.
2. One spoken family rule about groups.
3. Nothing else. If Chat is not there and no child is asking, close this topic.

## Prove first
| ID | Question | How | If not |
|---|---|---|---|
| **P1** | Is Chat open, in any account? | Step 1 | Skip step 2 |
| **P2** | Does turning it off hold, in Gmail as well? | Step 2, then look again after a week | Block Gmail too, if the child does not need it |
| **P3** | Do home and school sign-ins still work after a block? | Step 2 | Undo the block at once |

## Steps, in order
A parent does every sign-in, setting and account. An agent may prepare a sheet and write up yes or no answers. Never copy a child's messages or a contact's name.

**1. Look (parent and child together, 5 minutes for each account. Can be done now).**
- Say why first, with the words under "Privacy".
- On the child's laptop, in each account the child uses, open Gmail. Is there a Chat button? Then open `chat.google.com`.
- Record two answers: Chat in Gmail, yes or no; Chat page, yes or no. One row an account: "Child A, school". No names. Add who issued each account: a parent or the school.
- If it is in use, ask before scrolling. Look at **who** is there first. Chats with history off go after 24 hours [4], so an empty list proves little. DOCUMENTED.
- **Kind, known people:** decide together whether it stays. **A stranger, or something nasty:** go to "If you find something" before switching anything off.

**2. Close it, if you do not want it (parent, 10 minutes).** If the **school** issued the account, change nothing: tell the school what you saw. In an account outside Family Link that a parent made, only (a) can work. If (a) does not hold there, look together each week until the new account replaces it. Otherwise try in this order and stop at the first that works:
- a. In the child's Gmail: Settings, "See all settings", "Chat and Meet", Chat **Off**, Save [5]. DOCUMENTED. That a child account shows this, and that a child can turn it back on, are GUESSES.
- b. In Family Link, block the Chat app **and** the *website* `chat.google.com`. Reload Gmail and look. This may well leave Chat in Gmail open.
- c. Only if the child does not need Gmail: block the *website* `mail.google.com` as well.
- **Never block the *domain* `google.com`.** A domain block covers everything under it [6]. DOCUMENTED.
- After b or c, sign out and in, and open Classroom, Docs and the school's site. **If any fails, remove the block.** The family page does not say how blocks treat Google's own pages.

**3. The rule for groups (parents and child, one conversation).** Ask before joining. We look together at who runs it, how many are in it and whether we know them all. Leaving is always fine. If anyone says "don't tell your parents", tell us: you are not in trouble. Devices sleep outside bedrooms.

**4. New managed accounts (parent, before a child first signs in to one).** The queue puts T11.1 at 0.3, for chat inside documents. For messaging it is needed earlier. Do it when A7 is answered yes, as step 3 of `docs/future/google-docs-oversight/PLAN.md` describes. That is the firm switch. It can take 24 hours [7]. If the free edition has no such switch, open `chat.google.com` as the pretend child: "no access" is a pass.

**5. When 0.2 is live (parent, 5 minutes).** Only if "A site on no list" is **not** already "Ask first", which covers them all.
- Parent page, "Homework and other sites". Add each as "Ask first", for each child: `whatsapp.com`, `messages.google.com`, `discord.com`, `telegram.org`, `snapchat.com`, `facebook.com`, and `chat.google.com` if step 4 did not remove it.
- **New here:** a name covers everything under it, and `Domain` in `contract/src/sites.ts` refuses a name starting `www.`. So the research's `www.snapchat.com` would fail if put in as data. The parent page strips it for you. PROVEN.
- **New here:** "Ask first" on `chat.google.com` **cannot** stop Chat inside Gmail: `extension/src/enforce/network.ts` acts only on the page in the address bar (`main_frame`). PROVEN. Step 4 does that job. Do not extend our code to do it.
- Do not add Gmail or Teams without asking the school.
- This does not reach Android chat apps. `docs/future/android-apps-on-chromeos/PLAN.md` already says never allow one.

**6. If a child gets an Android phone.** Follow `docs/future/android-phone/PLAN.md`: "Only contacts I add", because the middle setting needs just one approved person in a group [2]. DOCUMENTED. **New here:** those limits cover ordinary calls and texts, and only emergency services are named as exempt. So **Childline would probably be shut out.** GUESS. On day one add Childline (0800 1111) and Shout (text 85258 [8]) as approved contacts. Check that both show as approved. Send nothing: a text to a crisis line cannot be taken back. If either cannot be added, do not use this setting until the parents have decided what replaces it.

## Only if a child asks to message a friend
Stop at the first that is enough.
1. A call on a parent's phone, on speaker.
2. Ask **one** friend's parents: "Would you use a children's messenger that both sets of parents can read?" **If nobody would, stop.** No feature fixes that.
3. If one would, two **adults** try Shoal first: it runs in a browser, both families must agree, and family admins can read [9]. DOCUMENTED. It is a beta from a company formed in June 2026 and it keeps a copy of the keys, and could close. ChatMinder is second: reading everything needs its paid level.
4. The adult test, 30 minutes, invented words, one adult playing the child. A parent makes the accounts. **Every line must pass:**

| # | Do | Pass |
|---|---|---|
| 1 | As the child, look for the parent's chats and settings. Reload, go back, close and reopen the browser | Never reachable |
| 2 | Try to add a third person as the child | Nothing until both families agree |
| 3 | Send both ways, delete one message | The parent reads both sides. The deleted one is still there, or marked |
| 4 | Try to put the child in a group | A parent must agree, or there are no groups |
| 5 | Leave the chat open for three minutes on the **test** Chromebook with Leftajar | Three readable pictures |
| 6 | Export, then delete the account | Both work |

**Any failure ends it.** Then one child, one friend, no groups, for a month. Review before anything more.

**WhatsApp** is a separate decision, near secondary age. Only the parent-managed kind, on a phone, one-to-one before any group, every group alert on. Never sign a child's laptop in to a parent's WhatsApp.

## Do not build
- **`chatSites` and `suggestedChatSites`.** Earlier research leaned on them, but `docs/future/abuse-detection/PLAN.md` has since dropped them. Its Part 2 change B says it once instead: "Chat in games, and on some other sites, is not listed. Look at the pictures." That plan owns the change.
- **A page reader for any chat site.** Pages change without notice, and it would store other children's words as text.

## Tests that would fail today
There is no code here, so no new automated test. By reading, **not run**:

| Test | Today |
|---|---|
| Family Link account, Chat app blocked: Chat in Gmail is gone | **Fails**, by Google's own words [1]. Step 2 must change it |
| Account outside Family Link: Chat in Gmail is off | Not known. Step 1 |
| The parent page holds change B's sentence (test named in the `abuse-detection` plan) | **Fails.** `readingWords` in `parent/src/look.ts` speaks of games only |
| Pretend managed child opens `chat.google.com`: no access | Not known. Step 4 |
| 0.2 on a test Chromebook: `web.whatsapp.com` shows our "ask" page, and `childline.org.uk` opens | Should pass after step 5. `rules/test/worked.test.ts` already has "a new site must be asked for" |

## Parent decisions
| Question | Suggested |
|---|---|
| Do you want Google Chat on any present account? | No, unless a child already uses it well with people you know |
| Any messenger on the laptops? | No, until a child asks |
| What is your rule for joining groups? | Step 3, in your own words |
| Step 5 also shuts a help service's chat on WhatsApp. Leave WhatsApp off that list? | Shut it: a child cannot have an ordinary account under 13. If a child does have one, leave it open and say it is pictured |
| What age or reason would open WhatsApp? | Name it now, so it is a plan and not an argument |

## Running cost
**£0**, no server work, and about ten minutes a term to look again. Shoal is free in beta, then £2.50 a month for up to three people or £4 for a larger family [10]. The project wants no paid accounts, so the end of the beta is a stop point.

## Privacy
- Step 1 looks at messages other children wrote. Do it with the child, copy nothing, and photograph only what must be reported, never a naked or sexual picture of anyone under 18.
- Any chat site in a Chrome window is pictured, friends' words included, and goes after the usual days. Never share a picture with other parents: use words.
- Some help services link to WhatsApp. We would picture that chat, and step 5 would shut it. Childline's own page stays open and private. Tell the child: "If a help page sends you to another app or site, that one might be pictured."
- Words for step 1: "We are checking whether this laptop has a chat on it, because strangers can use those too. You have done nothing wrong. We will not read your chats in secret."

## If you find something
**If it is a naked or sexual picture of anyone under 18: stop looking. Do not copy, print, photograph, save or send it, and do not delete it yet. Call the police: 999 if a child is in danger now, otherwise 101.** Then do none of the steps below. Tell the child they are not in trouble. (A project ruling, 22 December 2026.)

For anything else: photograph the screen. Do not reply, delete, or switch Chat off yet. In danger now: 999. A stranger asking for photos, secrets or a meeting: report it at ceop.police.uk or ring 101. Unkindness from a pupil: tell the school. Tell the child they did nothing wrong.

## Undo
- Steps 2, 4 and 5: put the setting back, or remove the site's line. Old chats should come back with Chat. GUESS, so save anything that matters first. Never delete the child's account.
- Shoal or ChatMinder: tell the other family, export, delete the account.

## When to stop
- Chat is not there, or is off and stays off for a week, and no child is asking. **Close this topic.**
- A block breaks homework. Remove it, and look together until the new accounts come.
- No friend's family says yes. Do not go looking for a third service.
- Anyone proposes our own server, reading WhatsApp, or a secret look. The answer is in the verdict.

**Look again** when a child asks, gets a phone, or enters the last year of primary. Also in June 2027: under-16 rules are due to start on 26 May 2027 and are expected to leave messaging out, so friends may move there.

**Links:** [[1]](https://support.google.com/families/answer/7100427?hl=en), [[2]](https://support.google.com/families/answer/15843584?hl=en), [[3]](https://www.whatsapp.com/security/parent-managed-accounts?lang=en), [[4]](https://support.google.com/chat/answer/7664687?hl=en), [[5]](https://support.google.com/mail/answer/9341104?hl=en), [[6]](https://support.google.com/families/answer/7087030?hl=en), [[7]](https://knowledge.workspace.google.com/admin/chat/turn-chat-on-or-off-for-your-organization?hl=en) (17 December 2026), [[8]](https://giveusashout.org/get-help/), [[9]](https://shoal.chat/features/), [[10]](https://shoal.chat/pricing).
