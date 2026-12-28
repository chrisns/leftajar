import { keep } from './share.js';
const at = (id) => document.getElementById(id);
const words = { 'said no': 'OK. Fun time stays shut. Homework still works.', 'not the whole screen': 'That was only one window. Press Start and pick your whole screen.' };
const say = (answer) => { at('said').textContent = answer?.ok ? 'Fun time is open.' : words[answer?.why] ?? 'That did not work. Try again, or ask a grown-up.'; at('said').dataset.why = answer?.why ?? ''; at('said').dataset.clicked = answer?.clicked; };

// The hidden page must exist before the click, because Chrome only counts a click for a few seconds.
await chrome.runtime.sendMessage({ to: 'worker', type: 'ready' });
at('start').addEventListener('click', async () => {
  const answer = await chrome.runtime.sendMessage({ to: 'offscreen', type: 'ask' });
  await chrome.runtime.sendMessage({ to: 'worker', type: 'share' });
  say(answer);
});
at('take').addEventListener('click', () => chrome.runtime.sendMessage({ to: 'worker', type: 'take' }));

// chooseDesktopMedia can offer screens only. It has never been run here: it would have pictured the real screen of the computer used for testing.
at('screens').addEventListener('click', () => chrome.desktopCapture.chooseDesktopMedia(['screen'], async (id) => {
  if (!id) return say({ ok: false, why: 'said no' });
  const stream = await navigator.mediaDevices.getUserMedia({ video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: id, maxFrameRate: 1 } } });
  const answer = await keep(stream);
  if (answer.ok) at('said').textContent = 'Shared by this page. Test only: it does not open fun time.'; else say(answer);
}));

async function show() {
  const { minute } = await chrome.storage.local.get('minute');
  at('last').replaceChildren(...[minute?.shared, minute?.rebuilt].flatMap((m) => [
    ...(m?.pictures ?? []).map((p) => Object.assign(new Image(), { src: p.image, alt: 'The last picture of your screen' })),
    ...(m?.notes ?? []).map((n) => Object.assign(document.createElement('p'), { textContent: n })),
  ]));
}
chrome.storage.local.onChanged.addListener(show);
show();
document.body.dataset.ready = 'yes';
