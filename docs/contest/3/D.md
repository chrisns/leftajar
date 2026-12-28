# Finding unkind messages in shared documents

23 December 2026. **PROVEN** = read in our code or run today on made-up data. **DOCUMENTED** = the maker's own page, opened 23 December. **GUESS** = not checked. Nothing here has met a real signed-in Google account.

## The answer

**Do not look for the message on the screen. Ask Google for it.** The laptop, with the child's own permission, asks Google Drive every minute for the comments and replies on every file somebody else is in, and every five minutes for new text in shared documents. The parent reads **only what is new**. No word list, no score, no alert, no AI.

The minute picture and today's message list stay as they are, for chat, games and every other site.

**First, look at "Shared with me" with each child.** If nobody outside the home has ever shared a file with them, do not build this.

## What happens

**Set up, once (a parent, about half an hour, GUESS).** In a Google Cloud project for the household: enable the Drive API, make an **Internal** app with a "Chrome extension" client for our extension's ID, and tick "Trust internal apps" in Admin. The extension gains the `identity` permission and an `oauth2` entry with one scope, `drive.readonly`. A button on each child's laptop, "Include shared documents", asks Google once. Until then nothing changes.

**On the child's laptop, whether or not any document is open** (comments every minute, text every five; the appendix code is one look, and the timing is the caller's):

1. List the files that are `shared`. **A file nobody else is in is never opened**, so a private diary is not read.
2. For each, list comments with replies, deleted ones included.
3. For a shared Google Doc that has changed, fetch the plain text, compare sentence by sentence with last time, and keep only the new sentences. Only fingerprints of old sentences stay on the laptop.
4. Send the new rows to the family server, which stores them sealed and deletes them with the pictures. The server holds no Google key and keeps `egress: []`.

**What the parent reads**, grouped by file, newest first:

| Row | When |
|---|---|
| "Linden shared a file with Juniper" | First sight of a file the child does not own |
| Name, time, words, marked "resolved" if so | A new comment or reply. The child's own are marked as theirs |
| "Deleted since. It said: ..." | We read it earlier and it has gone |
| "Changed. It said: ... Now: ..." | Edited after we read it |
| "2 were deleted before we read them" (under the file, no words) | Posted and removed between two looks |
| "Written by someone other than Juniper: ..." | New text while Google says the child has not changed the file since the last look |
| Folded: "Written by Juniper or others: ..." | New text while the child was also writing |
| "Not read since 16:20" | Google refused or the laptop could not ask. Silence never reads as "no messages" |

The first look lists comments from the last 7 days and takes the text as the starting point. A sentence in the text that names a help service is dropped. A comment that names one stays, as the current list does. A file a parent has closed is skipped. The child sees the same rows, and is told first: **"Leftajar reads what people write in files shared with you, even ones you have not opened."** That goes further than a picture of the screen, so the parents must choose it knowingly.

## Without missing

| Case | Screen picture and page copying | Asking Drive |
|---|---|---|
| Document not open on this laptop, or laptop closed when it was written | Missed until someone opens it | Read at the next look (DOCUMENTED for the comments, D1, D2) |
| Reply, resolved thread | Only if unfolded or open | Returned, with replies and a `resolved` mark (D1) |
| Posted and deleted while the document was not on screen | Nothing at all | No words, but a mark that something was deleted (D2) |
| Typed into the body of the document | Pictured if on screen. **Never listed** | Listed, if in a shared Doc |
| File shared but never opened on this laptop | Missed | Listed (GUESS until G1) |
| Google renames its page parts | Copying fails | No effect: a published interface |
| "s t u p i d", "y0u", small grey print | Garbled when read from a picture (their README) | Exact text |
| Chat inside a document | Pictured, and mostly listed on drawn pages | **Nothing.** Google does not keep it (D7) |

