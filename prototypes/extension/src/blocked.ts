import { send, type Changed, type Why } from './messages.ts';
import { action, asked, el, minutes, root } from './page.ts';

let drawn = '';
let leaving = false;
/** How long after the last letter a typed reason is put in our address. */
const keepTypingMs = 400;

// Shown in place of a page that was stopped. The address it replaced is kept after the # so a reload still knows it,
// and then what the child has typed here, as Chrome closes this page when the extension starts again (restart.ts).
// Any site may put this page in a frame with an address of its choosing, so in a frame it does nothing.
if (top === self) {
  void show(true);
  chrome.runtime.onMessage.addListener((message: Changed) => { if (message.kind === 'changed') void show(false); });
  document.addEventListener('visibilitychange', () => { void show(false); });
}

async function show(first: boolean): Promise<void> {
  // News often comes twice. Going twice would undo whatever the child did in between.
  if (leaving || (document.visibilityState !== 'visible' && !first)) return;
  const [known = null, typed = ''] = location.hash.length > 1 ? location.hash.slice(1).split('&').map(decodeURIComponent) : [];
  let why: Why;
  try {
    why = await send({ kind: 'why', url: known && /^https?:/.test(known) ? known : null });
  } catch (error) {
    root().replaceChildren(el('h1', 'This page is stopped'), el('p', error instanceof Error ? error.message : String(error)));
    return;
  }
  const { url, cover } = why;
  if (url && !known) history.replaceState(null, '', '#' + encodeURIComponent(url));
  // Open now: go there. Only on news, not on first showing, so a disagreement with the network rules cannot loop.
  if (url && !cover && !first) {
    if (!leaving) location.replace(url);
    leaving = true;
    return;
  }

  const key = JSON.stringify(why);
  if (key === drawn) return; // do not wipe what the child is typing
  drawn = key;
  if (!url || !cover) {
    root().replaceChildren(el('h1', 'This page was stopped'), el('p', url ? 'It should be open now.' : 'Leftajar no longer knows which page this was. Go back, or type the address again.'));
    if (url) root().append(action('Open it', async () => { location.replace(url); return 'Opening'; }));
    return;
  }
  const view = await send({ kind: 'view' });
  const parts: HTMLElement[] = [el('p', new URL(url).hostname, 'site'), el('h1', cover.title), el('p', cover.body)];
  if (view.enrolled) {
    parts.push(el('p', `Free time left today: ${minutes(view.leisure.leftSeconds)}.`));
    if (view.homeworkOpen !== null) parts.push(el('p', view.homeworkOpen && !view.lock ? 'Homework sites are open and do not use it up.' : 'Homework sites are closed at the moment.'));
  }
  if (cover.ask) {
    const reason = el('input');
    reason.placeholder = 'Why? (you can leave this empty)';
    reason.maxLength = 300;
    reason.value = typed.slice(0, 300);
    let writing: ReturnType<typeof setTimeout> | undefined;
    reason.addEventListener('input', () => {
      clearTimeout(writing);
      writing = setTimeout(() => { history.replaceState(null, '', '#' + [url, reason.value].map(encodeURIComponent).join('&')); }, keepTypingMs);
    });
    reason.setAttribute('aria-label', 'Why you are asking');
    const what = cover.ask;
    parts.push(reason, action(what === 'time' ? 'Ask for 15 more minutes' : 'Ask for this site', async () => {
      await send(what === 'time' ? { kind: 'ask-time', minutes: 15, reason: reason.value } : { kind: 'ask-site', url, reason: reason.value });
      return asked;
    }));
  }
  root().replaceChildren(...parts);
}
