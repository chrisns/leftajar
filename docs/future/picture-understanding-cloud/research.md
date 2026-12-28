# Sorting pictures with a hosted model: prices, privacy terms and yearly cost

Researched 22 December 2026. Reading and arithmetic only. No picture was sent to any service, no account was made and no model was run.

**PROVEN** = I read it in the maker's own page source or contract, or it is plain arithmetic. **DOCUMENTED** = the maker or a paper says so. **GUESS** = my number or inference. Codes such as [A1] are the links at the end. "Automated reading" means a tool extracted the page for me and I did not check the wording by eye.

## 1. The answer

**Do not build it. Money is not the reason. The contracts are.**

1. **It is cheap.** One picture for each of 240 minutes a day costs about **£19 to £27 a year** on the cheapest current models, VAT included. Half that by overnight batch. Large models cost £500 to £1,100.
2. **No provider's standard terms clearly fit a family.** Google and Anthropic both say their developer services are not for consumer use. OpenAI's agreement is for businesses and developers. Mistral bars personal information of children under 13 outright. This is new: docs/ had not looked at it.
3. **The rules on watching people need the watched person's agreement.** Anthropic and OpenAI both say so, and neither says whether a parent can agree for a young child. Classmates in a shared document have agreed to nothing.
4. **Nobody has shown it works on pictures like ours.** The two closest studies got about 80% and 84% right. At 240 pictures a day that is 35 to 50 wrong labels daily.
5. **The page address already does most of the sorting, free, at home.** A model adds something only where the same address can be work or play, and there the picture often cannot settle it either.

**What would change my mind:** a written yes from a provider for this exact use, and a pass in the test in section 8. Until both exist, leave it out of every release plan.

## 2. What docs/ already knew, and what changes

`topics/ai-triage.md`, `topics/screens-triage.md` (section 9) and `swarm/tune/6a.md` cover Claude's prices, false alarms, and the case for keeping pictures at home. All still stand. New or different here:

| Earlier note | Now |
|---|---|
| Only Claude was priced. Other companies "not checked" | Google, OpenAI and Mistral priced and their terms read |
| Consent is the unsettled question | There is an earlier one: whether a household may use the service at all (section 5) |
| "Every picture" on Haiku is £22 a year | Same sum. With VAT it is £26.50. A one-line answer brings it to £19 |
| Do not use batch, because it keeps content for up to 29 days | Weak reason on its own. Ordinary calls may be kept up to 30 days too, and a finished batch can be deleted by request [A5][A6][A7]. The real objection is sending everything |
| Answers could cost several times more because models think first | True, and avoidable on the small ones: Haiku 5.5 and GPT-6 Luna both allow thinking to be switched off [A3][O2] |
| Gemini forbids services likely to be used by under-18s | Still there. The page also says "not for consumer use" [G3] |

## 3. Prices today

US dollars per million tokens, before tax. All DOCUMENTED, read 22 December 2026. Most price pages carry no date of their own.

| Model | In | Out | Repeated text (cached) | Batch | Tokens for one 1366 x 768 picture |
|---|---|---|---|---|---|
| **Claude Haiku 5.5** (7 October 2026) | 0.10 | 0.50 | 0.01 | half | 1,372 [A1][A2] |
| **OpenAI GPT-6 Luna** | 0.10 | 0.50 | 0.01 | half | about 1,239 [O1][O2][O3] |
| Gemini 2.5 Flash-Lite | 0.10 | 0.40 | 0.01 | half | about 1,548 [G1][G5] |
| Gemini 3.1 Flash-Lite | 0.25 | 1.50 | 0.025 | half | 1,120 by default, 280 on "low" [G1][G2] |
| Gemini 3.5 Flash-Lite | 0.30 | 2.50 | 0.03 | half | 1,120 [G1][G2] |
| Gemini 3.8 Flash, from 1 January 2027 | 1.50 | 7.50 | 0.15 | half | 1,120 [G1][G2] |
| Claude Sonnet 5.6 | 2 | 10 | 0.10 | half | 1,372 [A1][A2] |
| GPT-6.2 Sol | 2 | 10 | 0.10 | half | about 1,239 [O1][O3] |
| Claude Opus 5.6 | 4 | 20 | 0.20 | half | 1,372 [A1][A2] |

