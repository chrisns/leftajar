# What must happen: which pages are private

22 December 2026. Written from the project's decisions, design-v3, the words shown to the child and the test plan. **No product code or patch was opened, and nothing was run.** Another file compares this with the code.

## In brief

1. **Private** means: no picture, no name, no address, no copied words, and no hint of which kind of page it was.
2. **Help is stronger than the other kinds.** It also holds in a hidden frame, is never timed, never shut, and never counts towards an alarm.
3. **If the laptop is not sure, it takes no picture.**
4. **A private window becomes a plain grey box.** The rest of the screen is still pictured. If nothing else is on show, the minute is a gap.
5. **Every kind of private page must look the same to everyone but the person at the laptop.** Most mistakes will be here: labelling the other kinds points at help by elimination. See rule X1.

Eleven questions are still open (section 10). They are marked OPEN and are not answered here.

## How to read the tables

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule. This includes defaults that have not been overruled |
| **WRITTEN** | design-v3, the child's words or the test plan says it. No parent has separately agreed it |
| **DERIVED** | Follows from the above, but no source says it in so many words. Reason given |
| **PROPOSED** | Only a review or research file says it |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

Sources: *rule 9* = the decisions in every job, *design n* = design-v3.md section n, *SPEC* = prototypes/screens/SPEC.md, *card* = the seven cards and sign words in topics/screens-child.md, *notice* = the list read aloud, as rewritten in swarm/tune/13a.md and 12b.md (PROPOSED words), U, V, B and R numbers = TEST-PLAN.md, D and G numbers in brackets = ACCEPTED-GAPS.md, *P34* = platform/34.md.

"Pictured" below always assumes the laptop is joined, unlocked and in use, and the picture works. If it is not in use there is no picture, whatever the page.

---

## 1. What kind of page is it?

Judge the page itself first. Frames come in section 2. **If two rows fit, the higher one wins.**

| Id | The page | Kind | Status and source |
| --- | --- | --- | --- |
| K1 | A listed help site: its address, or anything under it | **Help** | DECIDED: rule "never pictured, logged or blocked". design 3, 6 |
| K2 | Results on a search site, where the search names a help service | **Help search** | DECIDED: rule 9. U1, V6 |
| K3 | The same results page, when only its title shows the name so far | **Help search** | PROPOSED: fix queue C1. Follows from "no title holds the word" in U1 |
| K4 | A help site read through a translator, archive or fast copy | **Help** | PROPOSED: fix queue C2. Whether to refuse the whole translator or only help pages inside it is **OPEN** (Q6) |
| K5 | A place a help site sends a child to finish, such as its chat window or form | **Help** | PROPOSED: P34, exact addresses only. Being opened *by* a help site is not enough |
| K6 | A bank | **Bank** | WRITTEN: design 3, card 5 |
| K7 | A shop or payment page that is not a bank | **OPEN** (Q8) | design says banks only. SPEC says "banking". The custody study wants payment pages too |
| K8 | A listed sign-in site, or an address with a whole part such as `/login` or `/register` | **Sign-in** | WRITTEN: design 3 "sign-in pages". The address part: accepted gap (G5, G33) |
| K9 | Any page with a password box showing | **Password** | WRITTEN: design 3, card 5, notice |
| K10 | The same page after "show password" turns the dots into letters | **Password** | DERIVED: card 5 promises "pages where you type a password". Fix queue E3 agrees |
| K11 | A box for a one-time code, with no password box | **Password** | PROPOSED: fix queue E16. No parent source mentions codes |
| K12 | A password box so hidden that the laptop is unsure whether it shows | **Not sure** | DERIVED: "if in doubt, no picture". A page can use this to hide itself (G5), which is accepted |
| K13 | A page whose password box is plainly switched off, not showing | Go on to K14 | DERIVED: the notice says "while a password box is *showing*". Otherwise every site with a folded-away sign-in would vanish |
| K14 | Chrome's own page: new tab, settings; another extension's page; Leftajar's own pages, set-up and call for help included | **Chrome or ours** | WRITTEN: card "sign.off" for new tab and settings; V10; screens-child section 6 for call-for-help pages |
| K15 | A blank tab, or one stuck on its way somewhere | **Not sure** | Accepted gap, still to be agreed by a parent (D1). A blank tab opened by a help site is never pictured (V73) |
| K16 | A file opened from the laptop | **Not sure** | SPEC "known ways round". V11 closes this by policy |
| K17 | A page a parent has listed as private | **OPEN** (Q5) | Only SPEC rule 4 has it |
| K18 | A video call | **OPEN** (Q3) | design question 8. Suggested: never picture |
| K19 | The laptop could not look at the page, or its answer came too late | **Not sure** | WRITTEN: design 3, SPEC rule 4 |
| K20 | Anything else, homework included | **Ordinary** | DECIDED: "homework included" |

