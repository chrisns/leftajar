import { button, el, root } from './dom.ts';
import type { InPage } from './enforce/look.ts';
import { clearHalfCopied, dropFilm, keepFilm, keptFilms } from './film-store.ts';
import { placeAfter, placeOf, readPlaces, subtitles } from './film-places.ts';

/**
 * Plays a film saved on the laptop. Chrome's own player for them, and any Android one, can be neither counted nor shut at bedtime. This is a
 * page like any other fun one: the same script covers it, counts it and takes a one-time code (see `films` in enforce/address.ts).
 * The film never leaves the laptop, and its name is told to nobody.
 */
const places = 'films';
const isWords = /\.(srt|vtt)$/i;
type Launch = { files?: readonly { getFile: () => Promise<File> }[] };
const { launchQueue } = globalThis as { launchQueue?: { setConsumer: (use: (launch: Launch) => void) => void } };

const video = Object.assign(el('video'), { controls: true, preload: 'auto', disableRemotePlayback: true });
// A kept film put back in Files could be watched there after bedtime. The player's own menu offers that, and so does a right click.
video.setAttribute('controlslist', 'nodownload noremoteplayback');
addEventListener('contextmenu', (event) => { event.preventDefault(); }, { capture: true });
const said = el('p');
said.setAttribute('role', 'status');
const picker = Object.assign(el('input'), { type: 'file', multiple: true, accept: 'video/*,.mkv,.avi,.ts,.wmv,.flv,.srt,.vtt', hidden: true });
picker.addEventListener('change', () => { open([...picker.files ?? []]); picker.value = ''; });
const heading = el('h1', 'Films');
const hint = el('p', 'A film uses fun time, and shuts at bedtime. For subtitles, pick the .srt file together with the film.', 'soft');
const keep = button('Keep this film in Leftajar', () => { void keepIt(); });
const list = el('ul', '', 'films');
root().replaceChildren(heading, video, said, keep, button('Open a film', () => { picker.click(); }, 'main'), list, hint, picker);
video.hidden = keep.hidden = true;

let film: File | null = null;
let words: File | null = null;
let kept: readonly File[] = [];
let addresses: string[] = [];
const address = (data: Blob): string => { const made = URL.createObjectURL(data); addresses.push(made); return made; };

function open(files: readonly File[]): void {
  // Without the script that counts and covers, nothing plays.
  if (!('leftajarPage' in globalThis)) { said.textContent = 'Leftajar is not answering, so films stay shut. Ask a grown-up.'; return; }
  const beside = files.find((f) => isWords.test(f.name)) ?? null;
  const next = files.find((f) => f !== beside);
  if (beside || next) words = beside;
  if (next) {
    remember();
    leaveVlc();
    addresses.forEach((a) => { URL.revokeObjectURL(a); });
    addresses = [];
    film = next;
    said.textContent = '';
    keep.hidden = kept.includes(next);
    heading.textContent = titleOf(next);
    video.replaceChildren();
    video.hidden = false;
    video.src = address(next);
    video.currentTime = placeOf(readPlaces(localStorage.getItem(places)), next);
    video.play().catch(() => undefined); // it waits for a press, or is covered
  }
  if (!words || !film) return;
  if (vlc) { vlc.frame.contentWindow?.postMessage({ what: 'words', words: contentsOf(words) }, '*'); return; }
  void words.text().then((text) => {
    const track = Object.assign(el('track'), { kind: 'subtitles', label: 'Subtitles', default: true, src: address(new Blob([subtitles(text)], { type: 'text/vtt' })) });
    video.replaceChildren(track);
    track.track.mode = 'showing';
  });
}

/**
 * VLC's engine, for a film that Chrome cannot play. It is somebody else's program, so it is kept in a page with none of our powers: see
 * static/vlc.html. It is not told to stop when the cover comes. Its whole page is taken away, so it makes no odds whether it would obey.
 */
