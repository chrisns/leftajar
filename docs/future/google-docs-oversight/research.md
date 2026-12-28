# Shared documents: comments, chat and revision history through Google's own routes

Research, 22 December 2026. Nothing was signed in to, changed, installed or tested. Links were opened that day unless marked. Page dates are given where the page shows one.

**PROVEN** = seen working by us. **DOCUMENTED** = a Google or vendor page says so. **REPORTED** = a named user on a public forum says they saw it. **GUESS** = my reading. **There are no PROVEN claims here.** Nobody on this project has yet used a real shared document on a real managed account.

This adds to `docs/topics/screens-docs-abuse.md` (called "the abuse report" below), which already covers what each Google interface returns. Only corrections and new facts are here.

## Answer

1. **Pictures, and later the words copied from the page, remain the main method.** No official route holds chat, and none gives back the words of a deleted comment. That has not changed.
2. **The best official extra is email, not an interface.** Google already emails a document's owner when somebody comments. The child has no mailbox, and Google's mail settings can send post for such an address to a parents' mailbox. If it works, it is free, needs no code and no Google key on our server, and should keep the words after a deletion. **Try this first.** Untested.
3. **Google's interface for comments is now much better than the abuse report assumed,** but the push message contains no words, and a wide key would sit on the home server. **Do not build it now.** Build it only if one of the triggers below happens.
4. **If it is ever built, do not use domain-wide delegation.** Let the child's own account approve one read-only app that belongs to the family. The stolen key then opens one child's Drive, not everybody's.
5. **Version history is for a parent to open by hand.** One new weakness: a person with an *ordinary* Google account can now permanently delete the history of a document they own.
6. **Free accounts probably can make documents, if they sit on a domain that also has a paid Workspace licence.** On a free-only domain, people report they cannot. This is the first test, because the rest depends on it.

## What is new since the abuse report

| Fact | Label and source | What it changes |
|---|---|---|
| Google can push a message when a comment or reply is created, edited, resolved or deleted. Out of preview 18 May 2026 | DOCUMENTED [1][2] | "Check every file every minute" is no longer needed for files in a folder |
| That message holds the comment's number, the file's number and who was mentioned. **No words, and no author in Google's examples** | DOCUMENTED [1] | We must fetch the words straight after. A very quick deletion can still win |
| Comments made with "Assign to" send no message, though they can be fetched | REPORTED, tested by a developer, 29 September 2026 [3] | A gap a child could fall into by accident. A slow check would still be needed |
| The Docs interface can now read comment threads directly. Out of preview 30 September 2026 | DOCUMENTED [4] | A second way to read words. No better on deletion |
| New "Personal" type of app: one Google account, no Google review, no weekly expiry | DOCUMENTED [5] | Makes a small private app realistic. Limits below |
| Heavy use of the Drive interface becomes chargeable on 1 April 2027. The standard tier stays free and "never produces a charge" | DOCUMENTED [6] | £0 for us |
| Owners with a personal account can delete version history for good. Managed accounts cannot | DOCUMENTED [7] | A classmate's file, or one in the old Family Link account, can lose its evidence |
| A Google comment email opened in Gmail can show the *current* state of the thread, not the state when sent. A plain copy sits underneath | DOCUMENTED [8] | Corrects "the email should survive the comment being deleted". The words are in the raw message, perhaps not on the screen |
| A blocked person cannot share with you, but **you cannot block anyone on a trusted domain** | DOCUMENTED [9] | A cost of the abuse report's "trust the school's domain" idea: one unkind classmate could not then be blocked |
| Google can read a mail address "whose Gmail access is turned off" as unrecognised, and route it elsewhere | DOCUMENTED [10] | Makes the email route possible |

## Can a free account use Docs at all?

This is the project's biggest open question (`topics/migration.md`). I found real users, not just Google's tables.

| Set-up | What people saw | Label |
|---|---|---|
| Free account added to a domain with about 30 paid Workspace users | The account showed 15 GB and **created a file** (23 August 2022) | REPORTED [11] |
| Domain with only free accounts | "0 bytes" of storage. Could not create or edit files (August 2022, March 2023, May 2023). One older domain still had 15 GB | REPORTED [11] |
| Someone who dropped from paid to free | Told their existing files were too much (April 2024) | REPORTED [11] |
| Google's table | No storage of its own, but can use a paid licence's shared pool. Turning Docs creation on or off is listed for Free. Page updated 10 December 2026 | DOCUMENTED [12] |

