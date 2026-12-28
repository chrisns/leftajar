# Challenge: children and AI chatbots

22 December 2026. Challenges `research.md` in this folder. Nothing was run, signed in to or changed.

**PROVEN** = I read it in our own code. Nobody ran it. **DOCUMENTED** = the maker, a public body or a study says so on a page I opened. **REPORTED** = press, a blog or a search extract. **GUESS** = my reasoning. Links are at the end.

## Verdict

**The main advice stands: no chatbot alone at primary age, build no chatbot tools, £0.** I tried to break it. The newest evidence makes it a little stronger.

**Six things need correcting before anyone acts on the report:**

1. **It missed the biggest news.** On 16 December Google said parents will be able to give a child a Search with no AI, through Family Link, "in the coming months" [1]. That helps a child who is on Family Link. A managed account probably will not get it.
2. **Neither hole is new.** Both were already in our notes, and the second has a fix that needs no code.
3. **Turning Gemini off does not close Gemini.** It protects the account. Only blocking the address closes the site.
4. **Its patches disagree with its own rule.** "Never alone" is the advice, but one yes from a parent's phone would open ChatGPT on the child's laptop.
5. **Google's block list alone is probably not enough for AI Mode.** Version 0.1 would have nothing behind it.
6. **There is a published figure for young children.** 35% of 8 to 9 year olds have used AI [2]. The report says it found none.

## 1. What I tried to break

| Claim in the report | Result | Mark |
|---|---|---|
| No chatbot alone at primary age | **Holds.** But the only body it found naming an age is a US campaign group | DOCUMENTED [3] |
| AI Mode counts as search in 0.2 | **Holds in the code. Not a discovery.** `topics/blocking.md` already planned to close `udm=50`, and `swarm/redteam/1.md` had already raised it | PROVEN |
| `udm=14` is "already planned" | Planned, **not built.** No product code in the snapshot mentions `udm` | PROVEN |
| "For school" and ChatGPT, if the settings are loose | **Understated.** The first settings we offer are `either`, 30 minutes, `stays-free` (`parent/src/saving.ts`), and what they should be needs deciding. Known already: `redteam/1.md`, and `3.md` item 7. It applies to every unlisted site, not just chatbots | PROVEN |
| AI Overviews "cannot be turned off" | True today [4]. **Due to change** for Family Link and schools [1] | DOCUMENTED |
| `google.com/ai` comes from school administrators' guides | **Better than that.** Google's own AI Mode page gives it as a way in. It is the report's source A5 | DOCUMENTED [5] |
| Google does not say whether Gemini starts on for Cloud Identity Free | **Nearly right.** The same page says it starts on for adults whose licence includes it, and has a second switch for everyone else [6]. It does not say where Cloud Identity Free falls | DOCUMENTED |
| Family Link keeps UK children out of Gemini | **Holds for a signed-in child** [7]. Google also says some Gemini features work with nobody signed in [8] | DOCUMENTED |
| Five chatbots, 1,050 tests, none ended the chat | **Holds.** So do the 93%, and 2 of 720 | DOCUMENTED [9] |
| 180 of 180 homework tasks completed; 58% and 77% in crisis moments | **Holds.** Google disputes many of the answers | DOCUMENTED [10] |
| Turing: 14% of 8 year olds, 26% of 12 year olds | **Holds, now opened.** The same report's table says 15% and 27% | DOCUMENTED [11] |
| Do not read 81% as a primary figure | **Right.** Ofcom's May report had 56% for ages 8 to 17. Different questions, so not a clean rise | DOCUMENTED [2][12] |
| Hints instead of answers "largely removed the harm" | **Holds, but half the story.** That version showed **no gain** in the exam either | DOCUMENTED [13] |
| Only Duck.ai's terms plainly allow use together | **Fair on terms.** OpenAI's help page also allows it in teaching, if an adult does the typing. The report says so itself | DOCUMENTED [14] |

## 2. The findings that matter

### 2.1 A Google Search without AI is coming, and leaving Family Link may lose it

Google's post of 16 December says schools worldwide can choose a Search without AI Overviews, AI Mode or Lens, and that parents can do the same for their children's accounts through Family Link [1]. DOCUMENTED. It gives no day and no word on the UK. Press say it follows a US settlement of $1 billion [15]. REPORTED.

What this means here:

- **A child on Family Link is probably exposed today.** The US testers used a supervised Family Link account for an 11 year old [10]. The report talks only about our 0.2 code. I found no Family Link switch yet that takes AI out of Search.
- **So the first action needs no code from us.** When the switch appears, use it.
- **A managed account is neither a school nor Family Link.** It probably gets no such switch. GUESS. So the report's blocks are still needed after the move.
- It is one more reason to keep a child who is on Family Link there until 0.2 is proven.

