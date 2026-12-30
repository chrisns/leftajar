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
const picker = Object.assign(el('input'), { type: 'file', multiple: true, accept: 'video/*,.mkv,.srt,.vtt', hidden: true });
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
  void words.text().then((text) => {
    const track = Object.assign(el('track'), { kind: 'subtitles', label: 'Subtitles', default: true, src: address(new Blob([subtitles(text)], { type: 'text/vtt' })) });
    video.replaceChildren(track);
    track.track.mode = 'showing';
  });
}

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
  const { currentTime, duration } = video;
  if (!film || !duration) return;
  try { localStorage.setItem(places, JSON.stringify(placeAfter(readPlaces(localStorage.getItem(places)), film, currentTime, duration))); } catch { /* a full laptop: it begins again next time */ }
}
video.addEventListener('pause', remember);
setInterval(() => { if (!video.paused) remember(); }, 10_000);
addEventListener('pagehide', remember);

const cannot = 'This laptop cannot play this film. Ask a grown-up to save it again as an .mp4 (H.264 with AAC sound).';
video.addEventListener('error', () => { if (video.error) { said.textContent = cannot; keep.hidden = true; } });
/** Chrome plays what it can of a film and says nothing of a picture or a sound that it cannot. */
const counts = video as HTMLVideoElement & { webkitAudioDecodedByteCount?: number };
video.addEventListener('timeupdate', () => {
  // Only once it has really gone on for a while: one that starts in the middle has a time before it has a picture.
  if (video.currentTime < begun) begun = video.currentTime;
  if (video.readyState < 3 || video.currentTime - begun < 3 || said.textContent) return;
  if (video.videoWidth === 0) said.textContent = 'This laptop can play the sound of this film and not its picture. Ask a grown-up to save it again as an .mp4 (H.264 with AAC sound).';
  else if (counts.webkitAudioDecodedByteCount === 0) said.textContent = 'No sound found in this film. If it should have some, ask a grown-up to save it again as an .mp4 (H.264 with AAC sound).';
});
let begun = 0;
for (const type of ['playing', 'seeked']) video.addEventListener(type, () => { begun = video.currentTime; });

// Our worker asks what it finds out for itself on any other page. See lookInside() in enforce/look.ts.
chrome.runtime.onMessage.addListener((message: { kind?: string }, _sender, reply: (found: InPage) => void) => {
  if (message.kind !== 'leftajar-film') return;
  const small = document.pictureInPictureElement !== null;
  const playing = !video.paused && !video.ended && video.readyState > 2;
  reply({ hidden: document.visibilityState === 'hidden', playing, floating: small && playing, boxed: small, touched: false });
});
launchQueue?.setConsumer(({ files }) => { if (files?.length) void Promise.all(files.map((f) => f.getFile())).then(open, () => { said.textContent = 'That file could not be opened.'; }); });