- **How pictures are counted.** Claude: one token per 28 x 28 pixel square. OpenAI: one per 32 x 32 square, times 1.2. OpenAI's table lists 1.2 for GPT-5.6 Luna and GPT-6 Astra but does not name GPT-6 Luna or 6.2 Sol, so 1.2 for those is a GUESS. For Gemini 2.5 I applied Google's rough tile formula.
- **A 1920 x 1080 picture** is 2,691 tokens on Claude [A2]. On newer Gemini models the count is set by the quality setting, not the size.
- **Mistral** lists small models from $0.10 [M1]. Not pursued, because of its terms (section 5).

### Is cheap likely to last?

- Google's Flash-Lite line has gone up with each generation: 0.10, then 0.25, then 0.30 in, and 0.40, 1.50, 2.50 out [G1].
- Gemini 3.8 and 3.6 Flash double on 1 January 2027 [G1].
- Claude went the other way: Haiku 4.5 is $1 and $5, Haiku 5.5 a tenth of that [A1].
- Models also expire. Google's earliest date for ending 3.1 Flash-Lite is 7 May 2027 [G4]. Haiku 5.5 stays until at least 7 October 2027, and Anthropic promises at least 60 days' notice [A4]. Expect to re-test roughly yearly (GUESS).

## 4. What a year would cost

**Assumptions.** 240 picture minutes a day, every day: 87,600 a year. One 1366 x 768 picture a minute, 600 tokens of instructions. $1.2777 to the pound (Bank of England, 21 December, via [X1]). VAT at 20% added on the assumption that a household cannot reclaim it; I found no maker's page confirming how it is charged.

Pounds a year, VAT included (PROVEN arithmetic on the assumptions above):

| Model | One-line answer (60 tokens) | Short reason (250) | Thinks first (1,000) | Short reason, batch |
|---|---|---|---|---|
| **GPT-6 Luna** | £18 | £25 | £56 | £13 |
| **Claude Haiku 5.5** | £19 | £26 | £57 | £13 |
| Gemini 2.5 Flash-Lite | £20 | £26 | £51 | £13 |
| Gemini 3.1 Flash-Lite | £43 | £66 | £159 | £33 |
| Gemini 3.5 Flash-Lite | £55 | £94 | £248 | £47 |
| Gemini 3.8 Flash (2027 price) | £249 | £366 | £829 | £183 |
| GPT-6.2 Sol | £352 | £508 | £1,125 | £254 |
| Claude Sonnet 5.6 | £374 | £530 | £1,147 | £265 |
| Claude Opus 5.6 | £748 | £1,060 | £2,294 | £530 |

- **Two windows a minute** doubles it if each goes separately: Haiku £53.
- **1920 wide:** Haiku £37.
- **Ten pictures to a request,** one 300-token answer for the strip: Haiku £13, Sonnet £260, at full price. As cheap as batch and better suited to judging a sequence.
- **Use scales in a straight line.** Half the minutes is half the cost.

### Caching: not worth the code

Only text that is identical each time can be cached. Every picture differs, so only the 600 tokens of instructions qualify. If every call hit the cache, that saves at most **$4.73 a year on Haiku**, $100 on Sonnet and $200 on Opus (PROVEN arithmetic). Haiku will cache from 512 tokens up [A8]; anything shorter is silently charged in full. Shortening the instructions does the same job.

### Batch: half price, results within a day

- Anthropic: most batches finish within an hour, all within 24 or they expire. Cache hits inside a batch are best effort, 30% to 98% [A5].
- OpenAI: 24-hour window, up to 50,000 requests. Output files last 30 days unless set shorter, down to 1 hour [O4].
- Google: 24-hour target, 48-hour limit [G6].
- It saves about £13 a year on a small model. Fine if sorting is ever a nightly job. Never the reason to do it.

### Free offers

- **Google's free tier:** Google says that for people in the UK its paid data rules apply even to unpaid use [G3]. That softens the flat "human reviewers may read it" in `topics/ai-triage.md`. But the same page says to put nothing personal in unpaid services. Still no.
- **OpenAI's moderation service** is free and takes pictures. Its harassment and hate checks work on **text only**. For pictures it covers self-harm, sexual content and violence [O5]. So it would miss unkind comments, the thing a parent would most want caught.
- **Google Vision "SafeSearch"** is $1.50 per 1,000 pictures after the first 1,000 a month [G7]: about $113 a year here. Explicit pictures only, and dearer than Haiku.
- Anthropic says Max, Ultra and Team plans include monthly developer credits [A9]. I did not check the amount. It does not change sections 5 to 7.

## 5. May a family use these services at all?

This is a reading of the terms, not legal advice.

