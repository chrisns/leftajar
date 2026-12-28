# Should AI triage what children do on their Chromebooks?

Written 22 December 2026. Labels: **[read]** = I opened the page and checked the wording. **[model-read]** = taken from an automated reading of the page, not checked word for word. **[calc]** = my arithmetic. **[judgement]** = my view.

## Verdict

**Version one should have no AI at all.** Not for screenshots, not for page titles, not for deciding what counts as homework. [judgement]

1. **One household does not produce enough activity to need triage.** A parent should be able to skim a day grouped by site. Triage pays when nobody can look; here somebody can.
2. **It would mostly raise false alarms.** Serious events are rare in a home with an allowlist, so even a good classifier is wrong most times it speaks.
3. **It does not fix any of the problems this project set out to solve.** Weak blocking is fixed by rules, crude limits by schedules, homework by a parent-edited site list, and "can't see what they do" by a readable history.
4. **Cost is not the reason.** The cheapest hosted model could do it for pennies to a few pounds a month. The reasons are accuracy, trust, and pictures of children leaving the house.

Do not build a socket for it either: no classification field, no queue, no provider interface. History rows with time, site and title are enough to run an experiment on later.

## The three jobs people mean by "AI triage"

| Job | Verdict | Why |
|---|---|---|
| Decide homework or leisure | **Never automatic** | It moves a child's time, and the answer is not in the picture |
| Spot harmful pictures or pages | **Skip in v1.** Block by rule first | Rare events, many false alarms, sensitive images |
| Summarise the day for a parent | **Skip in v1.** The only one worth testing later | Low stakes if wrong, works on text, no pictures |

### Homework or leisure

This is the tempting one. It is also the worst use.

