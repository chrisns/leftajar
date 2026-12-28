// Runs inside every invented page and draws a View. site.ts turns it into plain JavaScript.
// Nothing in the page marks a message as unkind, or gives its id, so a reader under test cannot cheat.
import type { Panel, View } from './model.ts';

export interface Shown { id: string; author: string; text: string; onScreen: boolean }
declare global { interface Window { fixture: { show(v: View): void; where(): Shown[]; ready(): Promise<void> } } }

const el = (tag: string, className = '', text = ''): HTMLElement => {
  const made = document.createElement(tag);
  if (className) made.className = className;
  if (text) made.textContent = text;
  return made;
};
const add = (parent: HTMLElement, ...children: HTMLElement[]): HTMLElement => { parent.append(...children); return parent; };

/**
 * The docos- names, the thread around them, the comment button and the empty chat marker are those ../../capture found in the
 * code Google sends (capture/test/docs-pages.ts). "docos-thread" and what is inside an open chat are INVENTED: nobody has seen
 * Google's chat markup, so a correct reader says "unreadable" there. "changed" uses names no reader could expect.
 */
const names = {
  comments: { box: 'docos-anchoredreplyview', author: 'docos-anchoredreplyview-author', time: 'docos-anchoredreplyview-timestamp', body: 'docos-anchoredreplyview-body' },
  chat: { box: 'invented-chat-message', author: 'invented-chat-author', time: 'invented-chat-time', body: 'invented-chat-body' },
  elsewhere: { box: 'invented-message', author: 'invented-who', time: 'invented-when', body: 'invented-words' },
  changed: { box: 'x7a', author: 'x7b', time: 'x7c', body: 'x7d' },
};

let current: View | null = null;
let slots: { comments?: HTMLElement; chat?: HTMLElement; draft?: HTMLElement; paint?: (v: View) => void } = {};
const boxes = new Map<string, HTMLElement>();
let frames = 0;

function fillPanel(slot: HTMLElement | undefined, panel: Panel, where: 'comments' | 'chat'): void {
  if (!slot) return;
  slot.hidden = panel.state === 'shut';
  slot.replaceChildren();
  if (panel.state === 'shut') return;
  const n = panel.state === 'changed' ? names.changed : current?.look === 'doc' ? names[where] : names.elsewhere;
  let thread: HTMLElement | null = null;
  for (const said of panel.said) {
    if (!thread || said.kind !== 'reply') {
      thread = el('div', panel.state === 'changed' ? 'x7' : where === 'chat' ? 'chat-row' : current?.look === 'doc' ? 'docos-docoview docos-anchoreddocoview docos-thread' : 'thread');
      slot.append(thread);
    }
    const box = add(el('div', n.box + (n === names.comments && said.kind === 'suggestion' ? ' docos-replyview-suggest' : '') + ' said'), el('b', n.author, said.author), el('small', n.time, said.time), el('p', n.body, said.text));
    thread.append(box);
    boxes.set(said.id, box);
  }
  if (where === 'chat') slot.scrollTop = slot.scrollHeight;
}

/** A Google document's words are drawn, not written, so they are not in the page's text. */
function paintDocument(canvas: HTMLCanvasElement, v: View): void {
  const width = canvas.clientWidth, height = canvas.clientHeight, ratio = devicePixelRatio;
  canvas.width = width * ratio; canvas.height = height * ratio;
  const c = canvas.getContext('2d')!;
  c.scale(ratio, ratio);
  c.fillStyle = v.dark ? '#1f1f1f' : '#fff'; c.fillRect(0, 0, width, height);
  c.fillStyle = v.dark ? '#e8eaed' : '#202124';
  const edge = width < 500 ? 28 : 64;
  let y = 60 - v.scroll;
  for (const line of v.lines) {
    const heading = line.startsWith('# ');
    c.font = heading ? 'bold 22px Arial' : '15px Arial';
    if (heading) y += 14;
    let row = '';
    for (const word of (heading ? line.slice(2) : line).split(' ')) {
      if (c.measureText(row + word).width > width - edge * 2) { c.fillText(row, edge, y); y += 24; row = ''; }
      row += word + ' ';
    }
    c.fillText(row, edge, y); y += heading ? 32 : 34;
  }
}

