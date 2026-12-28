# Finding unkind messages in shared documents

23 December 2026. **PROVEN** = run today, on a desktop computer, on made-up data (nothing here has met a real signed-in Google document). **DOCUMENTED** = a page or source code says so. **GUESS** = nobody has checked.

## The answer

1. **Software does not decide what is unkind.** A parent gets every comment, from everybody, once, newest first. No alerts, scores, colours or marked words. No comment is filtered, so no filter can miss one. No software accuses anybody, so it cannot cry wolf about a child.
2. **Read the comments from the file, not from the screen.** The laptop asks the document for its Word copy, with the child's own sign-in, and reads the comments out of it.
3. **The minute picture stays** as the second witness. It does not depend on any of this.
4. **Never trust silence.** A planted comment must come back every few hours, or the page says reading is broken.
5. **Do the free checks first.** If nobody outside the home shares documents with any child, build nothing.

Why no judging software (PROVEN, `find/scripts/measure.ts --from-saved` in `leftajar-next/trial`): the word list marked **5 of 17** unkind drawn pictures. In the earlier study it marked **0 of 12** unkind pages in ordinary words and **5 of 12** friendly ones. And there is little to read: `tune/11.md` records 1 new line in the second drawn Monday (not rerun). A real week is a GUESS.

**Tell the children before it starts.** It now keeps comments and new writing as text. Any line that says it does not keep what they type must be rewritten.

## Step 0: no code, about 20 minutes

| | Do | Decides |
|---|---|---|
| 1 | With each child, open "Shared with me". Has anyone outside the home shared a file or commented? | If no: stop here. Pictures are enough. Look again next term |
| 2 | Turn Google Chat off for the children's unit, if the switch is there. That turns off chat inside documents too (DOCUMENTED [1]), which is never saved (DOCUMENTED [2]) | Removes the one channel nothing can keep. Tell the child. It does nothing on any school or old account |
| 3 | On a parent's document, from a second account: one comment, one reply, one suggestion, one comment then resolved. Then File, Download, Microsoft Word. Open it | Which of the four are there, with names? **This decides whether to build** |
| 4 | In the same document, replace `/edit` and what follows with `/export?format=docx`. Feed that file to the reader (command below) | This is the address the code uses, and it may not match File, Download. Every planted item, right name, or do not build |
| 5 | Repeat 3 and 4 signed in as a commenter on a document shared by the other account | Whether a classmate's file can be read |
| 6 | For a shared home project, a parent makes the document and shares it | Google should email the owner about comments, on any device (GUESS: test in 3) |

## Exact behaviour

**Which files.** Google Docs that a laptop has had open: addresses like `docs.google.com/document/d/ID`. Nothing else is ever fetched, and only if 0.1's own check said the page may be pictured. A parent may close one document by its address: it is then not fetched.

**Which account.** The extension cannot tell a school account from another by the address. So only the first account is read (no `/u/` or `/u/0/`, which should be the managed one: GUESS). Addresses with `/u/1/` and up stay pictures only unless a parent switches them on, after telling the school if it is a school account.

**The fetch.** The extension's worker asks for `.../d/ID/export?format=docx` with cookies. It opens no tab and clicks nothing.

| When | Why |
|---|---|
| Each minute tick while the document is in a visible window | Catches anything that stays a minute |
| Once when its tab closes or moves on | The last word before leaving |
| At sign-in and every six hours, for the 50 documents opened most recently | Comments added when nobody had the document open, by anyone, on any device |

Whether the managed profile lets a child add a second account is a GUESS.

If Google answers "too many requests", that file's gap doubles, up to 15 minutes, and the page says so. A file over 20 MB is not read, and the page says so.

**What is accepted.** A good status, a real zip, and a `word/document.xml` inside. A sign-in page, a refusal or anything else is **not read**. It is never "no comments".

**What is kept.** Comments, replies and suggestions: name, date, words, resolved if the file says. Also **new writing**: paragraphs not seen in that file before, folded away (the first read is the whole document). It is a per-child switch and your choice: earlier research advised waiting, I recommend on, because children can chat by typing into the page itself. The laptop keeps only fingerprints of lines. The whole document never leaves it. Stored sealed, deleted with the pictures, shown to the child in the same form. A line of new writing that names a help service is dropped. No help site is fetched.

**What the parent sees**, per child:

~~~
Messages                      reading last proved today 07:58
Rivers project                                       [picture]
  Linden Example   Tue 16:12   your part is rubbish, go away
    Nell Example   Tue 16:13   that is not kind
  Linden's comment is gone since 16:20 (deleted or resolved)
  New writing, 14 lines (folded)