- The same YouTube page may be homework or not. Whether a teacher set it is not visible in pixels or in a title.
- The old prompt asked for exactly this: "Homework if for assignment", "Homework if for school project" (the earlier project's classification prompt). The prompt never says what the assignments are. [read]
- A mistake is not just a wrong label. It uses up leisure time during homework, or gives free time to a game. The child cannot predict it and will rightly call it unfair.
- It can be gamed: a page titled "maths homework" can steer the classifier.
- A plain list does it better: these sites are always free, and a child can ask for one more site or video. The answer is remembered.

AI may at most *suggest* a site for the parent to add. Even that is not needed in v1.

### Harmful pictures or pages

Cheaper controls come first, and stop the page instead of reporting it afterwards:

1. An allowlist, or default-ask, for young children.
2. Chrome's `SafeSitesFilterBehavior` policy, which "uses the Google Safe Search API to classify URLs as pornographic or not"; the allowlist overrides it. [[read](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SafeSitesFilterBehavior.yaml)] This is already a classifier, run by someone else, on addresses instead of pictures. It is tagged `google-sharing`. I did not establish what exactly is sent, nor whether it works on the account type finally chosen.
3. SafeSearch and YouTube restriction policies, for other research to confirm.

Family Link's own page says of its explicit-site mode: "No filter is perfect". [[read](https://support.google.com/families/answer/7087030)] The same will be true of anything built here.

## Accuracy: what is known, and what is not

**None of the evidence below is about browser screenshots, a child's page titles, or a home server.** Most of it uses photo-style images. It cannot predict results here.

| Source | Finding | Weakness |
|---|---|---|
| UnsafeBench, 10,000 images, 8 classifiers | Existing classifiers are "not comprehensive and effective enough". On hateful images, GPT-4V had a false positive rate of 0.425 and a false negative rate of 0.144. [[read](https://arxiv.org/html/2405.03486v3)] | Older models; not screenshots |
| ShieldGemma 2 (Google's 4B open image model) | On UnsafeBench: sexual F1 64.2; danger 1-FPR 88.7; violence 1-FPR 95.9. [[read](https://arxiv.org/html/2504.01081v1)] So 11.3% and 4.1% of safe images were flagged in that test. Its internal sexual F1 was 88.6. [[model-read](https://gemma.ai/models/shieldgemma/model-card-v2/)] | Maker's own tests; big drop from internal to outside data. Its three categories do not include bullying or grooming |
| KidsNanny paper, sexual subset, 1,054 images | FalconsAI (small classifier) recall 40.7%; ShieldGemma 2 precision 65.0%, recall 93.6%. [[model-read](https://arxiv.org/html/2603.16181)] | Written by a vendor that ranks itself first; not independently verified |
| Marqo tiny NSFW model | 98.56% on its own 20,000-image test, half of them NSFW. [[model-read](https://huggingface.co/Marqo/nsfw-image-detection-384/raw/main/README.md)] | A half-and-half test says little about a home where nearly everything is innocent |

The closest real-world parallel is school monitoring. In Lawrence, Kansas, Gaggle raised over 1,200 alerts in ten months; "almost two-thirds" were judged non-issues, including over 200 false alarms from homework. [[read](https://ny1.com/nyc/all-boroughs/ap-online/2025/08/07/schools-are-using-ai-surveillance-to-protect-students-it-also-leads-to-false-alarms--and-arrests)] Officials also said it caught dozens of imminent threats, so it was not worthless. But that is a whole school district, where nobody can look at everything. Different case.

### False alarms in one household [calc]

Assume four hours of screen use a day across the household and one screenshot every five minutes: 1,440 a month. Assume 1 in 1,000 is truly worrying and the model catches 90%. Both are guesses.

| Safe images wrongly flagged | False alarms a month | Real ones caught | Chance an alert is real |
|---|---|---|---|
| 11.3% (ShieldGemma 2, danger) | 163 | 1.3 | under 1% |
| 4.1% (ShieldGemma 2, violence) | 59 | 1.3 | 2% |
| 1% | 14 | 1.3 | 8% |
| 0.1% (I found no evidence of this on screenshots) | 1.4 | 1.3 | 47% |

If only 1 in 10,000 is worrying, the best row falls to about 8%. Repeated shots of one page would bunch together, so there would be fewer incidents than images, but the pattern stands.

Two harms follow. Parents learn to ignore alerts, including the real one. And a child gets questioned over a history lesson, a biology diagram or a cartoon.

**A quiet triage can be worse than none** if parents stop looking because "the AI would have said". The page must never say "nothing to worry about".

## The options

### On the Chromebook

- **Chrome's built-in model (Prompt API).** It takes images and works in extensions. But ChromeOS on non-Chromebook Plus devices is "not yet supported", and it needs 22 GB free storage plus either over 4 GB of VRAM or 16 GB RAM with 4 cores. [[read](https://developer.chrome.com/docs/ai/prompt-api)] Chromebook Plus itself starts at "8GB+" RAM [[read](https://www.google.com/chromebook/chromebookplus/)], so even the badge is no guarantee. It is not available in Web Workers, and the first download should follow a user action. Assume it will not run on a child's laptop until tried.
- **A tiny image classifier inside the extension.** Plausible, and pictures would stay on the device. It answers only "is this nudity?", which blocking should have handled, and it spends battery and CPU on what may be a low-end laptop. I did not measure one.

If there were ever an image check, on-device with nothing stored is the most private design.

### On the home server

- Best privacy of the options that could judge context. No third party.
- No per-use charge, but the server's hardware is unknown to me, so speed is unknown.
- Measured elsewhere: on an RTX 4060 Ti 16 GB, vision models took 1.6 to 25 seconds a photo; Gemma 3 4B took 4.5. That test used eight photos and did not score safety. [[model-read](https://yourprivacysw.com/knowledge/llm_quality_performance_benchmark/)] With no GPU, a 4-core virtual machine wrote about 13 tokens a second with a 4B model on text only; images were not timed. [[model-read](https://homelabproof.com/guides/ollama-cpu-only/)]
- **Text is far easier than pictures.** A nightly summary of titles is probably within reach of a small local model even without a GPU. If any AI is ever tried, start here.
- Hidden cost: another service to patch, and a new store of sensitive judgements about children.

### Hosted, such as Claude

**Cost [calc]** from [Anthropic's prices](https://platform.claude.com/docs/en/about-claude/pricing) and [28-pixel patch rule](https://platform.claude.com/docs/en/build-with-claude/vision) [read]. Per month, for the whole household, 1366x768 captures (1,372 image tokens), plus 600 prompt tokens and 250 output tokens each. US dollars, before tax.

| Model ($ per million in / out) | Every 5 min (1,440) | Every minute (7,200) | Nightly title summary |
|---|---|---|---|
| Haiku 5.5 (0.10 / 0.50) | $0.46 | $2.32 | about $0.09 |
| Sonnet 5.6 (2 / 10) | $9.28 | $46.40 | not worked out |
| Opus 5.6 (4 / 20) | $18.56 | $92.79 | about $3.43 |

The title column assumes 300 pages a day across the household and 1,500 output tokens per summary. A 1920x1080 capture is 2,691 tokens on current models (Haiku: about $0.65 at every five minutes). Thinking is on by default and could raise the output several times over. Batch halves the price. None of this changes the conclusion.

**Where the data goes [read]**

- *Training:* retained API data is never used for training "without your express permission".
- *Retention, and the pages do not match.* The [platform documentation](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention) says conversation content "is not retained by default", except for Covered Models (which include Opus 5.6 but not Haiku 5.5 or Sonnet 5.6), which need 30 days. The [privacy article](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) says API inputs and outputs are deleted "within 30 days". Plan for 30.
- *Flagged content:* the same article says inputs and outputs are kept "for up to 2 years" and safety scores "for up to 7 years" in cases of policy violations. The most sensitive pictures are the ones most likely to be flagged.
- *Zero retention* is arranged through sales. Do not count on it for a household.

**Three reasons it fits badly**

1. It may decline the very pictures you care about. The vision page says Claude "does not process inappropriate or explicit images" that break the usage policy, and says not to use it for "sensitive image analysis without human oversight". [read]
2. The [usage policy](https://www.anthropic.com/legal/aup) bars tracking a person's "online activities" without "that person's consent". It allows tracking that individuals "have agreed to". I found nothing in it on whether a parent's consent for a young child counts. **Unsettled: ask Anthropic before relying on it.** [read]
3. If child sexual abuse material is detected, Anthropic "will report our findings to relevant authorities". [read] That is right and proper, but an innocent picture of your own child, sent automatically from a video call, would enter a system built to look for that. How likely an error is, I cannot say.

**Google's Gemini API** (the earlier project used Gemini through Vertex AI, whose separate terms I did not check). On unpaid use, "human reviewers may read, annotate, and process" what you send, and it says not to submit personal information. Offering it to UK users requires the paid service. It must not be part of a service "likely to be accessed by individuals under the age of 18". [[read](https://aistudio.google.com/docs/terms)] Whether a parent-only back end falls under that is unclear. Rule out the free tier completely.

## Privacy of the pictures themselves

- A screenshot shows everything: a friend's face on a video call, a message, a school report, the child in pyjamas. A title and address show far less.
- **Friends and classmates did not agree to it.** The household's own openness rule does not cover them.
- UK data protection law does not cover "a purely personal or household activity" [[read](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/exemptions/a-guide-to-the-data-protection-exemptions/)], so a home is probably outside it. The ICO's advice for services is still a good standard: "Make it clear to the child if parental controls are in place and if they are being tracked or monitored". [[read](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/)]
- **A legal hazard in storing pictures at all.** Prosecutors' guidance says "making" an indecent image of a child has been "widely interpreted by the courts", including downloading or storing one. [[read](https://www.cps.gov.uk/legal-guidance/indecent-and-prohibited-images-children)] Automatic capture can create a copy nobody chose. This is not legal advice and I would expect it to be rare, but it is a good reason to store few pictures, briefly, and never forward them.
- An AI label is itself sensitive. "Self-harm, 62%" beside a child's name is worse to leak than most page addresses.

This report does not settle whether v1 takes screenshots. It says that *if* it does, people look at them, and nothing else does.

## Lessons from the old code

- It had confidence thresholds, family bias, app approvals, throttling, accuracy monitoring and a correction loop, before the basics worked on a laptop.
- Its prompt said: "When in doubt, flag with lower severity rather than not flagging at all". That invites false alarms by design. [read]
- **A privacy hole.** In its screenshot classifier, a crisis-site match skips only *concern* detection. The picture still goes to Gemini for general classification, and the crisis address is written to the server log. [read] The extension was meant to skip such pages before capture, so this mattered only if that failed; but the server's second safeguard was not one.

**Rule for any future version:** confidential help sites are excluded on the laptop, before any picture, title or address is recorded. Nothing later in the chain can undo a leak.

Distress alerts are a parents' decision, not a software default. The old plan had suspected self-harm hidden from parents for 48 hours (see `findings/vision.md`, section 3). I would neither copy that nor use AI to guess distress. Decide it together and tell the children.

## What v1 does instead

1. Block by rule; unknown sites go to "ask a parent".
2. A daily page per child: time by site, newest first, with homework sites shown but not counted.
3. Three plain signals, no AI: **first visit to a new site**, **a blocked attempt** (grouped, not one alert each), and **the laptop has stopped reporting**. "New site" is much of what triage promises, and it needs no guessing.
4. One short digest a day. Only a stopped laptop, or a child's request, interrupts a parent.
5. The child can see the same page.

If that list is too long to read, fix the grouping first.

## When to look again

Reopen this only if **all** are true:

- v1 has been in real use for eight weeks;
- a parent can name at least two real things the daily page contained but they missed;
- better grouping or a rule would not have caught them.

**Smallest useful experiment.** Offline, on the home server, titles and sites only, no pictures.

1. With the children told, take two weeks of ordinary history. Help sites are already absent.
2. A parent first marks what they would have wanted pointed out.
3. Add about 30 invented worrying entries, since real ones will be too few to test with.
4. Run a small local model, and beside it the plain "first visit" rule.
5. Continue only if it finds at least 27 of the 30, raises no more than one false alarm a week for the whole household, and clearly beats the plain rule. Otherwise delete it. (These bars are my choice.)

If it passes, it may write a sentence in the digest. It must never block, never change time, never send an urgent alert, and never call a day "fine". Titles are untrusted text, so the model gets no tools and its output is shown as plain text. The child's page must say it is in use.

Pictures would need a separate decision, by a parent, with a stated reason that text cannot meet. My default is no.

## Not established

- What models, RAM and Chromebook Plus status a household's laptops have, or a home server's CPU, memory and GPU.
- How any model does on real screenshots or on children's browsing. No model was run for this report.
- Whether Chrome's built-in model works for a managed child account.
- How the Anthropic consent wording and Google's under-18 wording apply to a parent-run home system.
- What SafeSites sends to Google, and whether the free account route supports it.
- One published audit of image classifiers (ACM FAccT 2024) refused access, so I have not used it.