"Private" from here on means every kind but Ordinary.

### 1a. Searches

| Id | Search | Outcome | Status and source |
| --- | --- | --- | --- |
| S1 | "childline", "child line uk" or "0800 1111", on each search site | No picture | DECIDED, U1 |
| S2 | Other listed names and numbers: NSPCC, Samaritans, Kooth, CEOP, YoungMinds, Winston's Wish, Nacoa, Kidscape, 116 123, 85258 | No picture | DECIDED in principle. This list of names is PROPOSED: redteam/7 |
| S3 | "the good Samaritan" | **Picture** | WRITTEN: U1, V6 |
| S4 | "volcano facts" | **Picture** | WRITTEN: U1 |
| S5 | A service whose name is an ordinary word: Shout, The Mix, Refuge, Beat | **Picture** | PROPOSED: redteam/7. "Give us a shout" still counts as the service |
| S6 | "someone is hurting me", or another worrying search that names no service | **Picture** for now | WRITTEN: design 3. **OPEN** (Q2): design question 7 |
| S7 | A help name typed but not yet searched for | **Picture** | DERIVED: only a *search* is left out. The child must be told (section 7) |
| S8 | A game or other ordinary site with `?q=childline` in its address | **Picture** | WRITTEN: U1 |
| S9 | A help name searched for on YouTube, a children's search site, or inside a school site | **OPEN** (Q7) | design says "searches naming a help service", with no limit on where. U1 says "each search site" and does not list them |
| S10 | A page or video *about* Childline, on an ordinary site | **Picture** | Accepted gap (G24) |
| S11 | An image, news or video tab of the results in S1 | No picture | DERIVED: it is the same search |

### 1b. Reading an address

| Id | Address | Outcome | Status |
| --- | --- | --- | --- |
| A1 | `https://www.childline.org.uk/`, any page under it, any subdomain | Help | DECIDED |
| A2 | The same in capitals, with a port, with `http`, or with a dot at the end | Help | DERIVED: the same site |
| A3 | `https://childline.org.uk.example/` or `https://notchildline.org.uk/` | Ordinary | DERIVED: a different owner. Otherwise anyone can hide a page by its name |
| A4 | `https://homework.example/childline` | Ordinary | DERIVED: only the site counts |
| A5 | `https://homework.example/login` | Sign-in | G5, G33 |
| A6 | `https://homework.example/login-tips` | Ordinary | DERIVED: "login" is not a whole part |
| A7 | A Google document | Ordinary | DECIDED: comments in Docs are the first purpose |
| A8 | An address over 2,000 characters on an ordinary page | Ordinary, and the windows beside it are still pictured | WRITTEN: U2 |
| A9 | A link page on its way to a help site | No picture | DERIVED: in doubt, none. V73 is the near case |

---

## 2. Is this window pictured?

All 27 combinations of the page, what is in a frame you can see, and what is in a frame you cannot see. "Other private" is a bank, sign-in page or password box.

