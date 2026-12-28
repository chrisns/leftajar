# Challenge: sorting pictures with a hosted model

Checked 22 December 2026 against [research.md](research.md). I opened its main sources again, plus others it missed. Reading and arithmetic only. Nothing was sent to a model and no account was made.

**PROVEN** = I read the words on the maker's own page, or it is plain arithmetic. **DOCUMENTED** = a maker or paper says so, or a tool read the page for me. **GUESS** = inference.

## 1. The verdict

**"Do not send every picture" stands. Several of the reasons given for it do not.**

- **Still true:** prices, the cost table's sums, and the rules against tracking people without their consent.
- **Wrong or too strong:** that Anthropic's terms shut a family out, that every route keeps pictures longer than 7 days, that the UK is a dead end, that cheap models are weak readers, and that nothing close to our pictures has been tested.
- **Unproven, though it is in the headline:** that page addresses "do most of it free". Nobody has counted.

**The honest reason to wait is simpler.** Nobody has shown that parents need it. A wrong label is about a child. Consent is unsettled, for the child and more so for classmates. Those reasons survive even if a provider says yes tomorrow.

So "what would change my mind" should change too. A provider's yes and a passed test are not enough. First show, from real 0.3 days, that parents are left with minutes they cannot place.

## 2. What is wrong, most important first

### 2.1 Anthropic's terms do not plainly shut a family out

