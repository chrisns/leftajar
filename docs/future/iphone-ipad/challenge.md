# Challenge: iPhone and iPad research

22 December 2026. Challenges [research.md](research.md). Desk reading only. No device, account or build was touched, so **nothing here is PROVEN**.

**Marks.** DOCUMENTED: I opened the page and its owner says so. VENDOR: DOCUMENTED, but only as a seller's claim about its own product. GUESS: my inference, or seen only in a search summary ("search only").

## 1. Verdict

**"Build nothing now" survives. The plan around it needs changing.** Six points matter:

1. **Step 0 breaks our help-site rule on day one.** With Apple's default for under 13s, Childline is not on the help list Apple opens for UK children. A child who tries it is told to ask a parent. The research filed this as something to test. It is now likely enough to be a set-up step.
2. **"Supervising wipes the device" is too flat.** Apple's own route wipes. Two sellers say theirs does not, one of them on version 27. The answer is still no, for other reasons.
3. **The shop app is a weaker example than the research says.** By its maker's own words, Safari is captured with no red recording mark. That fails our "no secret watching" rule.
4. **"Usage data works in the UK on test builds" is a reading of Apple's words, not a finding.** Nobody I found has shown it.
5. **The Safari extension could probably be locked on without supervision.** The research assumes the opposite.
6. **Whether a child has an iPad or iPhone comes first.** The research asks this last. It should be the first line.

## 2. What must change

### 2.1 Apple's help exception does not name Childline

The research says Apple lets through "its own help pages, and the pages they link to", and that other help sites "may" be blocked. I opened the UK pages.

- The UK help page for under 13s links to two outside places: **The Mix**, and **CEOP Education's page for ages 11 to 18**. DOCUMENTED [1].
- **Childline appears nowhere on it**, nor on Apple's UK page for under 18s. DOCUMENTED [1, 2].
- Under 13, a new site needs a parent's approval by default. The parent gets a message showing which site the child wants. DOCUMENTED [3].
- So a child who opens Childline would be stopped, and asking would tell the parent. GUESS, but a short step from the above.
- The Mix describes itself as support for under 25s. DOCUMENTED [4]. It is not built for a primary-age child.

**Change to step 0.** Before a child touches the device, a parent adds every address in `docs/future/help-sites/research.md`, section 3, to the allowed list, including the Report Remove step on the Internet Watch Foundation's site. Apple says sites can be allowed ahead of time [3].

**Change to test 0.** Try the whole list, not Childline alone. Try each in Safari and from a link inside another app.

**Still unknown: does Apple show the parent which sites were visited?** Apple's activity page lists daily average, most used apps, pickups and notifications. It has an "Apps & Websites" filter, but does not say whether site names appear. DOCUMENTED that it is silent [5]. Keep the test.

### 2.2 The shop app is not the model it looks like

The research leans on LivingRoom to show that a picture a minute works. Its maker's site answers several things the research marked unknown. All VENDOR.

| Question in the research | What the maker says |
|---|---|
| Is Safari pictured some other way? | Yes. It is recorded automatically, **even without the red recording icon** [6] |
| Does recording survive a lock? | No. It stops when the screen goes off [7] |
| Can Safari or Chrome be left out? | **Never.** Browsers always need recording, by design [7] |
| Where do pictures go? | Its own servers, for up to 14 days. Some may go to an outside picture-checking service, named as Cloud Vision [8] |
| Price | 15 USD a month for the family, or 12.99 a month paid yearly [7]. The research had this as search only |

What follows:

- **It is out on our rules, not only on privacy.** No way to leave out a browser means no way to leave out Childline.
- The research says the method is "visible to the child, which suits our rules". That holds for the recorder, not for the maker's Safari route.
- Setting up the Safari part means setting Apple's web filter to full access. The maker says not to bother changing it back, because its own adult filter takes over [6]. That gives up "approve each new site", the main thing step 0 relies on.
- **"Stops at every lock" is the real cost.** A child would restart recording many times a day. For a primary-age child that means gaps, nagging, or both. GUESS.
- The app needs only version 17 [9]. So it does not show that the new version 27 recording method works for this. GUESS.