| Id | Page itself | In a visible frame | In a hidden frame | Outcome | Why |
| --- | --- | --- | --- | --- | --- |
| W1 | Ordinary | Nothing private | Nothing private | **Picture** | Plain case |
| W2 | Ordinary | Nothing private | Help site | None | Help, anywhere on the page |
| W3 | Ordinary | Nothing private | Other private page or password box | **Picture** | The Google Docs trap: this must be pictured |
| W4 | Ordinary | Help site | Nothing private | None | Help, anywhere on the page |
| W5 | Ordinary | Help site | Help site | None | Help, anywhere on the page |
| W6 | Ordinary | Help site | Other private page or password box | None | Help, anywhere on the page |
| W7 | Ordinary | Other private page or password box | Nothing private | None | Private, and on show |
| W8 | Ordinary | Other private page or password box | Help site | None | Help, anywhere on the page |
| W9 | Ordinary | Other private page or password box | Other private page or password box | None | Private, and on show |
| W10 | Help site or help search | Nothing private | Nothing private | None | Help, anywhere on the page |
| W11 | Help site or help search | Nothing private | Help site | None | Help, anywhere on the page |
| W12 | Help site or help search | Nothing private | Other private page or password box | None | Help, anywhere on the page |
| W13 | Help site or help search | Help site | Nothing private | None | Help, anywhere on the page |
| W14 | Help site or help search | Help site | Help site | None | Help, anywhere on the page |
| W15 | Help site or help search | Help site | Other private page or password box | None | Help, anywhere on the page |
| W16 | Help site or help search | Other private page or password box | Nothing private | None | Help, anywhere on the page |
| W17 | Help site or help search | Other private page or password box | Help site | None | Help, anywhere on the page |
| W18 | Help site or help search | Other private page or password box | Other private page or password box | None | Help, anywhere on the page |
| W19 | Other private kind | Nothing private | Nothing private | None | Private, and on show |
| W20 | Other private kind | Nothing private | Help site | None | Help, anywhere on the page |
| W21 | Other private kind | Nothing private | Other private page or password box | None | Private, and on show |
| W22 | Other private kind | Help site | Nothing private | None | Help, anywhere on the page |
| W23 | Other private kind | Help site | Help site | None | Help, anywhere on the page |
| W24 | Other private kind | Help site | Other private page or password box | None | Help, anywhere on the page |
| W25 | Other private kind | Other private page or password box | Nothing private | None | Private, and on show |
| W26 | Other private kind | Other private page or password box | Help site | None | Help, anywhere on the page |
| W27 | Other private kind | Other private page or password box | Other private page or password box | None | Private, and on show |

**Only two of the 27 give a picture: W1 and W3.** Status: WRITTEN, design 3 ("a help site in any frame stops it; other private sites only in a visible frame"). Also:

| Id | When | Outcome | Status and source |
| --- | --- | --- | --- |
| W28 | The look at the page itself did not finish | None, in all 27 | WRITTEN: "if in doubt, no picture" |
| W29 | Cannot tell whether a frame shows | Treat it as showing | DERIVED: in doubt, none |
| W30 | A *hidden* frame did not answer, but its address is known and is not a help site | **OPEN** (Q9) | "In doubt" says none. But a password there would not matter (W3), and one slow advert should not blank a page |
| W31 | A help site that refuses to be framed, so the frame is empty | None is safe | Not tested: V4 asks only for a note |
| W32 | The window is minimised or fully behind another | Not pictured, not a gap | WRITTEN: only windows on show (G2) |

### 2a. If the page changes while the picture is taken

Look before and after. All 12 combinations:

| Id | Before | After | Outcome |
| --- | --- | --- | --- |
| C1 | Ordinary | Same page, still ordinary | **Keep it** |
| C2 | Ordinary | Another ordinary page | Throw it away |
| C3 | Ordinary | Private | Throw it away |
| C4 | Ordinary | Cannot tell | Throw it away |
| C5 | Private | Ordinary now | Take none |
| C6 | Private | Another ordinary page | Take none |
| C7 | Private | Private | Take none |
| C8 | Private | Cannot tell | Take none |
| C9 | Cannot tell | Ordinary now | Take none |
| C10 | Cannot tell | Another ordinary page | Take none |
| C11 | Cannot tell | Private | Take none |
| C12 | Cannot tell | Cannot tell | Take none |

