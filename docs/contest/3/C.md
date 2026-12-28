# Unkind messages in shared documents

23 December 2026. Nothing here has met a real signed-in Google document or a Chromebook.

## 1. The answer

**Do not build a detector. Show the new words that turn up in a shared document, to the child and the parents alike, and let people judge.** Three sources, all from a document the child has open:

1. **Comments**, read from the document's own download (the web export behind File, Download, Web page; that they match is a GUESS), so it does not matter whether the comment panel was open.
2. **Words that appeared in the document since this laptop last read it.** Nothing lists these today: an insult typed into the body itself is at best somewhere in a picture.
3. **The minute pictures**, unchanged, plus a child's button, "Someone was horrible to me".

The software never says unkind, never scores, never marks a word, never sends an alert and never takes time. It accuses nobody, so it raises no false alarm. The price is that a parent must read.

## 2. Why this and not the obvious things

| Obvious thing | Why not |
|---|---|
| A word list | On 12 harmless sentences I wrote, the list in `leftajar-next/find` marked **10** ("delete this paragraph", "meet me in the library", "rubbish bin"). On 8 unkind ones in ordinary words ("nobody wants you in this group", "you cant sit with us") it marked **none**. Sentences chosen to show how it fails, not a rate. Ship it off for documents |
| Copying comments from the screen only (what is built) | A comment that is not on screen is not copied. Run: with comments and chat "shut" and no time in the picture, `gatherMessages` returns **no messages row and no "not read" warning** for that document (its pictures are still there). Words typed in the body are not listed |
| An AI judge | Sends children's and classmates' words to be judged, needs tuning, and will be wrong about friends' banter. Not worth doing |
| A Google key at home, or comment emails | `docs/future/google-docs-oversight` advises against both for now: broad access, or a mail rule over all the child's post |

## 3. Exact behaviour

**When it reads.** Only a `docs.google.com/document/` tab that 0.1's own check already allows to be pictured. Once when first pictured, each minute it stays in front, and once on leaving. It never opens a document, a panel or a list, and never looks through Drive.

**How.** A function in the tab fetches `<the tab's own path>/export?format=html` with the child's own sign-in. No new permission (0.1 already has `<all_urls>`), no Google key, no Cloud project, no class names, nothing read from the canvas. If Google's redirect blocks a fetch from the tab, the worker fetches and an offscreen page parses (not built).

**What stays on the laptop.** For each document, salted fingerprints of its lines and comments. Never the document.

**What goes home.** Comments not sent before, and which have gone. New lines **only from the first reading after they come back**, never from readings made while they are there. A new line naming a help service is not sent, as the picture reader already does. All sealed, and deleted with the pictures.

| What happened (if tests 1 and 2 in section 7 pass) | What parent and child see |
|---|---|
| Comment or reply, panel shut or open | Listed under the document, in its thread |
| Comment gone from a later download | Stays in our list: "no longer in the download". Never "deleted by" anyone |
| Comment posted and removed between two readings | **Silent.** The picture may have it |
| Words typed into the body while the child was away | Listed: "New since 16:10 yesterday, when this laptop last looked" |
| Words typed by someone else while the child is in it | **Not listed.** The child sees them, pictures hold what was on screen, and the button keeps the whole text |
| Words already there the first time this laptop sees the document | For the first 14 days after install: "34 lines were already here, not listed". After that: listed, folded |
| Download refused, sign-in page, comment markers with no comments found | "This document could not be read", with the count of pictures to look at. Never an empty list |
| Google renames the comment parts altogether | Comment words come through as new lines. Noisy, not silent |
| Chat in the document | Turn Google Chat off for the children's unit, as `tune/11.md` decided. Until proven, "look at the pictures" |
| Slides and Sheets | Not covered by this. Pictures, and the existing comment copier |
| A phone, a friend's laptop, a document never opened here | Nothing |

**Display.** One block per document: its title, then comments, then new lines. Page order, nothing ranked, first ten shown and the rest behind "and 43 more". Beside each block: "This does not say who wrote it. Open the document's version history together." A name is added only where the existing on-screen copier saw the same words with a name (the web download is not expected to carry names, not checked). No notification, no email, no badge. Where the download was read, the older "not read" line for that document's comments is dropped, so a warning stays rare enough to mean something.

**Wording for parents, once, above the list:** "These are words that turned up, most of them ordinary. Look together before deciding anything. Do not reply as them or delete anything."

## 4. The child

- **Told before it starts:** "When you have a Google Doc open, Leftajar also reads its comments, and words that turned up while you were away. You see exactly what your parents see."
- **Same list, same moment**, on their own page. Nothing is for parents only.
- **"Someone was horrible to me"** (the contract already has this flag). On a document it also takes one full reading, whole text included, and marks it Keep. Their choice, their evidence, and it survives deletion.
- **"That was a joke between us"**: adds their words to a block. Hides nothing.
- **Not copied:** a comment still being typed (it is not in the download), and their typing while they are here. Three honest exceptions: words they wrote on another device, their last few seconds if the closing read fails, and their own older words in a document first seen after day 14.
- **Other children's words** are stored. Kept as short a time as pictures, never forwarded or put in a notification.

## 5. Evidence

