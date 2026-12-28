# Screens: a picture a minute, and what we do with it

Leftajar, version one. 22 December 2026. The detail is in `contract/`.

**State today:** all the parts exist and are joined in `app/`. They work together in Chromium on a desktop computer, with invented pages: `npm run evening`. Nothing here has run on a Chromebook, on a real signed-in Google Doc, or on a home server.

## What it is for

1. **See what the laptop is used for**, homework pages included.
2. **Help the parents judge homework or own interest.** The same page can be either, so the site alone does not decide. Parents judge from the pictures before and after. Software may group and suggest. It never gives or takes time.

The children are told before the first picture, and see their own.

## The rules

1. **One picture a minute while in use, on a plain timer.** In use means unlocked, and one of: input in the last two minutes, a tab making sound, or a video playing. The time clock must use the same answer.
2. **Every picture is kept** until its last day. Never drop or fold by likeness: a new comment barely changes a picture. A page that folds pictures must say when they are not the same file.
3. **Full width, JPEG quality 60.** Smaller made names and messages hard to read.
4. **Never pictured:** help sites such as Childline, password boxes, banking, and pages parents list. If the laptop cannot check, it takes no picture.
5. **A gap gives no reason**, to anyone.
6. **A page that could not be read never looks like "no messages".**
7. **Only a named parent moves minutes,** as a separate line. The first count is never rewritten.

## Gaps

A gap must be honest, yet not reveal a visit to Childline. So:

- A minute with no picture sends **nothing**. The server sees an empty minute, the same as a shut lid.
- Everyone reads the same words: "No picture this minute".
- Reasons exist only in `#contract/laptop-only`, for the laptop's own code and tests. The contract has no field for one.
- Five empty minutes in a row end a session, so a long private visit looks like a break.
- **One labelled exception:** "Something outside Chrome was in front". We cannot picture Android apps.
- A real fault is reported once for the day, without times.

Parents should not question a child about gaps.

## A minute is not a tab

The parent wants the whole screen, and Google blocks the direct route today. A minute holds one or more pictures, the windows' positions, and other open pages by name.

| Method | When a window must not be pictured |
|---|---|
| **Each window on screen** (version one) | That window is a grey "Not pictured" box. The rest stays. A page still loading or a failed picture looks the same |
| **True whole screen** (allowed for, not built) | The whole minute is skipped. Windows move, so blacking out an area is not safe |

If every window is private, the minute sends nothing. Hidden private pages are left out of the list.

## What one a minute misses

| On screen for | Chance of being pictured |
|---|---|
| 5 seconds | 8% |
| 20 seconds | 33% |
| A minute or more | Near certain, if that picture works |

Also missed: words typed into a document itself, unless read from its picture as "name: words"; background tabs, half of a split view, floating video, shut comment panels, text off screen, Android apps and other devices.

**Known gaps.** Pictures cannot catch everything, so the parents should know:

- The rule that protects help sites can also keep another page from being pictured. The rule stays: a help site is protected even where we cannot see how it is shown.
- Chrome refuses a picture of some pages. After ten such minutes the day says pictures were not working.
- Private pages, files opened from the laptop and anything outside Chrome are not pictured.
- A message up for only part of a minute can be missed.

**Could be added later**, if two weeks show a real miss: an extra picture when a comment or chat message arrives. `why` has one value, `timer`, so a new trigger is a deliberate change.

## The parts

| Folder | Job | Must get right |
|---|---|---|
| `capture` | Timer, checks, picture, page text, queue, sign | Check every frame and password boxes before and after. Give up after 5 seconds. Aim for the middle half of the minute, so a small delay cannot leave a false gap, and draw the second by lot each hour, so a child cannot learn it |
| `store` | Accept, seal, group, delete, keep, lock away | See below |
| `find` | Messages list, reading words from pictures, highlights, suggestions | Highlights are never alerts and never change the order |
| `review-a`, `review-b` | Two tries at the parents' and child's pages | Pictures first, suggestion under them, nothing preselected |
| `app` | Joins them: the server, one set of pages from the two tries, the child's page in the extension, and the test evening | A page that was not read must say so |
| `fixtures` | One invented afternoon, with pictures | No real people, no real cruelty |

**Capture queue.** One database record per minute, up to 3,000 pictures or 300 MB, none older than 7 days. The server answers **have it**, **discard** or **retry**. The laptop deletes its copy only through `mayForget`, which checks fingerprints. "Discard" stops one refused page blocking everything behind it.

**A trap:** a signed-out Google Doc had a hidden Google sign-in frame. A help site in any frame stops the picture. Other never-pictured sites stop it only if their frame is visible. Otherwise Docs might never be pictured.

**Store duties**

- Recompute each fingerprint. A mismatch is "retry".
- Seal pictures, page addresses, titles and words with `age` on arrival. The key is unlocked by a parent's passphrase and held in memory only.
- Clean up before answering anyone, and skip held pictures.
- Of the pictures, back up only kept ones. Keep the sealed list of locks beside the backups, and apply it when one is put back.
- Say when a day has something to say: a call for help nobody opened, pictures that failed, or pictures this computer could not save.
- Take who is asking from the sign-in, never the request.
- Check a correction against the minutes really charged.

## Page text

On the same tick, copy posted comments, replies, suggestions and open chat, with the name and time Google shows. Never the box someone is still typing in. Each panel is **read**, **shut** or **unreadable**. If text fails, the picture still goes.

A message that disappears is "no longer on the page", never "deleted". A name is a lead, not proof.

**Untested on a real signed-in Doc.** If it fails there, ship pictures alone.

## Homework or own interest

- **A label** is homework, personal or not sure, set by the child or a named parent. It covers a stretch of time, not a session, because late pictures regroup sessions.
- **Whose answer stands:** a parent's over the child's. If parents differ, homework wins. A parent's "not sure" leaves the child's word standing. If nobody looks, nothing is taken.
- **A suggestion** lists plain facts with the pictures that show them, such as "Went back to the report twice". It needs five pictures and two kinds of fact that agree, or it says "can't tell". No score.
- **A correction** needs a parent's own label and names the day it applies to. Giving back needs "homework". Taking needs "personal", and is off until the parents turn it on.

## When something is wrong

- **Flag:** raised by a person. The child picks from five choices, with no typing. Nothing is sent until they say yes.
- **Highlight:** made by software, for a listed word, new name or new site. It never says who wrote it.
- **Keep this:** holds ten minutes before to five after, with fingerprints, a factual note and a review date. The child sees it.
- **Lock this away:** for a naked or sexual picture of anyone under 18. Not a kind of Keep. Nobody opens, exports or backs it up. That page is never pictured again, and the parent is told so. An older backup cannot undo a lock. See `screens-custody.md`, section 6.

## What the child sees

The same `Day` parents get, with the same suggestions, plus pictures still waiting on the laptop and which parent looked. Locked pictures appear only as a count.

## Before a real child is pictured

Sealing, named sign-in, Keep, Lock away, password check, bank list, and the cards read together.

**First tests on a real laptop:** an hour gives about 60 pictures; a shared Doc is pictured and readable; its comments copy as text; a help site and a failed picture cannot be told apart anywhere.

## For the parents to decide

| Question | Set for now |
|---|---|
| Days kept | 7 (one study said 14) |
| May a wrong claim take minutes? The studies disagree | No, give back only |
| May parents search the words? The studies disagree | No. If yes, each search is recorded for the child |
| Label "outside Chrome" minutes? | Yes, that one only |
| Is curiosity free, and for how long? | Not in the contract |
| Picture video calls? | Not set. Suggested: no |
| Picture search results? | Yes, so searches show. Tell the children |

**Assumed:** several windows behave on ChromeOS as they did on a desktop computer. Joining these types to `../contract` is later work.

## For builders

- One `package.json` serves every folder. **Do not run `npm install` in a part**; ask for a dependency.
- Import `#contract` and `#fixtures`. Store, find and review must not import `#contract/laptop-only`.
- Use Node's own SQLite. For reading pictures, call the `tesseract` program and fail loudly if it is missing.
- Run `npm run check -- store` (your folder).
- Anything not real must throw, and be listed in that folder's README.