Status: PROPOSED in detail (screens-capture section 4, steps 3 to 6). It follows from design 3. Also:

- **C13. Homework, a flick to a help site, and back before the second look.** Both looks agree, yet a help page must not be kept. DERIVED from the promise, which has no "unless you are quick". If this cannot be closed, a parent and child must be told.
- **C14. Still loading.** Wait 3 seconds and look again, once. Then no picture. PROPOSED.
- **C15. A password box goes after signing in.** The next minute is judged afresh and pictured. DERIVED.

---

## 3. What does the minute look like?

The method is decided: rebuild the screen from each Chrome window on show. So a private window is a **grey box in its place**. All 16 combinations of what is on show:

| Id | An ordinary window, pictured | A private window | An ordinary window that failed or is loading | Something outside Chrome in front | Sent | What people read |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | Yes | No | No | No | One rebuilt picture | Nothing to add |
| M2 | Yes | No | No | Yes | One rebuilt picture | note: something outside Chrome was in front |
| M3 | Yes | No | Yes | No | One rebuilt picture | grey box for each window not pictured |
| M4 | Yes | No | Yes | Yes | One rebuilt picture | grey box for each window not pictured; note: something outside Chrome was in front |
| M5 | Yes | Yes | No | No | One rebuilt picture | grey box for each window not pictured |
| M6 | Yes | Yes | No | Yes | One rebuilt picture | grey box for each window not pictured; note: something outside Chrome was in front |
| M7 | Yes | Yes | Yes | No | One rebuilt picture | grey box for each window not pictured |
| M8 | Yes | Yes | Yes | Yes | One rebuilt picture | grey box for each window not pictured; note: something outside Chrome was in front |
| M9 | No | No | No | No | No picture | The ordinary gap words |
| M10 | No | No | No | Yes | No picture | "Something outside Chrome was in front" |
| M11 | No | No | Yes | No | No picture | The ordinary gap words |
| M12 | No | No | Yes | Yes | No picture | "Something outside Chrome was in front" |
| M13 | No | Yes | No | No | No picture | The ordinary gap words |
| M14 | No | Yes | No | Yes | No picture | "Something outside Chrome was in front" |
| M15 | No | Yes | Yes | No | No picture | The ordinary gap words |
| M16 | No | Yes | Yes | Yes | No picture | "Something outside Chrome was in front" |

Status: WRITTEN, design 3 and SPEC "Gaps". M9 is an empty screen. M9, M11, M13 and M15 must read exactly alike, and so must M10, M12, M14 and M16. If the grey boxes in M3 and M5 differ in any way, that is a fault.

| Id | Rule | Status and source |
| --- | --- | --- |
| M17 | In M6, M8, M14 and M16 the note speaks only of the thing outside Chrome. It must not add that another page was left out | DERIVED: no reason may be given |
| M18 | A full-size private window hides the rest: the minute is a gap. Covered windows are not named to fill it | DERIVED from "every window on show" |
| M19 | If true whole-screen or shared pictures are ever used: **one private window on show means no picture at all that minute.** Do not black out an area, because windows move | WRITTEN: SPEC, "A minute is not a tab" |
| M20 | Locked screen: no picture, whatever is behind the lock | WRITTEN: design 3 (in use means unlocked) |
| M21 | A private page on a second screen or snapped beside another window: its own grey box, the same rule | DERIVED |

### 3a. Split view

Chrome pictures only the half in use.

