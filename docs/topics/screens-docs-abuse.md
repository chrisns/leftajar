# Abuse through a shared Google Doc: seeing who said what, and when

Date: 22 December 2026. Facts and a recommendation. No signed-in Google account was used, and nothing ran on a Chromebook.

Labels: **[read]** I opened the source and read the passage. **[tested]** I ran it today, on a desktop computer. **[assume]** needs proving on a real laptop. **[choice]** my judgement. All example names are invented.

## 1. The answer

**Take the picture every minute, and at the same moment copy the comments and chat shown on the page as text.** That is the smallest combination that shows who said what and when, and still has it after somebody deletes it. [choice]

| Part | What it gives | When |
|---|---|---|
| **A. The minute picture**, Docs, Slides, Sheets, Drive and Classroom included | Proof of what was on the screen, whatever the channel | Version one |
| **B. Text beside the picture:** posted comments, replies, suggestions and open chat, with the name and time Google shows | Searchable words and names. Survives deletion | Version one, once the test in section 7 passes |
| **C. Limit who can share with the child** (a Google Admin setting) | Narrows who can share. How far it blocks files coming *in* needs a test | When the managed accounts exist. Parents set it |
| **D. Google's own version history**, opened by a parent | Who typed which words in the document body [assume, long-standing Docs behaviour] | Already there. Nothing to build. Needs edit rights on the file [read, G10] |

**Do not use Google's programming interfaces (APIs) or admin logs in version one.** They do not keep the words of a deleted comment, they do not cover chat, and a parent has no rights over a school account.

**The key fact:** once a comment is deleted, Google's API returns it with no text [read, G1, G2]. Whatever we did not save at the time is gone from there. So saving has to happen on the laptop.

**Three things to fix or decide first**
1. **Do not shrink pictures to 800 pixels wide.** Comment names and times became unreliable (section 5).
2. **A trap to avoid: refusing every Google Doc by accident.** Signed out, a Docs page contained a Google sign-in frame. Sign-in is not on the "never picture" list today, but the earlier report wanted it there. If it is added, the present code would refuse any page with such a frame. Not yet checked signed in (section 5).
3. **Gmail is on the "never picture" list in the example settings.** I suggest taking it off, if a child has Gmail at all.

## 2. Every channel

"Picture" means visible *if that panel is open and on screen at the minute mark*.

| Channel | In a picture? | Readable as text by our extension? | Another way | After deletion |
|---|---|---|---|---|
| **Comments and replies** | Yes, with name and time | Very likely. They are ordinary page elements, unlike the body [read, S1; class names seen today, section 5]. Real threads not tested | Drive or Docs API; notification email | API keeps an empty marker, no text [G1, G2] |
| **Resolved comments** | Only if the comment history is open | Only while shown [assume] | API still returns the text [G1] | As above |
| **Suggestions** | Yes, in the text and beside it | The side card, probably. The words in the body, no | Docs API returns suggestion threads with an author [G2] | Not established |
| **Document body** | Yes, only the part on screen. **No names** | Not from what is displayed, which is drawn on a canvas [read, G3; tested]. Some of it sits in the page's source [tested]. The page can also fetch a plain text copy [tested] | Version history, which should show who [assume] | Version history, unless access or the file has gone |
| **Chat inside the document** | Yes, if the chat panel is open | Probably, while open [assume] | **None found** | Gone. History is not kept [read, U1] |
| **File and folder names** | Yes | Yes. The file name is in the tab title, which we already record | Admin log records old and new names [read, G4] | Our record keeps each title seen |
| **"Shared with me" in Drive** | Yes, when opened | Probably [assume] | Drive API lists files and changes, including shared ones [read, G5] | Vanishes if the sharer withdraws it |
| **Share message and notification email** | Yes, if Gmail is open and pictured | Not proposed | Google's email about a mention carries the comment, the name and the address [read, G6] | **The email should survive the comment being deleted** [assume] |
| **Slides and Sheets** | Yes, same as Docs | Comments likely the same. Body not checked | Their own APIs return comments [read, G7, G8] | Same as Docs [assume] |
| **Classroom comments** | Yes | Probably. School page not tested | No comments resource in the API's published list [read, G9]. Logs belong to the school | Teachers may see deleted ones. I could not open Google's page, so ask the school |
| **Version history** | Yes, if someone opens it | No | Built into Docs | People cannot delete Docs versions through the API [read, G10]. Close edits may be merged [read, G11] |

