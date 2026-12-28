# UK law: recording your own children, and other people's by accident

Researched 22 December 2026. Reading and searching only. Not legal advice, and not written by a lawyer. England is assumed; Scotland and Northern Ireland differ.

Labels: **PROVEN** = I read it in the Act, judgment or our own code. **DOCUMENTED** = an official body says so. **GUESS** = my inference. **Every sentence that applies the law to a family is a GUESS**, because I found no source of any kind about parents taking timed pictures of a child's screen. Numbers in brackets are the links at the end, opened on 22 December 2026.

## 1. The answer

1. **Nothing I found says a parent may not do this.** For a family's own children, told openly, with pictures that stay at home, it is probably outside data protection law. GUESS, with good support.
2. **"It is in our own home" is not the reason.** Official family court guidance calls that a mistake. What counts is why you record, who else is in it, and who sees it. DOCUMENTED [7]
3. **The weakest point is the words of other children, and the law there is about interception, not data protection.** Whether a screen picture counts as interception is unsettled. The Court of Appeal noticed the closest question in 2021 and left it open. PROVEN [10]
4. **0.1 and 0.3 are different.** A picture that happens to show a friend's comment is one thing. Copying messages out of the page into a searchable list is closer to what the Act describes. Ask a solicitor the one question in section 8 **before 0.3 is used on real messages**. I would not hold 0.1 for it.
5. **Paid people are the clearest way to lose the household exemption.** The regulator's internal line is that routinely recording someone working in your home brings the law in. DOCUMENTED [5].
6. **A yes from a friend's parents is worth more than I expected.** The official code on interception says a parent can consent for a child under 16. If the parents on both sides agree, that may settle the interception problem for that friend. DOCUMENTED for the code [22], GUESS for us. So **ask** regular friends' parents, do not only tell them. Strangers and occasional classmates stay unsettled.
7. **No new software is needed for 0.1,** unless the parents decide to leave video calls out. One short note and four house rules (section 7) cover the rest. Cost: £0.

## 2. What docs/ already says, and what changes

`topics/security-privacy.md` section 12, `topics/screens-custody.md` sections 7 and 8, and `future/school-accounts/research.md` section 10 cover the basics. The first was written for a design with no timed pictures and no messages. The project has since chosen both, so several of its safeguards no longer exist.

| Earlier note | Now |
|---|---|
| Probably outside UK GDPR; no case law given | Three English judgments now help draw the line, one from 2026 (section 3) |
| "No pictures of calls, messages, mail or school platforms" | Dropped, except for whatever 0.1 leaves out. The frozen 0.1 code has no rule for calls: `page.ts` leaves out help sites, sign-in and similar pages only, and `minute.ts` treats playing video or sound as use, so a call should be pictured even when nobody touches the keys. PROVEN by reading, not run. So the risk that rule removed is back |
| How interception law treats a family laptop "is unclear to me" | Still unsettled, but the reason is now known. Official notes point one way and the Court of Appeal's doubts point the other (section 4) |
| Consent "needs both sides" | Still true, but the official code says a parent can give it for a child under 16. DOCUMENTED [22] |
| Whether a family laptop fits the "private system" let-out is unclear | Better: the Act's official notes name home computer networks, twice. DOCUMENTED [9] |
| "Purely personal or household" is Article 2(2)(c) in many older pages | In the UK text it is now Article 2(2)(a). PROVEN [1] |
| Regulator is the ICO | Since 30 September 2026 it is legally the Information Commission. It still uses the ICO name and site [14] |

Not repeated here: indecent images, the Computer Misuse Act, evidence handling and AI companies. Those files still stand.

## 3. The household exemption

If it applies, the UK GDPR does not apply **at all**: no notices, no access requests. PROVEN for the rule [1], DOCUMENTED for the effect [5].

**For a family**

- The regulator's internal guidance (released February 2024) counts family life, running a home and private hobbies. It treats photographing your child at a school sports day as personal, if only family and friends see it. DOCUMENTED [5]
- Its public page on school photos says the same: personal use is outside the law, public posting probably is not. DOCUMENTED [4]
- Court of Appeal, 2017: weigh the privacy of the person recorded **and** the privacy of the person keeping the record. Be careful about making ordinary home life a legal offence. PROVEN [2, paragraphs 76 and 77]
- Letters can be purely personal even if they mention other people's private lives. PROVEN, as quoted by the High Court [3, paragraph 66]. This is the best support for a friend's words turning up by accident.
- High Court, 2026: posts in a club's private WhatsApp and Facebook groups were covered. The same person's public website arguably was not. PROVEN [6, paragraphs 163 to 171]

