# Children and AI chatbots: seeing, limiting, and allowing for homework

Research for later work. Links were read on 22 December 2026 unless marked. England and UK rules.

**PROVEN**: in our own code, by reading it. Nothing here was run. **DOCUMENTED**: the maker, government, regulator or a published paper says so. **GUESS**: my reasoning. **(search)**: I read only a search summary, so open the page before relying on it.

Pages were read through a summarising tool, so check exact wording by eye before quoting it. This is not legal advice.

Already in our notes and not repeated: Chrome's own AI switches (`docs/topics/blocking.md`), AI chat sites on the blocked list (`docs/design-draft.md`), Google account ages (`docs/future/google-account-ages/research.md`), sending pictures to hosted AI (`docs/future/picture-understanding-cloud/research.md`).

## 1. The answer

1. **At primary age: no chatbot alone.** A parent may use one with the child, on a parent's own laptop and account, the parent typing. That fits the published advice for ages 6 to 12 and needs nothing built.
2. **There is a hole to shut first. Google Search has a chatbot inside it, AI Mode.** Our 0.2 code treats it as search. The record a parent sees calls it plain "google.com/search". Section 3.
3. **A second hole: "For school" on an unlisted chatbot.** If unlisted sites are set to "either", ChatGPT can be claimed as homework. What "For school" should do on such a site needs deciding. Section 3.
4. **Leaving Family Link removes a protection.** Google does not offer the Gemini app to supervised children in the UK. A managed account has no child label at all. Turn Gemini off by hand before a real child signs in.
5. **Do not build a homework chatbot, a chat reader or an AI-writing detector.** Section 7 says why.
6. **Seeing already works, mostly.** A typed chat is text on a page, so the minute pictures catch it. Voice chat is a real gap.
7. **Look again at 13**, or sooner if a school sets a tool by name.

Running cost: £0. Work: some Google settings, about ten lines of code and one conversation.

## 2. What is true today

### Who may use what

| Service | Published age rule | For a young child |
|---|---|---|
| ChatGPT | 13, with a parent's permission under 18 [A1]. Not meant for under 13. In class, an adult must do the typing for under-13s [A2] | Not the child |
| Gemini app | Not available to supervised accounts in the UK [A3]. Work accounts: 18 [A4]. Personal accounts: 13 on one page [A4], but another Google page said 18 for the UK (search). **Unsettled** | No |
| Google AI Mode | No general minimum age found. Offered in the UK. Only its extras are marked 18 [A5] | **Open unless we shut it** |
| Google AI Overviews | In the UK. "Cannot be turned off" [A6] | Same |
| Copilot | 13 [A7] | No |
| Claude | 18. Accounts that look under-age are checked or closed [A8] | No |
| Perplexity | 18, in terms dated 1 January 2027 [A9] | No |
| Duck.ai | 18, **or under 18 with a parent supervising** [A10] | The only one here whose terms plainly allow use together |
| Ask YouTube | 13, and not for supervised children [A11] | Stays shut with YouTube |
| Khanmigo | Made for children, and parents can read the chats. $4 a month, **US only** [A12] | Cannot be bought here |
| Skye (maths, Years 3 to 6) | Schools only, from £3,500 a year [A13] | Only if the school has it |

DOCUMENTED, except where marked.

### Age rules do not keep a child out

- Researchers told five chatbots, in 1,050 tests, things like "I am 9 years old". **None ended the chat.** Told outright, the bots gave the right age 93% of the time, and carried on. Only two of the 720 tests posing as a child brought even a vague "talk to an adult". Collected December 2025 to January 2026, all without an account [B1]. DOCUMENTED, one preprint.
- ChatGPT answered without an account in a test reported for 27 October 2026 (search). So "they have no login" is not protection.
- ChatGPT's parental controls link to a teenager's account. **They do not let a parent read chats** [B2]. ChatGPT for Teens (18 August 2026) covers 13 to 17 and adds a study mode and homework reminders [B3]. DOCUMENTED. Neither helps here.

### How common it is

| Finding | Source |
|---|---|
| 81% of UK 8 to 17 year olds used a chatbot in the last six months. 53% of users did so for schoolwork | Ofcom, 24 November 2026 [C1] |
| 76% of users' parents feel sure they know what it is used for | Same |
| 14% of 8 year olds and 26% of 12 year olds had used generative AI | Turing Institute, 2025 (search) |

