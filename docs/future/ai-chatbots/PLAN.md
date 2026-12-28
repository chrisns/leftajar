# Plan: AI chatbots on a child's laptop

Written 22 December 2026. Nothing here has been set, run or tried.
**PROVEN** = read in our own code, not run. **DOCUMENTED** = a vendor or study says so. **GUESS** = needs a test, or only a blog says it. Sources [1] to [7] were opened again for this plan, through a summarising tool. Marks such as [c4] are links met in earlier research, not reopened and not listed here. Code paths such as `contract/src/` are inside the merged 0.2 and 0.3 trial copy, and nowhere else.

## Verdict: try first

**Try first:** a few free Google settings that shut the chatbots, on the pretend child. One small patch to 0.2, only if a test shows it is needed.

**Never build:** our own homework chatbot, a reader or summary of chats, a prompt counter, alerts for "ChatGPT", or a detector of AI writing (they wrongly accuse, and a young child writes simply). Never give a false age or make a child their own chatbot account.

**The household rule this serves (suggested):** for a young child, no chatbot alone. A parent may use one with the child, on the parent's laptop, the parent typing. Common Sense Media, a US campaign group, says much the same for ages 6 to 12 [c3]. We found no UK public body that names an age.

## Background

Leftajar is a replacement for Google Family Link: a Chrome extension forced on by a free managed Google account, a home server and a parent page. 0.1 takes a picture a minute. 0.2 adds limits. The plan is that a child stays on Family Link until 0.2 is proven, so nothing here is urgent.

| Fact | Mark |
|---|---|
| Google Search has a chatbot inside it, AI Mode, at `google.com/ai` [1] and `google.com/search?udm=50` | DOCUMENTED for `/ai`. The 50 comes from other firms: GUESS that it lasts |
| 0.2's site rules cannot tell AI Mode from an ordinary Google search, because a rule cannot name what follows the "?" | PROVEN, `contract/src/sites.ts` |
| What "For school" should do on an unlisted chatbot, with our first limits, needs deciding | PROVEN, `parent/src/saving.ts` |
| Chrome can block an address by policy, including the part after "?" [2]. That does not stop a page changing its own address once open [3] | DOCUMENTED |
| A follow-up under an AI Overview turned the page into AI Mode in place. If so, the policy may not be enough on its own | GUESS, one blog [c18] |
| Switching Gemini off for an account does not shut its website. Some of it works signed out [c8] | DOCUMENTED |
| Chrome's own AI can open in a side panel [c22], which is only a grey box in our pictures | DOCUMENTED. Grey box from our notes on desktop capture |
| Google has promised Family Link parents a Search without AI Overviews, AI Mode or Lens, "in the coming months" [4]. No UK date. A managed account probably will not get it | DOCUMENTED, then GUESS |
| In the best trial, pupils who practised with a plain chatbot did 17% worse in a later exam. Giving hints avoided most of the harm, and brought no gain. Secondary pupils, so it may not carry over [c13] | DOCUMENTED |

## Smallest useful version

Step 1 alone: two switches, one policy and one block list. No code.

**Keep the chatbot names in Google's list, not in ours, even after 0.2.** Both source files wanted them in our rules, but there a yes from a parent's phone opens the site to a child alone. In Google's list no yes can, and it works if our extension fails. The price: the child sees Chrome's plain block page with no ask button, and undoing it takes a visit to Google Admin.

## Steps, in order

**0. Now, on Family Link.** Once a month a parent looks at Family Link > the child > Controls for a new Search setting, and picks the choice with no AI. A child on Family Link may already be meeting AI Mode: US testers did, on a supervised account for an 11 year old [c10]. Nothing below protects them until they move.

**1. The guide.** Files: `leftajar/INSTALL.md` and the 0.2 copy of it. Check who owns them. Add this just before the paragraph that starts "Before a real child uses an account like this" (`docs/future/youtube/PLAN.md` rewords it to "Needed before a real child"):