The research quotes the Commercial Terms: "not for consumer use". PROVEN, [Commercial Terms](https://www.anthropic.com/legal/commercial-terms), 17 June 2025. It missed two other Anthropic pages:

- **The help page says yes to individuals.** Individuals and hobbyists are welcome to use the API, under the Commercial Terms. PROVEN as wording, [help article](https://support.claude.com/en/articles/8987200-can-i-use-the-claude-api-for-individual-use), 16 March 2026.
- **The UK Consumer Terms say they cover API keys** "when used by individuals", for a UK resident acting outside their trade. PROVEN as wording, [Consumer Terms](https://www.anthropic.com/legal/consumer-terms) as shown to a UK reader, 8 October 2025.

These disagree about which contract applies. I cannot settle it: GUESS either way. It matters, because the two contracts treat the pictures differently:

| | Commercial Terms | UK Consumer Terms |
|---|---|---|
| Training on what you send | Not allowed | Allowed unless you opt out. Even then, feedback and items flagged for safety review may be used |
| Who it is for | "Not for consumer use" | Consumers |

So the research's entry "Used for training? No" is **not safe** for a parent acting as a private person.

None of this is permission. The hobbyist page says nothing about children's screens.

### 2.2 "Every route keeps pictures longer than 7 days" is wrong, and so is the UK "dead end"

Amazon's service, Bedrock, looks better than the research says:

- **Haiku 5.5 can run entirely in London.** The model page lists "In-Region" as Yes for eu-west-2, the only non-government region where it does. DOCUMENTED, [AWS model page](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-haiku-5-5.html), undated. The research said "London not confirmed" and listed the UK as a dead end.
- **The customer can set keeping to "none".** Amazon then writes no inputs or outputs to lasting storage, except as its terms describe for suspected child abuse images. DOCUMENTED, [AWS data retention](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html), undated. This is a setting, not a sales approval. Haiku 5.5 is not among the models listed as needing retention. DOCUMENTED, [abuse detection page](https://docs.aws.amazon.com/bedrock/latest/userguide/abuse-detection.html), undated.
- The research's own table says Bedrock does not keep Haiku content "as a rule". That contradicts its line that every route outlasts our 7 days.

**What still counts against it:**

- I did not confirm that Haiku accepts "none". The page says a model's allowed settings are read from the live service.
- Anthropic's own list marks Haiku 5.5 on one Bedrock route as "See Access", not "Open". DOCUMENTED, [Claude in Amazon Bedrock](https://platform.claude.com/docs/en/build-with-claude/claude-in-amazon-bedrock), undated.
- I found no price for London.
- The Bedrock version of Anthropic's terms repeats "not for consumer use". PROVEN, [third-party model terms](https://aws.amazon.com/legal/bedrock/third-party-models/), 18 August 2025. So this fixes where pictures go and how long they stay. It does not fix permission.

For Anthropic's own service, two pages disagree. One says content is not kept by default except for certain models ([retention page](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention), undated). The other says deleted within 30 days ([privacy page](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), 1 July 2026). PROVEN as wording. Planning for 30 is right, but the research dropped the disagreement that `topics/ai-triage.md` had recorded.

### 2.3 The reading scores were the wrong scores

The research says Haiku 5.5 gets 61 to 65% at reading text, so cheap models are "the weaker readers". That is the **overall** score, which includes reading dials and drawing boxes round words. The part closest to our need is copying out text:

| Model | Overall | Copying text only |
|---|---|---|
| Haiku 5.5 | 61 to 65% | **93 to 95%** |
| Gemini 3.5 Flash-Lite | 66 to 71% | 88 to 89% |
| GPT-6 Luna | 60 to 63% | 80 to 84% |
| Opus 5.5 (matches the "Opus 5.5" row the research quoted) | 78 to 80% | 96 to 97% |
| Opus 5.6 (the one in its price table, left out here) | about 90% | 98% |

DOCUMENTED by automated reading only: the page blocks plain fetching. [Roboflow table](https://playground.roboflow.com/evals/ocr), updated 22 December 2026. Check by eye.

The gap between the £26 model and the £1,060 one is 3 to 5 points on this part, not 25. These are photos and documents, not our screens, so it proves nothing about small comments in a shared document. But "it costs £20" and "it reads well" may be true of the same model after all.

### 2.4 A much closer study was missed

The research says no published test uses anything like our pictures. **IntentionBench** is close: computer desktop pictures, a hosted model, and one question, "is this what they meant to be doing?" DOCUMENTED, [arXiv 2510.14513](https://arxiv.org/html/2510.14513) (CHI 2026).

| Test (Gemini 2.0 Flash) | Right | Off-task pictures caught |
|---|---|---|
| Picture and stated aim only | 80.5% | 63% |
| With questions asked first, and simulated corrections | 87.8% | 76% |
| 1,320 moments from 22 real adults, with app name and address too | 89.9% (81.5% when both kinds count equally) | not given |

- **For the research:** the best figure still misses a quarter. The person said what they were doing first, which a child does not. The authors acted out the main test. The real-use test was adults only.
- **Against it:** when the full system said "off task" in the acted test, it was right 96% of the time. Errors were mostly misses, not accusations. The model is old, and newer ones may do better.
- **Useful:** the pictures are public under CC BY 4.0. DOCUMENTED, [dataset card](https://huggingface.co/datasets/juheonch/intention_bench), undated. They give a first test with no child's data in it. Not downloaded.

Two studies it did cite were also half-described. DOCUMENTED:

- **Phone screenshots** ([CHI 2025](https://arxiv.org/html/2410.11354)). The model sorted its own written descriptions of **five pictures in a row**, into fine-grained kinds. The research says no study combined a run of pictures with page titles. True, but this one did use a run, which it does not mention. Its 79.5% also leaves out one app. With it, 77.6%.
- **Study helper** ([24 September 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13781242/)). The 462 real pictures were **asked for as hard cases**, so the fall from 96% to 84% is not simply "lab against real life". The authors also tried language models on the extracted words, and none beat simple statistics. That supports "try home methods first" better than anything the research quoted, and it was left out.

### 2.5 "35 to 50 wrong labels daily" does not follow

It takes scores from hard or many-way tests and applies them to ordinary days. It also treats each minute as a fresh guess, when a strip of 20 minutes on one page is nearer to one guess.

A fairer sum from the study helper: it wrongly called 16 of 312 on-task pictures off-task (5%), and missed 55 of 150 off-task ones (37%). The counts are DOCUMENTED and the percentages are mine. On an evening with 200 homework pictures that is about 10 false accusations, not 48. Still too many. Grouped into strips, perhaps one or two. GUESS.

### 2.6 The large-model costs are both too low and too high

- **Too low:** the "one-line answer" cells for Sonnet (£374), Opus (£748) and Sol (£352) assume 60 tokens out and no thinking. Sonnet 5.6 and Opus 5.6 refuse to turn thinking off ([Opus](https://platform.claude.com/docs/en/models/opus-5-6/migration-guide), [Sonnet](https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide)), and GPT-6.2 Sol refuses "none" ([page](https://developers.openai.com/api/docs/models/gpt-6.2-sol)). DOCUMENTED, undated. On low effort they may think very little, so the true figure is unknown.
- **Too high for anyone who already has Claude Max:** that plan includes $100 of API credit a month, and Ultra $200. Unused credit expires. DOCUMENTED, [help article](https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans), "updated this week". The research noticed the credits but not the amount. Before tax, one picture a minute with a short reason is $47 a month on Sonnet and $94 on Opus. With 1,000 tokens of thinking it is $102 and $204. PROVEN arithmetic. So the extra cost could be nothing.
- Catches: the credit goes to one linked account that you cannot change yourself, its extra terms are unread, and it does not cover Bedrock.

Money was never the reason, so this changes no decision. It does remove cost as a brake.

### 2.7 Google: one row is closed, and the "not checked" rule is a no

- **Gemini 2.5 Flash-Lite needs earlier Gemini 2.5 use.** A new account cannot count on the £20 row. DOCUMENTED, [end dates page](https://aistudio.google.com/docs/deprecations), undated. Of the Google models priced, the cheapest left for a new user is 3.1 Flash-Lite at £43 to £66, with an end date of 7 May 2027.
- **The use policy can be read.** It bars anything that "tracks or monitors people without their consent". PROVEN, [policy](https://policies.google.com/terms/generative-ai/use-policy), 17 December 2024. The [version from 5 January 2027](https://policies.google.com/terms/generative-ai/use-policy/update) keeps that line. PROVEN. Neither mentions a parent's consent.
- **Asking on Google's forum goes nowhere.** Staff told the maker of a private household app that they cannot give legal guidance there, and pointed back to the terms. DOCUMENTED, [forum](https://discuss.ai.google.dev/t/clarification-on-gemini-api-free-tier-for-a-private-non-commercial-household-nutrition-tracking-application/213171), 14 December 2026.
- **The under-18s rule follows you to Google Cloud.** Its generative AI terms repeat it. PROVEN, [service terms](https://cloud.google.com/terms/service-terms), read 22 December 2026. Moving there does not remove it.

### 2.8 The test in section 8 cannot settle anything

- **Too few.** One wrong mark in 20 friendly documents fits a true error rate anywhere from 0.1% to 25%. A model that wrongly marks 10% passes that bar 39% of the time. 16 of 20 fits 56% to 94%. 30 of 40 fits 59% to 87%. PROVEN arithmetic (exact 95% intervals).
- **Tilted.** The 40 "misleading" pictures are picked because the address fails on them. Beating the address there is nearly guaranteed.
- **No natural mix.** It never asks how often such pictures turn up in a real week, which decides whether any of this is worth it.

## 3. The claim in the headline that nobody measured

"Page addresses do most of it free" has no figure and no source. GUESS.

It is likely for some households, partly for a reason the research did not give. A streamed game has its own address, so no model is needed. Android games are not in the pictures, so no model can help. GUESS.

The weak spots are YouTube, search results and shared documents. The 0.3 code already has an honest answer for those: a "Not marked" row (`trial/parent/src/look.ts`). It does not claim to sort everything, and the research should not say it does.

## 4. What I tried to break and could not

- **Prices.** These matched the makers' pages: Haiku 5.5, Sonnet 5.6, Opus 5.6, GPT-6 Luna, GPT-6.2 Sol, and Gemini 2.5, 3.1 and 3.5 Flash-Lite and 3.8 Flash. PROVEN.
- **The cost table.** I recalculated all 36 cells and they agree to within a pound, on the stated assumptions. PROVEN.
- **Caching saves under $5 a year on Haiku.** PROVEN.
- **Anthropic's tracking rule.** It is real, and covers "online activities" and "communications". A fair reading adds two things the research left out. It sits under a heading about surveillance, censorship and law enforcement. It also says "content moderation" is not barred, provided it is not used for the banned purposes. PROVEN, [usage policy](https://www.anthropic.com/legal/aup), 8 December 2026. Whether a parent looking for unkind comments is "moderation" is a GUESS. I would not lean on it.
- **OpenAI's rule** against monitoring or profiling people without authorisation. PROVEN, [usage policies](https://openai.com/policies/usage-policies/), 17 December 2026.
- **Mistral's bar on under-13s' personal information.** The words about a parent's consent read as belonging to the next part, on letting minors use it. PROVEN wording, [terms](https://legal.mistral.ai/terms/commercial-terms-of-service), 25 September 2026.
- **OpenAI's UK region** stores but does not process. PROVEN, [regions page](https://developers.openai.com/api/docs/guides/data-residency), undated.
- **Google's 55 days.** PROVEN, [abuse page](https://aistudio.google.com/docs/usage-policies), undated. The research had only an automated reading.

**Not re-checked:** Vision prices, OpenAI's batch and full moderation pages, the study of safe pictures that look dangerous, and VAT for private customers.

## 5. Exact changes to research.md

I have not edited it.

1. Section 1, point 2. Replace with: "No provider clearly permits this use. Anthropic's own pages disagree: its Commercial Terms say not for consumer use, its help page welcomes hobbyists, and its UK Consumer Terms claim to cover individuals' API keys. Google says no consumer use. Mistral bars under-13s' data."
2. Section 1, point 4. Replace with: "The nearest desktop test got 80 to 90% right with adults who had said what they meant to do. I found no test on children, or on pictures like ours."
3. Section 1, point 5. Start with: "GUESS, to be counted:".
4. "What would change my mind". Put first: "Two weeks of real 0.3 days showing minutes a parent wanted placed and could not."
5. Section 4. Mark the one-line cells for Sonnet, Opus and Sol "cannot be relied on: thinking cannot be switched off". Note that the Gemini 2.5 row is closed to new users.
6. Section 5, Google row. Replace "not checked" with "No tracking or monitoring of people without their consent".
7. Section 6. Anthropic training cell: "No under the Commercial Terms. Yes unless opted out under the UK Consumer Terms." Bedrock row: "Keeping can be set to none (not confirmed for Haiku 5.5). Haiku 5.5 can run in London." Delete "Every route keeps pictures longer than Leftajar's own 7 days".
8. Section 7. Add IntentionBench. Replace the reading scores with the copying-text column. Delete point 3.
9. Section 9. Limit "Keeping it in the UK" to OpenAI and to Anthropic direct.
10. Section 8, step 1. "The same terms questions apply" is not quite right. A chat app is a consumer product, so "not for consumer use" does not arise, but training may be on by default. Say: "turn training off first, and remove names".

## 6. What to measure later, and how

**A. Is there a gap at all? Do this first. It is free and stays at home.** After 0.3 has run for 14 days:

1. Count picture minutes by the label 0.3 already gives: marked for school, known fun, not marked. Count Android and other gaps separately.
2. Pick 100 "not marked" minutes by chance. One parent, looking at the picture only, writes homework, own interest or cannot tell. Time it.
3. Pick 50 marked minutes by chance and check the label is right.
4. **Stop for good** if "not marked" is under 20 minutes a day, or if the parent says "cannot tell" for more than half. A model is unlikely to find what a parent cannot see. (My bars. GUESS.)

**B. Only if A shows a gap: test at home before any hosted service.**

1. Use the public IntentionBench pictures and made-up ones. Never a child's.
2. Compare simple statistics on the words read, and a small local model. On the made-up set, add address plus title (IntentionBench has no addresses).
3. For false accusations use **at least 300 friendly examples**. None wrong in 300 means a true rate below about 1.2%. Three wrong means below about 3%. PROVEN arithmetic.
4. Score by strip as well as by picture.
5. Report accusations and misses separately. Never one "accuracy" figure.

**C. Only if B fails and a parent still wants it:** ask Anthropic. Send no picture until there is an answer. Suggested words:

> I am a private individual in the UK. Your help page says hobbyists may use the API. Your Commercial Terms say not for consumer use. Your UK Consumer Terms mention individuals' API keys. Which applies to me? I would send a few chosen pictures of my primary-school-age child's laptop screen. The child knows about it. Is a parent's agreement enough under your rule on tracking? Other children's messages may appear.

## 7. Is this worth more work?

**No.** Make the ten corrections and close it. The useful step is measurement A, which needs no AI, no account and little more than a count.