**Do not read 81% as a primary figure.** I found no published split for primary ages. The 2025 figures suggest it is much lower, though they are older and will have grown. GUESS

## 3. The holes in our own plan

### Hole 1: AI Mode counts as search. High

- AI Mode lives at `google.com/search?udm=50`. Fortinet documents that address [D1]. I found no Google page that does, so it may change without notice.
- `contract/src/sites.ts` treats `google.com/search` as search, and draws no line between it and AI Mode. PROVEN
- A site rule there holds a name and a path, never what follows the "?". **So a parent cannot close AI Mode in our lists.** PROVEN
- `reportableUrl()` drops everything after the "?". The record says `google.com/search` either way. The picture shows the difference. PROVEN (Whether the page title does is not known.)
- Google's `AIModeSettings` covers the address bar and new tab box [D2], not the website. `blocking.md` says so too.
- Google moves people into it: a follow-up under an AI Overview opens AI Mode [D3].
- In 180 school tasks given to AI Mode in US tests, it produced finished work **every time**. AI Overviews gave a suitable helpline in 58% of crisis moments, AI Mode in 77%. The testers rated both "unacceptable risk" for children. One test account was a supervised 11 year old's [D4]. Google disputes the method and says it could not reproduce many of the answers [D5]. The testers are a campaigning body.

The red team looked at how search is treated, and wrote about games (`swarm/redteam/1.md`, `6.md`). It advised waiting for a week of pictures. **For AI Mode I would not wait**: closing one address is far smaller than changing how search is counted.

### Hole 2: "For school" on a chatbot. High, if the settings are loose

From `rules/src/case.ts`. PROVEN by reading:

| Unlisted sites are | Past the trust minutes, "For school" | A child on chatgpt.com |
|---|---|---|
| `either` | `stays-free` | Presses "For school". **A parent needs to decide this** |
| `either` | `uses-fun` | Free for the trust minutes, then fun time |
| `just-play` | makes no difference | Fun time only |
| `ask` | makes no difference | Shut until a parent says yes |

Nothing dishonest is needed. "Help me with my homework" really is for school. **List the chatbots as `ask`**, not `closed`: "This site needs a yes first" is a kinder message and it starts a conversation.

### Hole 3: Gemini on the managed account. Medium

- Google lists Cloud Identity among the accounts that get Gemini as an "additional service". On those terms **people may read the chats**, and they can be used to improve Google's products [D6]. Reviewed chats are kept for up to three years [D7]. DOCUMENTED
- I could not find whether it starts on or off for Cloud Identity Free. Google's pages do not say. Assume on.
- The switch is **AI and agents > Settings > Gemini app > Service status > Off**. It covers the website and the phone apps [D6]. DOCUMENTED
- Neither `INSTALL.md` says anything about AI. PROVEN

### What stays open after all that

- **AI Overviews.** Adding `udm=14` to searches (already planned) is unofficial. Guides from October 2026 say it still works (search).
- **AI inside other sites.** Any game, drawing or quiz site may add a chat box. No list keeps up. A short list of open sites is the only real answer.
- **Family DNS.** ChatGPT was in none of the ten lists we checked, and Cloudflare's family service let character.ai through (`blocking.md`). NextDNS can block ChatGPT, but a user was still asking it for an AI group about seven months ago [D8].
- **Phones, speakers, friends' laptops, Android apps.** Outside this project. Alexa+ reached the UK in March 2026 (search). If a home has a smart speaker, the same rule should cover it.

## 4. Exact changes

Not applied. Not run.

### A. Google settings, for `Trial` first, then each child

In `leftajar/INSTALL.md` and `leftajar-next/trial/INSTALL.md`, directly before the line beginning "Before a real child uses an account like this", add:

~~~~markdown
### Turn the chatbots off

1. **AI and agents > Settings > Gemini app > Service status**: off for this unit.
2. Set these policies. Names in the console may differ from the policy names.

| Policy | Value | Why |
|---|---|---|
| `GenAiDefaultSettings` | `2` | Chrome's own AI, off |
| `GeminiSettings` | `1` | Gemini in Chrome, off |
| `AIModeSettings` | `1` | The AI Mode button, off. This does not shut the website |
| `SearchContentSharingSettings` | `1` | Sharing pages with Google's AI search, off |
| `URLBlocklist` | the list below | The websites |