**Against**

- The word "purely" matters. A company director recorded a business call and shared it with family, partly for their safety. Not covered. PROVEN [3, paragraphs 73 to 76]
- A home camera that watches a public place is not covered. PROVEN, as quoted in [3, paragraph 66]. A screen looks out of the house too: a video call or shared document shows people elsewhere. I found nobody who has argued this. GUESS that it is weaker than the camera case, since our child is one side of the exchange.
- European guidance on cameras inside a home asks three things: is there a personal relationship, how large and frequent is it, and how much could it harm people? One bad answer does not decide it. DOCUMENTED [8, paragraphs 12 to 14]. It does not bind a UK court. The second matters where it suggests something professional. **Once a minute, every day, may count against us.** GUESS
- A family judge doubted that secretly recording a child to gather evidence would be covered. He did not decide it. PROVEN [11, paragraph 26]. Family court guidance from May 2025 builds on that. DOCUMENTED [7, paragraphs 2.5 to 2.8]

**My reading (GUESS):** covered while all of these stay true.

| Keep true | What breaks it |
|---|---|
| Only the family sees pictures | A public post, a public code repository, a demo, a blog. **Never use a real picture of a child as a test file or in documentation** |
| The purpose is looking after your own child | Collecting evidence against another adult or family |
| No link to work | A work account or work server, or any business use. The 2024 case turned on the business purpose and the company holding the data |
| Nobody in the pictures is there as paid help, routinely | Childminder, au pair or other paid adult (section 5) |
| No other family uses it | Even one friend's child joining as a user |

**Giving one picture to a school or the police** is a new act. Family court guidance says sharing a covert recording with a professional needs a lawful reason of its own [7, paragraph 2.8]. Our pictures are not covert, but the school must follow the law once it has one. Send the one picture that matters, not the day.

**If the law did apply,** the family would mainly have to: have a good reason, tell people, keep little, keep it safe, delete it, answer a request for copies within a month, and, since 19 June 2026, handle complaints properly [13]. Automatic deletion and the record of who looked already do part of that. For photos on a private person's public account, the regulator says it may contact them and is unlikely to go further [4]. That is not a promise about this.

## 4. Interception: the unsettled part

The Investigatory Powers Act 2016 makes it a crime to intercept a message on its way without authority. "On its way" includes any time it is **stored** in the system, before or after sending. Recording it for someone to read later counts. PROVEN [12, sections 3 and 4]

Three questions decide whether our pictures are caught.

| Question | Points towards "caught" | Points towards "not caught" |
|---|---|---|
| Is a picture of the screen something done to the **system** that carries the message? | The Act includes modifying any part of the system. Its official notes say messages stored on phones, tablets and other devices are included [9, note 41] | Court of Appeal, 2021: it had reservations that a handset is normally part of the system. If it is not, reading it is not interception at all. Both sides had agreed otherwise, so it **did not decide** [10, paragraph 18] |
| Is it at the right **time**? | A comment in a shared document is still stored on the service while the child reads it. The 2021 ruling reads "stored" widely [10, paragraphs 60 to 63] | Only if the picture is seen as a copy of a screen, not of the stored message. Same argument as above |
| Is the system **private**, and do the parents control it? | If the system that counts is the public one run by the service, the parents' let-out below does not help | Official notes give home computer networks as private systems, and as an example of where the let-out matters [9, notes 34 and 36]. It is our laptop, account and network |

**If caught:**

- **Crime:** not for a person with the right to control a private system. Otherwise up to two years in prison, but nobody can be prosecuted in England unless the Director of Public Prosecutions agrees. PROVEN [12, section 3(2), (6), (7)]. Prosecution of an open, careful parent looks very unlikely. GUESS
- **Civil claim:** controlling the system does **not** remove this. The sender or the recipient could sue. PROVEN [12, section 8]. I found no case about a home. A search is not proof that there is none.
- **Consent:** the sender **and** the recipient must both agree. If they do, there is lawful authority, so neither the crime nor the civil claim arises. PROVEN [12, sections 3, 6, 8 and 44(1)]. The government's code of practice adds, in a footnote to that very rule, that under-16s cannot give informed consent and **a parent or guardian can give it for them**. DOCUMENTED [22, paragraph 11.4, footnote 82]. It lists them beside missing persons and adults without capacity, so it reads as written for police cases. So our parents can answer for our child, and the classmate's parents for theirs. Two cautions: the code is written for the authorities, not families, and a footnote is not the Act. Every sender in the document would need to be covered, and telling somebody is not the same as their saying yes.
- **A separate civil claim: misuse of private information.** Not in the earlier notes. A court asks whether the person could reasonably expect privacy, weighing who they are, where it happened, the purpose, consent and the effect on them. PROVEN for the test [16, paragraph 16]. It does not depend on the handset question or on data protection law. A classmate's bedroom or a private confession is the hard case; a comment in a shared homework document is an easier one for us. GUESS. Not sharing, quick deletion and a yes from the other parents all help.
- **The business exception does not help.** The Act allows rules for businesses and public bodies keeping records, not for families. PROVEN [12, section 46]. Do not claim to be a business to use it; that would throw away section 3.

