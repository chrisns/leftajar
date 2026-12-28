# Plan: seeing comments and chat in shared Google documents

**Verdict: try first, with no code.** Written 22 December 2026 from research and a challenge of it. Nothing here has been run.

| Part | Verdict |
|---|---|
| A look at who shares with a child, chat off, and a parent owning shared project documents | **Try first.** Two habits and a switch |
| Our server reading comments through Google's interface | **Wait** for a trigger below |
| Sending the child's own post to a parents' mailbox | **Never** |
| Domain-wide delegation, Vault, "who wrote this line", hiding comments, word alerts | **Never** |

**PROVEN** = read in our code today, not run. **DOCUMENTED** = Google's page says so. **GUESS** = needs a test. Links [1] to [7] were opened for this plan on 22 December 2026. The code is moving: find functions by name. Code paths with no top folder are in the 0.2 trial copy.

## Background
- Leftajar is a Chrome extension on a child's Chromebook. It sends a picture of the Chrome desktop each minute to a server at home. Parents and child see the same pictures. They go after 7 days.
- Unkind comments in shared documents are one risk it aims to meet. **Pictures are the main method and stay so.** 0.3 also copies the comments showing on the page (`find/src/in-docs.ts`).
- Both miss anything shut, off the screen, on another device, or gone within the minute.
- Google keeps comments but gives no words for a deleted one [1]. It does not save document chat at all [2]. DOCUMENTED. So no route here beats a quick deletion for certain.
- **Which account matters most.** A child's documents may be in a Family Link account or a school account. Everything below except step 1 works only in the new managed account. If the trouble is in the school account, tell the school: only it holds those records.

## Smallest useful version
- **Look together**, once a term: has anybody outside the home shared a document with this child?
- **Google Chat off** for the child, so that document chat goes too.
- **For a shared home project, a parent makes the document.** Google should then email that parent about comments from both sides. GUESS until T3.

If the look finds nobody, turn chat off before a child first uses a new account, and stop. That is a good result.

## Prove first
| ID | What must be true | Already planned at |
|---|---|---|
| **P1** | A free account can make and edit a document, or at least edit one a parent owns | M6.3 |
| **P2** | With Google Chat off, "Show chat" goes, in the child's file **and** in a classmate's | M6.8 |
| **P3** | With chat off, our copier does not call every document "Not read" | M6.8. See test T1 below |
| **P4** | A parent who owns a document is emailed, with the words, when either side comments | New. Tests T3 to T6 below |

P1 decides money, so it goes first. Do not write new steps for M6.3 or M6.8: use those and record the result there.

## Steps, in order
A parent does every sign-in, setting and share. An agent may prepare a sheet and write up results. Use pretend accounts and mild invented words.

**1. Look (parent and child, 5 minutes for each account. Can be done now).**
- In Drive, open "Shared with me". Also open documents the child owns that show other people, and look at the comments.
- Do it beside the child, never behind their back. In a school account, only look. Change and approve nothing.
- Write down only: anybody outside the home, yes or no, and which account.
- An empty list is not proof. GUESS that a file somebody has stopped sharing leaves it.
- **Nobody:** go to step 3, then stop. **Somebody, and it is kind:** carry on. **Somebody, and it is not:** go to "If you find something" today.

**2. P1 (parent, 15 minutes, again after a week).** If the pretend child cannot make a document, also try editing one a parent made. If only that works, parent-owned documents may avoid a bill, but a child who cannot start their own is still stuck for homework.

**3. Chat off (parent, 5 minutes, before a child first signs in to a new account).** (A project ruling, 22 December 2026: earlier than first written, to match `../messaging-apps/PLAN.md`, because the risk is strangers.) Needs a parent's yes (question A7).
- Tell the child first, with the words under "Privacy".
- Google Admin: Apps, Google Workspace, Google Chat, Service Status. Pick the pretend child's unit, then "Both turned off", and save or override [3]. DOCUMENTED, page updated 17 December 2026.
- Not stated: the free edition, how long it takes, or a file owned by somebody outside. Google's edition table does not list Chat [4]. **If the switch is missing,** see whether "Show chat" is there at all. Google also turns it off by age [3].
- P2 can be seen by eye now. P3 needs 0.3 on the pretend child's laptop.
- Move to the real child's unit once P2 has been seen. If P2 fails, still turn it off. P3 guards our message copier, so it holds up copying in 0.3, not this switch. (A project ruling, 22 December 2026.)

