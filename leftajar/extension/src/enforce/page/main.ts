import { helpSites } from '@leftajar/contract/help-sites';
import { coverFor } from '../cover-words.ts';
import type { Cover, ForPage, FromPage, Reply } from '../messages.ts';
import { notOpen } from '../network-name.ts';
import { isOddPath } from '../odd.ts';
import { keepToOurselves } from './box.ts';
import { Curtain } from './curtain.ts';
import { Corner, watchForSomebody } from './corner.ts';
import { Typed } from './typed.ts';

// Runs in every web page, before the page does. It reads nothing but whether a box somebody typed in still holds words, and
// tells nobody even that, except our worker when it wants to restart.
type Copy = { stop: () => void; typed: Typed; wasOpen: () => boolean };
const world = globalThis as unknown as { leftajarPage?: Copy; /** From mark.js: Chrome was told this page is not homework. */ leftajarMark?: boolean; /** From whole.js: the whole site is homework. */ leftajarWhole?: boolean };
// Chrome never puts us in a help site by itself, but our worker might: the page can move between its last check and our arrival.
const host = location.hostname.replace(/\.$/, '');
const onHelpSite = helpSites.some((site) => host === site || host.endsWith('.' + site));
const before = world.leftajarPage;
before?.stop(); // left from before an update, and hears nothing now
// Put into a page already there, we cannot know what was typed, so it is taken for one in use.
if (!onHelpSite) world.leftajarPage = start(before?.typed ?? new Typed(), before?.wasOpen() ?? document.readyState !== 'loading');

function start(typed: Typed, seenOpen: boolean): Copy {
  const away = chrome.runtime.getURL(notOpen); // asked for now, because after an update it no longer can be
  const ended = new AbortController();
  const { signal } = ended;
  const timers = new Set<ReturnType<typeof setInterval>>();
  let order: ForPage | null = null;
  let heardAt = 0;
  let wasOpen = seenOpen;
  let leaving = false;
  let checking = false;

  const ask = (what: FromPage['do'], ms = 4000): Promise<unknown> => Promise.race([
    chrome.runtime.sendMessage<FromPage, Reply | undefined>({ kind: 'leftajar-page', do: what }).then((r) => { if (!r) throw new Error('No answer'); if (!r.ok) throw new Error(r.message); return r.value; }),
    new Promise<never>((_, fail) => { setTimeout(() => { fail(new Error('Leftajar did not answer. Try again in a moment.')); }, ms); }),
  ]);
  const act = (what: Exclude<FromPage['do'], { what: 'hello' | 'here' | 'leave' }>): Promise<string> => ask(what).then(String);
  /** One at a time, however often the page comes and goes. */
  let asking: Promise<ForPage | null> | null = null;
  const here = (): Promise<ForPage | null> => (asking ??= (ask({ what: 'here' }) as Promise<ForPage | null>).finally(() => { asking = null; }));
  keepToOurselves(signal); // first of all, and before we listen for typing ourselves: words to us are not work on the page
  watchForSomebody(signal); // before the curtain, which would keep a key or a tap from us
  const curtain = new Curtain(typed, act, insist, signal);
  const corner = new Corner(act, signal);

  /** False: not done, because the page is still inside its time. The worker then leaves its sound alone. */
  function hear(next: ForPage | null): boolean {
    if (signal.aborted) return false;
    if (next === null) { order = null; wasOpen = true; curtain.lift(); corner.clear(); return true; }
    // Our own fault must not end the time this page was given.
    const running = order?.stop && timeLeft() > 0 && !order.cover;
    if (next.cover?.fault && running) return false;
    order = next;
    heardAt = performance.now();
    if (next.cover) shut(next.cover, next.game); else { wasOpen = true; curtain.lift(); }
    corner.show(next.cover ? null : next.strip);
    corner.forget(next.stop?.warnings.map((w) => w.id) ?? []);
    for (const say of next.say) corner.say(say);
    return true;
  }

  /** Nothing a child made is ever thrown away: a page is left only if it was never open, or is on the parents' list of games and holds no typed words. */
  function shut(cover: Cover, game: boolean): void {
    corner.show(null);
    curtain.draw(cover);
    if (leaving || typed.holdsWords() || (wasOpen && !game)) return;
    leaving = true;
    go();
    setTimeout(() => { leaving = false; if (curtain.up) insist(); }, 3000); // it did not go: the curtain stays
  }
  function go(): void { location.replace(away + '#' + (order?.inside ?? location.href)); }
  /** For a page that fights the curtain or refused to go. Our worker looks whether it is still shut, and moves the tab. */
  function insist(): void {
    if (leaving) return;
    leaving = true;
    // Not if it was opened again while nobody answered.
    ask({ what: 'leave' }).catch(() => { if (curtain.up) go(); }).finally(() => { setTimeout(() => { leaving = false; }, 3000); });
  }
  // A game may ask "Leave site?" and be kept by saying no. Ours is the first listener, so only when we leave is it silenced.
  addEventListener('beforeunload', (event) => { if (leaving) event.stopImmediatePropagation(); }, { capture: true, signal });

  /** Whichever clock says sooner. One stops in sleep, the other can be put back. */
  const timeLeft = (): number => (order?.stop ? Math.min(order.stop.inMs - (performance.now() - heardAt), order.stop.at - Date.now()) : Infinity);
  /** At the deadline we ask once more. No answer is an answer. */
  async function check(): Promise<void> {
    if (!order?.stop || order.cover || checking) return;
    for (const w of order.stop.warnings) if (timeLeft() <= order.stop.inMs - w.inMs && timeLeft() > order.stop.inMs - w.inMs - 20_000) corner.say(w);
    if (timeLeft() > 0) return;
    checking = true;
    const { stop, game } = order;
    try { hear(await here()); } catch { order = { ...order, cover: stop.cover, stop: null }; shut(stop.cover, game); } finally { checking = false; }
  }

  const hello = async (tries: number): Promise<void> => {
    try { hear(await ask({ what: 'hello' }) as ForPage | null); } catch {
      if (tries > 1 && !signal.aborted) { await new Promise((r) => { setTimeout(r, 1500); }); if (order === null) return hello(tries - 1); return; }
      // Nothing answers. Homework goes on as if we were not here. Anything else may not start.
      if (order === null && !signal.aborted && (world.leftajarMark || (isOddPath(location.pathname) && !world.leftajarWhole))) shut(coverFor('fault'), false);
    }
  };

  chrome.runtime.onMessage.addListener((message: ForPage | { kind: 'leftajar-typed' }, sender, reply: (r: boolean) => void) => {
    // Our own pages hear what the others say to the worker. Only the worker is in no tab, and only it is to be obeyed.
    if (signal.aborted || sender.tab) return;
    if (message.kind === 'leftajar-page') reply(hear(message)); else if (message.kind === 'leftajar-typed') reply(typed.holdsWords());
  });
  typed.listen(signal);
  addEventListener('pageshow', (event) => { if (event.isTrusted && event.persisted) void hello(2); }, { signal }); // from the back button's memory
  document.addEventListener('visibilitychange', (event) => { if (event.isTrusted && order?.stop) void here().then(hear, () => undefined); }, { signal });
  timers.add(setInterval(() => { void check(); }, 500));
  // Keeps the count going without Chrome's alarms, which stop for good if the laptop's clock is put back.
  timers.add(setInterval(() => { if (order?.stop && !order.cover) here().then(hear, () => undefined); }, 20_000));
  void hello(2);

  return { typed, wasOpen: () => wasOpen, stop() { ended.abort(); timers.forEach(clearInterval); curtain.lift(); corner.clear(); } };
}