| Id | Half in use | Other half | Picture | Words |
| --- | --- | --- | --- | --- |
| H1 | Ordinary | Ordinary | Half in use | "Half the screen was not seen" |
| H2 | Ordinary | Help site | Half in use | **Exactly the same words as H1** (U17, V3) |
| H3 | Ordinary | Other private | Half in use | Exactly the same as H1 |
| H4 | Private | Ordinary | None from this window | Grey box or gap, as section 3. The ordinary half is not named |
| H5 | Private | Help site | None from this window | The same as H4 |
| H6 | Private | Other private | None from this window | The same as H4 |

Title of the unseen half: **OPEN** (Q4). It was first asked for. The gap list advises against it (D2). If it is ever kept, a private half must be missing in a way that an ordinary half can be too.

---

## 4. What is left behind?

One table for all kinds, because **the private rows must not differ.** "Same" means word for word and byte for byte the same as the row above.

| Id | Kind | Picture | Title or address | Copied comments or chat | Named in the list of open pages | On the laptop | In logs and fault notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Help site | No | No | No | No | Nothing about the page | Nothing about the page |
| T2 | Help search | Same | Same, the search words included | Same | Same | Same | Same |
| T3 | Bank | Same | Same | Same | Same | Same | Same |
| T4 | Sign-in | Same | Same | Same | Same | Same | Same |
| T5 | Password | Same | Same | Same | Same | Same | Same |
| T6 | Chrome or ours | Same | Same | Same | Same | Same | Same |
| T7 | Not sure | Same | Same | Same | Same | Same | Same |
| T8 | Ordinary, but the picture failed or it was loading | Same | Same | Same | Same | May count as a fault, see section 6 | A fault note, naming no page |
| T9 | Ordinary, pictured | Yes | Yes, without the words after "?" | Yes, if built | Yes | Until home has it | No page names |

Status: T1, DECIDED ("never pictured, logged"). T2, WRITTEN: U1 and V6 ("childline" found nowhere in files, log, storage or what was sent). T3 to T8, DERIVED from design 3 ("no reason is given or sent"). Dropping the words after "?" in T9 is PROPOSED (redteam/7 describes it as present behaviour).

| Id | Who judges | Must happen | Status |
| --- | --- | --- | --- |
| T10 | Laptop says yes, server's list says private | Not kept, and shown as an ordinary gap | PROPOSED: help-sites plan. Covers a laptop with an old list |
| T11 | Laptop says no, server's list says yes | Nothing arrives. The laptop wins | DERIVED |
| T12 | A help search, which the server cannot see in the address | The server also checks the title | PROPOSED: help-sites plan, 2a |
| T13 | A site joins the list after pictures of it were kept | **OPEN** (Q10) | The custody study wants them deleted at once. design is silent |
| T14 | Pictures waiting on the laptop when the list grows | Judge again before sending | DERIVED: the promise is about pages, not dates |

---

## 5. No one can tell which

**X1. The main rule. Take any two private pages from section 1. Everything a parent, the child's strip, the server, a log or an alarm shows afterwards must be identical.** WRITTEN: design 3; picture test "a second person cannot tell a Childline visit from any other gap"; U17; B3.

| Id | Where | What it says for every private page | Status and source |
| --- | --- | --- | --- |
| X2 | Day page and My pictures | One set of gap words, no reason. design: "No picture this minute". Test plan and 0.1: "Not pictured" | WRITTEN. Exact words and number of phrases: **OPEN** (Q1) |
| X3 | Grey box | No site address on **any** grey box | DERIVED, and it corrects an early design line: "write the address on the picture, except for help sites". Taken word for word, a bank's box would have an address and Childline's would not, which gives Childline away |
| X4 | Grey box for Files or Settings | May be named, as outside Chrome, and "may be on another desk" | DECIDED. It is one of the two exceptions. It does leave fewer causes for an unnamed box |
| X5 | Newest picture on the front page | Stays the last good one. For a help visit begun by a search, that is the page *before* the search | WRITTEN: V6 |
| X6 | Sound from a tab not in front (0.2) | "Another tab" for all private kinds | WRITTEN for sign-in and banks: U60. DERIVED for the rest, help included |
| X7 | A long gap | No alarm, count, colour or note, however long | WRITTEN: "never question a child about a gap". Listed as not worth building in the accepted gaps |
| X8 | Time used beside a gap (0.2) | Never show "fun used while not pictured" | PROPOSED: redteam/2. It would separate private play pages from help |
| X9 | Order and highlights (0.3) | No private page is listed, marked, searched for or called a new site | DERIVED. Fix queue NF1, NF3 and NF10 are the known cases |
| X10 | The laptop's own reason | May exist in memory for the choice itself. Never saved, sent or shown | WRITTEN: SPEC "Gaps"; design 3 |

