// Builds the documentation site into dist/: node build.mjs
// The setup and repair instructions are not copied here. A page asks for a section of INSTALL.md (or another file) by its heading,
// so there is one text to keep right. The build stops if a heading, a picture or the words beside a picture cannot be found.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import MarkdownIt from 'markdown-it';
import { shots } from './shots.mjs';
import { groups } from './nav.mjs';

const here = import.meta.dirname;
const repo = join(here, '..');
const dist = join(here, 'dist');
const require = createRequire(import.meta.url);
const fail = (message) => { throw new Error(message); };
const read = (path) => readFileSync(join(repo, path), 'utf8').replaceAll('\r\n', '\n');
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const version = JSON.parse(read('leftajar/extension/package.json')).version;
const slug = (s) => s.toLowerCase().replace(/[`*"'“”‘’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const sources = {
  install: 'leftajar/INSTALL.md', first: 'docs/FIRST-CHROMEBOOK.md', readme: 'leftajar/README.md',
  server: 'leftajar/server/README.md', ha: 'leftajar/home-assistant/README.md', extension: 'leftajar/extension/README.md',
  find: 'leftajar/find/README.md', vm: 'docs/TESTED-ON-CHROMEOS.md',
};

const text = Object.fromEntries(Object.entries(sources).map(([key, path]) => [key, read(path)]));

/** One section of a file, from its heading to the next of the same or a higher level. "intro" is what comes before the first ##. */
function section(source, heading) {
  const lines = (text[source] ?? fail('No such source: ' + source)).split('\n');
  if (heading === 'intro') return lines.slice(1, lines.findIndex((l) => l.startsWith('## '))).join('\n');
  let fenced = false;
  const heads = lines.map((l, at) => { if (/^\s*```/.test(l)) fenced = !fenced; const m = fenced ? null : /^(#{2,4}) (.*)$/.exec(l); return m && { at, level: m[1].length, name: m[2] }; }).filter(Boolean);
  const i = heads.findIndex((h) => h.name === heading);
  if (i < 0) fail(`${sources[source]} has no heading: ${heading}`);
  const next = heads.slice(i + 1).find((h) => h.level <= heads[i].level);
  return lines.slice(heads[i].at, next?.at).join('\n').trim();
}
/** What follows some words, up to the next heading. For a list or a table inside a section. */
function after(source, words) {
  const at = text[source].indexOf(words);
  if (at < 0) fail(`${sources[source]} no longer says: ${words}`);
  return text[source].slice(at + words.length).split(/\n#{1,4} /)[0].trim();
}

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
let plate = 0;
const used = new Map();
function figure(name, onPage) {
  const s = shots[name] ?? fail('No such picture: ' + name);
  used.set(name, [...(used.get(name) ?? []), onPage]);
  if (s.needed) return `<figure class="shot shot-needed"><div class="shot-empty"><span class="format-tag">Still to capture</span><p>${inline(s.needed)}</p></div><figcaption>${escape(s.where)}. Nobody has taken this picture yet.</figcaption></figure>`;
  plate += 1;
  const { width, height } = webpSize(join(here, 'images', s.file));
  return `<figure class="shot${s.phone ? ' shot-phone' : ''}"><a class="shot-frame" href="images/${s.file}"><img src="images/${s.file}" width="${width}" height="${height}" loading="lazy" alt="${escape(s.alt)}"></a><figcaption><span class="shot-no">Plate ${plate}</span> ${inline(s.caption)} <span class="shot-at">${escape(s.at)}.</span></figcaption></figure>`;
}
function webpSize(path) {
  const b = readFileSync(path);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  return fail('Not a webp this build can read: ' + path);
}
const row = (names, onPage) => (names.length === 1 ? figure(names[0], onPage) : `<div class="shot-row">${names.map((n) => figure(n, onPage)).join('')}</div>`);

/** Puts pictures under the line that holds some words: after the whole table if it is a row, inside the item if it is a list. */
function place(body, words, html) {
  const lines = body.split('\n');
  const at = lines.findIndex((l) => l.includes(words));
  if (at < 0) fail('No line to put a picture under: ' + words);
  let end = at;
  let indent = '';
  if (lines[at].startsWith('|')) while (lines[end + 1]?.startsWith('|')) end += 1;
  else indent = ' '.repeat(/^(\s*(?:[-*]|\d+\.)\s+)/.exec(lines[at])?.[1].length ?? /^\s*/.exec(lines[at])[0].length);
  lines.splice(end + 1, 0, '', indent + html, '');
  return lines.join('\n');
}

/**
 * Lines a page may use:
 *   @@from install | 7. Join the laptop      a section, by its heading ("intro" for the start of the file)
 *   @@after vm | some words                  what follows those words, up to the next heading
 *   @@under some words => name, name         pictures, under that line of the section just above
 *   @@shots name, name                       pictures, here
 *   @@notice   @@gaps   @@helpsites          taken from the program
 */
function expand(source, page) {
  const out = [];
  let last = null;
  for (const line of source.split('\n')) {
    const m = /^@@(\w+)\s*(.*)$/.exec(line);
    if (!m) { out.push(line); continue; }
    const [, what, rest] = m;
    const names = (s) => s.split(',').map((n) => n.trim());
    if (what === 'from' || what === 'after') {
      const [source2, wanted, ...options] = rest.split(' | ');
      let body = what === 'from' ? section(source2, wanted) : after(source2, wanted);
      if (options.includes('no heading')) body = body.split('\n').slice(1).join('\n').trim();
      // A page's own title is the h1, so a section that is the whole page starts one level down.
      out.push(body); last = out.length - 1;
    } else if (what === 'under') {
      const [words2, list] = rest.split(' => ');
      out[last] = place(out[last], words2, row(names(list), page.file));
    } else if (what === 'shots') out.push('', row(names(rest), page.file), '');
    else if (what === 'notice') out.push(notice());
    else if (what === 'gaps') out.push(gaps());
    else if (what === 'helpsites') out.push(helpSites());
    else if (what === 'needed') { page.wantsNeeded = true; out.push('<!--needed-->'); } else fail('Unknown line in ' + page.file + ': ' + line);
  }
  return out.join('\n');
}

const pages = groups.flatMap((g) => g.pages.map((p) => ({ ...p, group: g.name, file: p.id + '.html' })));
for (const page of pages) {
  const raw = readFileSync(join(here, 'pages', page.id + '.md'), 'utf8');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw) ?? fail('No front matter: ' + page.id);
  Object.assign(page, Object.fromEntries(m[1].split('\n').map((l) => { const at = l.indexOf(':'); return [l.slice(0, at), l.slice(at + 1).trim()]; })));
  page.source = expand(m[2], page);
}

// Where each heading went, so that "A laptop has gone quiet" in one page can link to it in another.
const homes = new Map();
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
    if (!homes.has(h[2])) homes.set(h[2], `${page.file}#${id}`);
  }
}
for (const [alias, to] of [['Before you start', 'setup-desk.html'], ['Proven, and not', 'status.html'], ...pages.filter((p) => p.alias).map((p) => [p.alias, p.file])]) homes.set(alias, homes.get(alias) ?? to);
for (const [name, to] of [...homes]) { const bare = name.replace(/^\d\. /, ''); if (!homes.has(bare)) homes.set(bare, to); }
const step = (n) => [...homes].find(([name]) => name.startsWith(n + '. '))?.[1];

