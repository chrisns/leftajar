---
nav: Work on the code
title: Work on the *code*
lede: For whoever changes Leftajar next.
steps: no
---
@@from readme | Work on it
@@from readme | Not settled

## Change this site

The site is in `docs-site/`. The setup and repair steps are not copied into it: a page asks for a section of `INSTALL.md` by its heading, so mend the words there. The build stops if a heading or a picture has gone.

```sh
cd docs-site
npm ci
npm run check       # builds dist/, then looks for broken links and private addresses
```

`dist/` is plain files. Any web server can hold it, and it opens from a folder too.