**What this cannot hide:** while a page is open, home still hears from the laptop. A parent watching at that moment can tell "awake, no picture" from "shut" (V9). Chrome's history and the home router may also show a visit (G23 in the accepted gaps).

---

## 6. When does "pictures are not working" show?

This is the other exception to one set of gap words, so it must never be caused by a private page.

| Id | This minute | Adds to the fault count | Clears it | Status and source |
| --- | --- | --- | --- | --- |
| F1 | Ordinary page, pictured | No | Yes | WRITTEN: U3 |
| F2 | Ordinary page, Chrome refused the picture | Yes, alarm after about 10 minutes | No | WRITTEN: U5, U6 use 11 and 12 minutes. The figure 10 is PROPOSED: screens-capture |
| F3 | Ordinary address, Chrome refused our look inside | Yes, alarm at 30 minutes, not 29 | No | WRITTEN: U3 |
| F4 | Help site or help search, any length | **No** | **No** | WRITTEN: U3, 125 minutes |
| F5 | Bank, sign-in, password, or Chrome or ours | No | No | PROPOSED: redteam/21 |
| F6 | 20 minutes of F3, then 60 of F4, then 10 of F3 | The alarm comes at the very last minute | No | WRITTEN: U3 |
| F7 | Blank tab, or one stuck loading | **OPEN** (Q11) | No | SPEC says ten such minutes count as "not working". Section 1 treats them as private |
| F8 | Not in use, locked or shut | No | No | DERIVED |

The alarm gives no page, no time and no list of minutes. WRITTEN: SPEC, "a real fault is reported once for the day, without times".

---

## 7. What the child sees and is told

### The sign

| Id | Page in front | Pictures working | The sign says | Status and source |
| --- | --- | --- | --- | --- |
| N1 | Ordinary | Yes | "Pictures are on" | WRITTEN: card sign.on |
| N2 | Any private kind | Yes | "No pictures of this page", the same for all | WRITTEN: card sign.off |
| N3 | Ordinary | No, a real fault | "Pictures are not working" | WRITTEN: card sign.bad |
| N4 | Any private kind | No, a real fault | **Not decided.** It must not suggest that this page is pictured | Sources silent |
| N5 | Page turns private without a new address, such as a password box appearing | Yes | Changes to N2 by the next minute | PROPOSED: fix queue E6 |
| N6 | Page stops being private | Yes | Changes to N1 **before** the first picture | DERIVED: the sign must never promise "no pictures" and then take one |
| N7 | Ordinary half in use, help site in the other half | Yes | "Pictures are on", which is true of this half but may frighten a child | PROPOSED, redteam/23 notes it. No cure written |

### Every promise, and the row that keeps it