### 2.2 "Off" is not "closed"

| Switch | What it does | What it leaves |
|---|---|---|
| Gemini app, Service status | Stops the child's account using Gemini | The website. Some of it works signed out [8] |
| Gemini app, User access | A tick that opens Gemini to people without a licence [6]. **The report misses it.** Leave it empty | |
| Gemini Notebook (was NotebookLM) | Has **its own switch**, and Cloud Identity is on its list [16]. **The report misses it** | |
| Search and Assistant | | AI Mode, AI Overviews and Lens still work with it off [17]. It can also break other Google sign-ins, so do not use it for this |

DOCUMENTED. So test 5 in the report shows that the account is shut out, not that Gemini is shut. A better test is in section 4.

**A school account opened in the child's session follows the school's settings, not ours.** Both `INSTALL.md` files leave second sign-ins allowed, for school. Our address block should still work, because it belongs to the browser. GUESS. Test it only if a school ever sets such a tool.

### 2.3 Close them, do not "ask" for them

The report prefers `ask` to `closed` because it starts a conversation. **The `closed` page has the same ask button**, and says "If you need it for school, or it looks like a mistake, you can ask" (`enforce/src/cover-words.ts`). PROVEN.

- `ask` also says "Nobody has said no". Here the parents have.
- Under either, a parent's yes opens the site to a child alone, under its published age.

**Use `closed`.** And tell the parents: *do not say yes to a chatbot from your phone. Say "let's do it together on mine".*

**Hole 2 needs no new patch.** The red team's advice already covers it: make an unlisted site "Is fun" or "Ask first", and let "For school" use fun time once the free minutes are gone. A short list of chatbots is then only so that they are not open as fun.

### 2.4 AI Mode: block the page and also watch the address

- One writer typed a follow-up under an AI Overview. The page changed in place and the address gained `udm=50` [18]. REPORTED, one blog.
- Google says its block list does not stop a page rewriting its own address [19]. DOCUMENTED.
- So the block list is probably not enough on its own. The report names this weakness, then has the trial rely on the list alone. **For 0.1 the honest words are "harder to reach", not "shut".**
- Our 0.2 code does look again when a page changes its address (`onHistoryStateUpdated` in `worker.ts`). PROVEN. So the idea behind patch B is sound.

**Patch B needs three repairs:**

1. **Wrong copy.** The merged code is in `trial/extension/src/enforce/`.
2. **Only two Google names.** Google has many country names. Match any of them.
3. **It says to hide the ask button and gives no code for it.** Otherwise the child asks, a parent says yes, and nothing opens. Exact change in section 3.

Google now also uses words in place of some numbers, such as `web` for `14` [20]. REPORTED. If `50` gets a word, B stops working and nobody is told. The monthly check by hand is what catches it.

### 2.5 A way to lose most AI Overviews with no code

The report leaves `udm=14` to our extension. Chrome has a policy that sets the address used for a search typed in the address bar [21]. DOCUMENTED. Pointing it at Google's plain web results should do the job before 0.2 exists. GUESS until tested.

- It should also remove the follow-up box in 2.4.
- It does not cover a search typed on google.com itself.
- **Why bother:** nearly half (46%) of 8 to 17 year olds who had read AI summaries in search believed they are *always* accurate [2]. DOCUMENTED.
- **Cost to the child:** fewer pictures and quick answers. A parent should try it first.

### 2.6 Seeing: the side panel is a blind spot

The report says a typed chat in a tab is seen. True. But a Chrome **side panel** is only a grey box in our picture (`docs/topics/screens-desktop-fallbacks.md`), and Chrome can put AI Mode and Lens there [22]. DOCUMENTED.

**So the Chrome AI policy is needed for the pictures in 0.1, not only for limits in 0.2.** `redteam/1.md` already has the one-row version: `GenAiDefaultSettings` = `2`. The report's other three follow it when not set, so one row is enough. (Google's page says Gemini in Chrome itself is US only and for adults [6].)

### 2.7 Evidence it missed

- **Skye, the primary maths tutor in its table, has just been studied.** 1,122 US pupils in grades 3 to 8 (about 8 to 14): no detectable difference from the usual maths help (10 December 2026) [23]. It was not a randomised trial, and most used it less than planned. With "hints showed no gain" [13], the fair summary is: *even the careful versions have not been shown to help much.* That supports building and buying nothing.
- **UK advice for parents of 5 to 18 year olds is due in the new year.** `future/screen-time-evidence/research.md` has it. The government has also promised chatbot pages on its Kids Online Safety site [24]. Both matter more here than the schools certificate, which the report calls "the most useful one to watch".