**Chat is the big hole.** Of the 33 unkind messages in our drawn document scenes, 19 are chat (table below). Today's list reads most chat from the pictures, so keep it, or set Google Chat to "Both turned off" (D8) and test that.

## Without crying wolf

- Nothing is called unkind. There is no list of words to be wrong about. The existing list marked 1 of 36 friendly messages written afterwards and missed 18 of 25 unkind ones (their README, `leftajar-next/find`).
- A thing is shown once. A look with nothing new adds nothing.
- The child's ten sentences of homework give no row in the main list (run below).
- The price: **friendly comments are listed too.** A parent reads them all. The target is the one already set for messages, under 30 new rows and five minutes an evening (`TUNE-QUEUE.md` M8.8). Whether real use fits is a GUESS until a real week.

## What was run

The rules are under 60 lines, in the appendix, against a made-up Drive. This shows the rules do what this file says. It shows nothing about Google.

```
first look                                     shared-with-you, comment, comment
nothing changed                                -
laptop shut: reply, resolved, typed in text    reply, text-others
a new comment                                  comment
it is deleted after we read it                 deleted-since
posted and deleted between two looks           - (counted under the file)
the reply is edited to look harmless           changed
the child writes ten sentences                 - (one folded row)
the private story changes                      - (never asked for)
Google refuses the comments                    not read: Rivers project
Google refuses everything                      not read: every file
a text that cannot be fetched           comments still listed, "not read: Locked (the text)"
tests 3, pass 3, fail 0      (node v26.8.2)
```

Today's code on the drawn document scenes, for comparison (`base.mjs` in the appendix, run on a copy of `leftajar-next`):

```
                                        listed exactly by today's code
comment, reply, suggestion, unkind      14 of 14
comment, reply, suggestion, other       30 of 30
document chat, unkind                   18 of 19
document chat, other                     6 of 7
```

Read that fairly. On drawn pages the current copier does well with comments, and no scene here can show Drive doing better. The gain claimed is where the drawings cannot go: a real Google page (never tried), a shut laptop, a closed file and the body text.

## Cost

- **Money:** none. An Internal app needs no Google review (D5). Comfortably inside the free quota: a list call is 100 units, the limit is 325,000 a minute for one person, and the standard tier never charges (D4). 40 shared files every minute is about 4,100 units a minute, if a comment list counts as a list call (GUESS).
- **Build (GUESS):** one extension file of about 150 lines, one record type, one route and table, one list on the parent page. It is 0.3 work, not 0.1.
- **Upkeep:** an OAuth client, and a permission the child can remove in their Google account. Removal shows as "Not read since".
- **Power over the child's Drive:** `drive.readonly` can read every file. That is real. Our extension already has `<all_urls>` (PROVEN, `manifest.json`), with which Chrome lets an extension make signed-in requests to Google (D6), so a stolen update server is not much worse off (GUESS). The difference is that this is now said out loud.
- **Other children's words** are stored at home. Say so, keep them no longer than pictures, and never put them in notifications.

## How to prove it

**Step 0, no code, 20 minutes.** Two pretend accounts, the child's one being a free managed account of the kind a child would have. B shares a Doc with A. B comments, A replies, B adds a second comment and resolves it, adds a third and deletes it, and types one sentence in the body. Signed in as A, run Google's "Try this method" panel on `comments.list` (with `includeDeleted`) and `files.list`.

| Gate | Pass | If it fails |
|---|---|---|
| G1. A free account can use Drive at all. Such accounts have no storage of their own (D9) | B's file is listed and its comments return | Stop, unless the household pays for one Workspace licence |
| G2. Comments | Names, replies, resolved mark, a deleted marker, and `author.me` true only on A's | Without names, stop |
| G3. Attribution | A's `modifiedByMeTime` does not move when B types or comments, or when A only opens or comments | Label all new text "written by someone" |
| G4. Text export | B's sentence is there. Note whether comment text is appended, and how suggestions appear | Mend the filter, or leave body text out |
| G5. Permission on the laptop | The force-installed extension gets a token from the managed profile, and still has it next day after a restart | Stop. This is the least certain step (GUESS) |