**Chat is the weakest point.** Nothing but our picture or our copied text will ever hold it. Chat code was still in the Docs page I loaded today, but whether the children's account types offer it needs a look.

**Body text has no names on it.** If one child types an insult into the page and signs it with another's name, the picture shows only the words. Version history should settle it, so open it before accusing anyone. It has limits: you must open it as someone with edit rights, normally the child's own account, and a child who can only comment on a classmate's file cannot see it [read, G10].

**Sometimes nothing gives a name.** If a file is open to anyone with the link, people can join anonymously [read, U1, G13]. Then we have the words and the time, but not who.

## 3. It depends on whose account and whose file

| Child is using | Picture and page text | API | Admin log |
|---|---|---|---|
| **Family Link account** | Yes, where our extension runs. Earlier work suggests the child may be able to turn it off there | Not researched | None. No admin exists |
| **Family domain, Cloud Identity Free** | Yes | Admin can grant access without asking each user [read, G12]. Not confirmed on Free | **Google's pages disagree.** See below |
| **Family domain, paid Workspace** | Yes | Yes | Expected, for files the family owns. The page does not list which paid editions count |
| **School account, inside the child's session** | **Yes. The only route** | No. The school decides | No. The school's log |
| **Family account, but the file belongs to a classmate** | Yes | Yes while the child has access | Mostly not. Outsiders' actions are logged by the owner's organisation [read, G13] |

The last two rows are likely homework cases, and there **only the laptop sees everything**.

**The disagreement about Free.** The editions table ticks "Drive audit log" for Cloud Identity Free [read, G14]. The Drive log page says most events are logged only for files owned by users on supported editions [read, G13]. The retention page says Drive logs matter "for Workspace only" [read, G15]. Assume no Drive log until a test account shows one.

**What the log would add.** It records that a comment was created, edited or deleted, by whom, when and in which file. I read its full field list: **there is no comment text and no comment number** [read, G4]. It normally arrives within minutes and is kept six months [read, G15]. External people show as anonymous unless the file was shared with them by name [read, G13]. Useful later as "Linden deleted a comment at 16:20". Not useful for what it said.

**Why not the API anyway?**
- Google warns that this kind of access covers "all of your users" [read, G12]. On a family domain that parents also use, that includes their own files. A stolen key on the home server would be far worse than a stolen picture.
- The design draft says the server holds no Google admin login. Keep that.
- To beat deletion it would have to check every shared file every minute, and would still miss chat.
- It gives a display name but leaves out the author's email address [read, G1].

## 4. How part B works

On the same minute tick, after the same privacy checks, the extension reads the page and sends a short list with the picture:

~~~
16:15  Rivers project (shared)     [picture]
  Linden Example   "4:12 PM Today"   your part is rubbish, go away
  Rowan Example    "4:13 PM Today"   that is not kind
16:21  No longer on the page: Linden's message. Last seen 16:20.
~~~

Rules: [choice]
- **Only posted messages.** Never read the box the child is still typing in.
- **Say "no longer on the page", never "deleted".** It may have been resolved, scrolled away or hidden with the panel.
- **Keep the name as Google shows it.** A display name can be anything, so it is a lead, not proof. The picture sits beside it.
- **If reading fails, say so:** "Picture only, text could not be read". Google can change its page without warning. An empty list must never look like "no messages".
- **No word alerts and no scores.** Group by document and show other people's names. A parent reads and judges.
- **It never moves time.** A Doc used for chatting still counts as homework until a parent decides otherwise. This list, with the picture, is how a parent would notice.
- **Same help-site, password and banking rules, and the same deletion date, as the picture.** The child sees the same list.
- **Add "Keep this" for parents.** Bullying often comes to light later, and pictures are deleted within days. Saving one item should be a deliberate act, shown to the child.

**Tell the children before it starts.** The earlier script promised "it does not keep what you type in your work or your messages". That is no longer true and must be rewritten.

**Other children's words are now stored.** They did not agree to it. Keep it short, never forward it casually, and do not put it in email or phone notifications.

### What one a minute misses