**Reading it together:** same domain as at least one paid licence, probably yes. A separate free-only domain, probably no. GUESS, but every source points the same way. It also agrees with `topics/security-privacy.md`, which leaned towards the same domain. If a household's domain turns out to have no paid licence, plan for one or keep documents in the school account.

**Not a way out: Essentials Starter.** It is free and has Drive storage [13], but it is a team sign-up. The steps for taking control of the domain run through a paid upgrade and a billing deadline of 15 days [14]. One user found no route from Cloud Identity Free into it [11]. It also has no obvious place for our browser rules. Leave it alone. GUESS on the last point.

## Route by route

"Quick deletion" means a comment posted and deleted within about a minute.

| Route | Who said what | Chat | Quick deletion | Works off the laptop | Key on our server | Cost | Verdict |
|---|---|---|---|---|---|---|---|
| Minute picture | Yes, if on screen | Yes, if open | Sometimes | No | None | £0 | **Keep. The base** |
| Words copied from the page (0.3) | Yes, if open | Not yet | Sometimes | No | None | £0 | **Keep. Prove on a real document** |
| **Comment emails sent to a parents' mailbox** | Others' comments, with the address | No | Perhaps | Yes | **None** | £0 | **Try first** |
| Parent added to a shared folder | Yes, by opening the file | No | Only by email | Yes | None | £0 | **Good and open. Use for group projects** |
| Version history, by hand | Body text, with names | No | Not for comments | Yes | None | £0 | **Use before accusing anyone** |
| Comments interface, child's own approval | Yes, name only | No | Often, if pushed | Yes | One child, read-only | £0 | Later, on a trigger |
| Same, by domain-wide delegation | Yes | No | Often | Yes | **Everyone in the domain** | £0 | **No** |
| Revisions interface | Last editor of each saved version | No | No | Yes | As above | £0 | No. By hand is better |
| Drive log | That a comment was made or deleted, no words | No | Event only | Yes | Admin | £0 or paid | No |
| Vault, DLP, Workspace Studio | See dead ends | No | No | | | Paid | No |

## 1. Comment emails: try this first

**Why it might work**
- Google has said the owner of a document is emailed when *anyone* adds a comment, named or not. DOCUMENTED, but from August 2015 [15]. Today's help page offers three settings for each file: all comments, comments for you, none [16]. It does not say which is the default for owners. **Test.**
- For mentions, the email carries the comment, the person's name and, since March 2022, their address [17]. The interface leaves the address out [18]. DOCUMENTED. That the "all comments" email looks the same is a GUESS.
- A mail rule called Default routing can act on "non-recognised addresses". Google includes in that "a user whose Gmail access is turned off". The rule can swap the recipient for another address and record the original one [10]. DOCUMENTED. A free account has no Gmail, so it should count. GUESS.
- It needs a Workspace licence somewhere on the domain, because it is a Gmail setting. GUESS.

**What it would give:** an email when someone comments on the child's own document, even while the laptop is shut, and even if the comment is gone by the time anyone opens the file.

**What it would miss**
- Comments on a *classmate's* document, unless the child is mentioned, is already in the thread, or that file is switched to "all comments". The setting is one file at a time [16].
- **What the child writes.** Google says you are not told of your own edits [16]. The same is likely for comments. So this shows a child being targeted, not a child being unkind.
- Chat. Nothing sends chat.
- A deletion quick enough to beat the email. Whether Google waits before sending is not stated.

**Before turning it on**
- **Default routing matches the address it was sent to, not the sender.** It would catch *all* post for that child: clubs, password resets, and possibly a reply from a help service. I saw no sender filter on that page. So route to one separate mailbox with a filter that keeps only Google's comment emails and deletes the rest unread. If that cannot be made reliable, do not use this route. Children should be told never to give this address to a help service, and that their parents receive its post.
- Read the plain part of the message, not Gmail's live view, which can change [8].
- Tell the child, in one line on their page: "If someone comments on your document, Google emails us too."
- Do not feed it into Leftajar at first. A mailbox is enough to find out if it is useful.