3 other documents read, no comments
Volcano poster: not read since Tue 16:12 (the owner does not
allow downloads). Look at its 6 pictures.
~~~

- New since the last look comes first. A repeat is the same file, name and words, counted, so two identical insults stay two. The date is shown but not used for matching (whether Google keeps it steady is a GUESS).
- The child's own comments are shown in place, because either side can be unkind. A parent types the child's display name once. It only indents. It never hides, since anyone can use any name.
- "Not read" is one line per document per day, not one per picture. There is no empty box without "read, no comments" and a time.
- No notification to anybody. It is part of the weekly look with the child.

**The canary.** A parent makes "Leftajar test", shares it with each child as commenter, and writes one comment, one reply, one suggestion and one comment that they resolve. Each laptop fetches it at sign-in and every six hours through the same code. All that Step 0 showed should survive must come back.

- Pass: "reading last proved" moves on.
- Fail: "Messages are not being read since 07:58. Read the pictures." Everything read after the last pass is labelled "may be incomplete".
- No pass on two days when the laptop was used: the same words.

**What goes.** If Step 0 and the real test pass, delete the screen copier from the message path (`find/src/in-docs.ts`, `find/src/copy.ts`). Picture reading stays only for documents marked "not read", as today's fallback, labelled "read from a picture". Chat markers no longer decide anything, which removes the risk in `tune/11.md` that every document says "Not read" once chat is off.

**Why not rely on reading the screen.** PROVEN today: on the project's own drawn page, rename the thread and post class names and `readDocs` answers **comments shut**, three messages gone. The parents' list then depends wholly on reading the picture. It caught my copier run's one such drawn case, but when picture reading gives no line under a time (off, failed or misread) there is **no message row and no warning at all**, where "unreadable" gives "Not read in 1 picture, so look at them". It also needs the panel open, and "shut" is what it already says for 17 open, empty panels, so a renamed one cannot be told apart.

**Why not Google's Drive interface.** It is the better contract: it can list files never opened (recorded in `screens-docs-abuse.md`), marks comments resolved and says which author is "me" (DOCUMENTED [3] [4]). But the permission it needs covers the whole Drive (scopes [5], and `future/google-docs-oversight/challenge.md`), it covers only the account the extension signs in with, and it needs a Google Cloud project. A free managed account has no storage of its own (DOCUMENTED [6]), so the shared documents may well sit elsewhere (GUESS). **Use it instead if Step 0 shows the Word copy drops something that matters and the documents are in the family account.** A deleted comment has no words there either (DOCUMENTED [3]).

## When a part fails

| What fails | What the parent sees | Loud or silent |
|---|---|---|
| Google refuses, signs out, changes the address, sends a web page | "Not read", with pictures to look at | Loud |
| The owner or school blocks downloads (DOCUMENTED [7] [8]) | "Not read", once, then a standing label "pictures only" | Loud |
| The Word copy stops carrying comments | Canary fails within six hours of laptop use. Earlier reads are relabelled | Late, then loud |
| Canary deleted, unshared or never run | "Not proved" after two days of use | Late, then loud |
| Third-party cookies blocked, so the worker loses the sign-in (DOCUMENTED [9]) | "Not read", canary fails. Do not set that policy | Loud |
| Only one file or one account loses comments while the canary passes | "No comments" | **Silent.** The picture is the only guard. The canary proves the family account only |
| Resolved comments are left out of the copy (GUESS, blogs disagree) | Nothing, or "gone" if seen earlier | **Silent**, unless Step 0 finds it. Then the page says "Resolved comments are not read" |
| Posted and deleted inside a minute, or while the file was not in front | Only if a picture caught it | **Silent.** Accepted |
| A file never opened on these laptops | Nothing | **Silent.** Accepted. "Shared with me" at the weekly look |
| School or other second account, where trouble is most likely | Pictures only, unless switched on | Stated, not found |
| Slides, Sheets, Classroom, Gmail, games | Pictures only, and the section says which kinds it reads | Stated, not found |
| The extension stops or is removed | 0.1's gap | Loud |
| Nobody looks | Nothing | **Silent.** No code fixes it. Put the look in a calendar with a name on it |

## Evidence