| A message is on screen for | Chance the timer sees it |
|---|---|
| 10 seconds | 17% |
| 30 seconds | 50% |
| 1 minute or more | Certain, if the page is in front and the panel open |

Also missed: a comment panel nobody opened, text below the fold, anything on a phone, tablet or friend's laptop, and chat while the panel was shut. The current code holds only 20 unsent pictures, so at one a minute a trip without internet longer than 20 minutes loses the oldest.

**Could be added later, not now:** noticing a new comment the instant it appears. That would catch quick deletions. It is an event trigger, so it waits for a decision.

## 5. What I tested today

**Google's own public sample document**, signed out, in desktop Chrome:

| Check | Result |
|---|---|
| Is the body readable as normal page text? | No. Three canvases, and the sentence I checked was not in the visible page text. It *was* in the page's source, as loaded. Whether that copy keeps up as people type was not checked |
| Google's hidden text layer for extensions | Not present by default. It turns on only for a short list of approved extensions [read, S1, S2]. **Do not pretend to be one** |
| Plain text copy from `/export?format=txt`, fetched from inside the page | Worked: 5,253 characters, the whole document, not only what was showing |
| Comment parts in the page's code | Named pieces for author, time, body and resolved state (for example `docos-anchoredreplyview-author`, `-timestamp`, `-body`). Shows how comments are built, not that reading a real one works |
| Hidden frames | One from `accounts.google.com`, one from `contacts.google.com` |

**The sign-in frame matters.** `pictures.ts` refuses a picture if *any* frame on the page is on the "never picture" list. The earlier oversight report put sign-in pages on that list. If the frame is also there when signed in, together they would mean **no pictures of Docs at all**, shown only as "This page is not pictured". Suggested rule: a help site in any frame still refuses; a "never picture" site refuses only if its frame is actually visible. Repeat the check signed in, where the frames may differ.

**Can comments be read in a saved picture?** I made a mock page with 14-pixel comments, 12-pixel times and 13-pixel chat, saved it four ways, and ran a desktop text recognition tool over each as a neutral reader.

| Saved as | Size | Result |
|---|---|---|
| Full width (1366), quality 60 | 37 KB | Every word right |
| Full width, quality 25 | 25 KB | One letter wrong |
| 1024 wide, quality 60 | 21 KB | One letter wrong |
| 800 wide, quality 50 | 14 KB | Names, times and several messages garbled. "That is not kind" became "that is rat sond" |

**Keep full width at quality 60.** The real page will be busier and larger. This was one mock page on one machine, so treat it as a guide.

A useful side effect: if Google ever breaks part B, text recognition on the home server could recover words from full-width pictures. That is a fallback, not a plan.

## 6. Settings worth having (parents only, not changed by me)

1. **Allow sharing only with trusted domains**, such as the school's. Google lists this for all Workspace and Cloud Identity editions [read, G16, G17]. On this setting users "can't share files with personal accounts" [read, G17]. That describes sharing outwards.
2. **Block files coming in** from everyone else. The same page offers this when outside sharing is off [read, G17]. Check the matching option for trusted domains.
3. **The cost:** the child cannot share a Doc with a friend on an ordinary Gmail address, and perhaps not receive one. A classmate on the school domain still can, so this narrows the problem and does not solve it.

It has no effect on a school account. For abuse there, tell the school: it owns the logs.

## 7. Prove it before relying on it

Two pretend accounts, mild invented messages, a real Chromebook. [choice]

| Test | Pass |
|---|---|
| Open a signed-in shared Doc for three minutes | Three pictures, none refused |
| Comment, reply and suggestion from the other account | Right name, time and words as text |
| Delete the comment after two minutes | Still in our record, marked "no longer on the page" |
| Delete it after ten seconds, five times | Note how many are caught. Expect about one |
| Chat with the panel open, then shut | Text while open. While shut, nothing, and no false "no messages" |
| Hide comments, resolve a thread, scroll away | Correct wording each time |
| Repeat in Slides, Sheets, Drive and Classroom | Write down which give text and which give only a picture |
| Repeat with the school account inside the session | Same as the family account |
| Type a comment but do not post it | Not in our text record. It may still be in the picture |
| Mention the child, then delete the comment | See whether an email arrives, where, and whether it keeps the words |
| Free account: look for Drive log events | Settles the disagreement in section 3 |