| | Who it is for | Children | Watching people |
|---|---|---|---|
| **Anthropic** | Services under the commercial terms "are not for consumer use". The agreement can be with "you", not only a company [A10, 17 June 2025] | Extra rules for products that children use directly [A11]. Nothing found on a parent sending a child's screen | No tracking of a person's online activities or communications without **that person's** consent. Tracking people have agreed to is allowed [A11, 8 December 2026] |
| **Google Gemini API** | Developers, "for professional or business purposes, not for consumer use" [G3, 23 March 2026] | Not in a service aimed at, or likely to be used by, under-18s [G3] | Use policy not readable by my tools: not checked |
| **OpenAI** | Businesses and developers. Not services used by consumers or individuals, unless listed [O6, 1 January 2026] | Minors need a parent's consent to use it [O6] | No monitoring or profiling of people's private information without their authorisation. No classifying people by social behaviour or personal traits [O7, 17 December 2026] |
| **Mistral** | Commercial customers; consumers have separate terms [M2, 25 September 2026] | Must not **include any personal information of children under 13** in what is sent [M2] | Not needed: already ruled out |

All PROVEN as wording. What the wording means for one household is a GUESS:

- A parent who writes their own server is arguably a "developer". Many hobbyists use these services. But automatic checking of children's screens at home is hard to describe as anything but household use.
- The likely penalty is a closed account, not a court case. If that account is also used for work, that matters.
- Leftajar's child page is used by a child. If a model's words appear there, the "likely to be used by under-18s" rule bites harder.
- **Do not route it through a business account to get round this.** It would make the family's pictures a company's data, and weaken the "purely household" position under UK data protection law described in `topics/ai-triage.md`.

## 6. Where the pictures would go

| | Used for training? | Kept how long | Can a person look? | UK or Europe only? |
|---|---|---|---|---|
| **Anthropic, Haiku or Sonnet** | No [A10] | Deleted within 30 days. Up to 2 years if marked as breaking the rules, scores up to 7 [A7] | Yes. A small team can review what the automatic checks flag, and this is on by default for new workspaces. Switching it off is a beta for eligible enterprises [A12] | No. The choice is "global" or "US" [A13] |
| **Anthropic, Opus 5.6** | No | Always 30 days since 21 December 2026 [A14] | As above | No |
| **Google Gemini API, paid** | No [G3] | 55 days [G8, automated reading] | Yes, authorised staff, if flagged [G8] | No. May be held in any country where Google operates [G3] |
| **OpenAI** | No, unless you opt in [O8] | Up to 30 days [O8] | Yes in some cases. Suspected child abuse pictures are always kept for a person to check [O8] | Pictures in the UK or Europe regions need special approval from sales. The UK region stores but does not process [O9] |
| **Claude through Amazon** | No sharing with the model's maker [W1] | Not kept as a rule for Haiku. Flagged material may be [W2] | In limited cases [W2] | Regional service exists at 10% more [A1]. London not confirmed |

What matters for a family:

- **Every route keeps pictures longer than Leftajar's own 7 days.** "Zero retention" needs special approval at Anthropic, OpenAI and Mistral. Assume a household will not get it (GUESS).
- **Amazon or Google Cloud is the most private hosted route** on paper, because the model's maker never sees the pictures. It is also the most work to set up, and I did not check their terms for household use.
- **Pictures are checked for child abuse material** by Anthropic (against known images) and OpenAI, and matches are reported to a US body [A15][O8]. Right and proper. It is also why an automatic feed from a child's laptop is a bad idea: nobody has looked first.
- **Letting Cloudflare read pictures in passing already needs a parent's agreement.** Sending every one to an AI company, which stores it, is a bigger step.
- **"No secret surveillance" would need** the child's page to name the company, in plain words, before the first picture goes.

## 7. Would it work?

**No published test uses anything like our pictures.** The nearest I found:

| Study | What it did | Result | Why it only half fits |
|---|---|---|---|
| Phone screenshots, CHI 2025 [E1] | GPT-4o sorted 434 screenshots by what the person was doing | 79.5% right. Two people agreed with each other 86% of the time | Older model, adults, social apps |
| Study helper for students with ADHD, September 2026 [E2] | Read the words in 462 real screenshots and called each on or off task | 84.4% right, against 96% in the lab. By my sum it missed 55 of 150 off-task pictures, 37% | No AI model at all: a free text reader and simple statistics |
| Seventeen models on safe pictures that look dangerous [E3] | Asked whether it was an emergency | 31% to 96% of safe pictures called dangerous | Built to be tricky. 200 of the pictures were made up |
| Reading text in real-world pictures, 14 December 2026 [E4] | Labels, meters, forms, comics | Haiku 5.5 61 to 65%, GPT-6 Luna 60 to 63%, Gemini 3.5 Flash-Lite 66 to 71%, Opus 5.5 78 to 80% | Mostly photos, not screens |