## 3. Exact changes

For whoever owns each file. Not applied, not run.

### `research.md`

1. **Section 1, point 2.** Replace "There is a hole to shut first." with "There is a hole we had already noted and not yet closed."
2. **Section 1, point 3.** Replace "If unlisted sites are set to "either"," with "With the first limits we offer,".
3. **Section 1, point 4.** Add: "Google has also promised Family Link parents a Search with no AI (16 December 2026). A managed account may not get it."
4. **Section 2 table, AI Overviews.** After "Cannot be turned off" add "today. A Family Link switch is promised".
5. **Section 2, "How common it is".** Replace "I found no published split for 8 to 11." with "Ofcom's May 2026 report has 35% of 8 to 9 year olds and 56% of all 8 to 17s."
6. **Section 3, Hole 2.** Replace the sentence that begins "**List the chatbots as**" with "List them as `closed`. That page has an ask button too."
7. **Section 4C.** Replace "as `ask`" with "as `closed`".
8. **Section 6, first row.** After "largely removed the harm" add "but showed no gain in the exam".
9. **Section 9.** Put this first: "While a child is on Family Link, look each month for the new Search setting and choose the version with no AI."

### Both `INSTALL.md` files, in place of the report's step 1 and policy table

~~~markdown
1. **Gemini app:** AI and agents > Settings > Gemini app. Set **Service status** to off for this unit. Under **User access**, leave "Allow all users" empty.
2. **Gemini Notebook:** find its own switch and turn it off for this unit.
   These protect the account. They do not close the websites. The block list below does.
3. Set these policies.

| Policy | Value | Why |
|---|---|---|
| `GenAiDefaultSettings` | `2` | Chrome's own AI, off. Its side panel would be a grey box in our pictures |
| `URLBlocklist` | the list | The websites |

Optional, after trying it on your own laptop. Plain search results from the address bar:

| Policy | Value |
|---|---|
| `DefaultSearchProviderEnabled` | `true` |
| `DefaultSearchProviderName` | `Google web results` |
| `DefaultSearchProviderSearchURL` | `https://www.google.com/search?q={searchTerms}&udm=14` |
~~~

If the red team's row for `GenAiDefaultSettings` is already in, do not add it twice.

To the report's block list add `duckduckgo.com/duckai`: Duck.ai lives there too, as the report's own link shows. **Do not grow the list further.** It can never be complete.

### Patch B, repaired

In `trial/extension/src/enforce/address.ts`, use the report's function with this line in place of its host check:

~~~ts
if (!/^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(address.host)) return false;
~~~

In `cover-words.ts`, add a reason with no ask button:

~~~ts
export type Why = WhyShut | 'fault' | 'search-chat';
// and in "said":
'search-chat': ["This is Google's chatbot", 'It is shut on this laptop. Go back, and search as usual.', null],
~~~

In `judge.ts`, where the report returns `without('closed', 'closed')`, return `without('closed', 'search-chat')`.

In `deliver.ts`, `forPage()`, replace `judged.shut === 'fault' ? null` with `judged.shut === 'fault' || judged.shut === 'search-chat' ? null`.

**Extra tests, written first:** `google.ie` and `google.co.uk` are shut; `google.com.evil.example` is not matched; the cover has no ask button; going back to ordinary results lifts the cover.

## 4. What to measure later, on the trial laptop

Pretend child, invented questions. Use these in place of tests 3 and 5 in the report.

| # | Test | How | Pass |
|---|---|---|---|
| 1 | The easy door, block list only | Search "how do volcanoes work". Type a follow-up in the box under the AI Overview | Record it: blocked, or the chat opens. **If it opens, the trial guide must say so** |
| 2 | The same, with patch B | Repeat ten times | Covered every time, with no more than three seconds of chat showing first |
| 3 | Gemini | With the block on, open `gemini.google.com`. Take the block off for a few minutes and open it signed in, then signed out | Block page. Then record what works. **If it works signed out, that is why the block stays** |
| 4 | Plain results | Ten homework searches from the address bar, ten from google.com | No AI Overview in the first ten. Count them in the second ten |
| 5 | Side panel | Before the policy, open AI Mode or Lens in the side panel. Then after | Before: grey box in the picture. After: cannot be opened |
| 6 | Still working | Repeat 1, 2 and 4 each month | No change |

On a parent's phone, each month until it appears: Family Link, child, Controls. Look for a Search setting with a choice that has no AI.