type Vlc = { frame: HTMLIFrameElement; at: number; length: number; playing: boolean; heard: number };
let vlc: Vlc | null = null;
const [moment, press] = ['One moment.', 'Press the picture to start the film.'];
/** Which film is behind the cover, to be put back when that goes. */
let covered: File | null = null;
const shut = (): boolean => document.body.inert;
function leaveVlc(): void { vlc?.frame.remove(); vlc = covered = null; }
function giveUp(why = cannot): void { leaveVlc(); said.textContent = why; keep.hidden = true; }
/** A film on a network share is a file that VLC's page may not open by itself, and it stayed black. What is in it, it may read. Nothing is copied. */
const contentsOf = (file: File): File => new File([file], file.name);
const part = async (name: string): Promise<Response> => fetch(chrome.runtime.getURL('vlc/' + name));
async function useVlc(play: boolean): Promise<void> {
  const one = film;
  if (!one || vlc) return;
  const at = video.readyState > 0 ? video.currentTime : placeOf(readPlaces(localStorage.getItem(places)), one);
  video.pause();
  video.removeAttribute('src');
  video.load();
  video.hidden = true;
  if (shut()) { covered = one; return; }
  covered = null;
  said.textContent = moment;
  const frame = Object.assign(document.createElement('iframe'), { title: 'Film', src: 'vlc.html', allow: 'cross-origin-isolated *; autoplay *; fullscreen *; screen-wake-lock *' });
  const mine: Vlc = { frame, at, length: 0, playing: false, heard: Date.now() };
  vlc = mine;
  const loaded = new Promise((done) => { frame.addEventListener('load', done, { once: true }); });
  video.after(frame);
  const texts = Promise.all(['page.js', 'worker.js', 'engine.js', 'worklet.js'].map(async (name) => (await part(name)).text()));
  const bytes = Promise.all(['libvlc.wasm', 'NotoSans-Regular.ttf'].map(async (name) => (await part(name)).arrayBuffer()));
  try {
    const [[page, worker, engine, worklet], [wasm, font]] = await Promise.all([texts, bytes, loaded]);
    if (vlc === mine) frame.contentWindow!.postMessage({ what: 'begin', page, worker, engine, worklet, wasm, font, film: contentsOf(one), words: words && contentsOf(words), at, play }, '*', [wasm!, font!]);
  } catch { if (vlc === mine) giveUp(); }
}
addEventListener('message', ({ data, source }: MessageEvent<{ what?: unknown; at?: unknown; length?: unknown; playing?: unknown }>) => {
  if (!vlc || source !== vlc.frame.contentWindow) return;
  const mine = vlc;
  mine.heard = Date.now();
  if (data.what === 'failed') giveUp();
  if (data.what === 'big') void tooBig().then((no) => { if (no && vlc === mine) giveUp(inFourK); });
  // It says so all the while, so that is not silence, and no fun time goes on a film that has not begun.
  if (data.what === 'waits' && said.textContent === moment) said.textContent = press;
  if (data.what !== 'at' || typeof data.at !== 'number' || typeof data.length !== 'number') return;
  const stopped = vlc.playing && data.playing !== true;
  Object.assign(vlc, { at: data.at, length: data.length, playing: data.playing === true });
  if (said.textContent === moment || said.textContent === press) said.textContent = '';
  if (stopped) remember();
});
new MutationObserver(() => {
  if (shut() && vlc) { remember(); leaveVlc(); covered = film; } else if (!shut() && covered && covered === film) void useVlc(false);
}).observe(document.body, { attributeFilter: ['inert'] });

