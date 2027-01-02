import { childlineSite, helpWords, usualHelpLine } from '@leftajar/contract';
import { decide } from '@leftajar/rules';
import { look } from '@leftajar/rules';
import { readSaved } from '../state.ts';
import type { FromOurs, Reply, View } from './messages.ts';
import { apply, compile } from './network.ts';
import { notOpen } from './network-name.ts';
import { judgeAt } from './judge.ts';
import { within } from './small.ts';
import { State } from './state.ts';
import { asYouTube, filmPage } from './address.ts';
import { viewOf } from './view.ts';
import { button, codeBox, statusLine, wordsOn } from './page/box.ts';

/**
 * Shown in place of a page that is not open, with that page's address after the "#". With no address it is "My time".
 * It works with our worker dead: then it judges for itself, from what is saved.
 */
const main = document.querySelector('main')!;
const wanted = asYouTube(/^#(https?:\/\/.+)$/s.exec(location.hash)?.[1] ?? '') || null;
let drawn = '';
let gone = false;

async function send(what: FromOurs['do']): Promise<unknown> {
  const reply = await within(chrome.runtime.sendMessage<FromOurs, Reply | undefined>({ kind: 'leftajar-ours', url: wanted, do: what }), 4000);
  if (!reply) throw new Error('Leftajar did not answer. Please tell a grown-up. It is not your fault.');
  if (!reply.ok) throw new Error(reply.message);
  return reply.value;
}
/** The worker's answer, or our own. alone: nobody but us is awake. mayGo: the page we stand in for is open. */
async function view(): Promise<{ view: View; alone: boolean; mayGo: boolean }> {
  try { const answer = await send({ what: 'view' }) as View; return { view: answer, alone: false, mayGo: wanted !== null && answer.cover === null }; } catch { /* below */ }
  const state = await State.load();
  const clock = state.data.clock;
  const now = clock ? (({ wall, offsetMs }) => wall + offsetMs)(look(clock, { wall: Date.now(), steady: 0, run: 'page' })) : Date.now();
  const found = viewOf(state, now, decide, wanted);
  // Homework may have been shut by a rule from last night that nobody was awake to take away.
  const judge = judgeAt(state, now, decide);
  // Fun that would be open stays shut: with nobody awake, nobody would count it.
  const mayGo = wanted !== null && !found.cover && judge.of(wanted).deadline === null;
  const wrong = mayGo ? await apply(compile(state.data, judge, now, chrome.runtime.getURL(notOpen))) : null;
  if (wrong !== null) found.trouble = wrong;
  return { view: found, alone: true, mayGo };
}

function p(text: string, name: 'p' | 'h1' | 'h2' | 'li' = 'p', className = ''): HTMLElement {
  const made = document.createElement(name);
  made.textContent = text;
  made.className = className;
  return made;
}

/** The home's help line, from the extension's own settings. If those cannot be read, nobody is named. */
async function help(): Promise<HTMLElement | null> {
  const line = await readSaved().then((saved) => saved.helpLine, () => null);
  if (line !== usualHelpLine) { const words = helpWords(line); return words === null ? null : p(words, 'p', 'help'); }
  const made = p('Childline is always open, and nothing here records it: 0800 1111 or ', 'p', 'help');
  made.append(Object.assign(document.createElement('a'), { href: childlineSite, textContent: 'childline.org.uk' }));
  return made;
}

async function show(): Promise<void> {
  if (gone) return;
  const { view: v, alone, mayGo } = await view();
  // Fetched first: from the look at what is being written to the drawing, nothing may wait, or a letter typed between them is lost.
  const talkTo = await help();
  if (gone) return;
  if (mayGo && triesLeft()) { gone = true; location.replace(wanted!); return; }
  const key = JSON.stringify([v, alone, mayGo]);
  // Do not wipe what the child is reading or writing.
  const box = document.activeElement instanceof HTMLInputElement ? document.activeElement : null;
  if (key === drawn || (box && box.value !== '')) return;
  drawn = key;

  const title = v.cover?.title ?? (!wanted ? 'My time' : mayGo ? 'This page should be open now' : 'This page cannot open just now');
  document.title = title;
  const status = statusLine();
  const wants = v.cover?.ask ?? (wanted ? null : 'time');
  const why = document.createElement('input');
  why.placeholder = 'Say why, if you like';
  why.setAttribute('aria-label', 'Say why, if you like');
  why.maxLength = 300;
  const films = p('');
  films.append(Object.assign(document.createElement('a'), { href: filmPage, textContent: 'Watch a film', className: 'button' }));
  const parts: (HTMLElement | null | false)[] = [
    wanted ? p(new URL(wanted).hostname.replace(/^www\./, ''), 'p', 'site') : null,
    p(title, 'h1'),
    v.cover ? p(v.cover.body) : null, v.opens ? p('It opens again at ' + v.opens + '.') : null,
    v.fun === null ? !v.cover && p('No limits have been set.') : p(`Fun left today: ${v.fun}. Free time for ${v.still ? 'sites on no list' : 'finding out'}: ${v.trust}.`),
    !wanted && !v.cover && films,
    ...(v.cover?.buttons ?? []).map((b) => button(wordsOn(b, v.cover?.still), async () => { const said = String(await send({ what: 'press', button: b })); void show(); return said; }, status)),
    // Asking again would only be refused, so what stands there is that it is asked.
    wants && v.waiting && p('You have asked. The answer will pop up here. You can go and ask, too.', 'p', 'card'),
    wants && !v.waiting && why, wants && !v.waiting && button(wants === 'site' ? 'Ask for this site' : 'Ask for 15 more minutes', () => send({ what: 'ask', for: wants, words: why.value || null }).then((said) => { why.value = ''; return String(said); }), status),
    (v.cover ? v.cover.code === true : !wanted && v.code) && codeBox((typed) => send({ what: 'code', typed }).then(String), status),
    mayGo ? button('Open it', async () => { sessionStorage.clear(); location.replace(wanted!); return 'Opening.'; }, status) : null,
    status,
    v.asks.length > 0 ? p('What you asked for', 'h2') : null, ...v.asks.map((a) => p(`${a.text}: ${a.answer ?? 'no answer yet'}`)),
    v.news.length > 0 ? p('What has changed', 'h2') : null, ...v.news.map((n) => p(n)),
    alone ? p('Leftajar is not answering, so nothing new can open. Homework sites still work. It is not your fault. Please tell a grown-up. If the laptop is nearly full, make room before turning it off.', 'p', 'soft') : null,
    talkTo,
    v.trouble ? p('For a grown-up: ' + v.trouble, 'p', 'soft') : null,
  ];
  main.replaceChildren(...parts.filter((x) => x instanceof HTMLElement));
  // A box that was clicked and is still empty is drawn again: the child is about to type in it.
  if (box) [...main.querySelectorAll('input')].find((other) => other.placeholder === box.placeholder)?.focus();
}
/** If Chrome's list and ours disagree we would be sent back here for ever. Twice in a minute is enough. */
function triesLeft(): boolean {
  const tries = (JSON.parse(sessionStorage.getItem('tries') ?? '[]') as number[]).filter((at) => Date.now() - at < 60_000);
  if (tries.length >= 2) return false;
  sessionStorage.setItem('tries', JSON.stringify([...tries, Date.now()]));
  return true;
}
const again = (): void => { show().catch((error: unknown) => { main.replaceChildren(p('This page is not open', 'h1'), p('Homework sites still work. Please tell a grown-up. (' + String(error) + ')')); }); };
// Any site may put this page in a frame with an address of its choosing, so in a frame it does nothing.
if (top === self) {
  again();
  let soon: ReturnType<typeof setTimeout> | undefined;
  // Orders, answers and rules are news. The minutes ticking by are not.
  chrome.storage.onChanged.addListener((changes) => { if (['orders', 'given', 'codes', 'rules', 'news', 'asks', 'claims', 'unjoined'].some((k) => 'enforce.' + k in changes)) { clearTimeout(soon); soon = setTimeout(again, 300); } });
  setInterval(again, 30_000);
}
