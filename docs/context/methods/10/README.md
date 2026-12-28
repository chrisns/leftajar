# Method 10: a hosted model reads the sitting as text, with names taken out

23 December 2026. **No real model has answered a single request, so nobody knows how accurate this is.** The program, the exact prompt and the input format are written. PROVEN below means counted here on the 160 odd-numbered invented sessions, or checked by `check.ts`, without calling any model. The even-numbered files were not opened.

## The answer

**Do not use it on a child's real sessions.** It sends words from a child's own documents to an outside company. Taking names out lowers the risk but does not make the text anonymous. The research's own "never" list allows this for invented sessions only (`../../EVIDENCE.md`, item 6). It also needs a paid account.

**One cheap trial on invented sessions would be worth it,** if a parent is content to open an account: it shows how well a good reader can do, which is the mark for the free rules or a local model to reach. It costs well under a pound.

## How it works

1. The sitting is cut into blocks: one page, no gap in the times.
2. `scrub.ts` takes out names, classes, schools, streets, email addresses, phone numbers, postcodes, links and handles.
3. If nothing in the sitting could show that work was set (no parent note, class page or wording such as "due" or "worksheet"), **nothing is sent**.
4. The model is asked twice, the second time doubting first. It answers "fits" or "cannot tell" for each block, and names the proof.
5. Code, not the model, decides. "School" needs two yeses, each pointing at proof that exists and is of the right kind. Anything odd, late or missing is "cannot tell". The reason shown is written at home from the real words.

It never says "not school" and never takes time away. The exact instructions are `PROMPT` and the reply shape is `SHAPE` in `judge.ts`.

### What the model is given

```
SET WORK THE PARENTS KNOW ABOUT:
N1 "Volcano report, due Friday. Work with [NAME 1]."

TIMELINE:
B1, 2 min, document, docs.google.com "Volcano - [NAME 2] - [CLASS 1]" words: "Name: [NAME 2]. Class: [CLASS 1]. 1 What is magma?"
(some minutes have no picture)
B2, 1 min, page, www.google.com (a page of search results)
B3, 1 min, messages, mail.google.com (messages are not shown to you)

Answer for B1 to B3. Which blocks fit work the school had set?
```

(Made up to show the shape. Run `--print` for real examples.)

## Running it

```
node judge.ts --print   ../../sessions/1.json                 # every request, as it would be sent. Sends nothing
node judge.ts --replies replies.json ../../sessions/1.json    # answers from saved replies
node judge.ts --ask     ../../sessions/2.json --save r.json   # invented sessions only, needs ANTHROPIC_API_KEY. NEVER RUN
node check.ts ../.. odd            # safety checks, size, cost, what the brakes lose
node check.ts ../.. odd --names    # capital letters left on family pages, for a person to read
```

Node 24 or later, no packages. Add `--family names.txt` (one name a line: children, friends, teachers, school, street). `--ask` refuses any file outside the invented sessions, on purpose. Using it for real would mean removing that guard.

## How it feels to the child

- Nothing pops up and nothing stops. It runs after a sitting ends.
- They see the same line as their parent: "The computer thinks this fits what you noted: 'Volcano report'." Otherwise: "The computer can't tell."
- They must be told that some words from their work, without names, go to a company's computer to be read. Some children would mind that more than a picture a parent sees at home (GUESS).

## Taps for a parent

- **None** for most sittings. **One** to correct a stretch.
- **Once:** open the account, make a key, type the list of names. About half an hour (GUESS).
- **Now and then:** one line about set work ("Spellings list 12, Friday"). This is the strongest proof the method can have.

## What it costs

Counted on 160 odd sittings (PROVEN): 116 would be sent and 44 would not. A typical request is about 3,600 characters with instructions and reply shape, the longest about 5,200. Money below is an estimate (GUESS): three characters to a token, 1,500 tokens of reply each time, asked twice, four sittings a day, before tax.

| Model | A sitting | A year | Trying 160 invented sittings |
|---|---|---|---|
| Claude Haiku 5.5 (the default) | $0.0017 | $2.54 | $0.28 |
| Claude Sonnet 5.6 | $0.035 | $51 | $5.57 |
| Claude Opus 5.6 | $0.07 | $102 | $11.13 |

