// Builds the documentation site into dist/: node build.mjs [--draft]
// The guide is the pages in pages/. What the child is told, the words for a gap and the help sites come from the program itself, so they
// cannot fall behind it. The build stops if a picture is missing or nothing uses it. --draft only says so, while pictures are being taken.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import MarkdownIt from 'markdown-it';
import { shots, version } from './shots.mjs';
import { groups } from './nav.mjs';

const here = import.meta.dirname;
const repo = join(here, '..');
const dist = join(here, 'dist');
const draft = process.argv.includes('--draft');
const require = createRequire(import.meta.url);
const fail = (message) => { throw new Error(message); };
const read = (path) => readFileSync(join(repo, path), 'utf8').replaceAll('\r\n', '\n');
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = (s) => s.toLowerCase().replace(/[`*"'“”‘’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The lines the child is read and the words for a gap, taken from the program itself. Messages are off for every child, so their line is the one for off. Childline is named unless a home says otherwise. */
const words = read('leftajar/parent/src/words.ts');
const literal = (s) => s.slice(1, -1).replaceAll("\\'", "'");
function notice() {
  const body = /export const notice[^[]*\[\] => \[\n([\s\S]*?)\n\];/.exec(words)?.[1] ?? fail('Cannot find the notice in words.ts');
  const lines = body.split('\n').map((l) => l.trim().replace(/,$/, '')).map((l) => l.replace(/^`([^`]*)\$\{namesChildline \? '([^']*)' : '[^']*'\}([^`]*)`$/, "'$1$2$3'")).map((l) => (l.startsWith("'") ? literal(l) : /^messages \? /.test(l) ? literal(l.slice(l.lastIndexOf(" : '") + 3)) : /days?'\)\}\.`/.test(l) ? 'The pictures are kept for 7 days.' : fail('A line of the notice this build cannot read: ' + l)));
  return lines.map((l) => '- ' + l).join('\n');
}
function gaps() {
  const found = [...words.matchAll(/case '[\w-]+': return \{ short: ('(?:[^'\\]|\\.)*'), long: ('(?:[^'\\]|\\.)*') \}/g)];
  if (found.length !== 6) fail('Expected six kinds of gap in words.ts, found ' + found.length);
  return '| It says | It means |\n|---|---|\n' + found.map((m) => `| **${literal(m[1])}** | ${literal(m[2])} |`).join('\n');
}
function helpSites() {
  const body = /export const helpSites = \[([\s\S]*?)\] as const/.exec(read('leftajar/contract/src/help-sites.ts'))?.[1] ?? fail('Cannot find helpSites');
  return [...body.split('// Not help sites')[0].matchAll(/^\s*('.*)$/gm)].flatMap((l) => [...l[1].split('//')[0].matchAll(/'([^']+)'/g)]).map((m) => '`' + m[1] + '`').join(', ') + '.';
}

const md = new MarkdownIt({ html: true, typographer: false });
const inline = (s) => md.renderInline(s);
const used = new Set();
const missing = new Set();
function figure(name) {
  const s = shots[name];
  if (!s || !existsSync(join(here, 'images', s.file))) {
    if (!draft) fail('No such picture: ' + name);
    missing.add(name);
    return '';
  }
  used.add(name);
  const { width, height } = webpSize(join(here, 'images', s.file));
  return `<figure class="shot${s.phone ? ' shot-phone' : ''}"><a class="shot-frame" href="images/${s.file}"><img src="images/${s.file}" width="${width}" height="${height}" loading="lazy" alt="${escape(s.alt)}"></a><figcaption>${inline(s.caption)} <span class="shot-at">${escape(s.at)}.</span></figcaption></figure>`;
}
function webpSize(path) {
  const b = readFileSync(path);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return { width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1 }; }
  if (kind === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  return fail('Not a webp this build can read: ' + path);
}

/** Lines a page may use: "@@shots name, name" for pictures side by side, and @@notice, @@gaps and @@helpsites, taken from the program. */
const lines = {
  shots: (names) => { const all = names.split(',').map((n) => figure(n.trim())); return all.length === 1 ? all[0] : `<div class="shot-row">${all.join('')}</div>`; },
  notice, gaps, helpsites: helpSites,
};
const expand = (source, page) => source.replace(/^@@(\w+) *(.*)$/gm, (line, what, rest) => (lines[what] ?? fail(`Unknown line in ${page.file}: ${line}`))(rest));

const pages = groups.flatMap((g) => g.pages.map((p) => ({ ...p, group: g.name, file: p.id + '.html' })));
for (const page of pages) {
  const raw = readFileSync(join(here, 'pages', page.id + '.md'), 'utf8');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw) ?? fail('No front matter: ' + page.id);
  Object.assign(page, Object.fromEntries(m[1].split('\n').map((l) => { const at = l.indexOf(':'); return [l.slice(0, at), l.slice(at + 1).trim()]; })));
  page.source = expand(m[2], page);
}

for (const page of pages) {
  const taken = new Set();
  let fenced = false;
  page.heads = [];
  for (const l of page.source.split('\n')) {
    if (/^\s*```/.test(l)) fenced = !fenced;
    const h = fenced ? null : /^(#{2,4}) (.*)$/.exec(l);
    if (!h) continue;
    let id = slug(h[2]); while (taken.has(id)) id += '-2'; taken.add(id);
    page.heads.push({ level: h[1].length, name: h[2], id });
  }
}

md.renderer.rules.table_open = () => '<div class="table-wrap" tabindex="0"><table>';
md.renderer.rules.table_close = () => '</table></div>';
md.renderer.rules.fence = (tokens, i) => `<div class="code-wrap"><pre><code>${escape(tokens[i].content)}</code></pre><button class="code-copy" type="button">Copy</button></div>`;

const head = (page) => `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.id === 'index' ? 'Leftajar documentation' : page.nav + ' · Leftajar documentation')}</title>
<meta name="claude:search" content="Documentation site for Leftajar, a Chromebook extension and home server that pictures a child's screen once a minute, openly. Setup steps with screenshots, daily use, fault finding and reference.">
<meta name="description" content="${escape(page.lede.replace(/[*_\`]/g, ''))}">
<meta name="theme-color" content="#F4EFE7">
<link rel="icon" href="assets/mark.svg">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/tokens.css">
<link rel="stylesheet" href="assets/talks.css">
<link rel="stylesheet" href="assets/docs.css">
</head>`;
const guilloche = `<svg class="masthead-guilloche" aria-hidden="true" viewBox="0 0 1600 120" preserveAspectRatio="xMidYMid slice"><defs><pattern id="weave" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M 0 24 Q 12 0 24 24 T 48 24" fill="none" stroke="currentColor" stroke-width="0.5"/><path d="M 0 24 Q 12 48 24 24 T 48 24" fill="none" stroke="currentColor" stroke-width="0.5"/></pattern></defs><g class="guilloche-drift"><rect x="-200" y="0" width="2000" height="120" fill="url(#weave)"/></g></svg>`;
const masthead = `<header class="masthead">${guilloche}
<div class="rule top"></div>
<div class="masthead-row"><a class="brand" href="index.html"><span class="brand-cns">left</span><span class="brand-dot"></span><span class="brand-me">ajar</span><span class="brand-blog">/ docs</span></a><span class="masthead-meta"><em>For version ${version}</em></span></div>
<div class="rule"></div>
<nav class="masthead-nav" aria-label="Main"><div class="nav-left"><a href="setup-plan.html">Set up</a><a href="use-parent-page.html">Use it</a><a href="fix-quiet.html">Put it right</a><a href="how-it-works.html">How it works</a></div><div class="search"><label class="sr" for="q">Search the documentation</label><input class="field" id="q" type="search" placeholder="Search" autocomplete="off"><div id="results" class="results" hidden></div></div></nav>
<div class="rule"></div></header>`;
const nav = (page) => groups.map((g, i) => `<p class="side-h"><span class="numeral">§${String(i + 1).padStart(2, '0')}</span> ${escape(g.name)}</p><ul>${g.pages.map((p) => { const full = pages.find((x) => x.id === p.id); return `<li><a href="${full.file}"${p.id === page.id ? ' aria-current="page"' : ''}>${escape(full.nav)}</a></li>`; }).join('')}</ul>`).join('');
const colophon = `<footer class="colophon"><div class="orn" aria-hidden="true">❦</div><p class="cl-foot">No real family is shown on any page. Set in the CNS design system.</p></footer>`;

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'assets'), { recursive: true });
const search = [];
pages.forEach((page, i) => {
  let n = 0;
  const env = {};
  const tokens = md.parse(page.source, env);
  tokens.forEach((t) => { if (t.type === 'heading_open' && t.level === 0) { const h = page.heads[n]; n += 1; t.attrSet('id', h.id); } });
  if (n !== page.heads.length) fail(`${page.file}: ${page.heads.length} headings expected, ${n} drawn`);
  const body = md.renderer.render(tokens, md.options, env).replaceAll('<strong>Unproven</strong>', '<a class="unproven" href="status.html#unproven">Unproven</a>');
  const group = groups.findIndex((g) => g.name === page.group) + 1;
  const toc = page.heads.filter((h) => h.level === 2 || (h.level === 3 && page.heads.filter((x) => x.level === 2).length < 2));
  const before = pages[i - 1]; const next = pages[i + 1];
  const plain = (s) => s.replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  body.split(/(?=<h[23] id=)/).forEach((part) => { const h = /^<h[23] id="([^"]+)"[^>]*>([\s\S]*?)<\/h[23]>/.exec(part); search.push({ u: page.file + (h ? '#' + h[1] : ''), p: page.nav, h: h ? plain(h[2]) : '', t: plain(h ? part.slice(h[0].length) : part) }); });
  writeFileSync(join(dist, page.file), `${head(page)}
<body>
<a class="skip" href="#main">Skip to the page</a>
<div class="page">
${masthead}
<div class="docs">
<details class="side-small"><summary>All pages</summary><nav class="side" aria-label="All pages">${nav(page)}</nav></details>
<nav class="side side-wide" aria-label="All pages">${nav(page)}</nav>
<main id="main"${page.id === 'index' ? ' class="front"' : ''}>
<header class="doc-head"><p class="eyebrow">§${String(group).padStart(2, '0')} ${escape(page.group)}</p><h1 class="doc-title">${inline(page.title)}</h1><p class="doc-lede">${inline(page.lede)}</p></header>
<div class="doc-cols"><article class="prose">
${body}
</article>${toc.length > 1 ? `<aside class="toc"><p class="cl-h">On this page</p><ul>${toc.map((h) => `<li><a href="#${h.id}">${inline(h.name)}</a></li>`).join('')}</ul></aside>` : ''}</div>
<nav class="turn" aria-label="Next and previous">${before ? `<a href="${before.file}"><span class="cl-h">Before</span>${escape(before.nav)}</a>` : '<span></span>'}${next ? `<a href="${next.file}"><span class="cl-h">Next</span>${escape(next.nav)}</a>` : ''}</nav>
</main></div>
${colophon}
</div>
<script src="assets/search-index.js" defer></script>
<script src="assets/docs.js" defer></script>
</body></html>
`);
});
for (const name of Object.keys(shots)) if (!used.has(name) && !draft) fail('Nothing uses the picture ' + name);

// The design system as it is, but with its fonts beside it: a page about a child's laptop should not tell Google who is reading it.
const design = dirname(require.resolve('@chrisns/design/package.json'));
const tokensCss = readFileSync(join(design, 'tokens.css'), 'utf8');
if (!/@import url\("https:\/\/fonts\.googleapis\.com[^"]*"\);/.test(tokensCss)) fail('tokens.css no longer asks Google for its fonts the way this build expects');
writeFileSync(join(dist, 'assets/tokens.css'), tokensCss.replace(/@import url\("https:\/\/fonts\.googleapis\.com[^"]*"\);/, ''));
cpSync(join(design, 'ui_kits/talks/talks.css'), join(dist, 'assets/talks.css'));
const fonts = [['Fraunces', 'fraunces', 'full'], ['Hanken Grotesk', 'hanken-grotesk', 'wght'], ['JetBrains Mono', 'jetbrains-mono', 'wght']];
writeFileSync(join(dist, 'assets/fonts.css'), fonts.flatMap(([family, name, axis]) => ['normal', 'italic'].map((style) => {
  const file = `${name}-latin-${axis}-${style}.woff2`;
  cpSync(join(dirname(require.resolve(`@fontsource-variable/${name}/package.json`)), 'files', file), join(dist, 'assets', file));
  return `@font-face{font-family:"${family}";font-style:${style};font-weight:100 900;font-display:swap;src:url("${file}") format("woff2")}`;
})).join('\n') + '\n');
// Their licences go with them.
for (const [, name] of fonts) cpSync(join(dirname(require.resolve(`@fontsource-variable/${name}/package.json`)), 'LICENSE'), join(dist, 'assets', `${name}-LICENSE.txt`));
cpSync(join(design, 'LICENSE'), join(dist, 'assets/design-LICENSE.txt'));
for (const file of readdirSync(join(here, 'assets'))) cpSync(join(here, 'assets', file), join(dist, 'assets', file));
cpSync(join(here, 'images'), join(dist, 'images'), { recursive: true });
writeFileSync(join(dist, 'assets/search-index.js'), 'window.searchIndex=' + JSON.stringify(search).replaceAll('<', '\\u003c') + ';\n');
for (const name of missing) console.log('No picture yet: ' + name);
console.log(`${pages.length} pages, ${used.size} pictures`);