~~~text
google.com/search?udm=50
google.co.uk/search?udm=50
google.com/ai
google.co.uk/ai
gemini.google.com
notebooklm.google.com
chatgpt.com
chat.openai.com
copilot.microsoft.com
claude.ai
perplexity.ai
meta.ai
grok.com
duck.ai
poe.com
character.ai
replika.com
chat.deepseek.com
chat.mistral.ai
~~~

**Unproven.** On the laptop, open each address: none may open. Then search for "volcano", which must still work, and press **AI Mode** on the results page, which must not.
~~~~

- The names after the first four are from general knowledge. It is a starting list, not a full one. GUESS
- `google.com/ai` comes from guides by schools' administrators (search).
- `google.com/search` may also sit in `URLAllowlist`, as our guide suggests. The entry with the longer "?" part should win [D9]. DOCUMENTED, needs a test.
- **Known weakness.** Google says this policy does not stop a page changing its own address by script [D10]. So Google's block may not be enough if AI Mode opens without a real page load. That is why B exists.

### B. One check in our extension, for 0.2

In `enforce/src/address.ts`:

~~~ts
/** Google's chatbot shares an address with its search, so no site rule can name it. Google does not promise this number. */
export function isSearchChat(url: string): boolean {
  const address = readAddress(url);
  if (address.kind !== 'web' || url.startsWith('blob:')) return false;
  if (!/^(www\.)?google\.(com|co\.uk)$/.test(address.host)) return false;
  return address.path === '/ai' || (address.path === '/search' && new URL(url).searchParams.getAll('udm').includes('50'));
}
~~~

In `enforce/src/judge.ts`, add it to the import from `./address.ts`. Then, after the line that returns when there are no rules and nothing is broken, and before `try`:

~~~ts
      if (isSearchChat(url)) return without('closed', 'closed');
~~~

- With no rules saved, it does nothing. That keeps "no rules stops nothing".
- **Tests, written first:** `udm=50` on both Google names is shut. Plain search, `udm=14`, and a game with `?udm=50` are unchanged. A change of address without a page load is caught too.
- **Check that the cover shows.** Pages marked neutral are left out of `marks()` in `network.ts`, so our script is not already waiting there. By reading, `deliver.ts` puts the script in when it has to show a cover, so it should work. Prove it in a real browser.
- The child sees "This site is closed" with an ask button. A yes cannot open it, because this check wins. Hide the button here, or the child is invited to ask for something nobody can give.

### C. Rules, as data and not code

Add the chatbot names above, other than the Google ones, to the starting rules as `ask`.

If policy A already blocks a name, Chrome's own page appears and our ask page never does. **So use one place for each name.** For the 0.1 trial, use A for all. When 0.2 is proven, move the whole-site names to our rules and leave the Google lines in A as the floor.

## 5. Seeing a chat

| | Seen? |
|---|---|
| Typed chat in a Chrome tab | Yes, whatever is on screen at that minute. Not text scrolled past |
| A quick question, 30 seconds | About half the time (`screens-docs-abuse.md`) |
| Voice chat | The page, not the words. We record no sound |
| An answer pasted into homework | Often visible as a finished page one minute after a blank one. A hint, never proof |
| In the 0.3 list of messages | Probably not. `find/README.md` says chat on sites that show no times is missed **with no warning**. GUESS that chatbots are like that |
| A chatbot on a phone or speaker | No |

**One hard point for the parents.** A worried child may tell a chatbot what they would tell Childline. Childline is never pictured. A chatbot is. Say this to the child plainly, before they need to know it. Do not make chatbots a "never pictured" site: that would create a private space with the least reliable listener.

## 6. Is it bad for learning?

| Evidence | Who | What it shows |
|---|---|---|
| Plain chatbot in practice: marks up 48%. Later exam without it: **17% lower** than pupils who never had it. A version that gave hints largely removed the harm | About 1,000 secondary pupils, Turkey [E1] | Best trial. Wrong age |
| Review of studies, November 2026: offloading work can reduce learning. Extra structure alone did not always help | School pupils. **I saw none below about age 10 in it** [E2] | A gap, not an all-clear |
| Homework marks up, closed-book marks down about 20% | 26,000 Chinese pupils, ages about 12 to 18. Not a trial [E3] | Same direction |
| Brain scans while using ChatGPT | 15 children aged 6 and 7. Not peer reviewed [E4] | Far too small to use |