**PROVEN (run today, made-up data).** A reader of 25 lines of code and a 5-line "what was added" function, in headless Chromium with the download faked at a `docs.google.com` address. All passed:

1. Comment and reply read with no comments panel on the page; comment text is not counted as body.
2. A new comment shifts the marker letters and no old line looks new.
3. After an absence: a changed line, a new line and a second copy are listed; moved lines are not.
4. A sign-in page served as 200 is "unreadable".
5. A refused download (403) is "unreadable".
6. A comment marker with no comment found is "unreadable".
7. Renamed comment parts: the words still come through.
8. **A limit, shown:** if the last reading misses the child's final words, they are listed as new next time.
9. A second signed-in account (`/u/1/`) is read at its own path.

The lab script is not kept with this note. Not built or tested: timing, fingerprints, storage, sending, the pages, and anything inside an extension.

The fake export copies the shape described in Blot's converter [1]. So this proves our logic, **not** that Google sends that shape to a child's account.

Also PROVEN by the same script: the word list counts and the existing copier result in section 2, using the unchanged files in `leftajar-next/find/src`.

**DOCUMENTED (read 23 December 2026):**

| Claim | Source |
|---|---|
| The HTML export puts each comment, with its replies, at the end, with numbered markers in the text | [1], a working converter with a test file. Also [2], 8 September 2026, updated 2 October |
| A download through the web export route includes resolved comments, at least as text | [3], an extension author's README, undated. One source, their claim |
| Docs exports can include open and resolved comments and suggestions | [4], which does not say by which route |
| Chat in Docs is not saved | [5] |
| Turning the Google Chat service off turns off chat inside Docs | [6], 17 December 2026 |
| Through the Drive interface a deleted comment has no content | [7] |

**Someone else's test, not repeated:** `/export?format=txt` fetched from inside a public document, signed out, returned the whole body (`docs/topics/screens-docs-abuse.md`).

**GUESS:** that the redirect allows a fetch from the tab; that a signed-in private document, a classmate's document and the school account all download the same way; that author names are absent; that suggestions appear usefully; that the closing read works; size and speed; whether Google records each read as a download.

[1] https://github.com/blotcms/blot/pull/2976
[2] https://constly.com/blog/google-docs-to-markdown/
[3] https://github.com/HartreeWorks/extension--google-docs-comment-exporter
[4] https://support.google.com/docs/answer/9759608?hl=en
[5] https://support.google.com/docs/answer/2494891?hl=en
[6] https://knowledge.workspace.google.com/admin/drive/turn-off-chat-in-docs-editors
[7] https://developers.google.com/workspace/drive/api/reference/rest/v3/comments

## 6. Cost

- **Money:** £0.
- **Code (GUESS):** 200 to 300 lines with tests: the reader, storage and timing in the worker, one new panel in the contract, one block on the two pages.
- **Load:** one download a minute while a document is in front. If a read takes over 2 seconds or 2 MB, drop to arrive and leave only, and say so.
- **A school account,** if there is one: the school's logs may show repeated downloads (GUESS). Off for any second account until the parents choose.
- **Fragile:** the web export address is not a promised interface. If it breaks, the block says "could not be read". The official fallback, Google's Drive interface [7], needs a Cloud project and (GUESS) permission to read all the child's Drive, so do not build it in advance.
- **Parents' time:** unknown. This is the real cost.

## 7. How to prove it

Pretend accounts only. Stop at the first step that fails and keep pictures alone.

| # | Test | Pass | Takes |
|---|---|---|---|
| 1 | **No code.** One document: comment, reply, resolved comment, suggestion, a deleted comment. File, Download, Web page. Open the file | Comment, reply, resolved all there; deleted one gone. Note names and suggestions | 15 minutes |
| 2 | Child's Chromebook: run the reader in the tab, own document, a shared one as commenter and as viewer | Right text each time | 30 minutes |
| 3 | Owner turns off download for viewers and commenters | "Could not be read", not empty | 10 minutes |
| 4 | Child away; other account types an insult mid-paragraph, adds a line, moves a paragraph. Child returns | Exactly the two listed | 10 minutes |
| 5 | Type, then close the tab within seconds, five times | Count how often their own words show as new. More than 1 in 5: fix before use | 10 minutes |
| 6 | A document with 20 pictures | Under 2 seconds, typing not slowed | 10 minutes |
| 7 | Drive activity and admin log after ten reads | Write down what appears | 10 minutes, then a day |
| 8 | One week, each child | A parent reads it all in five minutes and the child agrees the list matches what they were told | a week |

Build order: test 1 first. It decides the comment half for nothing.

## 8. What it gives up

- It does not find unkindness. It puts candidate words in front of people.
- Live insults typed into the body while the child is there are not listed. Listing them means copying the child's own typing too.
- A child being unkind **in the body text** while typing is not listed either. Their comments are.
- Anything posted and removed inside a minute, or read only on a phone.
- Whole-group projects will produce long blocks of innocent new lines. "Without crying wolf" holds; "without effort" does not.
- No names for body text, and perhaps none for comments.
- Words in pictures and drawings, and Slides and Sheets body text.

## 9. For the parents

1. Read any school-account documents too, knowing the school may see it? *Suggested: no, at first.*
2. After 14 days, list what was already in a newly seen document? *Suggested: yes, folded.*
3. Word marks on documents? *Suggested: off.*