/** Blocks that move on with v.moment. Not any real game. */
function paintScene(c: CanvasRenderingContext2D, width: number, height: number, v: View, step: number): void {
  let seed = [...v.url].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 2147483646, 7) + 1;
  const next = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hue = Math.floor(next() * 360), shift = v.moment * 37 + step;
  const sky = c.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, v.colour); sky.addColorStop(1, '#fff8e8');
  c.fillStyle = sky; c.fillRect(0, 0, width, height);
  for (let i = 0; i < 90; i++) {
    const w = 26 + next() * 70, h = 26 + next() * 120, x = (next() * width * 1.4 + width * 9 - shift * (1 + i / 90)) % (width * 1.2) - width * 0.1;
    c.fillStyle = `hsl(${hue + next() * 70} 45% ${28 + next() * 34}%)`;
    c.fillRect(x, height * 0.96 - next() * height * 0.35 - h * 0.6, w, h);
  }
  c.fillStyle = 'hsl(' + (hue + 180) + ' 70% 45%)';
  c.beginPath(); c.arc(width * 0.45, height * 0.5 + Math.sin(shift / 9) * 24, height * 0.05, 0, 7); c.fill();
}

/** A real, moving, muted <video>, so that code asking "is a video playing?" gets a true answer. It makes no sound. */
function moving(v: View): HTMLElement {
  const canvas = document.createElement('canvas'), video = document.createElement('video');
  canvas.width = 960; canvas.height = 540;
  const c = canvas.getContext('2d')!;
  const paint = (): void => { if (canvas.isConnected || video.isConnected || frames === 0) paintScene(c, 960, 540, current ?? v, frames++); };
  paint();
  const timer = setInterval(() => { if (video.isConnected) paint(); else clearInterval(timer); }, 200);
  video.muted = true; video.playsInline = true; video.srcObject = canvas.captureStream(5);
  video.autoplay = true;
  return video;
}

const site = (v: View): string => new URL(v.url).hostname.replace(/^www\./, '').split('.')[0]!;
const bar = (v: View, words: string): HTMLElement => { const top = el('header', 'bar', words); top.style.background = v.colour; return top; };
const words = (lines: string[]): HTMLElement[] => lines.map((l) => (l.startsWith('# ') ? el('h2', '', l.slice(2)) : el('p', '', l)));
const list = (title: string, lines: string[]): HTMLElement => add(el('aside'), el('h3', '', title), ...lines.map((l) => el('p', 'link', l)));