**4. A parent owns the project document (parent, 1 minute each).** Only after T3 passes and T4 to T6 are written down.
- Make it in a parent's account **in the same Google organisation as the child**. If the child's unit allows only trusted domains, a personal Gmail may not reach the child. GUESS.
- Open the sharing settings and untick "Allow editors to change permissions and share", so that nobody adds strangers [5]. DOCUMENTED.
- Share with named people. No link sharing.
- Set comment emails for that file to "All comments" by hand [6]. Google's page gives no default, so do not trust one.
- Not for homework a teacher expects the child to own, and never for the child's private writing.

**5. Write it down.** One short paragraph in the 0.2 install guide for step 3, and one in the parents' help for step 4. No code, no new screen.

## If you find something
**If it is a naked or sexual picture of anyone under 18: stop looking. Do not copy, print, photograph, save or send it, and do not delete it yet. Call the police: 999 if a child is in danger now, otherwise 101.** Then do none of the steps below. Tell the child they are not in trouble. (A project ruling, 22 December 2026.)

For anything else: photograph the screen, because there is no "Keep this" yet. Open version history and **name the current version**: named versions survive "delete history" (DOCUMENTED). Make a copy with comments. Then talk to the child, then the school. Do not delete anything or reply as the child. Do not convict on one line of version history: Google merges versions.

## Tests
| # | Do | Pass | Today |
|---|---|---|---|
| **T1** | In `find/` in the 0.2 trial copy, a page as Google may draw it with chat off. See below | Comments read, chat not "unreadable" | **Fails.** PROVEN by reading |
| **T2** | M6.8 on a real document, ten quiet minutes | No false "Not read" | Not run |
| **T3** | Parent owns, parent away. Write down the untouched email setting, then choose "All comments". B, a pretend classmate, comments. Then A, the pretend child, comments and replies | Every one in the parent's mail with its words. Note minutes and names | Not run |
| **T4** | B comments and deletes after 1, 5, 15 and 30 minutes, three times each | Record only. **Unless all three survive at 5 minutes, never say this "keeps deleted comments"** | Not known |
| **T5** | Repeat one comment with the parent in the document, looking at it | Record only. No email is expected | Not known |
| **T6** | B adds a suggestion, then an "Assign to" comment | Record which are emailed, and tell the parents which are not | Not known |

T3 passes only if all comments arrive within an hour. One writing guide says about ten minutes, several grouped together, and none while you watch [7]. It is one author, with no year shown, so GUESS.

**T1 in detail.** `readDocs()` calls chat "shut" only when it finds `#docs-chat-message-a11y`. Otherwise it says "unreadable", and `failed()` in `find/src/messages.ts` then counts that picture as not read. Every page built by `page()` in `find/test/docs-pages.ts` has the marker, so no test asks. PROVEN. That Google leaves it out when chat is off is a GUESS.

1. **Do nothing until M6.8 has looked at a real page.** Save the names of the parts found, never anybody's words.
2. If the marker is missing, add to `docsPages`:
   `'chat-off': page(button).replace('<div id="docs-chat-message-a11y"></div>', ''),`
   and to `find/scripts/browser.ts`, beside the "chat-open" check:
   `check('chat turned off is not a failure', (await copied('chat-off')).chat.state === 'shut');`
3. Make it pass from a sign seen on the real page. **Never let "marker missing" alone mean "shut":** if Google renames the marker, we would say all is well. Add a second page with no marker and a chat panel under an unknown name, which must stay "unreadable".
4. If the real page gives no such sign, a parent's setting ("document chat is off") must decide what "Not read" says. Design that then, not now.

## When to stop waiting and build the interface
Build only if **one** is true, in an account **we** manage:
1. Copying comments from a real signed-in document fails, or breaks twice in three months.
2. Real trouble turned up on a phone or another laptop, or while ours was shut.
3. After a real incident that pictures missed, the parents ask for it.

Then plan it afresh. It is one small program, not a project. These points are fixed:

| Part | Rule |
|---|---|
| **Where** | A new program, `docs-reader`, run apart from the server. Do not give the server itself outgoing calls for this. The reader calls the server through one narrow way in |
| **Key** | The child's own approval of one app marked "Internal", with `drive.readonly`. One key for each child. No delegation. A parent makes and stores it, never an agent |
| **Price of the key** | It can read every word in that child's Drive. Google has no narrower permission for this (DOCUMENTED). This, not money, is why we wait |
| **What it reads** | Files shared with somebody else. Comments and replies only. Never the body, never a file only the child can see |
| **How often** | Once a minute while in use, hourly otherwise. No push messages. First prove that a new comment shows in the list of changed files |
| **Contract** | A new type. `PageWords` and `FoundMessage` in `contract/src/words.ts` need a picture, and these have none (PROVEN). Do not loosen them. Fields: file, title, comment number, name, words, time, first seen, gone since |
| **Storage** | Next free step in `server/src/db.ts`. Never edit a step that has run. Sealed, and deleted after `keptDays` |
| **On the page** | "From Google" beside each. "Google comments not read since 16:20" when it stops. The child sees the same list. No alerts, and it never moves time |

Tests to write first: a comment deleted after we saw it keeps its words and says "gone since"; a private file is never asked for; a withdrawn key shows "not read since"; day 8 holds nothing.

## Why the post is never rerouted
This was first left open if its tests passed. It is now closed. The rule matches the recipient, not the sender (Google, updated 17 December 2026: [Default routing](https://knowledge.workspace.google.com/admin/gmail/advanced/set-up-default-routing-for-your-organization?hl=en)). So it takes **all** the child's post, a help service's reply included, and Gmail keeps deleted post in Trash for 30 days. That breaks our promise that help is never logged. The child can also silence comment emails file by file [6], so an empty mailbox would prove nothing. If the parents want an address for the child's post, that is a separate, open decision.

## Parent decisions
| Question | Suggested |
|---|---|
| Will you look at "Shared with me" with the child, once a term? | Yes. It decides whether the rest matters |
| Turn Google Chat off, and tell the child? (A7) | Yes. It is the one channel nothing keeps |
| Which parent owns project documents? | Whoever reads their email. Another parent can be an editor and choose "All comments" too |
| May classmates on ordinary accounts join a parent's document? | Yes, by name, for one project |
| If free accounts cannot use Docs, pay? | Decide after P1. Keeping documents in the school account is free |

## Running cost
- **This plan: £0.** No server work, storage or power.
- **If P1 fails:** about £85 a year for each child with VAT (an estimate).
- **The interface, if ever: £0** at one household's use (DOCUMENTED). Never choose the "Scaled" tier. The upkeep is the real cost.

## Privacy
- Step 1 looks at old messages from other people. Do it together, and copy nothing.
- With step 4, everybody in the document can see the parent is there. The parent gets other children's words by email, which our 7-day deletion does not touch. **Delete those emails when the project ends.** Never forward them.
- Emails arrive wherever the child is. Tell them so.
- The interface would fetch other people's stored messages, which looks more like reading post than a picture does. GUESS. Get legal advice on it before building.
- Words for the child: "Chat inside documents is off, because it disappears and nobody can check it. Comments still work. If we start a document for you, Google emails us when somebody comments in it, you too. If somebody is horrible, show us. You are not in trouble."

## Undo
- **Chat:** same page, choose "Inherit". Old document chat was never kept, so nothing returns.
- **Parent-owned document:** transfer it to the child in the sharing box [5]. If the child's free account cannot hold it (P1), leave it with the parent. Or set the file's comments to "None".
- **Interface, if ever built:** remove the app in the child's Google account, then the program and the key. Its rows go within `keptDays`.

## When to stop
- Step 1 finds nobody from outside, two terms running. Look once a year after that.
- T3 fails. Drop step 4 and rely on pictures. Do not reach for mail rules instead.
- P2 fails: chat stays in a classmate's file. Take the fallback (T11.4) and say so in the parents' help.
- Any step would need a school account's settings, a key for the whole domain, or a child's password. Stop there.
- A whole school year passes with no trigger. Close this topic.

**Links, opened 22 December 2026:** [[1]](https://developers.google.com/workspace/drive/api/reference/rest/v3/comments), [[2]](https://support.google.com/docs/answer/2494891?hl=en), [[3]](https://knowledge.workspace.google.com/admin/drive/turn-off-chat-in-docs-editors), [[4]](https://docs.cloud.google.com/identity/docs/editions), [[5]](https://support.google.com/drive/answer/2494822?hl=en), [[6]](https://support.google.com/docs/answer/91588?hl=en), [[7]](https://www.bennerdixon.com/blog/google-docs-notifications). Only [3] shows a full date.
