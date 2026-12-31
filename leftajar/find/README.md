# find

Copies the messages shown in a Google document, lists them for a parent, and searches the days kept. Plain rules, no AI and no hosted service. It sends no alert, gives no score, marks no words, and nothing it says can move a minute.

**It is off for every child** until `copyMessages` is `true` beside that child in the household file. Tell the child first: [Messages in Google documents](https://chrisns.github.io/leftajar/use-messages.html).

**Tried only on invented pages, on a desktop computer.** Not on a Chromebook or in a real signed-in Google document.

| Import | Runs in | Does |
|---|---|---|
| `@leftajar/find` | The family server | `findInDay` for the day's list, `searchWords` for a search |
| `.../copy` | The extension's worker | `copyWords` for one picture, `inMessages` to split what is sent |
| `.../ocr` | The family server | `tooBigToRead` and `wordsFromTsv`, for a reader of pictures. **No reader is built in yet**, so the page says no computer reads the pictures |

```sh
npx vitest run find
npm run typecheck -- find
node find/scripts/browser.ts     # copying, in a real Chromium with a real extension. A few seconds
```

## Rules it keeps

- **One judge.** `copyWords` is given the extension's `lookAt()` and asks it before and after. A help site, bank, sign-in or password box gives nothing, and so does a page that moved on. It never says why.
- **It only looks.** It opens no panel, unfolds no reply, moves no cursor, and never copies the box being typed in.
- **Not read is said.** A document, Classroom, Google Chat or Gmail page whose words we do not have is listed with the number of pictures to look at.
- **Order is by kind, then time.** Nothing is put first for what it says.
- **Help services.** A page title that names one is shown in our rows as "a page". A message that names one stays in the list.
- **The child sees the same list,** shut, under their own pictures, and each search with who made it.

## How well it copies

41 drawn documents, so read this as **how it fails**, not as accuracy.

- Comments were exactly right in 23. In 17 the panel was open and empty, and it says shut.
- In 1 the comments had new names, and it says shut too. Only the picture still shows them, so **if Google renames its comments, nothing tells you.**
- All 8 open chats were "unreadable", because we have not seen how Google marks a chat.
- Chat in games and on other sites is never copied. Only the picture has it.

## Not settled

- The child's own messages are listed with the others. A document shows Google's names, and we cannot be sure which is the child.
- Classroom, Gmail and chat sites are never copied.
