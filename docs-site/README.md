# The documentation site

Plain HTML, built from the pages here and from the guides already in the repository. Look at it: `npm ci && npm run check`, then open `dist/index.html`.

- **Setup and repair steps are not copied.** A page in `pages/` asks for a section of `INSTALL.md`, `FIRST-CHROMEBOOK.md` or a README by its heading. Mend the words there, and build again.
- **The build stops** if a heading, a picture or the line a picture sits under has gone. `npm run check` then looks for broken links and for private addresses.
- **Pictures** are listed in `shots.mjs`. One nobody has taken yet has `needed` in place of `file`, and shows as an empty frame. Never draw a stand-in. No real child's name, no password, no parent's code.
- **No home details.** The guides hold none, and no page may add one.
- **The look** is the CNS design system, `@chrisns/design`, fixed to one commit in `package.json`. The fonts are served from here, so that Google is not told who reads this.
- **Lines a page may use** (`@@from`, `@@under`, `@@shots` and others) are explained in `build.mjs`.

`.github/workflows/pages.yml` puts it on GitHub Pages when `main` changes. Every link is relative, so `dist/` can go on any web server, at any path.