**Related, for group projects:** a parent added to the project folder can switch a file to "all comments" and "added or removed content". The second emails what was added or taken out [16]. DOCUMENTED. This covers any child at home, and it is honest, because everyone can see the parent's name in the sharing list. It is a click for each file, so use it for a project that is worrying you, not for everything.

## 2. Version history: what a parent should know

- You need edit rights to see it [7]. Same as the abuse report.
- **Give it a name first.** The "delete history" commands spare versions that somebody has named [7]. An editor can name up to 40 in a Google Doc. So: open the history, name the version, then talk to anybody. DOCUMENTED. It does not protect against the owner deleting the file or taking away access, and the owner may be able to remove the name. GUESS.
- **Then make a copy.** File, Make a copy, tick "Copy comments and suggestions". It lands in the child's own Drive and stays if the classmate withdraws the original. The matching interface option copies *open* comments only [19], so assume resolved ones are lost. The copy starts a new history. GUESS on that last point.
- "Show editors" on a chosen sentence is not in Business Starter or free accounts [7].
- Google may merge versions [7][20]. "Typed by" on a merged version can be wrong for a single line. GUESS. Do not convict on one line.

**The revisions interface is worse than the screen.** Google warns its list may be incomplete for busy Google Docs, and that the screen may show more [21]. Each entry names one last editor [22]. Two people typing into one merged version would come out as one of them. DOCUMENTED for the parts, GUESS for the conclusion. **Do not build "who wrote this line".**

Browser add-ons such as Draftback replay every keystroke by reading Google's private data. That is not an official route, can break without warning, and would give a stranger's extension access to a child's documents. No.

## 3. The comments interface, if it is ever needed

**Triggers. Build only if one is true:**
1. Copying words from a real signed-in document fails, or keeps breaking.
2. Real trouble turns up on a phone, a friend's laptop or while ours is shut.
3. A parent has used comment emails for a month and wants both sides of the conversation.

**Whose key?** This matters more than the code.

| Choice | What a thief could read | Keeps working? | Notes |
|---|---|---|---|
| **Child's own approval, app marked "Internal"** | That child's Drive, and files shared with them | Yes, until revoked or unused for six months [23] | **Best fit.** Needs an organisation in Google Cloud. A parent must allow the app in the Admin console [24]. The child can see it in their Google account, which is honest, and could remove it, which we must report as a gap |
| A separate "reader" account, given the homework folder | Only that folder | Yes | Smallest harm. Misses anything outside the folder, and every classmate's file |
| "Personal" app [5] | The Drive of whoever made it | Yes | Only that one account can use it. Suits a reader account. Do **not** make it as a parent: it would open the parent's whole Drive |
| Robot (service) account, given the folder | Only that folder | Yes | Counts as outside sharing, and **cannot** be put on the trusted list [25]. Clashes with "trusted domains only" |
| App left in "Testing" | As approved | **No, stops after 7 days** [5][23] | A trap for a home project |
| Domain-wide delegation | **Every account on the domain, parents included** | Yes | Google itself says to avoid it if approval by the user would do [26] |

The permission to ask for is `drive.readonly`. Google lists no "comments only" permission for reading comments; the narrower ones cover only files opened with the app [27]. So even the best key can read every word of a child's Drive. That is the real price, not money.

**Smallest useful design** (about one small program, not a project):
1. Ask for changed files, then for comments changed since last time, once a minute while a file is active and once an hour otherwise. Google supports "changed since" on comments [28].
2. Save author name, time, words, file name. On the next look, if a comment is marked deleted, keep our copy and say "deleted since".
3. Only files shared with somebody else. Never the body. Never a file only the child can see: that may be a diary.
4. Same list, same deletion date and same child view as the copied words. Mark each row "from Google" or "from the screen".
5. If it stops, say "Google comments not read since 16:20". An empty list must never look like "no messages".