### 2.3 Usage data in the UK: possible, not shown

- Apple says developers can test it in any region "by using an Apple-provided provisioning profile". DOCUMENTED [10]. The research reads this as an ordinary paid Xcode build. **It may mean that, or a special profile Apple hands out.** The page does not say.
- The evidence for the first reading is two forum threads the research did not open. I could not open them either: the forum redirected my plain request.
- An open-source project wanting the same data shelved it on 19 December 2026 as EU only, to be reopened only with a paid team and an EU device or an Apple-provided profile [11]. That is a plan, not a test.
- **Change:** say "may work in the UK". Step 2 must not be offered to the parent as a working option. The first act after paying is test 4, and the 99 USD may buy nothing.

### 2.4 Supervision without a wipe

- Apple: supervising by hand erases the device. DOCUMENTED [12]. **The research is right about Apple's route.**
- Tech Lockdown says its own tool supervises in about 10 minutes with no data loss, and that it works on version 27 [13, 14]. Gertrude says the same of its tool, at 10 USD a year, on Mac or Windows [15]. VENDOR. I found no independent test and no account of how it is done.
- Apple also says version 27 no longer restores supervision from a backup. DOCUMENTED [16]. If these tools worked that way, that may be why one was withdrawn for a time and then fixed [14]. GUESS.
- **The wipe argument is empty for a new or spare iPad.** There is nothing to lose on the day it comes out of the box. Our "no wipe" rule came from laptops already in use.
- **Supervision and remote management are two things.** A device can be supervised by cable with no management server [15]. The licence clause about personal users is about management products, so it does not settle the cable route.

**Verdict unchanged: no.** It would mean trusting an unexplained tool from a small company, or running Apple's tool by cable for ever. It also buys us nothing we need: I know of no picture-taking command. But give those as the reasons. "It wipes" is one search away from being shown wrong.

### 2.5 The Safari extension row

- The research says "assume the child can turn it off". Two extension makers say the opposite: when Apple's web limits are on, extension switches are greyed out, and an extension turned on *before* the limits stays on [17, 18]. LivingRoom's set-up fits that [6]. VENDOR, and Apple does not promise it.
- So a parent could turn our extension on once, then turn Apple's filter back on, and it would probably stay. No supervision. GUESS.
- Apple's own compatibility page lists the call that pictures the visible page, with no iPhone or iPad exception. DOCUMENTED [19]. Whether it works well there is untested.
- **This is the best picture route on an iPad if one is ever wanted.** It knows the address, so it can obey the help rule. It would need its own on-screen mark. It sees Safari only, which section 3 shows is the wrong place for homework.

### 2.6 TestFlight is shut for a stronger reason

The research rejects it because it needs Apple's permission. Simpler: Apple's terms bar children under 13 from using it at all. DOCUMENTED [20]. Do not revisit it for young children.

## 3. What it missed

**Homework on an iPad mostly happens in Google's apps, not in Chrome.** Step 1 tests Chrome rules. They do not reach the Docs, Classroom or Slides apps, or Safari. GUESS from the policy's scope. Meanwhile, much of what a parent wants from homework needs no app on the iPad: the document's own history lives with Google, whatever device was used. See `docs/future/google-docs-oversight`. **Look there first.** It does not cover play.

**Step 1 may clash with step 0.** Apple's "ask first" covers Safari and "other supported browser apps", without naming them. DOCUMENTED [3]. If Chrome is not one, allowing Chrome could open a hole in Apple's web approval. GUESS. Until tested, leave Chrome off a child's iPad.

**A question it left open is mostly answered.** Google's help page lists Cloud Identity among the services whose user rules reach Chrome on iPhone and iPad, if the domain is verified. DOCUMENTED [21]. It does not name the Free edition in that sentence, so check once in the console.

**Two clocks.** Apple's allowance and Leftajar's 0.2 limit know nothing of each other. A child with both devices gets both. The simple answer is a smaller fixed allowance on the iPad, agreed aloud. Do not build a join. This should be put to the parent, and the research does not raise it.

**An older device matters less than it might seem.** The research says to update every device first. Apple's fuller page says *eligible* devices. If one cannot be updated, a parent can still set limits on the child's device directly. DOCUMENTED [22]. So an older device may cost remote control of the new features. It does not block step 0. Apple's news page words it more strictly [23], so try it.

**Mirroring to a home receiver.** An iPad can mirror its screen over home Wi-Fi to free receiver software such as UxPlay. Search only. No Apple fee and no app, and the child starts it. But it works only at home, stops easily and has the same help-site hole. **Not worth doing.** Listed so nobody rediscovers it.

**A possible answer to the help-site problem, not a recommendation.** A Screen Time app can block up to 50 named sites. DOCUMENTED [24]. Our list has 23 names. So an app could keep them shut *while recording runs*, with a "Get help" button that stops recording first and then opens them. A help site could then not be on screen during recording. Three catches, all GUESS:

- It makes help sites blocked for a moment, which we promised never to do.
- Developers report that this kind of block misses Safari in some versions (search only).
- Links inside other apps may escape it.

That is enough to say "no safe answer *found*", not "no answer". It does not justify building.

## 4. Smaller corrections

| Research says | Better |
|---|---|
| Gate: "other apps stay blocked until recording starts" | True, and there is a second layer: the maker also cuts each app's internet [25]. A private copy would have to build both |
| Developer tools: cost "None" | It needs Developer Mode, which the research itself says weakens the device. Also count a computer left running |
| Step 2 keeps a Mac paired with the child's device | Name the upkeep: a build that expires. That it lasts a year is still search only, so read the date on the first profile made |
| Test 8: 50 tries each, zero pictures | Right rule, weak proof. No failures in 150 tries still allows about 1 in 50 (3 divided by 150). Use it to reject the idea, never to approve it |

## 5. What I checked and could not break

| Claim | Result |
|---|---|
| Family Controls (development) is ticked for the paid programme only | Holds [26] |
| 99 USD a year | Holds [27] |
| Apple's permission is needed before distribution, and ad hoc counts | Holds [28] |
| Customer installs of the usage data are EU only | Holds [10] |
| Whole-screen capture on version 27 starts from Apple's own picker | Holds for Apple's sample [29]. I found no silent route |
| Content filter allowed in a parental control app without supervision | Holds [30] |
| Version 27 parental controls released 14 September 2026 | Holds [23] |
| No installs from outside the App Store in the UK | Holds [31]. The regulator's page was updated 15 December 2026 [32] |
| Our extension cannot be forced onto Chrome on iPad | Holds. The policy lists Android from 146, and no iPhone or iPad [33] |

Not checked: Apple Classroom in practice, the pairing details of the developer tool, and any forum thread.

## 6. The plan I would put in its place

1. **Ask first:** does a child have, or will one soon get, an iPhone or iPad? If no, stop. Nothing below is needed.
2. **If yes:** Child Account, Apple Screen Time, the full help list allowed *before* handover, no Chrome, and a fixed iPad allowance agreed with the child. Tell the child what Apple shows a parent. No code and no cost.
3. **Homework:** prefer the Chromebook. If it is done on the iPad, use the document's history.
4. **Everything else waits for a named need.** If that need is minutes, pay 99 USD and run test 4 first. If it is pictures, look at the Safari extension before recording.
5. **If a new iPad is bought,** decide about supervision before a child uses it. The answer is still no, but that is the one day it costs nothing to change your mind.

### Tests to add

Use an iPad that is nobody's own, and a made-up child. A parent makes the account.

| # | How | Pass |
|---|---|---|
| A | Defaults for under 13. Open each help address before allowing any. Note what the child sees and what reaches the parent | Written record. I expect most to be stopped |
| B | Allow the full list ahead of time. Open each again, in Safari and from a link in Mail | All open, no message to the parent |
| C | Tap every item on the parent's activity screens after B | No help site is named. If one is, tell the child so before handover |
| D | With "approve each site" on, install Chrome and open a site that was never approved | Chrome asks too. If not, Chrome stays off |
| E | Only if pictures are wanted: turn on any harmless Safari extension, then turn the web filter back on. Try to switch the extension off as the child. Restart and try again | It stays on both times |

## 7. Links

All opened 22 December 2026. A date is given where the page shows one.

1. Apple UK help page, under 13: https://www.apple.com/uk/child-safety/rc-u13/
2. Apple UK help page, under 18: https://www.apple.com/uk/child-safety/rc/
3. Apple, Ask to Browse, 27 October 2026: https://support.apple.com/en-gb/127512
4. The Mix: https://www.themix.org.uk/
5. Apple, activity view: https://support.apple.com/en-gb/guide/child-safety/check-your-childs-screen-time-activity-iqq3w0eqiq1j/web
6. LivingRoom, Safari extension: https://livingroomapp.com/safari-extension
7. LivingRoom, questions: https://livingroomapp.com/faqs
8. LivingRoom, privacy, 5 May 2026: https://livingroomapp.com/privacy
9. LivingRoom, UK listing: https://apps.apple.com/gb/app/livingroom-for-families/id6748762489
10. Apple, data access status: https://developer.apple.com/documentation/familycontrols/authorizationstatus/approvedwithdataaccess
11. Libre Screen Time, issue 4, 19 December 2026: https://github.com/bevry-vibes/libre-screen-time/issues/4
12. Apple, supervision: https://support.apple.com/en-gb/guide/deployment/dep1d89f0bff/web
13. Tech Lockdown, supervised mode: https://www.techlockdown.com/articles/enable-supervised-mode-iphone
14. Tech Lockdown, version 27: https://www.techlockdown.com/articles/supervised-mode-ios-27-support
15. Gertrude, supervision: https://gertrude.app/help/iphone-ipad/supervise-iphone-with-apple-configurator
16. Apple, management changes in version 27: https://support.apple.com/en-gb/guide/deployment/depd638aa061/web
17. 1Blocker, greyed-out extensions: https://support.1blocker.com/en/articles/9313634-extensions-are-greyed-out-in-settings
18. StopTheScript, support: https://underpassapp.com/StopTheScript/support-ios.html
19. Apple, extension compatibility: https://developer.apple.com/documentation/safariservices/assessing-your-safari-web-extension-s-browser-compatibility
20. Apple, TestFlight terms: https://www.apple.com/legal/internet-services/itunes/testflight/sren/terms.html
21. Google, when Chrome policies apply: https://support.google.com/chrome/a/answer/2657289?hl=en
22. Apple, updating family devices: https://support.apple.com/en-gb/guide/child-safety/jrzvk3ml3unm/web
23. Apple news, 14 September 2026: https://www.apple.com/uk/newsroom/2026/09/apples-new-child-safety-features-now-available/
24. Apple, blocking named sites: https://developer.apple.com/documentation/managedsettings/webcontentsettings/filterpolicy/specific(_:)
25. LivingRoom, bypass prevention: https://livingroomapp.com/bypass-prevention
26. Apple, capabilities by membership: https://developer.apple.com/help/account/reference/supported-capabilities-ios
27. Apple, joining: https://developer.apple.com/programs/enroll/
28. Apple, configuring Family Controls: https://developer.apple.com/documentation/xcode/configuring-family-controls
29. Apple, capture on iOS: https://developer.apple.com/documentation/screencapturekit/capturing-screen-content-on-ios
30. Apple, TN3134, revised 19 August 2025: https://developer.apple.com/documentation/technotes/tn3134-network-extension-provider-deployment
31. Apple, other app stores: https://support.apple.com/en-gb/118110
32. UK regulator, 15 December 2026: https://www.gov.uk/guidance/the-cmas-programme-of-work-across-mobile-platforms
33. Chromium, forced extensions policy: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