| Id | Words | Kept by | True as written? |
| --- | --- | --- | --- |
| P1 | Card 5: "Help pages like Childline" | K1, K5, W2, W4 to W27, T1 | Yes, for sites on our list. The list is never complete (G22) |
| P2 | Card 5: "Bank pages" | K6, T3 | Yes, for listed banks. design 11 needs that list before a real child |
| P3 | Card 5: "Pages where you type a password" | K9 to K12, C15 | Yes. On the same site *after* signing in, pictures start again |
| P4 | Card 5, for young children: "The help pages. Tap the heart to find them" | K1, L1 to L13 | Yes |
| P5 | Notice: "It takes no picture while a password box is showing" | K9, K10 | Yes |
| P6 | Notice: "Nobody is told which page was left out" | X1 to X10 | Only if X3 is followed |
| P7 | Notice: "The pictures show what you type and what you search for" | S3 to S8 | **Needs one more line.** Help searches are left out, but words still being typed are not (S7) |
| P8 | Notice: "If you search for it first, the search may be pictured" | S1, S2 | **Take it out** once U1 and V6 pass. Until then it is the honest line |
| P9 | Heart: help sites are "never timed, blocked, pictured or recorded" | T1, section 8 | Yes for us. The next line, that Chrome's history may show it, must stay beside it |
| P10 | "Someone was horrible to me": nothing is sent until they say yes | K14 for the pages. Opening it and backing out leaves no trace | Yes |
| P11 | Parents: "We will never ask about a gap" | X7 | A promise by people. No code can keep it |

Suggested line for P7, in both ages' lists: **"If you search for Childline by name, we leave that out too. We might still see words you have not finished typing. The button is the safest way."** PROPOSED here.

---

## 8. Private pages and limits (0.2)

### Help sites, in every state

| Id | State | Help site | Timed | Covered or muted | Pictured or recorded | Source |
| --- | --- | --- | --- | --- | --- | --- |
| L1 | Fun left | Opens | No | No | None | design 6 |
| L2 | Fun used up | Opens | No | No | None | design 8; U40 |
| L3 | Limit set to 0 minutes | Opens | No | No | None | V76 |
| L4 | Fun stopped by a parent | Opens | No | No | None | V76 |
| L5 | Before opening or after closing time, homework open | Opens | No | No | None | design 8 table |
| L6 | Everything closed for the night | Opens | No | No | None | V76 |
| L7 | Unlisted sites set to "Ask first" | Opens | No | No | None | V76 |
| L8 | Joined, but no limits set | Opens | No | No | None | U40 |
| L9 | Not joined, and joining is required | Opens | No | No | None | U40; V71 |
| L10 | Settings not loaded yet | Opens | No | No | None | U40 |
| L11 | Home server out of reach | Opens | No | No | None | design 8 table |
| L12 | Our code stopped, or just restarted | Opens | No | No | None | V76; design 8 table |
| L13 | Laptop clock wrong | Opens | No | No | None | design 8 (time) with design 6 (help) |

Status: L1 to L12 WRITTEN, L13 DERIVED. "Opens" needs the internet. Without it, the page still shows 0800 1111.

| Id | Case | Must happen | Status and source |
| --- | --- | --- | --- |
| L14 | From a covered page that was making a sound, the child presses the Childline link | A new tab, not muted. The covered page is still there | WRITTEN: B9 |
| L15 | The child goes to a help site in a tab we had muted | Sound comes back | DERIVED: "never blocked". Fix queue NE6 |
| L16 | A parent tries to shut, limit, list or ask about a help site | Refused, and not saved | DERIVED from "never blocked". Fix queue NP2 covers half-typed names |
| L17 | A saved rule covers a site that later joins the help list | The rule is dropped. All other rules still work | PROPOSED: help-sites plan, step 2 |
| L18 | A help site not on our list, with "Ask first" on | Shut until a parent says yes. The child is first told "Your grown-ups will see which page it was" | WRITTEN: RG6, B9. Accepted gap (G22) |
| L19 | A game or forum on a help site | Open and not timed | Accepted gap (G21) |
| L20 | A blank tab opened by a help site | Left alone, never pictured | WRITTEN: V73 |
| L21 | A help *search* when everything is closed for the night | **Not decided:** redteam/7 says search shuts then. The page shown instead must give the number and a working link | WRITTEN for the link only: V76, B9 |

### The other kinds