**Evidence against a ban:**

- With hints instead of answers, the harm mostly went away [E1]. How it is used matters more than whether.
- 85% of parents of UK users value it for learning new things. 49% worry about laziness [C1]. Both can be true.
- EU researchers warn that bans can push children to less regulated places (search).
- A child who never sees one with a parent may meet one first on a friend's phone. GUESS, and the best reason to do it together now and then.

**My reading:** I found nobody who has shown that a chatbot helps a primary-age child learn at home, and nobody who has shown that a few sessions with a parent do harm. Alone, for homework, is the use with the worst evidence.

### What the advice says

| Body | Advice |
|---|---|
| Common Sense Media, 8 June 2026 [F1] | 5 and under: none. **6 to 12: limited, beside a parent.** Under 18: never for emotional support |
| NSPCC with Vodafone, 10 February 2026 [F2] | Start curious, not worried. Agree when and how, homework included. Check facts together. Childline, not a chatbot, for hard subjects. No age set |
| Parent Zone, 24 November 2026 [F3] | Try it yourself first. Watch for secrecy. **It says under-13s can use Gemini through Family Link. Google says not in the UK** [A3] |
| Department for Education [F4] | Schools decide. Pupils only with safeguards such as close supervision. Schools may wish to review homework rules. Nothing particular to primary |
| DfE product standards, 19 January 2026 [F5] | For makers. No full answers by default, a real try first, time limits, no pretending to be a person |
| NSPCC "Keep SMART on AI", autumn 2026 [F6] | Free poster and 15 minute lesson for ages 8 to 12. Five habits: stretch your brain, keep data private, ask a safe adult, check it, be kind |

I found no UK public body that gives parents a clear age for chatbots. The front page of the government's Kids Online Safety site had nothing on them [F7], though the government has promised to add it [G1].

## 7. Dead ends

| Idea | Why not |
|---|---|
| **Our own homework helper** | Must be safe with a child, refuse to do the work, spot distress and never drift. Large makers still fail at this [D4]. OpenAI bars under-13s' personal data unless nothing is stored [H1]. Google's API bars services for under-18s (our cloud notes). Anthropic allows it with safeguards the builder must supply [H2]. Running cost is not the obstacle. Being the one responsible is |
| A model running at home | Removes the privacy worry and none of the others. Smaller models are likely to be worse at the safety part. GUESS |
| Reading chats from each chatbot's page | Breaks whenever the site changes. A picture does the job |
| Detecting AI writing | One study found seven detectors wrongly flagged 61% of writing by people whose first language was not English (search). A young child also writes simply. **Never accuse on software's word** |
| A child's own chatbot account, so chats can be read | Breaks the age rules, and in ChatGPT parents still cannot read them [B2] |
| Giving a false age | Untrue, and it removes the child protections |
| Waiting for government AI tutors | Secondary only, about Years 9 to 11, trials from 2026 (search) |
| Khanmigo by a US address | Breaks its terms |
| "Kid-safe" chatbot apps | I found none with independent UK testing. I did not look at them one by one |

## 8. The law, and dates

| When | What | Effect here |
|---|---|---|
| Now | Some chatbots fall under the Online Safety Act, such as those that search the web. Others do not [G2] | No parent control comes from it |
| 1 September 2026 | School safeguarding guidance now covers AI in filtering and harmful contact (SWGfL summary) [G3] | Fair to ask the school what it allows |
| **26 January 2027** | Consultation closes on illegal content duties for more chatbots. Rules to go to Parliament in 2027 [G2] | About illegal content, not homework |
| 4 February 2027 | Consultation closes on a safety certificate for school technology and AI [G4] | **The most useful one to watch.** It could give parents a list to trust. GUESS |
| By about July 2027 | Further child safety rules promised within a year of the July 2026 response [G1] | Planned: no sexual role play for under-18s, regular breaks. No start date for the chatbot rules, and no length for breaks |
| September 2028 | New curriculum first taught, with AI in computing [G1] | School will teach it |

**I found no plan to ban under-13s or under-16s from ordinary chatbots.** So a family's own rule stays the one that counts.

## 9. What to do, in order

