---
nav: 2. The extension
title: The *extension*
lede: Leftajar’s part on the laptop. You put your own private copy in the Chrome Web Store, and Google signs it and keeps it up to date.
---
**There is no public Leftajar to install.** An item in the store can be private to one Google Workspace. Mine is private to my family’s, so you cannot install it. You need your own.

**Unproven:** my own copy is still waiting for Google’s first review, so nobody has yet installed Leftajar from the store on a laptop. The laptop it has been tried on took it from a server at home, signed with a key of my own. [That way](https://github.com/chrisns/leftajar/blob/main/leftajar/release/OWN-KEY.md) needs no review, but you must look after the key.

## Put your copy in the store

1. Fetch the code, and make the package. You need Node 22.18 or later.
   ```sh
   git clone https://github.com/chrisns/leftajar
   cd leftajar/leftajar
   npm ci
   cd release
   npm run store-package -- 1.0.0 leftajar.zip
   ```
2. In the [developer dashboard](https://chrome.google.com/webstore/devconsole), sign in with an account in the Workspace that the children’s accounts will be in. Pay the fee if it asks.
3. Choose **New item** and give it the zip. [STORE.md](https://github.com/chrisns/leftajar/blob/main/leftajar/release/STORE.md) has words for every box on the form.
4. Under **Distribution**, choose **Private**, and “Everyone at” your organisation. **Not** public or unlisted.
5. Submit it for review.

**Keep the item ID.** It is 32 letters, and it is the extension’s ID in [the policies](setup-policies.html). You can do the other steps while Google decides.

## New versions

Send the store a package with a higher number. When Google approves it, laptops take it by themselves. [New versions](use-updates.html) says how to try one first.