function build(v: View): void {
  const page = el('div', 'look-' + v.look);
  slots = {};
  const comments = el('div', 'comments'), chat = el('div', 'chat'), draft = el('div', 'draft');
  if (v.look === 'doc') {
    const canvas = document.createElement('canvas'), button = el('div', 'docos-commentsbutton'), quiet = el('div');
    // Marks a reader needs to know this is still the page it knows. Not drawn, so the pictures did not change.
    button.id = 'docs-docos-commentsbutton'; button.hidden = true; quiet.id = 'docs-chat-message-a11y'; quiet.hidden = true;
    chat.classList.add('docs-chat-sidebar');
    page.append(button, quiet);
    add(page, add(el('header', 'docbar'), el('b', '', v.heading), el('span', '', 'File  Edit  View  Insert  Format  Tools  Help'), el('i', '', 'Share')),
      add(el('main'), canvas, add(el('div', 'commentside'), draft, comments), chat));
    slots = { comments, chat, draft, paint: (now) => paintDocument(canvas, now) };
  } else if (v.look === 'game') {
    const canvas = document.createElement('canvas');
    add(page, canvas, el('div', 'score', v.heading + '   ' + v.lines.join('   ')), chat);
    slots = { chat, paint: (now) => { canvas.width = innerWidth; canvas.height = innerHeight; paintScene(canvas.getContext('2d')!, innerWidth, innerHeight, now, 0); } };
  } else if (v.look === 'stream') {
    add(page, moving(v), el('div', 'score', v.lines.join('   ')));
  } else if (v.look === 'video') {
    add(page, el('header', 'docbar', 'Video'), add(el('main'), add(el('div', 'player'), moving(v), el('h1', '', v.heading), ...words(v.lines)), add(el('div', 'rail'), comments, list(v.side[0] ?? '', v.side.slice(1)))));
    slots = { comments };
  } else if (v.look === 'chat') {
    add(page, bar(v, v.heading), chat);
    slots = { chat };
  } else if (v.look === 'drawing') {
    const canvas = document.createElement('canvas');
    canvas.width = 1000; canvas.height = 540;
    add(page, bar(v, v.heading), add(el('main'), list('Tools', v.lines), canvas));
    slots = { paint: (now) => {
      const c = canvas.getContext('2d')!;
      c.fillStyle = '#fff'; c.fillRect(0, 0, 1000, 540); c.lineWidth = 9; c.lineCap = 'round';
      for (let i = 0; i < 4 + now.moment; i++) { c.strokeStyle = `hsl(${i * 53} 70% 50%)`; c.beginPath(); c.arc(180 + (i * 131) % 640, 150 + (i * 77) % 260, 30 + (i * 19) % 70, i, i + 4.5); c.stroke(); }
    } };
  } else if (v.look === 'search') {
    add(page, add(el('header', 'docbar'), el('b', '', 'Search'), el('span', 'query', v.heading)), add(el('main'), add(el('div', 'results'), ...v.lines.map((l) => {
      const [title = '', where = '', text = ''] = l.split(' | ');
      return add(el('div', 'result'), el('small', '', where), el('h3', '', title), el('p', '', text));
    }))));
  } else if (v.look === 'sheet' || v.look === 'form') {
    add(page, bar(v, v.heading), add(el('main'), add(el('ol'), ...v.lines.map((l) => {
      const input = document.createElement('input');
      if (l === 'password') { input.type = 'password'; input.setAttribute('aria-label', 'Password'); }
      return add(el('li'), el('span', '', l), input);
    }))));
  } else if (v.look === 'classroom') {
    add(page, bar(v, v.heading), add(el('main'), add(el('div', 'results'), ...v.lines.map((l) => el('div', 'card', l)))));
  } else {
    const picture = document.createElement('canvas');
    picture.width = 700; picture.height = 190;
    paintScene(picture.getContext('2d')!, 700, 190, v, 0);
    add(page, bar(v, site(v)), add(el('main'), add(el('article'), el('h1', '', v.heading), picture, ...words(v.lines), el('div', 'foot', 'An invented page')), list('More to read', v.side)));
  }
  document.body.replaceChildren(page);
}

const still = (v: View): string => JSON.stringify([v.url, v.look, v.heading, v.width, v.zoom, v.side, v.look === 'doc' ? null : v.lines]);

window.fixture = {
  show(v) {
    document.title = v.title;
    document.body.classList.toggle('dark', v.dark);
    document.body.style.zoom = String(v.zoom);
    if (!current || still(current) !== still(v)) build(v);
    current = v;
    boxes.clear();
    fillPanel(slots.comments, v.comments, 'comments');
    fillPanel(slots.chat, v.chat, 'chat');
    if (slots.draft) { slots.draft.textContent = v.draft; slots.draft.contentEditable = 'true'; slots.draft.hidden = v.draft === ''; }
    slots.paint?.(v);
    if (v.look !== 'doc') scrollTo(0, v.scroll);
  },
  where: () => [...boxes].map(([id, box]) => {
    // All of it must show: the first and last few pixels are tried, because a panel can cut a message in half.
    const r = box.getBoundingClientRect();
    const clear = [r.top + 3, r.bottom - 3].every((y) => { const hit = document.elementFromPoint(r.x + r.width / 2, y); return hit !== null && box.contains(hit); });
    return {
      id, author: box.children[0]?.textContent ?? '', text: box.children[2]?.textContent ?? '',
      onScreen: r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && clear,
    };
  }),
  async ready() {
    await document.fonts.ready;
    const video = document.querySelector('video');
    if (video && video.readyState < 2) await new Promise((done) => video.addEventListener('loadeddata', done, { once: true }));
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  },
};