What I take from it:

1. **The free, local method scored as well as the older large model** in the nearest studies. They are different tests, so this is a hint, not a ranking. It still argues for trying home methods first.
2. **Lab scores fall in real life.** 96% became 84% in the same study.
3. **The cheap models are the weaker readers.** The ones good at reading are the £500 to £1,100 ones. "It costs £20" and "it reads small comments well" may not be true of the same model.
4. **Each wrong label is about a child.** At 80% right, 48 of 240 pictures a day are wrong. At 95%, still 12.

**Evidence against my own answer.** Haiku 5.5 is far better than the last Haiku at working a computer from screenshots: 72.4% against 15.7%, by its maker's own test [A16]. Screens may suit these models better than the photo tests suggest. None of the studies tried a run of pictures together with page titles, which should help. So "it does not work" is **not** proven. "Nobody has shown that it does" is.

## 8. If a parent ever wants to try

### Order of doors

| Step | What leaves the house | Cost a year | Verdict |
|---|---|---|---|
| **0. Sort by page address and title, at home** | Nothing | £0 | **Do this.** Already in the 0.3 homework strips |
| 1. Parent copies one strip's *words* into an AI tool, if they have one | A few lines, chosen by a person | £0 | Possible today with no code. The same terms questions apply |
| 2. An "Ask about this" button, words only | The same | pennies | After a written yes. See `screens-triage.md` section 9 |
| 3. The same with that strip's pictures | About ten pictures, looked at first | under £1 on Haiku | Only if words were not enough |
| 4. Every picture, automatically | Everything | £13 to £57 on a small model | **No** |

### The question to ask first

For a parent to send to Anthropic or OpenAI. Nothing has been sent.

> I have written a private program for my own family. It keeps pictures of my primary-school-age child's laptop screen, and the child knows. May I, as an individual, use your API to describe a few of those pictures that I choose? Do I count as a consumer under your terms? Is my consent as a parent enough under your rule on tracking? Other children's names and messages may appear.

No clear yes means no.

### The test, once there is a yes

Never with real children's pictures.

1. Use **made-up pictures only**: 200, drawn by someone who did not write the instructions. 80 plain homework, 40 plain play, 40 where the address misleads (a game in a school site, a history video), 40 shared documents of which 20 hold an unkind comment.
2. Two adults label them separately. Drop any they disagree on, and record how many.
3. Compare three sorters: page address and title alone; the home text reader plus a simple word count; the hosted model with thinking off.
4. Send each picture twice, a day apart, to see if the answer changes.
5. Record tokens in and out from the reply's own usage figures. Check them against section 3. Expected bill for 400 calls on Haiku: about 13 US cents.
6. **Keep the hosted model only if** it gets at least 30 of the 40 misleading ones, beats the address by at least 15 of those 40, finds 16 of the 20 unkind comments, and wrongly marks no more than 1 of the 20 friendly ones. (My bars. GUESS.)

### Rules if it is built

- A prepaid balance of about £5, automatic top-up **off**, and a monthly limit. Anthropic credits expire after a year and are not refunded [A9].
- The key lives only on the home server. Never in the extension.
- Help-site gaps, hidden windows and anything a child has flagged are never sent.
- Words on the screen are untrusted. The model gets no tools, and its answer is shown as plain text, labelled as a guess.
- It never changes time, never sends an alert, and never says a day was fine.
- If the service fails, refuses or is switched off, the page looks exactly as it does today.
- Labels are deleted with the pictures.

**No patch to 0.1, 0.2 or 0.3 is needed, and no socket for this should be added.** Pictures, addresses and titles are already stored, which is all an experiment needs.

## 9. Dead ends

- **Mistral,** the European choice: bars under-13s' personal information [M2].
- **Keeping it in the UK:** OpenAI's UK region stores but does not process, and pictures need approval [O9]. Anthropic offers global or US only [A13].
- **Free moderation service for unkind comments:** pictures are not checked for harassment [O5].
- **Caching to save money:** under £5 a year on the only models worth considering.
- **Shrinking pictures to save money:** saves pounds, and loses the comments. Our own test read 49 of 81 at 800 pixels wide, against 77 at full width (`screens-triage.md`).
- **Commercial children's monitors as evidence:** I found reviews, mostly paid by links, and no published error rates for screenshots.