**What this means for the build (GUESS)**

| Part | Risk | Do |
|---|---|---|
| 0.1: a picture a minute, a friend's words by chance | Lower. General purpose, open, not aimed at messages | Go ahead |
| 0.3: reading words from a stored picture | Middle. Same picture, but now sorted for messages | Ask first |
| 0.3 `find`: copies message text from the live page | Highest. The purpose **is** the messages | Ask the question in section 8 before use on real messages |
| Any live view during a chat | Higher than a stored picture | Do not build |

This is a reason to keep 0.3 off by default and separate from 0.1.

## 5. Visitors and other people

| Who | How they appear | Likely position (GUESS unless marked) | Do |
|---|---|---|---|
| **Classmate typing in a shared document** | Their words and account name | Household if kept at home. Interception unsettled | Ask the parents of regular friends, and note the date they said yes. Never search or sort by their name |
| **Classmate on a video call** | Face, bedroom, perhaps siblings, once a minute | Weakest household case: a child in **their** home who has not been told | Leave calls out, as `screens-custody.md` recommended. If not, tell the other parent first |
| **Friend using a child's laptop** | Everything they type, filed under **that** child's name. A visitor who signs in with an account of their own would probably not be pictured: the extension comes with the child's managed account (GUESS) | Household, but unfair to both children | House rule: visitors do not use a child's account. If one must, tell them it takes pictures |
| **Someone else on the wrong laptop** | May be filed under the wrong child | Household | Each uses their own |
| **Grandparent, other family** | Video calls, messages | Household | Tell them once |
| **Babysitter, one evening** | Rarely | DOCUMENTED: an informal or one-off sitter is more likely to be household [5] | Tell them if they will use a laptop |
| **Childminder, nanny, au pair, routine** | If they use it or appear on it | DOCUMENTED: routine monitoring of paid people in the home is **inside** the law [5] | They never use a pictured account |
| **Teacher in a live lesson** | Face, other pupils | School rules may forbid recording even where the law does not. DOCUMENTED that schools can set their own on photos at events [4] | Ask the school (question 6 in `school-accounts`) |
| **Social worker or similar, visiting or on a call** | Any | DOCUMENTED: the regulator told the family court body that recording in that setting is inside the law [7, paragraph 2.6] | Laptop off |

**A case that is easy to over-read.** In 2023 the Court of Appeal allowed messages between a 16 year old and friends to be taken from a phone **without** asking the friends' parents. But that was a court order, and the court narrowed the dates and added sifting because the friends had privacy rights. PROVEN [15, paragraphs 3 and 71 to 73]. It supports short keeping and looking only at what matters. It does not say a parent may do the same.

## 6. The children themselves

- **Young children's privacy is mostly handled by their parents, and grows with age.** Older children may feel an intrusion more. PROVEN, in a case about newspaper photos [16, paragraphs 31 to 33]. So the case for this weakens every year.
- **Secret recording is where the harm and the criticism sit.** A father and his partner hid recorders in a child's school clothes, and the child's main home was changed. The recording was not the only reason, but it was a prominent one, and it produced nothing useful. PROVEN [11]. The guidance adds that putting a recorder on a child to gather evidence for a family case is almost always wrong **even if the child knows** [7, paragraph 3.11]. Never build a "quiet" mode, and never use Leftajar in a dispute between adults.
- **Human rights law does not bind family members towards each other directly.** DOCUMENTED [7, paragraph 2.2]. A child's right to privacy still shapes what a court would think of a parent's conduct.
- **The UN children's committee** says parents' monitoring should be proportionate and fit the child's age, and warns that careless monitoring can keep a child from a helpline. DOCUMENTED [17, paragraph 76]. It is advice to governments, not a rule for a home. Our help-site rule already answers the second part.
- **Stalking law** lists watching someone's internet use as an example. It still needs harassment, and there is a defence if the conduct was reasonable. PROVEN [18]. Openness and restraint are what make it reasonable. GUESS
- **Controlling behaviour law** does not apply to a person responsible for a child **under 16**. PROVEN [19]. That line moves on the 16th birthday. After that there is a defence of acting reasonably in the child's best interests. Plan to have stopped the pictures well before then. Ask again at 13.