If the text test fails, ship the picture alone. It still answers the question.

## 8. For a parent to decide

1. **Picture Gmail and Classroom?** *Suggested:* yes. The brief exempts only help sites, passwords and banking. This overturns the earlier report, which listed mail and school platforms as private.
2. **Save the whole document's text too?** *Suggested:* not yet. It would catch words below the fold, but it copies far more than the screen, including other children's work.
3. **How long to keep pictures and messages?** *Suggested:* 7 days, plus "Keep this".
4. **Allow only trusted domains to share?** *Suggested:* yes, starting with the pretend account.

**If you find something:** save it first, then talk to the child, then tell the school. Do not delete the document or reply as the child, because version history may be the best evidence of who wrote what. [choice]

## 9. Not established

- Reading real comments, suggestions or chat on a signed-in page. Only the page's code was seen.
- Whether a free account can use Docs at all, already an open test in the migration report.
- Whether chat is offered to each account type now. My source on chat history is an undated university page that still mentions Hangouts.
- Where comment emails go for an account without Gmail. The free edition is described as being for people who do not need it [read, G14].
- How long Google keeps notification settings, trash or withdrawn shares, and what a child sees after a file is withdrawn.
- Google's help pages on chat, sharing, blocking a person and Classroom comments. They returned a robot check, which I did not try to get round.
- How common this is among young children. Common Sense Media says there have been "some reports" of bullying in shared Docs [read, U2]. I found no reliable figure.

## Sources

All opened 22 December 2026.

- G1. Drive API, comments: https://developers.google.com/workspace/drive/api/guides/manage-comments and https://developers.google.com/workspace/drive/api/reference/rest/v3/comments
- G2. Docs API, document resource (posts, suggestion threads, deleted): https://developers.google.com/workspace/docs/api/reference/rest/v1/documents
- G3. Google, canvas rendering, May 2021: https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html
- G4. Drive log events and their fields: https://developers.google.com/workspace/admin/reports/v1/appendix/activity/drive
- G5. Drive API, changes: https://developers.google.com/workspace/drive/api/guides/manage-changes
- G6. Google, comment emails, March 2022: https://workspaceupdates.googleblog.com/2022/03/more-information-in-comment-notifications-gmail.html
- G7. Sheets API, comments: https://developers.google.com/workspace/sheets/api/guides/comments
- G8. Slides API, comments: https://developers.google.com/workspace/slides/api/guides/comments
- G9. Classroom API, list of resources: https://developers.google.com/workspace/classroom/reference/rest
- G10. Drive API, revisions: https://developers.google.com/workspace/drive/api/guides/manage-revisions
- G11. Changes and revisions overview: https://developers.google.com/workspace/drive/api/guides/change-overview
- G12. Domain-wide delegation: https://knowledge.workspace.google.com/admin/apps/control-api-access-with-domain-wide-delegation
- G13. Drive log events, admin guide: https://knowledge.workspace.google.com/admin/reports/drive-log-events
- G14. Cloud Identity editions: https://docs.cloud.google.com/identity/docs/editions
- G15. Data retention and lag times: https://knowledge.workspace.google.com/admin/reports/data-retention-and-lag-times
- G16. Trusted domains: https://knowledge.workspace.google.com/admin/domains/allow-external-sharing-with-only-trusted-domains
- G17. Manage external sharing: https://knowledge.workspace.google.com/admin/drive/manage-external-sharing-for-your-organization
- S1. An extension author's account of reading a Doc, October 2026: https://github.com/guyberger/grok-read-aloud/pull/20
- S2. Another, on Google's approved list, September 2026: https://github.com/bee-san/hachidori/issues/323
- U1. Toronto Metropolitan University, chat in Google files: https://www.torontomu.ca/google/getting-started/google-drive/chatinfiles/
- U2. Common Sense Media: https://www.commonsensemedia.org/articles/7-surprising-apps-kids-can-use-to-chat-with-friends

Project files read: `docs/topics/oversight.md`, `ai-triage.md`, `homework-model.md`, `migration.md`, `docs/design-draft.md`, `prototypes/extension/src/pictures.ts`, `prototypes/contract/src/policy.ts`, `prototypes/contract/src/example.ts`. Nothing in `prototypes` was changed.