**Skip push messages at first.** They arrive through Google Pub/Sub, last 7 days at most before renewal, and need a folder or a single file to watch [1][29]. Files a classmate shares are not in the child's folders, so each would need its own watch. GUESS on that reading. The older kind of push needs a web address Google can reach [30], and a server kept at home has none. A once-a-minute check is simpler, and good enough.

**It is well inside the free limits.** One child, 30 active files, one check a minute: 30 calls at 100 units each is 3,000 units a minute. The limit is 1,000,000 for the project and 325,000 for one person [31]. Never opt in to the "Scaled" tier. If a cloud AI is ever let loose on it, new Google terms for AI tools start on 1 February 2027 [6]. Another reason to keep AI out.

**What the school products do.** GoGuardian uses delegation with this same read-only permission, looks every 10 seconds while the pupil is in the file, and does not look back at old documents [32] (15 November 2026). Bark's family page claims comments *and replies* on Google Docs [33], undated, which settles a question left open in `screens-others.md`, as far as a seller's page can. Bark is not sold in the UK (`buy-vs-build.md`). So the official route is real and used at scale. It is used by schools with a support contract and a legal basis we do not share.

## 4. Chat

- Google's page: chat "includes anyone viewing the file" and "the chats aren't saved" [34]. DOCUMENTED. No interface, log or export was found that holds it.
- Google Chat, the separate app, does have a full reading interface, and since 29 October 2026 one covering a whole organisation [2]. **That is a different product. I found nothing saying it includes chat inside documents.** Leave Google Chat off for children.
- I found no admin switch for in-document chat or for comments. One vendor says there is none for comments and sells an extension to hide them [35]. We could hide the chat button with our own extension, since chat is the one channel nothing keeps. **I would not:** it would push children to the document's body, where our copier reads nothing, and it would block honest group work.
- Chat is only offered when somebody else is in the file [34]. So a picture showing other people's round icons is a hint that chat was possible.

## Dead ends

