# After the laptops: what replaces Family Link elsewhere

22 December 2026. Nothing here was tested on a device or in an account. Phones, tablets, TVs and consoles differ between households, so skip any section that does not apply.

Marks: **[source]** I opened the page. **[sibling]** taken from another report in this set. **[search only]** seen in search results, page not opened. **[judgement]** my view.

## 1. Short answer

1. **Do not build a Family Link for every screen.** Outside the Chromebook, the maker's own free controls beat anything we could write. Set them up well, and build at most one small thing: a way to count other screens against the same play-time balance.
2. **Keep Family Link on Android tablets and phones.** Google's free management service for Android excludes home projects. The other route, our own app with full control of the device, means giving Family Link up on that device.
3. **iPads are the easiest tablet to live with.** Apple's 2026 controls are free and cover most of the list. The child can use the same Google account for homework inside Google's apps.
4. **YouTube has a deadline: 26 May 2027.** The UK plans to stop under-16s holding accounts on services expected to include YouTube. When Australia did this, parents lost supervised YouTube altogether. Build nothing that depends on it.
5. **Location stays with Google or Apple.** It is not worth rebuilding.

## 2. At a glance

| Screen | Use this | Cost | Joins our shared balance? | Main thing you cannot have |
|---|---|---|---|---|
| Android tablet or phone | Family Link | Free | By hand | Our own controls alongside it |
| iPad or iPhone | Apple Screen Time with Family Sharing | Free | By hand | Our server reading what was used |
| Fire tablet or Fire TV | Amazon Parent Dashboard | Free | By hand | Same |
| Nintendo Switch | Nintendo's parental controls app | Free | **Best candidate for automatic** | Separate limits for each child |
| Xbox | Microsoft Family Safety | Free | By hand | An official way in for us |
| PlayStation | PlayStation Family app | Free | By hand | Same |
| Google TV | Kids profile on the TV | Free | By hand | Control from Family Link |
| Other TVs | Built-in time limit if there is one, plus a house rule | Free | By hand | Knowing which child is watching |
| YouTube | Closed on laptops except our shelf; YouTube Kids elsewhere | Free | Laptop only | Certainty after May 2027 |
| Location | Family Link or Find My | Free | Not relevant | Live location without a phone or watch |

"By hand" means a parent taps "45 minutes on the Switch" and the child's laptop play time drops by that amount.

## 3. The order

Do not start until the laptops have run for two full school weeks without a parent having to rescue them.

| Step | What | Code? | Move on when |
|---|---|---|---|
| **1. Tidy what exists** | List every screen. Set each maker's limits and bedtime. One evening, nothing to build | None | Every screen has a limit, a bedtime and a parent PIN the children do not know |
| **2. YouTube** | Choose the May-proof set-up in section 4 and live with it before the rules change | Laptop shelf only, already in the blocking design | Each child can find what they like, before 7 May 2027 |
| **3. Count by hand** | "Add time used elsewhere" button, visible to the child, with undo | Very small | Used on most days for two weeks. **If not, stop here** |
| **4. Switch, automatically** | Only with a Switch and a home automation system, if a household has them: read minutes into step 3 | Small, optional | Matches Nintendo's app for a week |
| **5. Phones** | For a child with no phone, decide when one is near, not before | None | See section 4 |
| **6. Our own Android app** | Only if Family Link on a tablet causes a named weekly problem that steps 1 to 3 did not fix | Large | Expect never to reach this |

Homework stays on the laptop. That keeps one home for documents even where a tablet still uses a Family Link account. **[judgement]**

## 4. Platform by platform

### Android phones and tablets

**Do:** leave them on Family Link, for games, video and reading. It handles daily limits, bedtime, app approval and location there [F].

**The catch:** a supervised child can add only a *school* Google account beside their own, not one from a family domain [F]. So a homework account on a family domain, if there is one, cannot sit on that tablet. This is a real gap in "one account per child", and it is why homework stays off it.

**Why not replace it:**

- **Google's management service is closed to us.** The Android Management API is limited to commercial device-management providers. It bars tools used only in-house and tools made only for monitoring. Even a first quota needs a business case [A1] **[source]**. Do not design around "free for 500 devices".
- **Free company-style management is thin.** Cloud Identity Free has the basic tier: passcode, account wipe and choice of Android apps. The advanced tier is not in Cloud Identity Free, Business Starter or Business Standard [A2] **[source]**. Neither tier's feature list mentions daily time limits.
- **Our own app would work, at a price.** An app made "device owner" can suspend other apps and block factory reset [A3, A4] **[source]**. Setting it up means wiping the tablet, having no accounts on it and running a command over USB [A5] **[source]**. The makers of TimeLimit, an open-source app of this kind, say device owner and Family Link cannot be set up together, short of editing system files [A6] **[source]**. You would lose Family Link's location, app approval and YouTube settings on that device.
- **If it is ever needed, try TimeLimit first.** It exists, and it can use your own server [A6]. It is GPL-3 [A7], so run it as it is and copy nothing.

Google's coming check on app developers goes worldwide in 2027, but USB installs stay exempt [A8, A9] **[source]**. That route is not closing.

### iPads and iPhones

**Do:** give each child an Apple Child Account in Family Sharing and use Screen Time. Version 27, released in September 2026, added:

- schedules for different parts of the day;
- time allowances for games, social media and entertainment;
- approval for each new website, on by default under 13;
- a daily summary for parents [I1, I2] **[source]**.

Every Apple device in the family must be on version 27 to use the new set [I2] **[source]**. Check older iPads first.

**Homework without using up play time looks possible:** give allowances to games and entertainment, and list the homework apps as always allowed. The child then signs in to Google's apps with their homework account. **[judgement, test it]**

**What we cannot do:**

- **Read usage into our server.** Apple's report component runs in a sealed box with no network access [I3] **[source]**. A newer interface does list visited sites and installed apps, but customer installs work only in the EU with an EU Apple Account [I4] **[source]**. The UK is out.
- **Put a home-made app on cheaply.** It needs a paid developer membership, plus Apple's approval before wider distribution [I5, I6] **[source]**. Not worth it for a tally.
- **Use Apple's free business management.** It is for organisations, which Apple verifies within 60 days [I7] **[source]**. It is the wrong tool for a home. **[judgement]**

### Consoles

- **Nintendo Switch and Switch 2.** Daily limit, bedtime and a list of games played, all through the app. **The limit belongs to the console, not the child**, so children who share a console share one pot. Play can still be viewed by user [C1] **[source]**. Turn on "suspend", or it only shows a message. A home automation system, if a household has one, may be able to read minutes used and add bonus time. That depends on Nintendo's cloud and the console being online.
- **Xbox.** Schedules and limits for each child. Time counts while they are *signed in*, even if nobody is playing [C2] **[source]**. Teach them to sign out. Home automation add-ons for Xbox use unofficial routes, so avoid them.
- **PlayStation.** Limits and hours for each child, and a child can ask for more from a PS5. **Set "When Playtime Ends" to Log Out.** The other choice only notifies [C3, C4] **[source]**. A home automation system may show what is being played, but I found no play-time control there.

Do not use the router as the main control. Cutting the internet does not stop an offline game, and it may stop the console hearing about new limits. **[judgement]**

### TVs

- **Google TV:** a kids profile has a daily limit and bedtime. They are set on the TV, not in Family Link [T1] **[search only]**.
- **Fire TV:** time limits through Amazon's Parent Dashboard. An optional "Learn First" setting holds back entertainment until learning goals are met [T2] **[source]**.
- **LG:** usage limits with a password, plus a list of apps used. The page is for 2022 models [T3] **[source]**.
- **Samsung:** I found app locks, but no daily limit [T4] **[search only]**.
- **Apple TV:** check on the device. My sources did not settle which limits apply.

**The honest limit:** a shared TV does not know who is on the sofa. A home automation system, if a household has one, may name the app that is open, but not the child. So do not charge TV automatically to one child. Use a bedtime, profiles with a PIN, and the by-hand button when it matters.

### YouTube

**Today there are three free choices:**

| Choice | Good for | Needs a Google account for the child? |
|---|---|---|
| YouTube Kids | Under 10. Parents can hand-pick videos and set a timer | No [Y1] |
| Supervised profile inside a **parent's** YouTube app | Family tablet or TV. Content level, blocked channels, Shorts limit | No [Y1, Y2] |
| Our shelf on the laptop | Parent-picked videos only | No |

The first two rows are **[source]**, and they correct a common assumption: leaving Family Link on the laptop does not lose YouTube Kids or supervised profiles on the *other* screens.

**What changes in May 2027:**

- From 26 May 2027 under-16s will not be able to hold accounts on social media services. The Department for Education expects that to include YouTube [Y3] **[source]**. One legal journal says 27 May [Y4]. Ofcom is due to publish the list by 7 May [Y5].
- The rules have been laid before Parliament and Ofcom's guidance is still a draft [Y5, Y6] **[source]**. Details can move.
- In Australia, under-16s were signed out. Parents lost content levels and channel blocking, while signed-out viewing carried on. YouTube Kids was unaffected [Y7] **[source]**. **Expect the same here, but I found no Google statement for the UK.**
- **YouTube Kids is likely, not certain, to survive.** June reporting said it was outside the ban [Y8]. A November trade article, citing the Guardian, said draft wording might catch it [Y9] **[source for both, not official]**.

**So:** on laptops, keep YouTube closed and use the shelf. On tablets and TVs, prefer YouTube Kids now. Treat supervised profiles as a bonus that may vanish. After May, signed-out YouTube on a TV or tablet is the hole to close: remove or lock the main YouTube app.

**Dead end:** pulling watch history automatically. Google's interface does not provide it [Y10] **[source]**. A parent can look on the child's device [Y11]. On the laptop, our own log covers it.

### Location

- **Android:** keep Family Link. It shows live location with arrival and leaving alerts. It does not cover Chromebooks [F].
- **Apple:** Find My through Family Sharing, with arrival and leaving alerts. Apple says each member can stop sharing at any time [L1] **[source]**, so check whether a parent can lock that.
- **No phone:** no live location. Apple says AirTags are for objects, not people [L2] **[source]**. One in a school bag tells you where the bag is.
- **If a household has a home automation system and wants location in it:** some phone apps can send only a zone name, such as "school", rather than exact coordinates. OwnTracks is a self-hosted alternative [L3]. Neither is better for finding a lost child. **[judgement]**

Whatever is used, tell the child it is on. Do not store a location history.

### A first phone

Both work. With an iPhone, a child can keep one Google account and let Apple do the controls. With Android, Family Link needs its own supervised Google account, so you are back to two. If keeping documents in one place matters most, that favours the iPhone, though the handset may cost more. **[judgement]**

## 5. The only thing worth building

A **time-used-elsewhere entry** on the balance we already have:

- which child, how many minutes, which screen, who added it, and when;
- the child sees it straight away, with the reason, and can say "that's wrong";
- a parent can undo it;
- homework is never touched;
- an automatic feed may add entries, but a missing feed adds nothing and never locks a laptop.

It works one way. The laptop's play time falls when the Switch is used, but the Switch does not know what the laptop used. Say so in the parent screen. Two-way control would mean relying on unofficial routes into Google's and Microsoft's systems.

**Tempting, but no:** a community home automation add-on for Family Link already reads usage, locks devices and could support a truly shared balance. It works by holding a parent's Google login session. Its makers warn that it may break Google's terms and could get the account suspended. That could be the parent account that controls everything else.

## 6. Dead ends

- One dashboard that truly controls every screen.
- Seeing the screen of an iPad, console or TV from our server.
- Family Link supervision on an iPhone or iPad [X1] **[search only]**.
- Our extension on an Android tablet's Chrome. **[judgement: Chrome there does not run desktop extensions]**
- Per-child limits on one Switch.
- Automatic per-child TV time.
- YouTube watch history through Google's interface.
- Friends' houses, school devices and old phones. No tool covers these; conversation does.

## 7. Questions for a parent

1. Which of these screens are in the house, and who uses each?
2. Does a child do homework on a tablet? If so, is it Android or iPad?
3. Is YouTube on any TV signed in as a parent? If so, that may be the biggest unwatched route.
4. Do you want console time to reduce laptop time at all, or just to know about it?

## 8. Not confirmed

- **Google support pages were blocked by a rate limit.** I stopped rather than work round it. Google TV limits and the iPhone and iPad supervision rule come from search results. Family Link facts come from the sibling report. Three YouTube Help pages were read from saved copies.
- Whether the UK will treat supervised YouTube profiles as Australia did, and whether YouTube Kids is exempt.
- How YouTube will treat a child's account on a family domain after May, since Google does not know it belongs to a child.
- Whether iPad allowances leave Google's homework apps alone in practice.
- Apple's current developer fee, and Samsung and Apple TV limits.
- Whether a Switch link through home automation is steady enough.

## 9. Sources

All opened 22 December 2026 unless marked.

- F: sibling report, `findings/family-link-baseline.md`, sections 2, 6 and 7
- A1 https://developers.google.com/android/management/permissible-usage?hl=en
- A2 https://knowledge.workspace.google.com/admin/devices/compare-mobile-management-features and https://docs.cloud.google.com/identity/docs/editions
- A3 https://developer.android.com/reference/android/app/admin/DevicePolicyManager
- A4 https://developer.android.com/work/dpc/dedicated-devices/cookbook
- A5 https://source.android.com/docs/devices/admin/testing-setup
- A6 https://timelimit.io/en
- A7 https://f-droid.org/en/packages/io.timelimit.android.aosp.direct/
- A8 https://developer.android.com/developer-verification
- A9 https://developer.android.com/developer-verification/guides/faq
- I1 https://www.apple.com/uk/newsroom/2026/09/apples-new-child-safety-features-now-available/
- I2 https://support.apple.com/en-gb/guide/child-safety/k6zl0kw9zbgr/web
- I3 https://developer.apple.com/documentation/deviceactivity/deviceactivityreport
- I4 https://developer.apple.com/documentation/familycontrols/familyactivitydata
- I5 https://developer.apple.com/documentation/xcode/configuring-family-controls
- I6 https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement
- I7 https://support.apple.com/guide/business/axm402206497
- C1 https://www.nintendo.com/en-gb/Support/Parental-Controls/Parental-Controls-for-Nintendo-Switch-2-and-Nintendo-Switch-Overview-FAQ-1494768.html
- C2 https://support.microsoft.com/en-gb/family-safety/set-screen-time-limits-across-devices
- C3 https://www.playstation.com/en-gb/support/account/play-time-controls-playstation/
- C4 https://www.playstation.com/en-gb/support/account/ps-family-app/
- T1 https://support.google.com/googletv/answer/10070481?hl=en-GB (search results only)
- T2 https://www.aboutamazon.co.uk/news/devices/set-parental-controls-using-amazon-parent-dashboard
- T3 https://www.lg.com/uk/support/product-support/troubleshoot/help-library/cs-CT00008386-20154860110772/
- T4 https://www.samsung.com/au/support/tv-audio-video/using-parental-controls-on-your-samsung-tv (search results only)
- Y1 YouTube Help, "Understand your choices as a family": https://support.google.com/youtube/answer/10315420?hl=en (saved copy)
- Y2 YouTube Help, "Set up supervised kid accounts": https://support.google.com/youtube/answer/10314074 (saved copy)
- Y3 https://www.gov.uk/guidance/social-media-and-under-16s-what-schools-and-colleges-should-know
- Y4 https://www.scl.org/social-media-age-to-rise-to-16-from-may-2027/
- Y5 https://learning.nspcc.org.uk/news/2026/december/social-media-ban
- Y6 https://www.ofcom.org.uk/siteassets/resources/documents/consultations/category-3-4-weeks/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-age-for-accounts-to-16/guidance-on-self-assessment-notification-and-other-duties.pdf
- Y7 https://blog.google/intl/en-au/products/whats-changing-on-youtube-in-australia/
- Y8 https://www.pbs.org/newshour/world/uk-bans-children-younger-than-16-from-using-social-media-apps-including-tiktok-and-youtube
- Y9 https://captaincompliance.com/education/uk-under-16-social-media-ban-recommender-scope-child-services/
- Y10 https://developers.google.com/youtube/v3/revision_history?hl=en
- Y11 YouTube Help, "Parental controls & conversation topics for supervised kid accounts": https://support.google.com/youtube/answer/13877231?hl=en (saved copy)
- L1 https://support.apple.com/en-gb/105107
- L2 https://www.apple.com/uk/newsroom/2026/01/apple-introduces-new-airtag-with-expanded-range-and-improved-findability/
- L3 https://owntracks.org/booklet/
- X1 https://support.google.com/families/answer/7101025?hl=en-GB (search results only)