Rates per million tokens, in and out: $0.10 and $0.50, $2 and $10, $4 and $20. The page gives Haiku's rates as "from", so very large requests cost more. These are tiny. DOCUMENTED: the comparison table on the [Haiku 5.5 page](https://platform.claude.com/docs/en/models/haiku-5-5/overview), read 23 December 2026.

## What leaves the home

**Sent:** page titles; up to 8 short samples of words from each document or class page block, 4 from a public page; the site's name; how long each block lasted; the parents' notes. All after scrubbing.

**Not sent:** pictures, names the scrubber catches, message words, search words, what the child said, help sites, ages, days, dates or clock times. `--more` adds searches and the child's words, for a trial only.

The text has no names, but it arrives with the account that pays for it and the home's internet address, so the company can tie it to a family.

**What the company does with it** (DOCUMENTED, read 23 December 2026):

- Inputs and outputs are deleted within 30 days by default, longer to enforce its usage rules or where law requires ([retention article](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), dated 1 July 2026).
- Retained data is not used for training without express permission ([API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)).
- The reply shape is cached for up to 24 hours. It holds nothing from a sitting ([structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)).

GUESS: not checked, whether its terms allow sending a child's schoolwork this way. Check before any real use.

The request shape (`claude-haiku-5-5`, `output_config` with `effort` and a JSON schema) is DOCUMENTED ([supported models](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/earlier-models), read 23 December 2026) but has never been sent. The version header, `2026-10-21`, is DOCUMENTED too ([API versions](https://platform.claude.com/docs/en/api/versioning)). The supported models page also says these models may change the capitals of an allowed answer, so the program ignores capitals.

All 17 safety checks in `check.ts` passed on 23 December (PROVEN). I read the `--names` list of capital letters left on family pages and saw no child's or friend's name in it. **But class names do get through** (see "Where it fails"), and the list cannot show a word that starts a title or a sample. It is not proof that real names would be caught.

## What the brakes do and do not do

Two pretend models, no real one (PROVEN, 160 sittings, 3,610 minutes, 1,529 of them school):

| Pretend model | Said "school" | Plainly wrong | School minutes left at "cannot tell" |
|---|---|---|---|
| Always right | 1,224 minutes | 0 | 307 (20%) |
| Says "fits" to everything | 2,648 minutes | 1,142 (in 82 sittings) | 298 (19%) |

- **The most it could ever find is about 80% of school minutes.** Most of the loss, 272 minutes, is in sittings not sent because nothing showed set work.
- **The brakes will not save a credulous model.** Whether this is safe depends on the model, and that is untested.

## Where it fails

- **A page can vouch for itself.** Words such as "homework", "class" or "sheet" let a block stand as proof. A child can type them. Only the model's sense stands in the way.
- **Screen words can give orders.** The prompt says to ignore them. Untested.
- **Class names get through** (PROVEN). Invented sitting 1-02 sends `"Wrens - Topic"`. "Otters" and "Sent to Wrens" are written the same way in other sittings. A class named after an animal is only hidden when "Class" sits beside it somewhere in the sitting. Type class names into the `--family` list, or fix this before any real use.
- **Names get through.** A friend called by an ordinary word ("Teg", a name never typed with "by" or "with"), a name in small letters, a nickname inside a sentence about them. The `--family` list helps only with names somebody thought of.
- **Too much gets hidden too.** A word missing from the word list looks like a name, which can blur the task from the model.
- **It needs a word list** (`/usr/share/dict/words`, or set `WORD_LIST`). Without one it stops and sends nothing. A small Linux server image may not have it (GUESS).
- **Real pictures give worse words** than these tidy invented ones. Words must first be read from the picture at home.
- **Very long sittings** (over 60 blocks) are not sent.
- **The company can change or withdraw the model,** and the home internet can be down. Both give "cannot tell".

## Before trusting any of it

1. A parent decides about the account and the key.
2. Run `--ask` with `--save` on each even file, join the saved lists, and mark them with `check.ts ../.. even replies.json`.
3. Compare with the free rules (method 1) on the same files. If it is not clearly better with no more wrong "school" answers, drop it.
