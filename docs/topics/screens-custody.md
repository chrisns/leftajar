# Keeping the pictures safe

Date: 22 December 2026. For use at home. **Practical, not legal advice.** Nothing here has run on a real Chromebook, a real home server or a parent's phone.

Labels: **[L#]** a page I opened today, listed at the end. **[ran]** I ran it today, in-process. **[code]** read in our prototype. **[choice]** my judgement. **[test]** must be proved on the real kit.

One picture a minute is decided, homework pages included. Reports that said "no pictures" or "no timer" are overruled on that point. The reasons they gave are still true, so this report handles them instead.

## 1. The answer

1. **Seal every picture as it arrives.** The server can always lock a picture away. It can open one only after a parent has typed a passphrase since the last restart. A stolen, unplugged server gives up no pictures.
2. **Keep pictures for 7 days, then really delete them.** Ordinary pictures go in no backup and no snapshot, so 7 means 7.
3. **"Keep this" holds evidence** past 7 days, with a review date. Kept pictures are backed up. The child can see what was kept.
4. **"Lock this away" is a different button,** for a sexual or naked picture of anyone under 18. The app will not open, copy, export or back it up for anyone. Then call the police and do what they say.
5. **Only the two parents and that child can open a picture,** and every look is written down and shown to the child.
6. **Nothing leaves the house by itself.** No email, notification image, cloud folder or outside AI service.
7. **Before a real child is pictured,** fix the gaps in section 9. The most serious: pictures are stored unsealed, and there is no way to hold one.

Print section 6 now. Nobody reads a design document on the bad day.

## 2. Who might get at them

| Who | Result with this design |
|---|---|
| **Burglar takes the server** | Sealed files and no key. Site names and minutes are readable unless the disk is encrypted too, so encrypt it. The ICO advises encrypting machines that stay put as well, because of break-ins [L1] |
| **Burglar takes the backup** | Settings, minutes and kept pictures, all encrypted. Useless without the passphrase |
| **Someone hacks the running server** | **They can open everything held.** Sealing does not stop this. Short keeping and few ways in reduce the harm |
| **Laptop lost** | Pictures not yet sent sit in the child's ChromeOS profile, which `security-privacy.md` records as encrypted. Cancel its key |
| **A parent's unlocked phone** | The passkey check comes before pictures. A child who knows the phone's PIN is a parent |
| **A sibling** | Refused. Each laptop reaches only its own child |
| **A company in the middle** | With Tailscale Funnel, the relay cannot decrypt [L2]. Cloudflare presents its own certificate to visitors [L3], so I assume it could read pictures |
| **Us** | Fixed limits, a visible record of looking, and a review each birthday |
| **One parent, against the other or the child** | Both see the same record of looks. If parents separate, turn pictures off until both agree afresh |

## 3. Locking

### In transit

- HTTPS only, ending on our own server. Use Funnel for the laptops and the private network for parents, as in `security-privacy.md`.
- If the laptops ever go through Cloudflare, seal on the laptop first.
- Picture replies carry `no-store` (the prototype does this [code]). No picture addresses that work without signing in.
- The laptop deletes its copy once the server confirms it.

### At rest

~~~
 laptop --HTTPS--> server --seal with PUBLIC key--> sealed file on disk
                                                        |
 parent types passphrase once after a restart           |
        --> PRIVATE key, in memory only --------> open, for a signed-in person
~~~

- **Writing needs no secret.** After a power cut the server goes on accepting pictures while nobody is home. The parent page says "Pictures are locked. Type the passphrase". Without this, the laptop's small queue would fill and leave gaps. If the whole disk is encrypted, it must unlock itself at start-up for this to work. That is weaker for site names, but not for pictures.
- **The private key is on disk only in passphrase-protected form.** Never put it in a secret held by the hosting platform, an environment variable or an unencrypted backup. The passphrase is long and random, in a password manager for each parent.
- **Forget the passphrase and the pictures are gone.** That costs a week, plus anything kept. Accept it. Build no recovery.
- **Seal the exact address and page title inside the picture file.** The picture's database row keeps only child, laptop, time, site and size. Small versions for the day view are pictures too: same sealing, same deletion.
- **Use the age file format,** through its maintained TypeScript library [L4]. The format is open, so a kept picture can still be opened with another age tool if Leftajar is dead. Do not ship my test code.

I ran the idea with Node's built-in cryptography: a 150 KB block round-tripped, a wrong key and a changed file were both refused, and it cost 72 bytes and about 0.2 ms on a desktop computer. [ran] That proves the shape, not the age library, which I did not install.

**Why not seal to the parents' phones,** so that even the server cannot look? It is stronger against a hacker. It also stops software grouping the pictures, makes the child's own view harder, and risks losing evidence with a phone. The gain is real but partial, because a hacked server could still wait for a parent to open a picture. [choice] Look again if pictures ever leave the home server.

**Space is not a problem.** [choice] Allow 150 KB a picture and three hours a day: 180 pictures, about 27 MB, per child per day. Seven days is about 190 MB a child. Real sizes need a [test].

## 4. Who can open them

| | A child's pictures | Keep, release, lock | Settings |
|---|---|---|---|
| **Each parent** | Every child's | Yes | Yes |
| **The child, on their laptop** | Their own only | Can ask | No |
| **Grouping software, at home** | Yes, while unlocked | No | No |
| **A home automation system if there is one, school, relatives, outside AI** | No | No | No |

- **Each parent signs in as themselves,** with a passkey, and is asked again before pictures if 15 minutes have passed. `design-draft.md` has the private network as the only sign-in. That proves the phone, not the person. It was fair for site names. It is not enough for pictures.
- **Grouping software** may write "looks like a Doc" or "may be homework" and nothing more. A parent decides, and it never changes time. Its labels are deleted with the picture. Sending pictures to an outside service would hand over classmates' words and, on a bad day, something illegal.
- **Pictures stay in the app.** A phone screenshot of the parent page may copy itself to a family cloud album. Use Keep instead. Say so on the page.

### The record of looking

Write one line for each sitting: who, which child, which day, how many opened, when. Never the site or title. Also record keep, release, export, lock and delete.

- The child sees "Mum looked at Tuesday". Not how long, and not which.
- Opening the day's small pictures counts as looking.
- Keep looks for 90 days, and the rest for a year. [choice] It holds no page names.
- It is an honest family record, not proof. Someone who controls the server could alter it.

## 5. Keeping, holding, deleting

| Item | Kept | In backup? |
|---|---|---|
| Ordinary picture, its small version, address, title, labels | **7 days** | **No** |
| Kept for a reason | To its review date: 14 days unless changed, 90 at most each time | Yes, encrypted |
| Locked away | Until the police have advised | **No** |
| Waiting on an offline laptop | Until sent, 7 days at most | No |

**Why 7?** It covers a school week and a weekend, and matches `screens-child.md`. Homework questions are settled within days. If you know you will look only once a fortnight, choose 14 and tell the children 14. [choice]

### Keep this

Press it on a picture. It saves:

1. That picture, plus ten minutes before and five after. A single comment without its thread is easy to dispute. This is the same span `screens-child.md` holds when a child asks for help.
2. Address, title, the laptop's clock and the time the server received it.
3. A fingerprint (SHA-256) made on arrival. It shows the file has not changed since then. It does not prove who typed something, or that the page was genuine.
4. A short note by the parent, facts only: what happened, who was told, on what date. The child may read it, so there are no private notes about them.

**On the review date,** both parents are asked. Reminders go out three days before and on the day. With no answer after seven more days, it is deleted. While a school or police matter is open, renew it.

**Do not rely on a once-a-minute picture as the only proof.** It can miss a comment that is typed and deleted. It shows a display name, not who was at the keyboard. So also:

- Leave the document and messages alone. Do not delete or reply. GOV.UK says to keep the date and time and not delete messages. [L5]
- While it is still on the screen, take one clear picture that includes the web address. The Department for Education suggests this when asking a site to take something down. [L6]
- Tell the school soon. It may be able to see more in its own systems. I have not checked that.

**For the school,** "Export" makes one PDF from the pictures you tick, with times and your note. Crop out children who are not involved. Hand it over or use the channel the school asks for. Never the class chat. Never the whole day.

### Deletion that is real

- Run hourly, at start-up, and **before the server answers anyone** after a restore.
- Delete the file first, then its row. Kept and locked pictures are skipped, whatever else changes: a shorter keeping time must not destroy evidence.
- The settings page shows "oldest ordinary picture: 6 days" and complains if that passes 8.
- **Removing a file is not erasing it.** Solid-state disks, copy-on-write disks and NAS snapshots can keep old blocks. What stays behind is sealed, but our key would still open it. So use a plain folder with **no snapshots, sync, replication or cloud backup**, on an encrypted disk. Whether that is possible depends on the disk the server uses.
- When the server is retired, reset the disk's encryption so its key is destroyed. NCSC says deleting the keys makes the data unreadable, though it does not promise that for every device. [L7]
- SQLite's `secure_delete` overwrites deleted rows, and is normally off [L8]. The prototype turns it on [code]. In my run, a title was gone from the database and its log after the clean-up. [ran]

### Backups

- **Nightly, 14 nights, encrypted:** settings, the minutes record, kept pictures, and the key file in its passphrase-protected form. Without that file, a kept picture could not be opened after a disk failure. The backup's own key goes in those password managers too.
- **Never:** ordinary pictures, locked pictures, or the passphrase.
- **A backup brings deleted rows back.** I restored an old copy and the deleted page title returned until the next clean-up. [ran] Hence the start-up rule.
- A released picture stays in backups for up to 14 more nights. So does a locked one, if it had been kept first. Tell the police that, and delete those backups if they say so.
- Try one restore a term.

If the disk dies, a week of ordinary pictures is lost. That is the price of being able to say "seven days" truthfully.

## 6. When you find something

### A. Someone is being cruel (either way round)

1. Listen first. The child keeps the laptop.
2. Press **Keep this**.
3. Do not reply, and do not delete. Do not write to the other child's parents with a picture attached.
4. **Tell the school first** if a pupil is involved. That is GOV.UK's advice, and you can still go to the police. [L5]
5. **Tell the police** if it may be a crime. GOV.UK lists repeated harassment or intimidation, such as threats, and hate crimes. [L9] Dial 999 if anyone is in immediate danger, otherwise 101. [L10]
6. If the school does not deal with it, it has a complaints process. Schools may not consider behaviour outside school hours or premises, so check its behaviour policy. [L11]

Your own child may be the one being cruel. Keep that fairly too.

### B. A stranger, secrets, threats or blackmail

- Danger now: 999.
- **Do not pay. Stop contact and block.** Avoid deleting anything that could be evidence. That is National Crime Agency advice. [L12] Press Keep before blocking, unless it includes a naked or sexual picture of a child. Then follow C.
- If somebody the child knows may be hurting them, report it. GOV.UK says a suspicion is enough. You do not need to be sure. [L29]
- Call 101, and report online sexual abuse or grooming to CEOP. CEOP cannot respond to bullying reports. [L13]
- NSPCC helpline for adults: 0808 800 5000. [L13]
- **If the worry is about somebody at home, or someone who can open Leftajar, do not press Keep.** Both parents see it. Call the NSPCC, or the police, from another device.

### C. A naked or sexual picture of anyone under 18

This includes your own child's picture of themselves, a classmate's, and one made by AI. Creating, having or sharing an indecent image of a child is illegal in the UK. [L14]

> **1. Stop looking.** Close it. Do not open the ones beside it. Do not ask your child to show you.
>
> **2. Press "Lock this away".**
>
> **3. Do not** copy it, print it, photograph it, save it, or send it to anyone. Not to the other parent, the school, the police by email, or whoever looks after this software. **Do not delete it yet.**
>
> **4. Call the police.** 999 if a child is in danger now. Otherwise 101. Say:
> "Our home system takes a picture of our child's laptop every minute. It has stored what may be an indecent image of a child. I have locked it and not copied it. The file is still on our home server, and someone with our passphrase could technically open it. Should it be kept, collected or deleted? What should we do with the laptop?"
>
> **5. Write down** the time, the name, the reference and what they told you. Describe the picture in as few words as possible.
>
> **6. Leave the laptop.** Take it offline and turn it off. Do not reset it. Leave the server alone unless told otherwise.
>
> **7. Tell your child** they are not in trouble and that you will help.
>
> **8. Do what the police said,** then record it. If they say delete, delete everywhere.

**Where the steps come from.** A guide for parents from the National Crime Agency and the Internet Watch Foundation, June 2026, says not to ask the child to show you, to avoid deleting possible evidence, and to report to the police. It is written about AI-made images. I apply it to all. [L14] The "never copy, print, share, store or save" rule comes from government guidance for *schools* in England. It says doing so is illegal, and to contact local police if it has already happened. It also tells schools to take a device offline, turn it off and secure it until police collect it. [L15] I apply both at home. I found no official page about a *parent's own monitoring system* catching such an image. So step 4 asks the police directly.

**Official advice also pulls the other way.** CEOP's parents' page on nude selfies says to help get the image deleted, for instance by asking a trusted person who received it. [L30] I read that as advice about stopping the spread, after the first report. Ask the police before deleting anything here.

**Afterwards**
- **A school matter?** Tell the safeguarding lead in words. No picture.
- **Seen on a public website?** Report the *address* to the Internet Watch Foundation, which takes anonymous reports. [L16] Leftajar shows the address of a locked picture as plain text for this. Do not reopen the page.
- **Your child's own picture spreading?** Under-18s can use Report Remove, from Childline and the IWF. [L17]

### What "Lock this away" does

- **It takes the whole run.** At one picture a minute, a page open for ten minutes makes about ten copies. So it locks every picture of that exact page from that sitting, without showing them.
- **It stops more arriving.** The server refuses that page from then on and drops any picture still waiting on the laptop, which may be off. The laptop stops too, once it next checks in. The timeline shows an ordinary gap. The refused address stays in the settings until a parent clears it, and goes only to that child's laptop.
- **The app opens them for nobody.** Not either parent, the child, or the software. This is a promise by the app, not a mathematical one: a person with the passphrase and the disk could still open the file with an age tool. No small versions, no export, no future backup. It cannot be reversed in the app. A mistake costs a few pictures.
- **It pauses deletion** and reminds the parent every day. The only way out is a form: who advised, reference, date, then "delete everywhere" or "collected". For "collected", the police take what they need by their own method. The app has no copy button.
- **If the picture had been kept earlier,** it warns that backups may hold it.
- The child's page says: "Some pictures are put away. A grown-up will talk to you."

**Pausing deletion is a judgement for both parents.** For it: the June 2026 guide says avoid deleting evidence. Against it: holding the picture is itself the problem, and one legal defence depends on not keeping an *unrequested* picture for "an unreasonable time" [L18]. I recommend the pause, with a call the same day. Police advice beats this document.

## 7. The law, briefly

England and Wales is assumed. Scotland and Northern Ireland differ. The Acts online can carry notes of changes not yet applied.

**Indecent images.** Prosecutors say "making" has been read widely. It can include storing an image, or having one arrive unasked. For "taking", they say it must be deliberate and intentional. [L19] Possession has defences, such as a legitimate reason, or not having seen the picture and having no cause to suspect it. [L18] The prosecutors' guide lists those for possessing and distributing, not for "making". [L19] It does not discuss an automatic home system, and I will not guess. The practical answer is to make it unlikely, then act the same day.

**Make it unlikely**
- Adult sites blocked and SafeSearch on, from day one.
- **Camera off by policy, except on sites you name.** Chrome has a setting for exactly this. [L20] Named sites get the camera without asking, so name few. [L21] Then a timed picture should not catch a child's own camera view elsewhere in Chrome. [test]
- **Do not picture video calls.** Otherwise we record other people's children in their homes, once a minute. This adds to your list of exceptions, so it is question 2.

**Data protection.** The UK GDPR does not apply to an individual's "purely personal or household activity". [L22] The ICO adds: no professional or commercial connection. [L23] That probably covers you. The edge is less clear once you give pictures of other children to a school. Home cameras show the pattern: when they capture beyond your own property, data protection law applies. [L24] Keep it in the family and share only what a problem needs.

**Reading other people's messages: an open risk.** `security-privacy.md` avoided this by not collecting messages. Pictures of a shared Doc now do. The Investigatory Powers Act can count making a message's content available to somebody else, even while it is stored in the system, as interception. [L25] There is an exception to the *offence* for a private system and a person with the right to control it [L26], but the sender may still be able to sue [L27]. Whether a family laptop viewing a Google Doc fits any of this is unclear to me. I found no guidance for families. If it worries you, ask a solicitor that one question.

## 8. Classmates

They did not agree to this and mostly will not know.

- **Look for your own child's sake.** Do not browse a classmate's words or follow what they do.
- Seven days, no backup and no search inside pictures. Never sort by another child's name.
- Notes may name another child only when the school or police will need it.
- Do not tell other parents what you saw in passing. If another child seems at risk, tell the school's safeguarding lead or, if urgent, the police.
- **School accounts:** ask whether the school minds pictures of its pages. One honest email now is better than a surprise when you hand over evidence.
- If a classmate's parent asks, say yes: this laptop takes pictures, and they go after a week.

## 9. What the prototype needs

Found by reading `server/src` and `extension/src`, and by running the server in-process. I changed nothing in the code.

| Today | Needed | Evidence |
|---|---|---|
| Pictures are ordinary files on disk | Seal on arrival | [ran] |
| No hold. One keeping time covers everything, 30 days at most, and clean-up deletes all past it | "Keep until" per picture, which clean-up obeys | [code] |
| Shortening the keeping time, or making a site private, deletes at once | Same, but skip kept and locked ones, and say so | [code] |
| No lock-away, export or delete call | Add them | [code] |
| A child asking for their own picture is refused | Allow own pictures only | [ran] |
| Opening one picture is logged. Opening a day's list is not | Log each sitting, small pictures included | [ran] |
| No way to read the log through the app | Show it to both parents, and looks to the child | [code] |
| **No check for password boxes before a picture, and no bank list** | Check in the page, before and after. Pack a list of banks and payment pages | [code] |
| The server starts listening without waiting for its first clean-up | Clean up first, then listen | [code] |
| The laptop holds 20 pictures, then drops the oldest. That is 20 minutes offline | Hold a weekend, about 400, and show any gap | [code] |
| Nothing backs up the data | Section 5 | [code] |
| Real parent sign-in is unfinished, and production is refused | Finish it before any real picture | [code] |

Already right: files readable only by the server's own user, clean-up hourly, stray files removed, the write-ahead log emptied, and each laptop tied to one child.

## 10. Build order and tests

1. Seal, unlock, 7-day deletion, "oldest picture" line.
2. Named parent sign-in, own-child view, record of looking.
3. Keep, review date, backup of kept pictures, one restore.
4. Lock this away. It can be plain.

**All four come before the first real child is pictured.** Export for a school can follow. Until then, print one kept picture from the app.

Do not build: phone-held keys, key recovery, automatic nudity detection, tamper-proof logs, off-site replicas.

| Test, with made-up pictures | Pass |
|---|---|
| Copy the whole data folder to another machine | No picture, or its address or title, can be read |
| Pull the plug, use a laptop for an hour, then unlock | Every picture is there, and none could be opened before |
| Move the clock on 8 days | Files gone. Kept and locked ones remain |
| Restore a week-old backup | Nothing deleted ever appears on screen |
| Search the backup for an ordinary picture | None |
| Restore onto a blank machine and type the passphrase | A kept picture opens |
| Child A's laptop asks for child B's picture | Refused, and logged |
| Leave a page open ten minutes, switch the laptop off, lock one picture, then switch it on | All ten locked, none shown, nothing later accepted |
| Keep a picture, then set 1 day | Still there |
| Open a password page and a named video-call site | No picture, honest gap |
| Look at the phone's photo library after a week's use | No Leftajar pictures |
| Both parents read section 6C aloud | Neither has to ask what to do first |

## 11. Questions for a parent

1. **Seven days?** *Recommended: yes.* The number is a promise to the children.
2. **Leave video calls unpictured?** *Recommended: yes,* and keep the camera off elsewhere.
3. **Should locking pause deletion?** *Recommended: yes,* with a call to the police the same day.
4. **Who types the passphrase after a power cut?** *Recommended: either parent.* Both hold it.
5. **Will you ask the school first?** *Recommended: yes, briefly.*

## 12. Not settled

- Nothing ran on a real server, a laptop or a phone. The age library was not run.
- The server's disk type, snapshots and encryption. Check before trusting "deleted".
- How prosecutors would treat an automatic home system, and how interception law treats a family laptop.
- Which nation's law applies. I assumed England.
- NSPCC, Met Police and police.uk refused automated reading, and CEOP's page on what happens after a report returned a robot check. I did not go round them, and cite none of them. The NSPCC number above comes from a CEOP page. Check both by hand.
- `screens-child.md` pins one kept picture. This report keeps the minutes around it as well. The child's wording needs to say so.
- The Department for Education advice for parents is from 2014. It is still on the current GOV.UK page. [L6, L28]

## Sources

All opened 22 December 2026.

- L1 ICO, encryption and data storage: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/security/encryption/encryption-and-data-storage/
- L2 Tailscale Funnel: https://tailscale.com/docs/features/tailscale-funnel
- L3 Cloudflare certificates: https://developers.cloudflare.com/ssl/concepts/
- L4 age for TypeScript: https://raw.githubusercontent.com/FiloSottile/typage/main/README.md
- L5 GOV.UK, reporting bullying: https://www.gov.uk/bullying-at-school/reporting-bullying
- L6 Department for Education, advice for parents on cyberbullying, November 2014: https://assets.publishing.service.gov.uk/media/5a81638840f0b6230269709c/Advice_for_parents_on_cyberbullying.pdf
- L7 NCSC, sanitising storage media: https://www.ncsc.gov.uk/guidance/secure-sanitisation-storage-media
- L8 SQLite secure_delete: https://www.sqlite.org/pragma.html
- L9 GOV.UK, bullying and the law: https://www.gov.uk/bullying-at-school
- L10 GOV.UK, contact the police: https://www.gov.uk/contact-police
- L11 GOV.UK, complain about a school: https://www.gov.uk/complain-about-school
- L12 National Crime Agency, sextortion: https://www.nationalcrimeagency.gov.uk/what-we-do/crime-threats/kidnap-and-extortion/sextortion
- L13 CEOP, should I report, for parents: https://www.ceop.police.uk/Safety-Centre/Should-I-make-a-report-to-CEOP-YP/Should-I-make-a-report-to-CEOP-parent/
- L14 National Crime Agency and IWF, guide for parents, June 2026. Written about AI images, but its reporting page also covers blackmail: https://www.ceopeducation.co.uk/globalassets/professional/guidance/ai-guidance-parents.pdf
- L15 UK Council for Internet Safety, sharing nudes and semi-nudes, for schools in England, updated March 2024: https://www.gov.uk/government/publications/sharing-nudes-and-semi-nudes-advice-for-education-settings-working-with-children-and-young-people/sharing-nudes-and-semi-nudes-advice-for-education-settings-working-with-children-and-young-people
- L16 Internet Watch Foundation, report: https://www.iwf.org.uk/en/uk-report/
- L17 Report Remove: https://www.iwf.org.uk/our-technology/report-remove/
- L18 Criminal Justice Act 1988, section 160: https://www.legislation.gov.uk/ukpga/1988/33/section/160
- L19 Crown Prosecution Service, indecent and prohibited images: https://www.cps.gov.uk/prosecution-guidance/indecent-and-prohibited-images-children
- L20 Chrome policy VideoCaptureAllowed: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/VideoCaptureAllowed.yaml
- L21 Chrome policy VideoCaptureAllowedUrls: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/VideoCaptureAllowedUrls.yaml
- L22 UK GDPR, Article 2: https://www.legislation.gov.uk/eur/2016/679/article/2
- L23 ICO, guide to exemptions: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/exemptions/a-guide-to-the-data-protection-exemptions/
- L24 ICO, home CCTV (marked as under review): https://ico.org.uk/for-the-public/home-cctv-systems/
- L25 Investigatory Powers Act 2016, section 4: https://www.legislation.gov.uk/ukpga/2016/25/section/4
- L26 The same, section 3: https://www.legislation.gov.uk/ukpga/2016/25/section/3
- L27 The same, section 8: https://www.legislation.gov.uk/ukpga/2016/25/section/8
- L28 GOV.UK, preventing bullying, updated July 2026: https://www.gov.uk/government/publications/preventing-bullying
- L29 GOV.UK, report child abuse: https://www.gov.uk/report-child-abuse
- L30 CEOP Education, nude selfies, a parents' guide: https://www.ceopeducation.co.uk/parents/articles/nude-selfies-a-parents-guide/

Our own: `security-privacy.md`, `oversight.md`, `ai-triage.md`, `design-draft.md`, `screens-child.md`. The check I ran uses invented data and no real picture.