function linkUp(html, page) {
  const parts = html.split(/(<pre[\s\S]*?<\/pre>|<a [\s\S]*?<\/a>|<h[1-4][\s\S]*?<\/h[1-4]>|<figure[\s\S]*?<\/figure>)/);
  return parts.map((part, i) => {
    if (i % 2) return part;
    let s = part.replace(/&quot;([^&<>]{4,90}?)&quot;/g, (whole, name) => {
      const plain = name.replace(/[,.]$/, '');
      const to = homes.get(plain) ?? [...homes].find(([h]) => h.toLowerCase() === plain.toLowerCase())?.[1];
      return to ? `<a href="${to}">${name}</a>` : whole;
    });
    if (page.steps !== 'no') s = s.replace(/(?<![\w-])([Ss]tep)s? ([1-9])(?![\d.])/g, (whole, _w, n) => { const to = step(n); return to && !to.startsWith(page.file) ? `<a href="${to}">${whole}</a>` : whole; });
    return s.replaceAll('<code>../docs/FIRST-CHROMEBOOK.md</code>', '<a href="setup-first-try.html">the first try</a>')
      .replaceAll('<code>home-assistant/README.md</code>', '<a href="setup-home-assistant.html">the Home Assistant page</a>')
      .replaceAll('<code>server/README.md</code>', '<a href="ref-server.html">the servers</a>')
      .replaceAll('<code>INSTALL.md</code>', '<a href="setup-plan.html">the setup guide</a>');
  }).join('');
}
/** A link to a file in the repository, which is not on this site, becomes its words. INSTALL.md is the guide itself. */
const repoLinks = (source) => source.replace(/\[([^\]]+)\]\((?!https?:|#|[\w-]+\.html)([^)]+)\)/g, (_, label, to) => (to.endsWith('INSTALL.md') ? `[the setup guide](setup-plan.html)` : label));

md.renderer.rules.table_open = () => '<div class="table-wrap" tabindex="0"><table>';
md.renderer.rules.table_close = () => '</table></div>';
md.renderer.rules.fence = (tokens, i) => `<div class="code-wrap"><pre><code>${escape(tokens[i].content)}</code></pre><button class="code-copy" type="button">Copy</button></div>`;

const needed = () => {
  const byPlace = Map.groupBy(Object.entries(shots).filter(([, s]) => s.needed), ([, s]) => s.where);
  return [...byPlace].map(([where, list]) => `<h2 id="${slug(where)}">${escape(where)}</h2><div class="table-wrap" tabindex="0"><table><thead><tr><th>Picture</th><th>Used on</th></tr></thead><tbody>${list.map(([name, s]) => `<tr><td>${inline(s.needed)}</td><td>${[...new Set(used.get(name) ?? fail('Nothing uses the picture ' + name))].map((f) => `<a href="${f}">${escape(pages.find((p) => p.file === f).nav)}</a>`).join(', ')}</td></tr>`).join('')}</tbody></table></div>`).join('');
};

const head = (page) => `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.nav === 'Start here' ? 'Leftajar documentation' : page.nav + ' · Leftajar documentation')}</title>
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
<div class="masthead-row"><a class="brand" href="index.html"><span class="brand-cns">left</span><span class="brand-dot"></span><span class="brand-me">ajar</span><span class="brand-blog">/ docs</span></a><span class="masthead-meta"><em>Version ${version}</em></span></div>
<div class="rule"></div>
<nav class="masthead-nav" aria-label="Main"><div class="nav-left"><a href="setup-plan.html">Set up</a><a href="use-parent-page.html">Use it</a><a href="fix-quiet.html">Put it right</a><a href="ref-how.html">Reference</a></div><div class="search"><label class="sr" for="q">Search the documentation</label><input class="field" id="q" type="search" placeholder="Search" autocomplete="off"><div id="results" class="results" hidden></div></div></nav>
<div class="rule"></div></header>`;
const nav = (page) => groups.map((g, i) => `<p class="side-h"><span class="numeral">§${String(i + 1).padStart(2, '0')}</span> ${escape(g.name)}</p><ul>${g.pages.map((p) => { const full = pages.find((x) => x.id === p.id); return `<li><a href="${full.file}"${p.id === page.id ? ' aria-current="page"' : ''}>${escape(full.nav)}</a></li>`; }).join('')}</ul>`).join('');
const colophon = `<footer class="colophon"><div class="orn" aria-hidden="true">❦</div><p class="cl-foot">Leftajar ${version}. No real family is shown on any page. Set in the CNS design system.</p></footer>`;

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'assets'), { recursive: true });
const search = [];
pages.forEach((page, i) => {
  let n = 0;
  const env = {};
  const tokens = md.parse(repoLinks(page.source), env);
  tokens.forEach((t) => { if (t.type === 'heading_open' && t.level === 0) { const h = page.heads[n]; n += 1; t.attrSet('id', h.id); } });
  if (n !== page.heads.length) fail(`${page.file}: ${page.heads.length} headings expected, ${n} drawn`);
  let body = linkUp(md.renderer.render(tokens, md.options, env), page);
  if (page.wantsNeeded) body = body.replace('<!--needed-->', () => needed());
  body = body.replaceAll('<strong>Unproven</strong>', '<a class="unproven" href="status.html">Unproven</a>');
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
for (const name of Object.keys(shots)) if (!used.has(name)) fail('Nothing uses the picture ' + name);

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
const missing = Object.values(shots).filter((s) => s.needed).length;
console.log(`${pages.length} pages, ${plate} plates from ${Object.keys(shots).length - missing} pictures, ${missing} pictures still to capture`);