| Idea | Why not |
|---|---|
| **Vault** (Google's legal archive) | Resolved and deleted comments are **not** in past versions, and an edited comment shows only its latest words [36]. DOCUMENTED. It fails at exactly our problem, and needs paid licences |
| **DLP word scanning** | Google lists comments as not scanned [37]. Not in free or Business Starter |
| **Workspace Studio** (Google's automation) | "File edited" does not start for a new comment [38] |
| **Apps Script** | No comment trigger: Docs scripts can start on "open" only [39]. A timed script could check each minute, with no key at home. But the lower daily allowance is 90 minutes [40], or 3.75 seconds a run at one a minute, and which allowance a free account gets is not stated. A fallback, no more |
| **Drive Activity interface** | Says a comment was added or deleted, by whom, with no words [41] |
| **Drive log** | Mostly only for files owned by people on supported editions [42]. The free position is still unsettled. No words either way |
| **Takeout** | Exports open and resolved comments [43]. By hand, slow, and deleted ones are not listed. Good for a one-off safe copy |
| **An official route into the school account** | None for a parent. The school owns it. Do not ask the child to approve our app there |

## Cost

| Item | Cost |
|---|---|
| Email route, version history, shared folder | £0 |
| Comments interface, checked each minute | £0 now and after 1 April 2027 on the standard tier [6] |
| Push through Pub/Sub, if ever | First 10 GiB a month free [44]. Whether it needs a payment card on file: not established |
| Free account cannot make documents | £5.90 a month for each child plus tax (`migration.md`) |

## Dates

| Date | What |
|---|---|
| 18 May 2026 | Comment push messages out of preview [2] |
| 30 September 2026 | Docs interface reads comments, out of preview [4] |
| 1 February 2027 | Google's AI tool terms start [6] |
| 1 April 2027 | Charges start for heavy Drive use [6] |

## Fairness

- **This reaches further than pictures.** Pictures cover one laptop with a sign on it. Email and the interface cover the account everywhere, including a friend's laptop or a phone. A parent needs to agree to that. Ask, then tell the child, before a test on a real account.
- **Classmates' words arrive without them knowing.** The open legal question in `screens-custody.md` section 7 (reading other people's messages) applies at least as strongly here. A server fetching stored messages looks more like reading post than a picture of a screen does. GUESS. Not legal advice.
- **A comment can be a child asking for help.** Follow `swarm/redteam/7.md`: no word alerts on this feed.
- It never moves time.

## Test it, on pretend accounts only

One pretend child (A) on the trial domain, free licence. One pretend classmate (B) on an ordinary Google account. Mild invented messages. A parent does the sign-ins and admin changes.

| # | Do | Pass |
|---|---|---|
| 1 | As A, make a Doc, type, reload, share it with B | Saved, with no storage warning. **If this fails, stop: decide on paying first** |
| 2 | Look at Tools, Notification settings in A's own Doc, untouched | Write down the default |
| 3 | A parent adds a Default routing rule for A's address only, to a spare mailbox. B comments, without naming A | An email with B's words, name and address. Time it |
| 4 | B comments and deletes after 5, 30 and 120 seconds, five times each | Count the emails. Open each one in Gmail, then "Show original". Note where the words survive |
| 5 | A comments on A's Doc, then on B's Doc. B replies | Which of the three send an email |
| 6 | Send an ordinary email to A from elsewhere | The mailbox filter deletes it unread. **Any miss fails the route** |
| 7 | As B, delete the history of B's Doc, once with a named version and once without | The named one stays |
| 8 | As A, copy B's Doc with comments, one open and one resolved. B then stops sharing | The copy opens. Note which comments it holds |
| 9 | As A, use "Assign to" for one comment | An email or not |
| 10 | Admin console, Drive log, a day later | Any comment event for A's file. Settles the free question |
| 11 | Remove the routing rule | Post stops arriving. Write down how long it took |

Do **not** test the interface until a trigger is met.

**Decision after the tests:** if 1, 3 and 6 pass, and 4 keeps the words at least at 120 seconds, offer it to a parent as an optional setting outside Leftajar. If 6 fails, drop it. If 3 fails, use a shared folder for group projects and leave the rest to pictures.

## Changes suggested to other files

Not made. For whoever owns them.

1. `docs/topics/screens-docs-abuse.md`, section 2, version history row: add "The owner can permanently delete the history if they use a personal Google account. Naming a version protects it from that."
2. Same table, notification email row: replace "The email should survive the comment being deleted" with "The raw message should keep the words. Gmail's own view may change."
3. Same file, section 6: add "Nobody on a trusted domain can be blocked by the child."
4. Parent help text for a found problem: "Name the version, make a copy with comments, then talk." Add it after the advice to save the picture.
5. `docs/topics/migration.md`, "Free or paid": add the user reports above. They favour a domain with a paid licence over a free-only one.

## Not established

- Anything on a real free account: the default notification, whether mail routing treats a no-Gmail account as unrecognised, delays, the look of the email.
- Whether a "view only" person can fetch comments. Google's roles page does not say. Assume edit or comment rights are needed.
- Whether a new comment shows up in Drive's list of changed files. If it does not, the program must check each active file.
- Whether a household's domain has a paid licence. The docs assume it.
- How common this is for primary-age children in the UK. One search found Ofcom and ONS surveys on online bullying, none asking about shared documents.
- Price of a Vault licence. Not pursued, since Vault does not do the job.

## Sources

Opened 22 December 2026. "Updated" is the page's own date.

1. Drive events, updated 3 September 2026: https://developers.google.com/workspace/events/guides/events-drive
2. Events release notes, 18 May and 29 October 2026: https://developers.google.com/workspace/events/docs/release-notes
3. Forum, assigned comments, 5 to 29 September 2026: https://discuss.google.dev/t/expected-workspace-events-api-behavior-for-google-docs-comment-assignments/394739
4. Docs release notes, 30 September 2026: https://developers.google.com/workspace/docs/release-notes
5. App audience: Internal, Personal, Testing: https://support.google.com/cloud/answer/15549945?hl=en
6. Usage tiers and dates: https://developers.google.com/workspace/guides/quota-usage-tiers and Drive release notes, 24 November 2026: https://developers.google.com/workspace/drive/release-notes
7. Version history help: https://support.google.com/docs/answer/190843?hl=en
8. Vault data types, section on dynamic email: https://knowledge.workspace.google.com/vault/getting-started/supported-services-and-data-types
9. Blocking people in Drive: https://support.google.com/drive/answer/10613533?hl=en
10. Default routing: https://support.google.com/a/answer/2368153?hl=en
11. Forum, free edition and Drive storage, August 2022 to April 2024: https://discuss.google.dev/t/in-a-google-cloud-identity-account-free-edition-unable-to-activate-storage-for-google-drive/91145
12. Cloud Identity editions, updated 10 December 2026: https://docs.cloud.google.com/identity/docs/editions
13. Choosing an edition: https://support.google.com/a/answer/6043576?hl=en
14. Setting up Essentials: https://knowledge.workspace.google.com/admin/getting-started/editions/set-up-essentials-for-your-domain
15. Owner notifications, 10 August 2015. The change it announces was paused; the statement about owners describes how it already worked: https://workspaceupdates.googleblog.com/2015/08/new-owners-receive-all-notifications-in.html
16. Docs notification settings: https://support.google.com/docs/answer/91588?hl=en
17. Comment emails, 3 March 2022: https://workspaceupdates.googleblog.com/2022/03/more-information-in-comment-notifications-gmail.html
18. Drive comments, updated 6 November 2025: https://developers.google.com/workspace/drive/api/reference/rest/v3/comments
19. Copying comments, 2 September 2026, in the Drive release notes: https://developers.google.com/workspace/drive/release-notes
20. Changes and revisions: https://developers.google.com/workspace/drive/api/guides/change-overview
21. Managing revisions, updated 3 September 2026: https://developers.google.com/workspace/drive/api/guides/manage-revisions
22. Revision fields: https://developers.google.com/workspace/drive/api/reference/rest/v3/revisions
23. When approvals expire: https://developers.google.com/identity/protocols/oauth2
24. Which apps may read Workspace data: https://knowledge.workspace.google.com/admin/apps/control-which-third-party-and-internal-apps-access-google-workspace-data
25. Trusted domains: https://support.google.com/a/answer/6160020?hl=en
26. Delegation best practice: https://knowledge.workspace.google.com/admin/apps/domain-wide-delegation-best-practices
27. Drive permissions: https://developers.google.com/workspace/drive/api/guides/api-specific-auth
28. Listing comments: https://developers.google.com/workspace/drive/api/reference/rest/v3/comments/list
29. Subscription lifetimes: https://developers.google.com/workspace/events/reference/rest/v1/subscriptions
30. Older push messages: https://developers.google.com/workspace/drive/api/guides/push
31. Drive limits: https://developers.google.com/workspace/drive/api/guides/limits
32. GoGuardian, 15 November 2026: https://docs.goguardian.com/products/beacon/domain-wide-delegation-beacon-admin
33. Bark, Google Drive, undated: https://www.bark.us/app-overview/google-drive/
34. Chat in a file: https://support.google.com/docs/answer/2494891?hl=en
35. xFanatical, a vendor, on comments (seen in search only): https://xfanatical.com/blog/disable-comment-in-google-docs-editors/
36. Vault search, comments in versions: https://knowledge.workspace.google.com/vault/search/use-vault-to-search-google-drive-meet-and-sites
37. DLP for Drive: https://knowledge.workspace.google.com/admin/security/about-dlp-for-drive
38. Workspace Studio starters: https://support.google.com/workspace-studio/answer/16765661?hl=en
39. Apps Script events: https://developers.google.com/apps-script/guides/triggers/events
40. Apps Script quotas: https://developers.google.com/apps-script/guides/services/quotas
41. Drive Activity fields: https://developers.google.com/resources/api-libraries/documentation/driveactivity/v2/python/latest/driveactivity_v2.activity.html
42. Drive log events: https://knowledge.workspace.google.com/admin/reports/drive-log-events
43. Exporting documents: https://support.google.com/docs/answer/9759608?hl=en
44. Pub/Sub pricing: https://cloud.google.com/pubsub/pricing

Project files read: `topics/screens-docs-abuse.md`, `topics/migration.md`, parts of `topics/screens-others.md`, `topics/security-privacy.md`, `topics/screens-custody.md` and `swarm/redteam/5.md`, `must-fix.md`, and the 0.3 snapshot's `find/README.md` and `find/src/in-docs.ts` (search results only).