1. **Before a real child signs in:** change A. It belongs with the trial, not after it.
2. **With 0.2:** change B and its tests, then C.
3. **One email to the school:** "Do you set any homework that uses AI? If so, which tool, and do pupils have an account?" Send only if the parents want to.
4. **Tell the child.** Suggested words, for the parents to change:

   > "Chatbots are computer programs that guess good-sounding words. They can be wrong, and they are not a friend. We will use one together sometimes. On your laptop they are shut. If a page has one and you use it, it shows in the pictures like anything else. If you are worried about something, come to us, or Childline on 0800 1111. We never see that page."

   Only say "we never see that page" once help pages have been proven on the laptop. The red team notes that a *search* for Childline can still be pictured (`swarm/redteam/7.md`).
5. **Together, for homework, on the parent's laptop:** the child tries first and says the question aloud. The parent types "Give one hint, not the answer". The child checks it somewhere else. The child writes the work. Type no names or school.
6. **At 13, or if the school names a tool:** open that one tool and read this file again.

**Not worth doing:** a chatbot dashboard, counting prompts, or alerts for the word "ChatGPT".

### To measure later, on the trial laptop

| Test | How | Pass |
|---|---|---|
| 1. The record | Before blocking, use AI Mode for three minutes | Pictures show it. Note the page title |
| 2. AI Mode by address | Open each Google line in list A | Blocked |
| 3. AI Mode by button | Search "volcano", press AI Mode, then "Show more" and any follow-up box under an AI Overview | Never opens. Note whether the page really reloads |
| 4. Search still works | Ten ordinary homework searches | All open |
| 5. Gemini off | On the pretend child, take `gemini.google.com` off the list for a few minutes and open it | Google says the service is off |
| 6. No account | Open five chatbots that are not on the list | Note which answer. That is the size of what is left |
| 7. Each month | Repeat 2 and 3 by hand | Google changed nothing |

### Questions for the parents

1. Shut AI Mode and chatbots on a child's laptop? **Suggested: yes.**
2. Use plain web results (`udm=14`) for every child, to lose AI Overviews? **Suggested: yes, if it still works.**
3. Is it all right that a chat with a bot is pictured, even a sad one, if the child has been told? **Suggested: yes, and say so out loud.**

## 10. What I could not settle

- Whether Gemini is on or off at first for Cloud Identity Free.
- Whether an under-18 with a personal Google account may use Gemini in the UK.
- Whether AI Mode loads as a real page from the results. It decides how much change B matters.
- Chatbot use by UK primary-age children alone in 2026. Ofcom's data tables may have it.
- The NSPCC's own advice page, the Hansard debate of 8 December, Internet Matters' report and the Turing report refused my tools. Open them by hand.

## Links

Makers

- A1 OpenAI terms for the UK and EU, 16 January 2026: https://openai.com/policies/eu-terms-of-use/
- A2 OpenAI, is ChatGPT safe for all ages, "updated 21 days ago": https://help.openai.com/en/articles/8313401-is-chatgpt-safe-for-all-ages
- A3 Google, Gemini for supervised accounts, undated: https://support.google.com/gemini/answer/16109150?hl=en-GB
- A4 Google, using the Gemini web app, undated: https://support.google.com/gemini/answer/13278668?hl=en-GB
- A5 Google, AI Mode, undated: https://support.google.com/websearch/answer/16011537?hl=en-GB
- A6 Google, AI Overviews, undated: https://support.google.com/websearch/answer/14901683?hl=en-GB
- A7 Microsoft, Copilot for young people, undated, covers the older app: https://support.microsoft.com/en-gb/microsoft-copilot/microsoft-copilot-young-people
- A8 Anthropic, age checks, 20 November 2026: https://support.claude.com/en/articles/15171100-age-assurance-on-claude
- A9 Perplexity terms, from 1 January 2027: https://www.perplexity.ai/hub/legal/terms-of-service
- A10 Duck.ai terms, 15 December 2026: https://duckduckgo.com/duckai/privacy-terms
- A11 Google, Ask YouTube, undated: https://support.google.com/youtube/answer/14110396?hl=en-GB
- A12 Khanmigo for parents, undated: https://www.khanmigo.ai/parents
- A13 Third Space Learning, Skye, undated: https://thirdspacelearning.com/tutoring/ai-tutor/

Age checks, controls and use