- PROVEN: the reader below, run inside a real extension in Chromium 151 on a Word file built by the test (zipped by Node, checked with `unzip -t`). Comment, reply, resolved comment, inserted and removed suggestion, names, body lines: all read. A sign-in page with status 200 and a 403 both came out "not read". A copy with its comments stripped read as none, and the canary check caught it. The worker sent a SameSite=Lax cookie and followed a redirect to a second host with host permission alone. 3.7 ms a fetch and read, for a tiny file from a local server. The Step 0 command below, run in Node on a second small file packed with `zip`, gave its comment and name. **Both Word files were mine, not Google's.**
- DOCUMENTED, third party: Docs exported to Word, then imported again, still has its comments, and replies keep authors' names (source code, 26 October 2023 [10]). It does not settle dates or resolved comments. The same source shows Slides flattening replies and a script export of Sheets turning comments into notes, so those two wait.
- GUESS: that suggestions arrive as tracked changes (user reports only), each in one piece rather than many. That `/export` keeps working: I found no Google page promising it. That fetching it every minute is tolerated, and does not show the child to the file's owner as a viewer.
- PROVEN, rerun today: the screen copier gets 23 of 41 drawn documents exactly right and calls 17 shut. Of 98 drawn messages it lists 76, warns on 5 and is silent on 17 (chat without times, mostly games). This design does not fix game chat.

## Cost

- Money nothing. No new account, permission, key or Cloud project: 0.1 already has `<all_urls>`.
- Code: the reader below (written and run), a timer on the existing tick, one sealed table, one section of the parent page, one setting for the canary. Roughly 200 lines plus tests (GUESS), less the two copier files.
- Home Wi-Fi: the whole file each minute. A document full of photographs could be megabytes each time (not measured).
- Privacy: other children's words are kept for the pictures' few days. New writing makes more of a document searchable than the screen showed.
- **School account: off unless a parent switches on other accounts after telling the school.** A school's Drive log records most downloads on some editions (DOCUMENTED [11]), so a fetch a minute could look odd, and the file is the school's.
- A parent's time: a few lines a day (GUESS).

## How to prove it

The made-up tests are not kept with this note. To rerun them: clone `leftajar-next/trial` with `cp -R`, copy those files into a folder `q3b` inside the clone, then from the clone run `node q3b/export-test.mjs`, `q3b/rename.mjs` and `q3b/silent.mjs`.

1. Step 0. Keep the downloaded Word files and feed each to the reader, from the folder holding `reader.mjs` (the code at the end): `node -e "import('./reader.mjs').then(async m=>console.log(await m.readDocx(require('fs').readFileSync(process.argv[1]))))" test.docx`. Every planted item, right name, or do not build.
2. Then, on a pretend child's Chromebook, mild invented words:

| Do | Pass |
|---|---|
| Comment from the other account, document open two minutes | Listed with name, once |
| Same, with the comment panel shut and the comment far down the page | Listed |
| Comment with the laptop shut. Sign in, do not open the document | Listed within two minutes of sign-in |
| Comment, delete after two minutes | Kept, marked "gone" |
| Comment, delete after 20 seconds, five times | Write down how many are caught. Expect few |
| Resolve a comment before the first read | Listed, or the page says resolved ones are not read |
| Owner turns downloads off | "Not read", never "no comments" |
| Sign out of the second account | "Not read" |
| Delete the canary's comment | Banner within six hours |
| Three hours of homework in two documents | No "too many requests". Note megabytes used |
| Open the owner's activity view | Write down whether the fetches show |

3. Server and page tests: the same export twice adds nothing; two identical comments stay two; a failed canary relabels earlier reads.

## What it gives up

- **It reads every Doc opened, shared or not,** including private writing such as a diary, and new writing keeps it. Closing a document by its address is the way out, and the child must be told.
- **It finds nothing by itself.** A cruel line waits until a parent reads it. That is the price of not crying wolf, and it agrees with `ACCEPTED-GAPS.md` G11.
- It agrees with `tune/11.md`: nothing for 0.1, chat off, marks never move a row. It goes further and shows no marks in this list, because when every message is listed a mark can only steer the eye, and it steers it to friendly ones often.
- It differs from 0.3 as built by not reading the screen first.
- It rests on an address Google has not promised. The canary makes that failure visible; it cannot prevent it.
- No names for body text. Open version history before accusing anybody.
- Silent misses, all in the table: deleted within a minute, never opened here, possibly resolved ones, one-file or one-account failures, chat where it cannot be turned off, and game chat.
- If something is found: save it first, then talk to the child, then tell the school. Do not delete the document.

## The reader

No libraries. The same file runs in the worker and in Node.

~~~js
// Reads a Google file's Word export. Runs in an extension's service worker and in Node. No libraries, no DOMParser.
const td = new TextDecoder();
const bad = (why) => ({ state: 'unreadable', why });

export async function readFile(url) {
  let r;
  try { r = await fetch(url, { credentials: 'include', cache: 'no-store', signal: AbortSignal.timeout(20000) }); } catch { return bad('no answer'); }
  if (!r.ok) return bad('refused ' + r.status);
  try { return await readDocx(new Uint8Array(await r.arrayBuffer())); } catch { return bad('not understood'); }
}