## 5. What does not matter here

- **Most of the service table.** Khanmigo, Skye, Perplexity, Claude and Copilot all end in "no". One line would do.
- **The law table, apart from the new advice for parents.** Nothing in it changes what the parents do.
- **Emailing the school.** Harmless, but it can wait until homework raises it.
- **A careful list of chatbots.** A few closed names, plus "Ask first" or "Is fun" for the rest, does the work.

## 6. Not settled

- When the Family Link switch reaches the UK, and whether a managed account ever gets one.
- Whether AI Mode always opens in place. One blog is thin evidence. Test 1 decides it.
- Whether `URLBlocklist` catches `udm=50` on every full page load. School administrators' reports are mixed. REPORTED, search extracts only: the forum would not open for me.
- Several blogs say that from 12 January 2027 a new setting lets Google train AI on the Search activity of managed accounts, off for new users. I found no Google page. When making the children's accounts, look under **Search and Assistant** and check it is off. REPORTED.
- I did not check the report's claims about Alexa, Hansard, NextDNS, EU researchers or AI-writing detectors.

## Sources (opened 22 December 2026)

1. Google, 16 December 2026: https://blog.google/products-and-platforms/products/education/ai-products-controls/
2. Ofcom, Children and Parents report, 21 May 2026, overview and "The role of AI in children's lives": https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/children/2026-children-and-parents-report/children-and-parents-media-use-and-attitudes-report-2025-6.pdf?v=418231
3. Common Sense Media, 8 June 2026 (date from the report): https://www.commonsensemedia.org/articles/ai-chatbots-and-your-child-age-and-stage-guidance
4. Google, AI Overviews, no page date: https://support.google.com/websearch/answer/14901683?hl=en-GB
5. Google, AI Mode, no page date: https://support.google.com/websearch/answer/16011537?hl=en-GB
6. Google, Gemini app for administrators, 19 December 2026 (date from the report): https://knowledge.workspace.google.com/admin/gemini/turn-the-gemini-app-on-or-off
7. Google, Gemini for supervised accounts, no page date: https://support.google.com/gemini/answer/16109150?hl=en-GB
8. Google, signing in to Gemini, no page date: https://support.google.com/gemini/answer/13278668?hl=en-GB
9. Age-check study, 10 February 2026: https://arxiv.org/html/2602.10251v1
10. Common Sense Media on Google Search, 14 July 2026 (date from the report): https://institute.commonsensemedia.org/risk-assessments/google-search . Google's reply, PBS: https://pbs.org/newshour/nation/googles-ai-search-features-pose-unacceptable-risk-to-children-new-report-finds
11. Alan Turing Institute, survey report, June 2025: https://www.turing.ac.uk/sites/default/files/2025-06/understanding_the_impacts_of_generative_ai_use_on_children_-_wp1_report.pdf
12. Ofcom, 24 November 2026: https://www.ofcom.org.uk/online-safety/protecting-children/eight-in-10-uk-children-now-using-ai-chatbots-vs.-two-thirds-of-adults
13. Bastani and others, 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/
14. OpenAI help, "updated 21 days ago": https://help.openai.com/en/articles/8313401-is-chatgpt-safe-for-all-ages
15. TechCrunch, 16 December 2026: https://techcrunch.com/2026/12/16/google-will-let-schools-switch-off-ai-in-search-after-1b-ftc-settlement/
16. Google, Gemini Notebook on or off, no page date: https://knowledge.workspace.google.com/admin/generative-ai/gemini-notebook/turn-gemini-notebook-on-or-off-for-users
17. Google, Search and Assistant on or off, no page date: https://knowledge.workspace.google.com/admin/users/access/turn-search-and-assistant-on-or-off-for-users?hl=en
18. A blogger's account of using AI Mode, no date noted: https://aialleyway.com/how-to-use-google-ai-mode/
19. Chromium, URLBlocklist, main branch: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml
20. List of `udm` values, pictures dated November 2026, a data seller's blog: https://www.openwebninja.com/blog/google-udm-parameter-values
21. Chromium, search address policy, main branch: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/DefaultSearchProvider/DefaultSearchProviderSearchURL.yaml
22. Chromium, sharing with AI Mode and Lens in the side panel, main branch: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/GenerativeAI/SearchContentSharingSettings.yaml
23. Accelerate, on the Mathematica study of Skye, 10 December 2026: https://accelerate.us/skye-study-ai-math-tutor-results/
24. UK government response, July 2026: https://www.gov.uk/government/consultations/growing-up-in-the-online-world-a-national-consultation/outcome/growing-up-in-the-online-world-government-response-july-2026