const titleOf = ({ name }: File): string => name.replace(/\.\w{2,4}$/, '');
async function showKept(): Promise<void> {
  const all = await keptFilms();
  kept = all.filter((one) => !isWords.test(one.name));
  list.replaceChildren(...kept.map((one) => {
    const own = all.filter(({ name }) => name === one.name + '.srt' || name === one.name + '.vtt');
    const row = el('li');
    row.append(button(titleOf(one), () => { open([one, ...own]); scrollTo(0, 0); }), button('Take off this laptop', () => {
      if (confirm(`Take "${titleOf(one)}" off this laptop? It cannot be brought back from here.`)) void Promise.all([one, ...own].map(({ name }) => dropFilm(name))).then(showKept, () => { said.textContent = 'It is still playing. Close it first.'; });
    }, 'plain'));
    return row;
  }));
}
async function keepIt(): Promise<void> {
  const [one, own] = [film, words];
  if (!one) return;
  keep.disabled = true;
  const done = await keepFilm(one, (part) => { said.textContent = `Keeping it: ${Math.floor(part * 100)}%. Leave this page open.`; }).catch(() => 'failed' as const);
  if (done === 'kept' && own) await keepFilm(new File([own], one.name + own.name.slice(-4).toLowerCase()), () => undefined).catch(() => undefined);
  keep.disabled = false;
  said.textContent = done === 'kept' ? `"${titleOf(one)}" is kept in Leftajar, and plays with no internet. Now delete the one in Files, or it can still be watched there after bedtime.`
    : done === 'no room' ? 'There is not enough room on this laptop to keep it.' : 'It could not be kept. Try again.';
  if (done === 'kept') { if (film === one) keep.hidden = true; await showKept(); }
}
void clearHalfCopied().then(showKept).catch(() => undefined);

function remember(): void {
  const { currentTime, duration } = vlc ? { currentTime: vlc.at, duration: vlc.length } : video;
  if (!film || !duration) return;
  try { localStorage.setItem(places, JSON.stringify(placeAfter(readPlaces(localStorage.getItem(places)), film, currentTime, duration))); } catch { /* a full laptop: it begins again next time */ }
}
video.addEventListener('pause', remember);
setInterval(() => { if (vlc ? vlc.playing : !video.paused) remember(); }, 10_000);
addEventListener('pagehide', remember);

const inFourK = 'This film is in 4K, and this laptop cannot keep up with it. Pick an HD film.';
/**
 * A 4K film in HEVC, on a laptop whose video chip does not know HEVC. A Chromebook with two cores got through 14 to 17 of its 24 pictures
 * a second, in VLC's own app too, and the picture broke up. So it is said at once, and no fun time goes on it. More cores may manage.
 */
async function tooBig(): Promise<boolean> {
  if (navigator.hardwareConcurrency > 4) return false;
  return !(await VideoDecoder.isConfigSupported({ codec: 'hvc1.2.4.L153.B0', codedWidth: 3840, codedHeight: 2160 }).then(({ supported }) => supported, () => false));
}
const cannot = 'This laptop cannot play this film. Ask a grown-up to save it again as an .mp4 (H.264 with AAC sound).';
video.addEventListener('error', () => { if (video.error && !vlc) void useVlc(true); });
/** Chrome plays what it can of a film and says nothing of a picture or a sound that it cannot. A film with no sound at all goes to VLC too, and is none the worse. */
const counts = video as HTMLVideoElement & { webkitAudioDecodedByteCount?: number };
video.addEventListener('timeupdate', () => {
  // Only once it has really gone on for a while: one that starts in the middle has a time before it has a picture.
  if (video.currentTime < begun) begun = video.currentTime;
  if (video.readyState < 3 || video.currentTime - begun < 3 || said.textContent) return;
  if (video.videoWidth === 0 || counts.webkitAudioDecodedByteCount === 0) void useVlc(true);
});
let begun = 0;
for (const type of ['playing', 'seeked']) video.addEventListener(type, () => { begun = video.currentTime; });

// Our worker asks what it finds out for itself on any other page. See lookInside() in enforce/look.ts.
chrome.runtime.onMessage.addListener((message: { kind?: string }, _sender, reply: (found: InPage) => void) => {
  if (message.kind !== 'leftajar-film') return;
  const small = document.pictureInPictureElement !== null;
  // One that has gone quiet is taken to be playing: it is not ours to believe.
  const playing = vlc ? vlc.playing || Date.now() - vlc.heard > 3000 : !video.paused && !video.ended && video.readyState > 2;
  reply({ hidden: document.visibilityState === 'hidden', playing, floating: small && playing, boxed: small, touched: false });
});
launchQueue?.setConsumer(({ files }) => { if (files?.length) void Promise.all(files.map((f) => f.getFile())).then(open, () => { said.textContent = 'That file could not be opened.'; }); });
