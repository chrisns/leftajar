# Plan: stop Google closing a child's account over age

Written 22 December 2026 from a research note, a challenge to it and an attack review. Where they disagree, this plan wins. No account was opened, and nothing was changed or run.

**PROVEN** = seen working by us: nothing here is. **DOCUMENTED** = a vendor page or draft law says so. **GUESS** = needs a test. Pages [1] to [5] were opened again for this plan and all show 17 December 2026. The rest come from the research note and the challenge, read the same day. Not legal advice.

## Verdict: try first

It is free, needs no product code, and is a page of settings plus one sentence for the child. Try it on the pretend child. **No real child moves to a managed account until the gate below is passed.** Anything bigger is a never:

- **Never** enter a false or adult birthday, even to rescue an account.
- **Never** test the suspension by typing a child's birthday.
- **Never** build an age or birthday feature, an alarm, or a watcher for Google's prompts.
- **Never** buy Workspace for this. The age rule applies there too. Workspace for Education is closed to families.

## Background

Leftajar is a replacement for Family Link. A Chrome extension is forced on by a free managed Google account (Cloud Identity Free). This plan is about a child under 13. Any older Family Link account is always kept.

| Fact | Mark |
|---|---|
| If a managed user signs up for an extra Google service, such as Google Pay, and gives a birthday under the minimum age (13 in the UK), Google suspends the account and deletes it after 30 days [1] | DOCUMENTED |
| The two ways back assume the date was wrong. For a child who really is under 13 there is no honest one, outside schools [1] | DOCUMENTED |
| Google tells administrators to turn on extra services only for people who meet the minimum age [2] | DOCUMENTED |
| With YouTube off, a non-school user can probably still watch, as if signed out. **Off protects the account. It does not block the site** | DOCUMENTED, but two Google pages disagree |
| With Search and Assistant off, people can be signed out or see errors in other Google apps [3] | DOCUMENTED |
| An administrator can move a suspended child's Drive files to a parent before deletion | DOCUMENTED for an ordinary suspension. GUESS for this one, and for the free edition |
| Google may also act on an age it works out, not only one typed | GUESS |

## Smallest useful version

1. One new block in `INSTALL.md`: birthday editing off, extra services off, three left on.
2. A rescue page in the same guide.
3. One sentence for the child, wider than the birthday rule we have now.
4. A weekly homework copy during the trial, then one each half term.

## Steps, in order

**1. Edit the guide.** Files: `leftajar/INSTALL.md` and the one in the 0.2 trial copy. Set shared settings once first, on the `Leftajar` unit. Put this block just before `## Backing out`, or the nearest heading, so Leftajar is known to work before anything is switched off:

~~~markdown
## Keep Google from closing the account over age

Google can suspend a managed account, and delete it 30 days later, if the person using it gives a date of birth under 13. Do this once Leftajar works for the pretend child, and before a real child has an account. Set it on the `Leftajar` unit, so that `Trial`, `Child 1` and `Child 2` inherit it. Never set it at the top: it would reach your own accounts.

1. **Directory > Users > More options** (top right) **> Allow users to edit profile**. Choose `Leftajar`. Clear **Birthday**. Save.
2. **Apps > Additional Google services**. For each of these choose `Leftajar`, then **Off**, then **Override** if it is offered: Google Pay, YouTube, Google Play, Blogger, Brand Accounts, Google Groups, Google Photos, Google Maps, Timeline, Google Analytics, Google Ads, Google AdSense, AI Studio, Early Access apps.
3. On the same page press **Change** in the message at the top, choose `Leftajar`, and turn off the services with no switch of their own. This can take 48 hours. Then check homework and Leftajar.
4. If all is well, turn off the rest of the list, **except Search and Assistant, Chrome Web Store and Google Chrome Sync**. Check again a day later. If something broke, turn half back on until you find it.
5. Look at `Child 1` and `Child 2`: each switch should say **Inherited** and Off. Keep a child out of any Google group that turns a service on, because a group beats a unit.

This does **not** block the sites. YouTube and AI search may still open.

Tell the child: "If Google asks how old you are, or for a birthday, a photo of your face or an ID, stop and get one of us. You have done nothing wrong." If it asks, close the page. Never enter a false date.

**Unproven** on a real account.
~~~

**2. Add the rescue.** Put the rescue text, both parts, into the same two guides: the section after "Backing out", and the four notes in "Before you start". The deadline is 30 days from suspension. Move the files the same day.

**3. Widen the child's sentence** in the list of what to tell the child, to match the block. Do not put it in the extension: it is about Google, not about what we watch.

**4. Add tests G1 to G6 below** to the test plan. RF1, RF2 and RF4 are there already.

**5. A parent applies the block** and does the tests, on the pretend child only. Then correct the guide with the real menu names and results.

**6. The parents answer the questions below.** Then a child moves, one at a time, once 0.2 is proven. Set up the unit first and move the account second. A unit without our row removes Leftajar.

**Interfaces:** none. No server route, message, database change or policy of ours. The only related code is a separate patch (keep the last good server address). It has its own test and should not wait for this plan.

## Tests

**Fails today, runs anywhere.** Run it from the project folder, then on the 0.2 trial copy's guide. Each file prints 0 now and should print 3:

```sh
for f in leftajar/INSTALL.md; do
  grep -cE '^## (Keep Google from closing|If Google shuts an account)|a photo of your face' "$f"
done
```