## 7. What to do

**Now, for 0.1 (£0)**

1. **Ask the parents of regular friends.** Draft, for a parent to change and send themselves. **Check the number of days first:** the example settings say 7, the code allows 1 to 30, and your own setting may differ.
   > Our child has a laptop that takes a picture of the screen each minute, homework included. Only we see them and they go after 7 days. If yours types in a shared document with ours, or video calls, it may be in one. Is that all right with you? If not, no problem, we will move the chat elsewhere.
2. **Four house rules:** visitors do not use a child's account; no paid person signs in on them; no picture leaves the family except one at a time to a school or the police; no real picture goes in the code, the docs or a demo.
3. **Decide about video calls.** My recommendation is the old one: leave them out. This was question 2 in `screens-custody.md` and the code has no answer yet.
4. **Keep the Google account and server in a parent's own name,** not a company's.

**Before 0.3:** section 8.

**Every birthday:** write down why pictures are still needed, or how they were cut back. One line each.

**Not worth doing:** a formal impact assessment, a privacy policy, signed forms from other parents (a yes by message is enough to start), blurring other names automatically (it would fail quietly), a "visitor mode" (a way round the pictures), or registering with the regulator. Household use is exempt from its fee. DOCUMENTED [20]

## 8. The one question for a solicitor

Someone who does interception or privacy work, not general family law. Ask for a fixed price for a short written answer. I found no reliable price, so I give none.

> We are parents. Our child knows that a laptop, which we own and manage, takes a picture of the screen every minute. We keep these at home for seven days. We would like software on the laptop also to copy the messages shown on a page into a list that only we can search. Some were written by other children. (a) Is either one interception under section 4 of the Investigatory Powers Act 2016, given the doubt left open at paragraph 18 of [2021] EWCA Crim 128? (b) If so, does section 3(2) protect us, at home and on other networks, and what is left under section 8, or as misuse of private information? (c) Does a yes from the other children's parents count as the sender's consent under section 44(1), as footnote 82 of the interception code of practice (June 2025 version) suggests? (d) What would lower the risk most?

If the answer is "do not", keep the pictures, drop the copied list, and look by eye. The parents lose convenience, not the main feature.

## 9. Dates

| When | What |
|---|---|
| May 2025 | Family court guidance on covert recording [7] |
| 6 June 2025 | Current interception code of practice, with the footnote on parents' consent [22] |
| 19 June 2026 | New duty to handle data complaints, for anyone the law does cover [13] |
| 2026 | High Court ruling on private groups and public websites [6]; law firm note 23 September [6b] |
| 30 September 2026 | Regulator became the Information Commission [14] |
| No date given | The regulator's home camera and school photo pages are both marked "under review" [4, 21]. **Look again in June 2027** |
| Each child's 13th birthday | Think again about the whole idea |
| Each child's 16th birthday | The under-16 line in section 6 ends |

## 10. What to measure later

After one week of real use, by a parent, by eye, with nothing automatic:

1. Pick 50 pictures spread across the week for each child. Tally: another child's words; another child's face or home; a paid adult; a page the parents wish had not been taken. Write down **counts only**, no names.
2. **None or one with someone else's face:** fine as it is. **More:** leave video calls out before week two.
3. With the pretend child, join a test call with a second family device. Check what is pictured and what the child's page says about any gap.
4. Ask the child: "If your friend types something, who can see it?" Pass: they say their grown-ups can.

## 11. Dead ends and gaps

- **No UK guidance for families on reading a child's messages,** and no case on point. Searches returned nanny camera shops and law firm blogs that contradict each other. I used none of them.
- **I found no public guide from the regulator to the household exemption.** It was working on one in 2020 [5b]. A link on its camera guidance named as if to one leads to the home camera page.
- **The internal guidance [5] was released in February 2024** and is not a published position. Its emails are from 2020. It may have changed.
- **Empty or missing when I tried today:** the European court's own copies of the two key rulings (I rely on the High Court's quotations), the 2021 smart doorbell judgment, the regulator's children's rights and social media pages, and the prosecutors' interception page. Check by hand.
- **Seen only in search results, not relied on:** a 2004 case that recording speech beside a phone is not interception, R v E [2004] EWCA Crim 1243. It is under the older Act, but it could help us. Give it to the solicitor.
- **Government screen advice for parents of older children** is reported as due in January 2027. Search only. I found nothing on whether it will cover monitoring.
- **Scotland and Northern Ireland** were not researched.