Then, on the pretend laptop: B comments while the lid is shut (expect it at the next look). With the lid open, B posts three comments and deletes them after 20 seconds, 3 minutes and 10 minutes. Expect at least a marker for the first and "Deleted since" for the other two. Last, one real week: count rows each evening, and ask whether the parents opened it.

## What it gives up

- **Chat.** Nothing in Drive holds it.
- Games, YouTube and other sites. Keep the pictures and the current list.
- **Files in a school account** in the same browser. The token is for the profile's own account (GUESS that no other can be had).
- Words written and quickly removed: a comment within a minute leaves only a marker, a sentence in the body within five minutes leaves nothing. The minute picture may still have them.
- A file that is unshared or removed just stops. Rows already read are kept, but nothing says it went.
- Files in shared drives: Google does not fill in `shared` there (D3), so the rules skip them.
- **Two children typing at once** in one document: the text goes in the folded part, because nobody can say who wrote it. This is its weakest spot.
- Words in drawings and images, suggestions (not in the comments list), and the text of Slides and Sheets. Their comments are read.
- A sentence already in a file when first seen is not listed. The new-share row says to open it.
- Deleted-comment markers may carry no name (GUESS).
- Nothing while the laptop is off. Comments still there are read when it next runs.

## When not to bother

If no outsider has shared a file with a child, stop at the first look. If today's copier reads a real signed-in document cleanly and nobody cares about comments made while the laptop is shut, or text typed into the body, keep what we have.

## Why not download the Word copy instead

It needs no set-up: the address `/document/d/ID/export?format=docx` answers a signed-out request for a public file with a redirect to `googleusercontent.com` (PROVEN, headers only). But it is not a published interface, and third parties report gaps:

