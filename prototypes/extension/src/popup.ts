import type { ActivitySpan } from '@prototype/contract';
import { send, type View } from './messages.ts';
import { whatTheySee } from './words.ts';
import { action, asked, clock, el, minutes, root } from './page.ts';

type Enrolled = Extract<View, { enrolled: true }>;
const live = el('div');
void start();

async function start(): Promise<void> {
  const view = await send({ kind: 'view' }).catch((error: unknown) => { root().replaceChildren(el('p', String(error))); return null; });
  if (!view) return;
  if (!view.enrolled) { root().replaceChildren(...setUp(view.managedServer), ...problems(view.problems)); return; }
  root().replaceChildren(live, askForTime(), seeMyDay(view.retentionDays));
  if (view.tokenRefused) root().append(...setUp(null));
  draw(view);
  // Asking for the view causes a "changed" message, so redraw on a timer rather than on that.
  setInterval(() => { send({ kind: 'view' }).then((v) => { if (v.enrolled) draw(v); }, () => undefined); }, 5000);
}

function draw(view: Enrolled): void {
  const { leisure, homeworkOpen, page, lock } = view;
  const open = (value: boolean | null): string => (value === null ? 'none listed' : value ? 'open now' : 'closed now');
  const now = {
    'free-time': 'This page uses your free time.', homework: 'This page is homework. It never uses your free time.',
    free: 'This page does not use your free time.', private: 'This page is private. Nobody is told you opened it.', stopped: 'This page is stopped.',
  };
  const parts: HTMLElement[] = [el('h1', view.childName)];
  if (lock) parts.push(el('p', 'A parent has paused this laptop' + (lock.until ? ` until ${clock(lock.until)}.` : '.') + (lock.note ? ' ' + lock.note : ''), 'alert'));
  parts.push(
    el('p', minutes(leisure.leftSeconds), 'big'), el('p', `free time left today (${minutes(leisure.usedSeconds)} used, ${open(leisure.open)})`),
    el('p', `Homework: ${lock ? 'paused' : open(homeworkOpen)}`));
  const { playableSeconds } = leisure;
  if (playableSeconds !== null && playableSeconds < leisure.leftSeconds - 60) parts.push(el('p', `Only ${minutes(playableSeconds)} of it fits into today's hours.`));
  if (page) parts.push(el('p', now[page.counts]));

  if (view.asks.length > 0) parts.push(el('h2', 'What I asked for'), list(view.asks.toReversed().map(({ request, state, decision }) => {
    const what = request.kind === 'time' ? `${request.minutes} more minutes` : new URL(request.url).hostname;
    const how = decision ? (decision.outcome === 'approved' ? 'yes' : 'not this time') + (decision.note ? `: ${decision.note}` : '')
      : state === 'sent' ? 'waiting for an answer' : state === 'waiting-to-send' ? 'will be sent when the laptop is online' : 'could not be sent';
    return `${what}: ${how}`;
  })));
  if (view.notices.length > 0) parts.push(el('h2', 'Messages'), list(view.notices.toReversed().map((n) => `${clock(n.at)} ${n.text}`)));

  const watched = el('details');
  watched.append(el('summary', 'What my parents can see'), list(whatTheySee({ mode: view.pictures, everyMinutes: view.everyMinutes, neverCapture: [] }, view.retentionDays,
    view.lastPictureAt ? ` The last was at ${clock(view.lastPictureAt)}.` : '')), el('p', 'This is so we can agree fair limits and spot trouble early.'), el('p', 'Tabs they could be told about now:'),
  list(view.tabs.map((t) => t.title || t.url)));
  parts.push(keepOpen(watched), el('p', (view.lastSyncAt ? `Last heard from home at ${clock(view.lastSyncAt)}.` : 'Not heard from home yet.')
    + (view.waiting > 0 ? ` ${view.waiting} things waiting to be sent.` : ''), 'small'));
  if (view.tokenRefused) parts.push(el('p', 'Home no longer recognises this laptop. A parent needs to set it up again. The last rules still apply.', 'alert'));
  live.replaceChildren(...parts, ...problems(view.problems));
}
/** Redrawing must not snap shut what the child is reading. */
function keepOpen(details: HTMLDetailsElement): HTMLDetailsElement {
  details.open = live.querySelector('details')?.open ?? false;
  return details;
}
function list(items: string[]): HTMLElement {
  const ul = el('ul');
  ul.append(...items.map((item) => el('li', item)));
  return ul;
}
const problems = (all: string[]): HTMLElement[] =>
  all.length === 0 ? [] : [el('h2', 'Things that went wrong (for a parent)'), list(all.slice(-5))];

function askForTime(): HTMLElement {
  const box = el('section');
  const reason = el('input');
  reason.placeholder = 'Why? (you can leave this empty)';
  reason.maxLength = 300;
  reason.setAttribute('aria-label', 'Why you are asking');
  box.append(el('h2', 'Ask for more time'), reason, action('Ask for 15 more minutes', async () => {
    await send({ kind: 'ask-time', minutes: 15, reason: reason.value });
    return asked;
  }));
  return box;
}

/** Every day a parent can still look back at, as they see it. */
function seeMyDay(retentionDays: number): HTMLElement {
  const box = el('section');
  const out = el('div');
  const days = el('select');
  days.setAttribute('aria-label', 'Which day');
  days.append(...Array.from({ length: retentionDays + 1 }, (_, ago) => {
    const option = el('option', ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : `${ago} days ago`);
    option.value = String(ago);
    return option;
  }));
  box.append(el('h2', 'My days'), days, action('Show what they see', async () => {
    const day = await send({ kind: 'my-day', daysAgo: Number(days.value) });
    const line = (s: ActivitySpan): string => `${clock(s.startedAt)} ${s.tab.title || s.tab.url} (${minutes(s.activeSeconds)}, ${s.category})`;
    out.replaceChildren(
      el('p', new Date(day.localDate + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })),
      el('p', `Homework ${minutes(day.seconds.homework)}, free time ${minutes(day.seconds.leisure)}, other ${minutes(day.seconds.always)}.`),
      list([...day.spans.map(line), ...day.blocked.map((b) => `${clock(b.at)} stopped: ${b.tab.url}`), ...day.screenshots.map((s) => `${clock(s.takenAt)} picture of ${s.tab.url}`)]));
    return '';
  }), out);
  return box;
}

function setUp(managedServer: string | null): HTMLElement[] {
  const field = (label: string, value: string, readOnly = false) => {
    const wrap = el('label', label);
    const input = el('input');
    input.value = value;
    input.readOnly = readOnly;
    wrap.append(input);
    return { wrap, input };
  };
  const server = field('Server address', managedServer ?? '', managedServer !== null);
  const name = field('Name for this laptop', 'Laptop');
  const code = field('Code from the parent page', '');
  return [el('h1', 'Set up this laptop'), el('p', 'A parent does this once. Nothing is counted or stopped until it is done.'), server.wrap, name.wrap, code.wrap,
    action('Set up', async () => {
      await send({ kind: 'enrol', origin: server.input.value, code: code.input.value, deviceName: name.input.value });
      location.reload();
      return 'Done';
    })];
}