**By a parent, on the pretend child.** If any page asks for an age, close it and submit nothing. Wait 48 hours after step 3 of the block.

| | Do | Pass |
|---|---|---|
| **G1** | Google Account > Personal info > Birthday | It cannot be edited. If it can, add that page's address to `URLBlocklist` on `Trial` and check that sign-in still works |
| **G2** | `chrome://policy`, **Reload policies**, restart. Take a picture and one update. Then sign in on a laptop this account has never used | Leftajar runs, updates, and installs from nothing |
| **G3** | Docs, Drive, the app launcher, Translate, and any school account. Sign out and in | No error and no surprise sign-out |
| **G4** | Open YouTube, search, play a video | No age question. Write down "plays signed out" or "refused", and correct the YouTube notes |
| **G5** | Open Maps, Photos, Play, Gemini and Google Search once each | None asks for an age. Write down "blocked" or "opens" |
| **G6** | The first sign-in on a fresh laptop, every screen written down | No age question |
| **RF1, RF2** | Suspend by hand, then move the files to a parent | The files open. Note the real menu names |
| **RF4** | A parent who did not set it up follows the rescue page alone | Back on the old account within ten minutes |

**Gate for a real child:** G1 to G6, RF2 and RF4 passed, the parents have answered, and one homework copy exists. RF2 shows that the menu works. It cannot show that it works after Google's own suspension.

## What needs a parent

1. **"Google might close the new account because of the child's age. We would have about 30 days to move the homework. Do you accept that?"** If the answer is no, the child stays on Family Link until 13. That is a fair answer.
2. **Asking Google.** Only a parent may send questions to Google, through paid Workspace support where a parent has it: the free edition has only a public forum, and nothing about a child goes there. Expect no clear answer. A helpdesk yes is not a promise.
3. **Leaving three extra services on.** Google's advice [2] would have them off. We keep them because turning them off may break sign-in, and I found no page saying they ask for a birthday (GUESS). The recommended answer is to leave them on.
4. **YouTube.** Any playlists and subscriptions stay on the old account. Until 0.2 blocks sites, the new one can probably still open YouTube.
5. **Android apps.** If the child uses some, this is a real loss. Leave them on the old account. If that is not enough, use `docs/future/android-apps-on-chromeos/PLAN.md`, which may need **Managed Google Play** turned back on. Test it on `Trial` first.

## Cost, privacy and undoing it

- **Running cost: £0.** No server load, storage or model. The work is one evening of settings, waits of up to 48 hours, and a homework copy.
- **Privacy: slightly better.** Google keeps less about the child, and we collect nothing new. The rescue moves **all** the child's Drive files to a parent, private ones too. Tell the child before the trial, and open only what is needed.
- **No alarm.** A suspended child shows only as a quiet laptop. Help sites are untouched.
- **Undo:** on `Leftajar`, choose **Inherit**, or turn the service back on. Allow 48 hours. Turning a service off deletes no data [4]. Tick **Birthday** again only for someone aged 13 or over.
- **Undo the whole move:** sign the child in to the old account and put Family Link's limits back. No wipe.

## When to stop

- **Google says no** to children under 13: put no real child on a managed account. Leftajar as designed does not fit. Tell the parents plainly.
- **An age question appears in ordinary homework** with the guard on: turn that service off. If it comes back, stop the trial.
- **A real child's account is suspended for age:** rescue the files and return to Family Link. Do not make a second account to get round it.
- **G2 or G3 fails** with only step 2 of the block done: turn those services back on and rethink.
- **The free edition loses user policies, or costs money:** see `docs/future/chrome-platform-risk/`.

## Dates to look again

| When | Why |
|---|---|
| **Late April 2027** | Draft rules stop under-16s having accounts on some social services from **26 May 2027**. Parliament has not approved them. Ofcom **proposes** that a typed birthday or a parent's consent is not enough proof, so a face or ID check is likelier (GUESS). Its consultation closes on 27 January. Repeat G4 and G5, and check nothing precious is kept in YouTube |
| **When a child is 12** | Reread [1], Google's ages by country [6] and its page on turning 13 [7]. At 13 this risk should end (GUESS), unless the UK raises the age. Some Family Link controls on Chromebooks may stop for some children over 13 [8], so the way back may be weaker |
| **Google adds a service** | It may arrive switched on. The setting for new services covers the whole organisation, parents too, so leave it and look at the list each half term |

## Sources

1. Suspended users: https://knowledge.workspace.google.com/admin/users/restore-a-suspended-user?hl=en
2. Extra services, list and switch: https://knowledge.workspace.google.com/admin/users/advanced/turn-on-or-off-additional-google-services?hl=en
3. Search and Assistant: https://knowledge.workspace.google.com/admin/users/access/turn-search-and-assistant-on-or-off-for-users?hl=en
4. Services with no switch, and groups: https://knowledge.workspace.google.com/admin/users/advanced/manage-access-to-services-that-arent-controlled-individually?hl=en
5. Birthday editing: https://knowledge.workspace.google.com/admin/users/allow-directory-users-to-change-their-profile-and-photo?hl=en
6. Ages by country: https://support.google.com/accounts/answer/1350409?hl=en-GB
7. Turning 13: https://support.google.com/families/answer/7106787?hl=en-GB
8. Chrome and a child's account: https://support.google.com/families/answer/7087030?hl=en-GB