async function unzip(b, wanted) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let end = b.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) return null;
  const out = {};
  for (let i = 0, at = v.getUint32(end + 16, true); i < v.getUint16(end + 10, true); i++) {
    const method = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), n = v.getUint16(at + 28, true);
    const name = td.decode(b.subarray(at + 46, at + 46 + n)), local = v.getUint32(at + 42, true);
    at += 46 + n + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    if (!wanted.includes(name)) continue;
    const from = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    const data = b.subarray(from, from + size);
    out[name] = method === 0 ? td.decode(data) : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  return out;
}

const plain = (s) => s.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (_, e) => (e[0] === '#'
  ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e.toLowerCase()]));
/** Calls on(closing, name, attributes, selfClosed) for each tag and on(text) for each run of text. */
function walk(xml, tag, text) {
  for (const [, close, name, attrs, empty, words] of xml.matchAll(/<(\/?)([^\s/>!?]+)((?:\s+[^\s=/>]+="[^"]*")*)\s*(\/?)>|([^<]+)/g)) {
    if (words !== undefined) text(plain(words));
    else tag(close === '/', name, Object.fromEntries([...attrs.matchAll(/([^\s=]+)="([^"]*)"/g)].map((m) => [m[1], plain(m[2])])), empty === '/');
  }
}

export async function readDocx(bytes) {
  const parts = await unzip(bytes, ['word/document.xml', 'word/comments.xml', 'word/commentsExtended.xml']);
  if (!parts?.['word/document.xml']) return bad('not a Word file');
  const messages = [], lines = [], links = {};
  let now = null, inText = false;
  walk(parts['word/comments.xml'] ?? '', (close, name, a, empty) => {
    if (name === 'w:comment' && !close) messages.push(now = { kind: 'comment', author: a['w:author'] || null, date: a['w:date'] || null, text: '' });
    if (name === 'w:p' && !close && now) { now.paraId = a['w14:paraId']; if (now.text) now.text += '\n'; }
    if (name === 'w:t') inText = !close && !empty;
  }, (t) => { if (inText && now) now.text += t; });
  walk(parts['word/commentsExtended.xml'] ?? '', (close, name, a) => {
    if (name === 'w15:commentEx') links[a['w15:paraId']] = { parent: a['w15:paraIdParent'], done: a['w15:done'] === '1' };
  }, () => {});
  for (const m of messages) { const l = links[m.paraId]; if (l?.parent) m.kind = 'reply'; if (l?.done) m.resolved = true; delete m.paraId; }
  let line = '', change = null; inText = false;
  walk(parts['word/document.xml'], (close, name, a, empty) => {
    if ((name === 'w:ins' || name === 'w:del') && !empty) {
      if (close) { if (change?.text.trim()) messages.push(change); change = null; }
      else change = { kind: name === 'w:ins' ? 'suggests adding' : 'suggests removing', author: a['w:author'] || null, date: a['w:date'] || null, text: '' };
    }
    if (name === 'w:t' || name === 'w:delText') inText = !close && !empty;
    if (name === 'w:br' && !close) line += ' ';
    if (name === 'w:p' && (close || empty)) { if (line.trim()) lines.push(line.trim()); line = ''; }
  }, (t) => { if (!inText) return; if (change) change.text += t; if (change?.kind !== 'suggests removing') line += t; });
  return { state: 'read', messages, lines };
}

/** The canary file holds known comments. Anything less means the reader is broken, however calm the other files look. */
export const canaryWorks = (read, expected) => read.state === 'read' && expected.every(([author, text]) => read.messages.some((m) => m.author === author && m.text === text));
~~~

## Sources

All opened 23 December 2026 unless marked.

1. https://knowledge.workspace.google.com/admin/drive/turn-off-chat-in-docs-editors (updated 17 December 2026)
2. https://support.google.com/docs/answer/2494891?hl=en (undated)
3. https://developers.google.com/workspace/drive/api/reference/rest/v3/comments (undated)
4. https://developers.google.com/workspace/drive/api/reference/rest/v3/User (undated)
5. https://developers.google.com/workspace/drive/api/reference/rest/v3/comments/list (undated)
6. https://docs.cloud.google.com/identity/docs/editions (undated)
7. https://workspaceupdates.googleblog.com/2015/07/disable-downloading-printing-and.html (14 July 2015)
8. https://knowledge.workspace.google.com/admin/security/dlp-disable-download-print-copy (updated 17 December 2026)
9. https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies (undated)
10. https://gist.github.com/tanaikech/7713944094af5643fcf13b8d362d0c68 (26 October 2023)
11. https://knowledge.workspace.google.com/admin/reports/drive-log-events (updated 17 December 2026)