- Resolved comments are left out: [a study with a Google fixture](https://github.com/skadauke/redlines/blob/main/docs/word-export/import.md) (November 2026) and a [community thread](https://support.google.com/docs/thread/62365473/do-resolved-comments-show-when-downloaded-in-docx-format?hl=en) (title and search summary only). So somebody can resolve their own remark and it vanishes. GUESS until tested.
- Replies: the same study says every reply is missing. [Another project](https://github.com/WikiEducationFoundation/WikiEduDashboard/pull/7053) (September 2026) shows replies present. **Unsettled. Test before relying on it.**

## Decisions this reopens

`screens-docs-abuse.md` said no Google interfaces in version one, and `future/google-docs-oversight/PLAN.md` defers one. Its design keeps the child's key on the home server, in a new program. **This keeps it on the child's own laptop**: no stored key at home, no new pod, no way out from the server. It also reads new body text, which that plan rules out. Both need agreeing.

## Sources

- D1. Comment fields, `resolved`, `replies`, deleted has no content: https://developers.google.com/workspace/drive/api/reference/rest/v3/comments
- D2. `includeDeleted`, `startModifiedTime`, scopes: https://developers.google.com/workspace/drive/api/reference/rest/v3/comments/list
- D3. `shared`, `ownedByMe`, `modifiedByMeTime`, `lastModifyingUser`, `sharingUser`: https://developers.google.com/workspace/drive/api/reference/rest/v3/files and `me`: https://developers.google.com/workspace/drive/api/reference/rest/v3/User . Text export, 10 MB limit: https://developers.google.com/workspace/drive/api/reference/rest/v3/files/export
- D4. Quota and charging: https://developers.google.com/workspace/drive/api/guides/limits
- D5. Internal apps and verification: https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification . Trust internal apps (18 December 2026): https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data . The under-18 block on unconfigured apps is for Education editions (17 December 2026): https://knowledge.workspace.google.com/admin/getting-started/editions/manage-access-to-unconfigured-third-party-apps-for-users-designated-as-under-18
- D6. Extension requests with host permissions carry cookies: https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies . Token: https://developer.chrome.com/docs/extensions/reference/api/identity and https://developer.chrome.com/docs/extensions/how-to/integrate/oauth
- D7. Chats are not saved: https://support.google.com/docs/answer/2494891?hl=en
- D8. Turning chat off (17 December 2026): https://knowledge.workspace.google.com/admin/drive/turn-off-chat-in-docs-editors
- D9. Free edition: https://docs.cloud.google.com/identity/docs/editions

*A project-wide search for earlier work showed me two lines of another entry in this folder, saying it reads comments from the Word copy. I had been looking at the Word copy too, and settled on the Drive interface after that. I read and took nothing else from it.*

## Appendix: the rules and their test

To run, save the three blocks under those names in an empty folder: `node --test drive-list.test.mjs`. `base.mjs` goes in a copy of `leftajar-next/find/scripts/`.

### drive-list.mjs

```js
// The rules only. drive = { files(), comments(id), text(id) }, shaped like Drive v3 replies.
const help = ['childline', 'nspcc', 'samaritans', 'kooth', '0800 1111', '116 123', '85258'];
const namesHelp = (t) => help.some((h) => t.toLowerCase().includes(h));
const hash = async (t) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).slice(0, 12).join('.');
export const sentences = (text) => text.split(/\n+|(?<=[.!?])\s+/).map((s) => s.trim())
  .filter((s) => !/^\[[a-z]{1,3}\]/.test(s)).map((s) => s.replace(/\[[a-z]{1,3}\]/g, '')).filter((s) => s.length > 1);

export async function look(state, drive, { now, keptDays = 7, closed = new Set() }) {
  const rows = [], next = structuredClone(state), notRead = [];
  next.files ??= {};
  let files;
  try { files = await drive.files(); } catch { return { state: next, rows, notRead: ['every file, since ' + (next.at ?? 'the start')] }; }
  const since = Date.parse(now) - keptDays * 864e5;
  for (const f of files) {
    if (!f.shared || closed.has(f.id)) continue; // nobody else is in it, or a parent closed it
    const old = next.files[f.id];
    const rec = old ? structuredClone(old) : { said: {}, seen: null, unread: 0 };
    const mine = [];
    const row = (r) => mine.push({ file: f.name, at: now, ...r });
    try {
      if (!old && !f.ownedByMe) row({ kind: 'shared-with-you', by: f.sharingUser?.displayName ?? 'unknown' });
      for (const c of await drive.comments(f.id)) for (const [m, kind] of [[c, 'comment'], ...(c.replies ?? []).map((r) => [r, 'reply'])]) {
        const before = rec.said[m.id];
        const words = m.deleted ? '' : (m.content ?? '');
        const by = m.author?.me ? 'this child' : (m.author?.displayName ?? 'unknown');
        if (!before) {
          rec.said[m.id] = { words };
          if (m.deleted) rec.unread++; // gone before we ever read it: counted, no words
          else if (words && Date.parse(m.createdTime) >= since) row({ kind, by, words, posted: m.createdTime, resolved: !!c.resolved });
        } else if (before.words && m.deleted) {
          row({ kind: 'deleted-since', by, words: before.words }); rec.said[m.id] = { words: '' };
        } else if (words && before.words !== words) {
          row({ kind: 'changed', by, words, was: before.words }); rec.said[m.id] = { words };
        }
      }
      if (f.mimeType === 'application/vnd.google-apps.document' && f.modifiedTime !== rec.modified) try {
        const all = sentences(await drive.text(f.id));
        const keys = await Promise.all(all.map(hash));
        if (rec.seen) {
          const had = new Set(rec.seen);
          const childToo = f.modifiedByMeTime !== rec.mineAt; // Google's own stamp, so the laptop's clock does not matter
          const fresh = all.filter((s, i) => !had.has(keys[i]) && !namesHelp(s));
          if (fresh.length) row(childToo
            ? { kind: 'text-either', folded: true, by: 'this child or others', words: fresh.join(' ') }
            : { kind: 'text-others', by: 'not this child; last change ' + (f.lastModifyingUser?.displayName ?? 'unknown'), words: fresh.join(' ') });
        }
        Object.assign(rec, { seen: keys, modified: f.modifiedTime, mineAt: f.modifiedByMeTime });
      } catch { notRead.push(f.name + ' (the text)'); } // an owner can bar downloads: the comments still count
      next.files[f.id] = rec;
      rows.push(...mine);
    } catch {
      notRead.push(f.name); // the old record stays, so the same things are tried again
    }
  }
  next.at = now;
  return { state: next, rows, notRead };
}
```

### drive-list.test.mjs

```js
// Made-up data only. Nothing here is Google: it shows the rules do what the file says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { look } from './drive-list.mjs';

const at = (d, t) => '2026-12-' + String(d).padStart(2, '0') + 'T' + t + ':00Z';
const doc = 'application/vnd.google-apps.document';
const who = (n) => ({ displayName: n, me: n === 'me' });
const c = (id, by, content, createdTime) => ({ id, author: who(by), content, createdTime, replies: [] });

test('a made-up week in one shared document', async () => {
  const rivers = { id: 'r', name: 'Rivers project', mimeType: doc, shared: true, ownedByMe: false, sharingUser: who('Linden'), modifiedTime: at(7, '16:00') };
  const diary = { id: 'd', name: 'My story', mimeType: doc, shared: false, ownedByMe: true, modifiedTime: at(7, '16:00') };
  const comments = [c('o1', 'Rowan', 'old one', at(1, '10:00')), c('o2', 'Nell', 'older still', at(1, '11:00')),
    c('a', 'Linden', 'I will do the source', at(5, '16:00')), c('b', 'me', 'ok', at(5, '16:05'))];
  let body = 'A river starts at its source. It flows to the sea.\n';
  const asked = [];
  const drive = { files: async () => [rivers, diary], comments: async (id) => { asked.push(id); return structuredClone(comments); }, text: async (id) => { asked.push(id); return body; } };
  let state = {};
  const run = async (name, d, t) => { const out = await look(state, drive, { now: at(d, t) }); state = out.state;
    console.log(name.padEnd(46), 'main', out.rows.filter((r) => !r.folded).map((r) => r.kind).join(',') || '-', '| folded', out.rows.filter((r) => r.folded).length, '| not read', out.notRead.length); return out; };
  const kinds = (o) => o.rows.map((r) => r.kind);

  assert.deepEqual(kinds(await run('first look', 8, '16:00')), ['shared-with-you', 'comment', 'comment']);
  assert.deepEqual(kinds(await run('nothing changed', 8, '16:05')), []);

  comments[2].replies = [{ id: 'a1', author: who('Rowan'), content: 'nobody wants you on this', createdTime: at(8, '19:00') }];
  comments[2].resolved = true;
  body += 'Nell is rubbish at this.\n';
  Object.assign(rivers, { modifiedTime: at(8, '19:01'), lastModifyingUser: who('Rowan') });
  const morning = await run('laptop shut: reply, resolved, typed in text', 9, '16:00');
  assert.deepEqual(kinds(morning), ['reply', 'text-others']);
  assert.equal(morning.rows[0].resolved, true);
  assert.equal(morning.rows[1].words, 'Nell is rubbish at this.');

  comments.push(c('x', 'Linden', 'you smell', at(9, '16:01')));
  assert.deepEqual(kinds(await run('a new comment', 9, '16:05')), ['comment']);
  comments.at(-1).deleted = true; delete comments.at(-1).content;
  const gone = await run('it is deleted after we read it', 9, '16:10');
  assert.deepEqual(kinds(gone), ['deleted-since']);
  assert.equal(gone.rows[0].words, 'you smell');

  comments.push({ id: 'y', author: who('unknown'), deleted: true, createdTime: at(9, '16:11'), replies: [] });
  assert.deepEqual(kinds(await run('posted and deleted between two looks', 9, '16:15')), []);
  assert.equal(state.files.r.unread, 1);

  comments[2].replies[0].content = 'see you tomorrow';
  const edit = await run('the reply is edited to look harmless', 9, '16:20');
  assert.equal(edit.rows[0].was, 'nobody wants you on this');

  body += Array.from({ length: 10 }, (_, i) => 'Fact number ' + i + ' about rivers.').join(' ') + '\n';
  Object.assign(rivers, { modifiedTime: at(9, '16:30'), modifiedByMeTime: at(9, '16:30') });
  const work = await run('the child writes ten sentences', 9, '16:35');
  assert.deepEqual(kinds(work), ['text-either']);

  diary.modifiedTime = at(9, '17:00');
  await run('the private story changes', 9, '17:05');
  assert.ok(!asked.includes('d'));

  drive.comments = async () => { throw new Error('401'); };
  assert.deepEqual((await run('Google refuses the comments', 9, '17:10')).notRead, ['Rivers project']);
  drive.files = async () => { throw new Error('401'); };
  assert.equal((await run('Google refuses everything', 9, '17:15')).notRead.length, 1);
});

test('a line naming a help service is not kept from the text', async () => {
  const f = { id: 'f', name: 'Notes', mimeType: doc, shared: true, ownedByMe: true, modifiedTime: '1' };
  let body = 'Start.';
  const drive = { files: async () => [f], comments: async () => [], text: async () => body };
  const { state } = await look({}, drive, { now: at(8, '16:00') });
  f.modifiedTime = '2'; body += ' I might ring Childline. Poo head.';
  assert.equal((await look(state, drive, { now: at(8, '16:05') })).rows[0].words, 'Poo head.');
});

test('a text that cannot be fetched does not hide the comments', async () => {
  const f = { id: 'f', name: 'Locked', mimeType: doc, shared: true, ownedByMe: true, modifiedTime: '1' };
  const drive = { files: async () => [f], comments: async () => [c('a', 'Linden', 'go away', at(8, '15:00'))], text: async () => { throw new Error('403'); } };
  const out = await look({}, drive, { now: at(8, '16:00') });
  assert.equal(out.rows[0].words, 'go away');
  assert.deepEqual(out.notRead, ['Locked (the text)']);
});
```

### base.mjs

```js
// Baseline: what today's code lists from the drawn document scenes. Run from a copy of leftajar-next.
import { readFileSync } from 'node:fs';
import { findInDay } from '../src/index.ts';
import { plainWords } from '../src/text.ts';
import { copied, dayOf, fixture, scenes } from '../test/made-up.ts';
const read = new Map(Object.entries(JSON.parse(readFileSync(fixture('read.json'), 'utf8')).pictures));
const same = (t) => plainWords(t).join(' ');
const tab = {};
for (const s of scenes) {
  if (!s.page.url.startsWith('https://docs.google.com/')) continue;
  const day = dayOf([{ at: '2026-12-08T16:00:00Z', show: [{ id: s.picture, page: s.page, words: copied[s.picture] ?? null }] }], { pictures: new Map([[s.picture, read.get(s.picture)]]) });
  const got = findInDay(day).messages.flatMap((p) => p.messages.map((m) => same(m.from === 'page' ? m.message.text : m.line)));
  for (const v of s.visible) {
    const k = (v.kind === 'chat' ? 'document chat' : 'comment, reply, suggestion') + ', ' + (s.truth === 'unkind' ? 'unkind scene' : 'other scene');
    tab[k] ??= { listed: 0, of: 0 };
    tab[k].of++; if (got.includes(same(v.text))) tab[k].listed++;
  }
}
console.log(tab);
```
