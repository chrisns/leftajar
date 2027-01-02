# The documentation site

The guide to Leftajar, as plain HTML. Look at it: `npm ci && npm run check`, then open `dist/index.html`.

- **One page for each job**, in `pages/`, in the order of `nav.mjs`. The guide says how it is now. What changed, and when, is for the pull requests.
- **What the program says is not copied.** The words the child is told, the words for a gap and the list of help sites are read from the code: `@@notice`, `@@gaps`, `@@helpsites`.
- **`test/guide.test.mjs` holds the guide to the code and to its promises:** the policies, the words on the screens, and what must be said before what. `npm run check` runs it, builds, and looks for broken links and private addresses.
- **Two addresses are used from outside.** `privacy.html` is in the listing with Google, and `fix-quiet.html` is linked from the parents' page. Keep both.
- **Pictures** are listed in `shots.mjs` and put on a page with `@@shots name, name`. The build stops if one is missing or not used. Take the laptop's again with `node ../leftajar/extension/scripts/pictures.ts --keep <directory>`, the parents' page's with `node ../leftajar/home-assistant/scripts/pictures.ts --keep <directory>`, the demo's with `node ../leftajar/home-assistant/test/demo.ts --keep <directory>`, then `node images.mjs <directory>`. Only made-up children, and no password, code or home address.
- **The look** is the CNS design system, `@chrisns/design`, fixed to one commit in `package.json`. The fonts are served from here, so that Google is not told who reads this.

`.github/workflows/pages.yml` puts it on GitHub Pages when `main` changes. Every link is relative, so `dist/` can go on any web server, at any path.