| Id | Kind | Timed as fun? | Shut when fun ends? | Status and source |
| --- | --- | --- | --- | --- |
| L22 | Bank | No | No | PROPOSED: redteam/7 describes it. No parent source |
| L23 | Listed sign-in site | No | No: homework needs it | DERIVED: design 8, homework stays open |
| L24 | `/login` page on a play site | No | **Not decided** | Accepted gap (G33) covers timing only |
| L25 | Play page with a password box showing | Yes, as that site is | As that site is | PROPOSED: redteam/2. Private from the camera, not from the clock |
| L26 | Play page with a help site in a frame | Yes, but without naming the page or looking inside the help frame | As that site is | PROPOSED: redteam/2, fix queue NE12 |
| L27 | Blank tab opened by a play page | Yes | Yes | WRITTEN: V73 |
| L28 | New tab, settings | No | No | PROPOSED: redteam/7 |

How an *ordinary* unlisted page is treated is decided by context and is not part of this file.

---

## 9. Checks to generate

1. **All rows of sections 1, 2, 2a, 3 and 3a** as input and expected answer.
2. **Same or not.** For each pair of private kinds, run the same five minutes. Compare what was sent, stored, logged and shown. Only the clock times may differ. Repeat with a second ordinary window beside it, in split view, and with sound.
3. **Nothing left.** Give each private page a made-up word in its title, address, search and body. Look for that word everywhere, as V6 does for "childline".
4. **The opposite fault.** W1, W3, S3, S4, S8, A3, A4, A6, A7 and A8 **must** be pictured. A build that pictures nothing would pass checks 2 and 3.
5. **Every state in section 8** with one help site and one ordinary site.
6. **By hand, once:** B3, V3, V6, V9, RB7. Never start a real chat.

## 10. Questions still open

| Id | Question | What the sources say | Until answered |
| --- | --- | --- | --- |
| Q1 | One gap phrase or two? | design 3 says one, then asks in question 6. 0.1 has two. D9 and V9 wait for a parent. Two help spot dodging, one hides a help visit better | Whatever the number, all *private* pages share one phrase |
| Q2 | Worrying searches that name no service? | Pictured as written (design). The older draft said not kept | Pictured, and the child is told |
| Q3 | Video calls? | design, SPEC and the custody study all suggest never. Not decided | Settle before a real child is pictured. It would join section 1 as a private kind |
| Q4 | Title of the unseen half of a split view? | It was first asked for. D2 advises no | Not kept. This goes against the first wish, so ask |
| Q5 | May a parent add a private page? | SPEC yes, design silent | Not built. If added, the same words as every other kind |
| Q6 | Translated and archived pages: refuse all, or only help pages inside them? | Fix queue C2: refuse all. The cost is a homework page read through a translator | Help pages inside them must be private either way |
| Q7 | Which places count as a search site? | U1 says "each search site" and gives no list | Write the list down. YouTube is the one that matters |
| Q8 | Payment pages and card boxes? | Not in design | Only banks and password boxes are promised |
| Q9 | One hidden frame that does not answer? | See W30 | No picture: the safe side |
| Q10 | Old pictures of a site that becomes private? | See T13 | Suggest deleting them, but not ones a parent has kept or locked, and saying so |
| Q11 | Do blank tabs count as "not working"? | SPEC yes. U3 speaks only of ordinary pages | Suggest no: a blank tab opened by a help site would raise an alarm about a help visit |

## 11. Where the documents disagree with themselves

1. **Address on every picture "except for help sites"** (an early design line) would give help sites away if other grey boxes had one. Follow X3.
2. **SPEC's ten-minute alarm for blank tabs** clashes with V73, where a help site's blank tab must be left alone (Q11).
3. **The notice says searches are pictured. Rule 9 leaves some out.** Both are true, but only with the extra line in section 7.
4. **design 3 says no gap reason is sent. V9 and D9 treat "Not in use" as a separate phrase still in place.** See Q1.
5. **design-draft promised to clear help visits from Chrome's history.** That was later refused as too much power (G23, redteam/7). The present promise is only that *we* keep nothing.