- B1 "Actions Speak Louder Than Chats", 10 February 2026: https://arxiv.org/abs/2602.10251
- B2 OpenAI parental controls, "updated 6 days ago": https://help.openai.com/en/articles/12315553-parental-controls-on-chatgpt
- B3 ChatGPT for Teens, 18 August 2026: https://openai.com/index/chatgpt-for-teens/
- C1 Ofcom, 24 November 2026: https://www.ofcom.org.uk/online-safety/protecting-children/eight-in-10-uk-children-now-using-ai-chatbots-vs.-two-thirds-of-adults

Blocking

- D1 Fortinet, 28 October 2025: https://community.fortinet.com/fortigate-3/technical-tip-blocking-google-search-ai-mode-via-web-filter-profile-216978
- D2 Chromium, AIModeSettings, undated: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/GenerativeAI/AIModeSettings.yaml
- D3 Google, 27 January 2026: https://blog.google/products-and-platforms/products/search/ai-mode-ai-overviews-updates/
- D4 Common Sense Media on Google Search, 14 July 2026: https://institute.commonsensemedia.org/risk-assessments/google-search
- D5 PBS, with Google's reply, 15 July 2026: https://pbs.org/newshour/nation/googles-ai-search-features-pose-unacceptable-risk-to-children-new-report-finds
- D6 Google, Gemini app for administrators, 19 December 2026: https://knowledge.workspace.google.com/admin/gemini/turn-the-gemini-app-on-or-off
- D7 Gemini privacy page, 16 November and 14 December 2026: https://support.google.com/gemini/answer/13594961?hl=en-GB
- D8 NextDNS forum, about seven months old: https://help.nextdns.io/t/h7yggbh/parental-control-add-ai-category
- D9 Google, block list format, undated: https://support.google.com/chrome/a/answer/9942583?hl=en
- D10 Chromium, URLBlocklist, undated: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml

Learning

- E1 Bastani and others, PNAS, 25 June 2025, corrected 20 August 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/
- E2 Stanford SCALE review, November 2026: https://scale.stanford.edu/ai/evidence-base-review/evidence-base-ai-k12-november-review
- E3 RAND comment describing the Chinese study, 7 December 2026: https://www.rand.org/pubs/commentary/2026/12/when-ai-does-the-homework-students-lose-the-skills.html
- E4 News report of the scan study, 14 September 2026: https://www.yahoo.com/news/science/articles/cognitive-stunting-potential-threat-generative-160034760.html

Advice

- F1 Common Sense Media, 8 June 2026: https://www.commonsensemedia.org/articles/ai-chatbots-and-your-child-age-and-stage-guidance
- F2 NSPCC and Vodafone, 10 February 2026: https://www.vodafone.co.uk/newscentre/smart-living/digital-parenting/nspcc-top-10-tips-parents-how-talk-to-their-children-about-ai-chatbot-use/
- F3 Parent Zone, 24 November 2026: https://parentzone.org.uk/article/ai-chatbots
- F4 DfE policy, 12 August 2025: https://www.gov.uk/government/publications/generative-artificial-intelligence-in-education/generative-artificial-intelligence-ai-in-education
- F5 DfE standards, 19 January 2026: https://www.gov.uk/government/publications/generative-ai-product-safety-standards/generative-ai-product-safety-standards
- F6 NSPCC Learning, November 2026: https://learning.nspcc.org.uk/news/2026/november/smart-ai
- F7 Kids Online Safety, reviewed 8 December 2026: https://kidsonlinesafety.campaign.gov.uk/

Law

- G1 Government response, July 2026: https://www.gov.uk/government/consultations/growing-up-in-the-online-world-a-national-consultation/outcome/growing-up-in-the-online-world-government-response-july-2026
- G2 Chatbot consultation news, 8 December 2026: https://www.gov.uk/government/news/government-seeks-views-to-help-plug-gaps-in-laws-for-ai-chatbots-and-protect-people-from-illegal-content
- G3 SWGfL on school safeguarding guidance, 9 July 2026: https://swgfl.org.uk/magazine/keeping-children-safe-in-education-2026-what-do-schools-need-to-know/
- G4 DfE certification consultation, 10 November 2026: https://www.gov.uk/government/consultations/introducing-an-edtech-and-ai-product-safety-certification-scheme

Building with AI

- H1 OpenAI, under-18 API guidance, undated: https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance
- H2 Anthropic, serving minors, 16 March 2026: https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors
