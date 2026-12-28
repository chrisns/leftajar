# Plan: a child's iPhone or iPad

Written 22 December 2026.

**DOCUMENTED** = I or a source file opened the maker's page and it says so. **VENDOR** = a seller's claim about its own product. **GUESS** = needs a test. **PROVEN** = run here, on this project's code. No Apple device or account was touched, so nothing about Apple's behaviour is PROVEN. Links were opened on 22 December 2026. Apple's guide pages carry no date unless one is given.

## Verdict: wait
Write no code. **First ask whether a child has, or will soon get, an iPad or iPhone. If the answer is no, stop reading and file this.**

If one is coming, use Apple's own free Screen Time, set up by hand as below. The part that matters is making help sites work **before** the child gets the device. Apple's defaults probably stop a child reaching Childline without a parent being told.

**Never:**
- **The LivingRoom app.** It records Safari without the red mark, never lets a browser be left out, and keeps pictures on its own servers for up to 14 days. VENDOR [1][2][3]. That breaks three of our rules.
- **Whole-screen recording of our own.** It gets a picture, not an address, so it cannot know Childline is showing. No safe answer was found. The LivingRoom maker also says recording stops at every screen lock [2].
- **Pulling pictures with developer tools** (pymobiledevice3). The same pairing can tap, type and read the clipboard on the child's device.
- **Supervision or remote management.** Do not say "because it wipes": two sellers claim they can avoid that. The reasons are that it needs an unexplained tool or a cable for ever, and we found no picture-taking command that would make it worthwhile.
- **TestFlight.** Its terms bar under-13s. **Enrolling as a business.** We are not one.

## Background
- Leftajar is a Chrome extension, a home server and a parent page. It pictures a child's Chromebook once a minute. Its extension cannot be forced into Chrome on an iPad. DOCUMENTED [4].
- So an iPad would have **no pictures**. Homework is best kept on the Chromebook.
- On an iPad, homework mostly happens in Google's own apps (GUESS). The document's history lives with Google whatever device was used. See `docs/future/google-docs-oversight/`.
- For a Child Account under 13, a new website needs a parent's yes by default, and the parent's message shows the site ([Apple, 27 October 2026][5]). DOCUMENTED.
- Apple exempts its own help pages and what they link to [6]. The UK under-13 page links to The Mix and CEOP Education. **Childline and the NSPCC are not on it** [7]. DOCUMENTED.

### New here: the help sites may also shut at bedtime
This is easy to miss. Allowing a site only answers the website question. When the day's allowance is used up, other apps are paused and only "Always Allowed" apps stay open. Apple names Phone, Messages, FaceTime and Maps as ready examples, not Safari [8]. DOCUMENTED. So Childline would probably be shut at night, or after a day's play, although its site is allowed. GUESS. **Put Safari on the Always Allowed list** and prove it with test 3. The cost is that every other approved site stays open too, so keep that list short.

## Smallest useful version: no code, about an hour of a parent's time
Do this in order, before the child holds the device. Write what you did in one private note, kept outside the repository: date, device, version, settings, test results. No names, account names or codes.

1. **Decide whether it is needed.** Say what the device is for. If the answer is homework, use the Chromebook.
2. **Update** the device and any Apple devices a parent will use with it to version 27. If an old phone cannot update, limits can still be set on the child's device by hand.
3. **Make a Child Account** in Family Sharing, with the child's true age. A parent does this. If a child has an Apple account, keep it and never delete it. Set a Screen Time passcode the child does not know.
4. **Allow the help sites.** Settings, Family, the child, Apps & Websites, Add [6]. The list is Leftajar's own. Print it with Node (PROVEN: 18 names today):
   ```sh
   cd leftajar && node -e "import('./contract/src/private.ts').then(m => console.log(m.helpSites.join('\n')))"
   ```
   Add `iwf.org.uk` (Report Remove), `nationaldahelpline.org.uk`, `safecall.org.uk` and the old CEOP address `thinkuknow.co.uk` if they are not printed. If `validate.perfdrive.com` is printed, or CEOP will not open, allow that too: it is CEOP's robot check. Why each is there: `docs/future/help-sites/`.
5. **Set Always Allowed** (Settings, Family, the child, Always Allowed): Safari, Phone if there is one, and the homework apps, such as Google Docs and Classroom. Not YouTube, not games. Homework then should not end when fun does. GUESS, test 5.
6. **Leave Chrome off.** Apple says its approval covers Safari and "other supported browser apps", without naming them [5]. Chrome may be a way round it.
7. **Set a small fixed allowance** and a bedtime under Time Allowances and Screen Time Schedule [9]. Apple and Leftajar do not know about each other, so a child with an iPad and a Chromebook gets **both** allowances. Take the iPad's share off the laptop's total, by agreement. Do not build a join.
8. **Run tests 1 to 6.** Do not hand it over until 1 to 4 pass.
9. **Tell the child** what is seen, using the words under "Privacy".
10. **Look again after a month.** Write down one question about the iPad that Apple does not answer. If no parent has one, close this topic. That is a good result.

## What must be proven first
Use the new device before handover, or a spare iPad, with a made-up child. The parent makes the account. Only open pages: never start a chat, fill in a form or ring a helpline. No Mac build is needed.

"Today" means Apple's under-13 defaults with nothing from the list above done. I expect 1 to 3 to fail then. Run each once **before** the settings and once after, or the pass proves nothing.

| # | Test | Pass | Today |
|---|---|---|---|
| 1 | Open every help address in Safari, with and without `www`. Then six of them from links in Mail or Notes | All open. No "ask" screen | Expect fail |
| 2 | During test 1, watch the parent's phone. Then tap every item on the child's activity screens, that day and the next | No message. No help site named anywhere | Expect fail: asking tells the parent |
| 3 | Use up a 5 minute allowance. Open Childline. Repeat after bedtime starts, and with the device paused by a parent | Opens all three times | Expect fail |
| 4 | Open a site that was never approved. Then an ordinary game after the allowance ends | Both stopped, so tests 1 and 3 did not simply turn everything off | Should pass |
| 5 | Fun used up. Open a document in Google Docs and type for 10 minutes. Sign in with a made-up account | Works, and the fun total does not grow | Unknown |
| 6 | On an iPhone, with bedtime on, a parent rings an ordinary number that is not in the contacts | Call connects | Unknown |

- **Test 1 fails for a site:** try the exact address Safari shows after it opens, then allow that. If Childline still will not open, change Filtering to "Limit Adult Websites" and tell each parent why. Help comes before site approval.
- **Test 2 shows names after the fact:** Apple's page does not say whether they appear [10]. If they do and it cannot be turned off, tell the child plainly before handover, and say which device is private (the Chromebook).
- **Test 3 fails only for "paused":** agree never to use the pause button except in an emergency. If it fails for bedtime, do not use Apple's schedule. Take the iPad out of the bedroom instead.
- **Test 6 fails, or it is an iPad with no phone:** agree which phone the child may always use, without saying why.
- **After each big Apple update** (usually September), repeat tests 1 to 4. A new help name in `private.ts` must also be added by hand. No script can do it.

## Only for a named need, later
Not before Leftajar 0.2 is proven on the laptops and the monthly look has been done. Pick one trial, never both. Keep it in `prototypes/` and send nothing to the server.

### Trial A: "how many minutes in which app?"
Look at Apple's own activity page on a parent's phone first. It probably answers this.

If not, the open question is whether the UK can have the data at all. Apple limits customer installs to the EU, and lets developers test anywhere with "an Apple-provided provisioning profile" [11]. That may not mean a normal paid build. **No one was found showing it working, so the 99 USD may buy nothing.** Tell the parent so before they pay.

1. Before paying, a parent asks Apple developer support in writing: "Does a paid member's own development build get `approvedWithDataAccess` on a UK device?" If the answer is no, or none comes in a month, stop.
2. Parent pays. Make `prototypes/ipad-minutes/` with one screen that asks for access and prints the status. Nothing else.
3. Pass: status is `approvedWithDataAccess` on a UK account, and three apps used for a timed 10, 20 and 30 minutes are each within 1 minute. Any other result: stop, and turn off renewal.
4. Even on a pass, stop and write a new plan. It would need Developer Mode on the child's device for ever, a yearly reinstall and dropping help sites on the device before anything is sent.

### Trial B: "what do they look at in Safari?"
The only picture route that knows the address, so the only one that could obey the help rule. It sees Safari only.

1. **No code first.** Turn on any harmless Safari extension, then turn on Apple's web limits. As the child, try to switch it off. Restart and try again. Pass: it stays on both times. Two makers say it does. VENDOR.
2. Make `prototypes/ipad-safari/`: a small Apple app holding a Safari extension with `manifest.json`, `look.ts` and `look.test.ts`. Reuse `mayPicture(url, frames)` from `leftajar/contract/src/private.ts`. Do not copy its list.
3. `look(tab): Promise<{ kind: 'picture', image: Blob } | { kind: 'not-pictured' }>`. Check the address and every frame, take the picture, check again, and bin it if anything changed. **If the frames cannot be listed, answer `not-pictured`.** Never say why. Show a mark on every page while it runs.
4. Tests that fail with no such code: `look` returns `not-pictured` for Childline, for Childline inside a frame, for a page that turns into Childline while the picture is taken, and for a tab whose frames throw an error. A normal page returns a picture.
5. On the spare iPad, open help pages 150 times: typed, from search and from another app. **One picture ends the idea.** None does not prove it safe: it still allows about 1 in 50. A parent must weigh that.

## What needs a parent decision
| Question | Suggested |
|---|---|
| Does a child have, or will one soon get, an iPad or iPhone? | If no, stop here |
| Does each parent accept that an iPad has no pictures? | Yes, and keep homework on the Chromebook |
| May Safari stay open at bedtime, for the approved sites only? | Yes. It is the price of help being there at night |
| How many minutes of the day's fun belong to the iPad? | A small fixed number, taken off the laptop's |
| If Apple does name help sites to parents? | Tell the child, and agree not to look or ask |
| Pay 99 USD for a trial that may show nothing? | No, unless the monthly look names a need |

## Running cost
- **Recommended route: £0**, no server load, no storage. About an hour once, and half an hour after a big Apple update.
- Trial A: 99 USD a year [12], local price shown at sign-up, plus a Mac and a yearly reinstall (GUESS on the year). Trial B: the same, or perhaps free with a reinstall every 7 days (GUESS).

## Privacy
- Leftajar learns nothing about the iPad. Do not add an "iPad" line to the parent page: a blank there would look like a fault.
- Apple shows parents daily average, most used apps, pickups and notifications [10], and each site the child asks for.
- Words for the child, to be corrected after test 2: "This iPad does not send us pictures. Apple shows us which apps you use, for how long, and any new site you ask for. Childline and the other help sites are already open, at night too, and you do not have to ask."
- **Do not say the last sentence until tests 1 to 3 have passed.**

## How to undo it
- Turn off the allowance, schedule and site approval under Settings, Family, the child. Nothing is wiped. Keep the account.
- Take help sites off the allowed list **last**, after site approval is off.
- Trials: delete the app, turn off Developer Mode, remove the computer pairing, turn off membership renewal, delete the prototype folder.

## When to stop
- No device: stop now. No named question after a month: stop for good.
- Tests 1 or 3 cannot be made to pass: do not hand it over with those limits on. Loosen the limits, never the help rule.
- Any trial fails once at its first gate, pictures one help page, or needs a server change to show its worth.
- Look again only if a device arrives, Apple opens the usage data to UK families, or an iPad becomes the main homework device.

[1]: https://livingroomapp.com/safari-extension
[2]: https://livingroomapp.com/faqs
[3]: https://livingroomapp.com/privacy
[4]: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
[5]: https://support.apple.com/en-gb/127512
[6]: https://support.apple.com/en-gb/guide/child-safety/block-or-allow-access-to-apps-and-websites-jymj24zqwaek/27/web/1.0
[7]: https://www.apple.com/uk/child-safety/rc-u13/
[8]: https://support.apple.com/en-gb/guide/child-safety/choose-apps-and-people-to-always-allow-j103x81xtz4g/27/web/1.0
[9]: https://support.apple.com/en-gb/guide/child-safety/set-screen-time-schedules-allowances-azgjjn208bw9/27/web/1.0
[10]: https://support.apple.com/en-gb/guide/child-safety/check-your-childs-screen-time-activity-iqq3w0eqiq1j/27/web/1.0
[11]: https://developer.apple.com/documentation/familycontrols/authorizationstatus/approvedwithdataaccess
[12]: https://developer.apple.com/programs/enroll/