## 10. Not established

- Whether any provider would agree to this use. This decides everything else.
- Google's generative AI use policy, and the household terms of Amazon and Google Cloud.
- How VAT is charged on small developer accounts.
- Real token counts and real accuracy on our pictures. Nothing was run.
- How many minutes a day a child really uses. All costs scale with it.
- Gemini's 55 days and media settings, and the study figures in E1 and E2, come from automated readings. Check by eye before relying on them.

## Links

All opened 22 December 2026. A date in brackets is the page's own.

**Anthropic**
- A1 Prices: https://platform.claude.com/docs/en/about-claude/pricing
- A2 Pictures: https://platform.claude.com/docs/en/build-with-claude/vision
- A3 Haiku 5.5, what is new: https://platform.claude.com/docs/en/models/haiku-5-5/whats-new-haiku-5-5
- A4 Model end dates: https://platform.claude.com/docs/en/about-claude/model-deprecations
- A5 Batch: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- A6 Deleting a batch: https://platform.claude.com/docs/en/api/messages/batches/delete
- A7 How long data is kept (1 July 2026): https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
- A8 Caching: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- A9 Paying, and credits in plans: https://support.claude.com/en/articles/8977456-how-do-i-pay-for-my-api-usage and https://support.claude.com/en/articles/9876003-i-have-a-paid-claude-subscription-pro-max-team-or-enterprise-plans-why-do-i-have-to-pay-separately-to-use-the-claude-api-and-console
- A10 Commercial terms (17 June 2025): https://www.anthropic.com/legal/commercial-terms
- A11 Usage policy (8 December 2026): https://www.anthropic.com/legal/aup
- A12 Human review: https://platform.claude.com/docs/en/manage-claude/enterprise-frontier-safeguards/human-review-and-access-transparency
- A13 Where data is processed: https://platform.claude.com/docs/en/manage-claude/data-residency
- A14 Models that need 30 days: https://support.claude.com/en/articles/15425695
- A15 Child abuse material (16 March 2026): https://support.claude.com/en/articles/9020328-csam-detection-and-reporting
- A16 Haiku 5.5 launch (7 October 2026): https://www.anthropic.com/claude-haiku-5-5

**Google**
- G1 Prices: https://aistudio.google.com/docs/pricing
- G2 Picture quality settings: https://aistudio.google.com/docs/media-resolution
- G3 Terms (23 March 2026): https://aistudio.google.com/docs/terms
- G4 Model end dates: https://aistudio.google.com/docs/deprecations
- G5 Counting pictures, older models: https://aistudio.google.com/docs/image-understanding
- G6 Batch: https://aistudio.google.com/docs/batch-api
- G7 Vision prices: https://cloud.google.com/vision/pricing
- G8 Abuse checks and 55 days: https://aistudio.google.com/docs/usage-policies

**OpenAI**
- O1 Prices: https://developers.openai.com/api/docs/pricing
- O2 GPT-6 Luna: https://developers.openai.com/api/docs/models/gpt-6-luna
- O3 Counting pictures: https://developers.openai.com/api/docs/guides/images-vision
- O4 Batch: https://developers.openai.com/api/docs/guides/batch
- O5 Moderation: https://developers.openai.com/api/docs/guides/moderation
- O6 Services agreement (1 January 2026): https://openai.com/policies/services-agreement/
- O7 Usage policies (17 December 2026): https://openai.com/policies/usage-policies/
- O8 Your data: https://developers.openai.com/api/docs/guides/your-data
- O9 Regions: https://developers.openai.com/api/docs/guides/data-residency

**Mistral and Amazon**
- M1 Prices: https://docs.mistral.ai/inference/pricing
- M2 Commercial terms (25 September 2026): https://legal.mistral.ai/terms/commercial-terms-of-service
- W1 Bedrock data protection: https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html
- W2 Bedrock abuse checks: https://docs.aws.amazon.com/bedrock/latest/userguide/abuse-detection.html

**Evidence and exchange rate**
- E1 34,000 phone screenshots (CHI 2025): https://arxiv.org/html/2410.11354
- E2 Study helper (24 September 2026): https://pmc.ncbi.nlm.nih.gov/articles/PMC13781242/
- E3 Overreaction in picture models (27 September 2025): https://arxiv.org/abs/2505.15367
- E4 Text reading league table (14 December 2026): https://playground.roboflow.com/evals/ocr
- X1 Pound to dollar: https://www.poundsterlinglive.com/data/currencies/gbp-pairs/GBPUSD-exchange-rate/history/2026