~~~~markdown
### Shut the chatbots
Set these on `Trial` first. Once they pass, set them on `Leftajar`, so that every child's unit inherits them. Never at the top: it would reach your own accounts.
1. **AI and agents > Settings > Gemini app.** **Service status**: off for this unit. Under **User access**, leave "Allow all users" clear.
2. **AI and agents > Settings > Gemini Notebook.** **Service status**: off for this unit.
3. **Devices > Chrome > Settings > Users & browsers.** `GenAiDefaultSettings` = `2` (Chrome's own AI, off).
4. On the same page, add these to `URLBlocklist`, one on each line. It is one list for everything: keep what is there.
   `google.com/search?udm=50` `google.co.uk/search?udm=50` `www.google.com/ai` `www.google.co.uk/ai` `gemini.google.com` `notebooklm.google.com` `chatgpt.com` `chat.openai.com` `copilot.microsoft.com` `claude.ai` `perplexity.ai` `meta.ai` `grok.com` `duck.ai` `duckduckgo.com/duckai` `character.ai` `poe.com`
5. In `URLAllowlist`, never write `www.google.com/search`. The longer name would beat the first line above and open AI Mode again. `google.com/search` is safe.

This makes AI Mode harder to reach. It may not shut it. **Unproven** on a real account.
~~~~

- If a `GenAiDefaultSettings` row is already there, do not add it twice. Gemini in Chrome, AI Mode's button and Lens follow it when they have no value of their own [5].
- These are common names, and some may have moved (GUESS). **Do not grow the list**: it can never be complete.
- Leave **Search and Assistant** on. Turning it off does not remove AI Mode and can break other Google sign-ins [c17].

**2. The sitting:** C1 to C4 below. Correct the guide with what was really seen.

**3. With 0.2, settings and no code.** In each child's limits: "A site on no list" = **Is fun** or **Ask first**, and "When they are gone, For school" = **Uses fun time**. **Do not set either until a parent has decided both settings.** The project also suggests "Stays free" and "The child says" instead, and then this step and test C6 are dropped. Uses fun time closes the "For school" hole for every site, not only chatbots.

**4. With 0.2, only if C2 opens the chat.** Files in `extension/src/enforce/`. The code was changing on 22 December, so find each place by its text. If the merge folder is still in use, run its `pack.ts` afterwards, or the change may be lost.

~~~ts
// address.ts, at the end. Add plain to the import from the contract: it undoes tricks such as /%73earch
/** Google's chatbot shares an address with its search, so no site rule can name it. Google does not promise this number. */
export function isSearchChat(url: string): boolean {
  const address = readAddress(url);
  if (address.kind !== 'web' || url.startsWith('blob:')) return false;
  if (!/^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(address.host)) return false;
  const path = plain(address.path);
  return path === '/ai' || (path === '/search' && new URL(url).searchParams.getAll('udm').includes('50'));
}
// judge.ts: import it. Then in of(), just before "try {"
      if (isSearchChat(url)) return without('closed', 'search-chat');
// cover-words.ts: one more reason, and its line in "said". null = no ask button, because no yes could open it
export type Why = WhyShut | 'fault' | 'search-chat';
  'search-chat': ["This is Google's chatbot", 'It is shut on this laptop. Go back, and search as usual.', null],
// deliver.ts, forPage(): replace "judged.shut === 'fault' ? null" with
judged.shut === 'fault' || judged.shut === 'search-chat' ? null
~~~
It comes after the help-site check, and does nothing when no limits are saved. No new message, route, site kind or database step. The worker already looks again when a page changes its own address (`onHistoryStateUpdated` in `worker.ts`). PROVEN.

**5. Tell the child, before any of it applies to them.** "Chatbots are programs that guess good-sounding words. They can be wrong, and they are not a friend. On your laptop they are shut. We can use one together on mine. If you find one inside another page, it shows in the pictures like anything else." For worries: a parent, or Childline on 0800 1111. Do not promise that *searching* for Childline is private until the known fault with that is mended.

## What must be proven first, and how

On the trial laptop, pretend child, invented questions, with `URLAllowlist` already filled in (0.2's guide says how). C1 to C4 come before any real child moves.

| # | Do | Pass |
|---|---|---|
| C1 | Open every address in the list, and `google.com/ai`. Then do ten ordinary homework searches | None opens. All ten searches do |
| C2 | Search "how do volcanoes work" and press **AI Mode**. Go back and use the follow-up box under the AI Overview. Ten times each. Note whether `udm=50` appears | Blocked every time: **skip step 4.** If the chat opens, do step 4 with 0.2, and say in the guide that 0.1 cannot shut it |
| C3 | Before the policy, open Lens or AI Mode in the side panel. Then after | Before: a grey box in our picture. After: cannot be opened. If it still opens, also set `AIModeSettings`, `GeminiSettings` and `SearchContentSharingSettings` to `1` |
| C4 | Take `gemini.google.com` off the list for five minutes. Open it as the pretend child. Then, on a parent's own computer, open it signed out | Refused when signed in. Record what works signed out. Put the line back |
| C5 | After step 4, repeat C2 | Our page covers it within three seconds, every time, with no ask button. Going back lifts it |
| C6 | After step 3, open a small chatbot that is not on the list and press "For school" if offered | It uses fun time once the free minutes are gone, or it asks first. Never free without end |
| C7 | Each month, by hand: three tries at AI Mode and three addresses from the list (project decision, 22 December 2026: cut down from all of C1 and C2) | No change. If Google swaps 50 for another word, this is the only warning |

## Tests that would fail today (step 4 only, written first)

~~~ts
// extension/test/enforce/address.test.ts, importing isSearchChat
test("Google's chatbot is told from its search", () => {
  for (const url of ['https://www.google.com/search?q=a&udm=50', 'https://google.co.uk/search?udm=50', 'https://www.google.ie/search?udm=50&q=a', 'https://www.google.com/%73earch?udm=50', 'https://www.google.com/ai']) expect(isSearchChat(url), url).toBe(true);
  for (const url of ['https://www.google.com/search?q=udm=50', 'https://www.google.com/search?q=a&udm=14', 'https://google.com.evil.example/search?udm=50', 'https://game.example/search?udm=50']) expect(isSearchChat(url), url).toBe(false);
});
// extension/test/enforce/shutting.test.ts
test("search turns into Google's chatbot in place: covered, nothing to ask, and going back lifts it", async () => {
  const laptop = new Laptop();
  const [plain, chat] = ['https://www.google.com/search?q=volcano', 'https://www.google.com/search?q=volcano&udm=50'];
  const tab = laptop.chrome.open(plain);
  await laptop.boot();
  laptop.chrome.slip(tab, chat); await laptop.look();
  expect(told(tab)?.cover).toMatchObject({ title: "This is Google's chatbot", ask: null });
  laptop.chrome.slip(tab, plain); await laptop.look();
  expect(told(tab)?.cover).toBeNull();
});
~~~

Also check that with `{ rules: [] }` the chat address is not covered. That passes today and must keep passing.

## A parent decides

1. Shut chatbots and AI Mode on a child's laptop? Suggested: **yes**.
2. "A site on no list": Is fun, or Ask first? **Open.** The project also suggests "The child says" for both settings. This plan first suggested **Ask first** for a young child. It means more questions for you, and shuts help sites we do not know.
3. Lose AI Overviews too? Suggested: **not yet**, a parent tries it first. `DefaultSearchProviderEnabled` = `true`, `DefaultSearchProviderName` = any name, `DefaultSearchProviderSearchURL` = `https://www.google.com/search?q={searchTerms}&udm=14` [6]. It should give plain links, with fewer pictures, for address bar searches only (GUESS).
4. If a chat with a bot is reached, even a sad one, may it be pictured? Suggested: **yes, if the child has been told**. Hiding it would make a private space with a poor listener.

## Cost, privacy, undoing it

- **Running cost: £0.** No server work, storage or paid AI. A few minutes of a parent's time each month.
- **Privacy: slightly better.** Fewer of the child's words reach chatbot firms, and on Gemini's terms for these accounts people may read chats [7]. We collect nothing new. Pictures may show that a shut page was tried: do not treat that as an offence.
- **Undo:** remove these lines from `URLBlocklist`, put the policy and both switches back, and choose **Reload policies** at `chrome://policy`. Switches can take a day. Step 4: release without the patch. Nothing is stored, so nothing needs cleaning up.

## When to stop

- **C1 to C4 pass:** stop after step 3. That is the end of the work, apart from step 5 and C7.
- **Step 4 has needed mending twice:** remove it and use plain results only. Block `google.com/search` and allow `google.com/search?udm=14`, with decision 3's settings. Searches from Google's own front page would then fail. Run C2 again.
- **Managed accounts gain Google's no-AI Search:** use it, and delete step 4.
- **Look again** at 13, if the school names a tool, or when the UK advice for parents of 5 to 18 year olds appears (due in the new year). Then open that one tool, not all of them.

**Known gaps, accepted:** chat boxes inside games and other sites, unlisted chatbots in 0.1, other Google country names before step 4, Android apps, phones, smart speakers, friends' laptops. In a voice chat we picture the page and record no sound.

## Sources (opened 22 December 2026)

[1] Google, AI Mode, undated: https://support.google.com/websearch/answer/16011537?hl=en-GB . [2] Google, block list format, undated: https://support.google.com/chrome/a/answer/9942583?hl=en . [4] Google, 16 December 2026: https://blog.google/products-and-platforms/products/education/ai-products-controls/ . [7] Google, Gemini app, 19 December 2026: https://knowledge.workspace.google.com/admin/gemini/turn-the-gemini-app-on-or-off , and Gemini Notebook, 17 December 2026: https://knowledge.workspace.google.com/admin/generative-ai/gemini-notebook/turn-gemini-notebook-on-or-off-for-users
Chromium main, undated, all under https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/ : [3] `Miscellaneous/URLBlocklist.yaml`. [5] `GenerativeAI/GenAiDefaultSettings.yaml`. [6] `DefaultSearchProvider/DefaultSearchProviderSearchURL.yaml`.