## Links

1. UK GDPR, Article 2, current text: https://www.legislation.gov.uk/eur/2016/679/article/2
2. Ittihadieh v 5-11 Cheyne Gardens [2017] EWCA Civ 121: https://caselaw.nationalarchives.gov.uk/ewca/civ/2017/121
3. Harrison v Cameron [2024] EWHC 1377 (KB): https://caselaw.nationalarchives.gov.uk/ewhc/kb/2024/1377
4. ICO, taking photos in schools (undated, under review): https://ico.org.uk/for-the-public/schools/photos/
5. ICO internal guidance and advice, released 8 February 2024: https://ico.org.uk/media2/migrated/4029266/ic-281826-g6m4-bundle.pdf
   - 5b. The covering letter: https://ico.org.uk/media2/migrated/4029265/ic-281826-g6m4-response.pdf
6. Phillips v Oloffs [2026] EWHC 1821 (KB): https://caselaw.nationalarchives.gov.uk/ewhc/kb/2026/1821
   - 6b. Freeths note, 23 September 2026: https://www.freeths.co.uk/insights-events/legal-articles/2026/high-court-highlights-limits-of-the-uk-gdprs-personal-activities-exemption/
7. Family Justice Council, covert recordings, May 2025: https://www.judiciary.uk/wp-content/uploads/2025/05/Covert-recordings-in-Family-Law-proceedings-concerning-children-Family-Justice-Council-Guidance.pdf
8. European Data Protection Board, guidelines 3/2019 on video: https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf
9. Investigatory Powers Act 2016, official explanatory notes: https://www.legislation.gov.uk/ukpga/2016/25/pdfs/ukpgaen_20160025_en.pdf
10. The 2021 Court of Appeal ruling on EncroChat phones, [2021] EWCA Crim 128: https://caselaw.nationalarchives.gov.uk/ewca/crim/2021/128
11. M v F (Covert Recording of Children) [2016] EWFC 29: https://caselaw.nationalarchives.gov.uk/ewfc/2016/29
12. Investigatory Powers Act 2016, sections [3](https://www.legislation.gov.uk/ukpga/2016/25/section/3), [4](https://www.legislation.gov.uk/ukpga/2016/25/section/4), [6](https://www.legislation.gov.uk/ukpga/2016/25/section/6), [8](https://www.legislation.gov.uk/ukpga/2016/25/section/8), [44](https://www.legislation.gov.uk/ukpga/2016/25/section/44), [46](https://www.legislation.gov.uk/ukpga/2016/25/section/46), and [261](https://www.legislation.gov.uk/ukpga/2016/25/section/261) for "private system"
13. Data Protection Act 2018, section 164A: https://www.legislation.gov.uk/ukpga/2018/12/section/164A
14. Ministerial statement, 14 September 2026 (copy): https://westminsterbrief.co.uk/written-statements/14-september-2026/hlws347
15. Re P, H-L (Children) (Mobile Phone Extraction) [2023] EWCA Civ 206: https://caselaw.nationalarchives.gov.uk/ewca/civ/2023/206
16. Weller v Associated Newspapers [2015] EWCA Civ 1176: https://caselaw.nationalarchives.gov.uk/ewca/civ/2015/1176
17. UN Committee on the Rights of the Child, General Comment 25, 2021 (copy): https://www.dkhw.de/filestorage/1_Informieren/1.1_Unsere_Themen/Kinder_und_Medien/Kinderrechte_in_der_digitalen_Welt/Dateien/CRC-C-GC-25.pdf
18. Protection from Harassment Act 1997, sections [1](https://www.legislation.gov.uk/ukpga/1997/40/section/1) and [2A](https://www.legislation.gov.uk/ukpga/1997/40/section/2A)
19. Serious Crime Act 2015, section 76: https://www.legislation.gov.uk/ukpga/2015/9/section/76
20. ICO, who is exempt from the fee: https://ico.org.uk/for-organisations/data-protection-fee/data-protection-fee/exemptions/
21. ICO, home cameras (undated, under review): https://ico.org.uk/for-the-public/home-cctv-systems/
22. Home Office, interception of communications code of practice, first published 13 December 2022, updated 6 June 2025: https://www.gov.uk/government/publications/interception-of-communications-code-of-practice-2022/interception-of-communications-code-of-practice-accessible
