import { ask, onChange, status, still, stop } from './share.js';

onChange((what) => chrome.runtime.sendMessage({ to: 'worker', type: 'share', what }));
// A click on the start page travels with its message, so Chrome counts this page as clicked too. `clicked` proves it.
const askHere = async () => { const clicked = navigator.userActivation.isActive; return { ...await ask(), clicked }; };
const jobs = { ask: askHere, status, still, stop };
chrome.runtime.onMessage.addListener((message, _from, reply) => {
  if (message.to !== 'offscreen') return false;
  Promise.resolve(jobs[message.type]()).then((answer) => reply(answer ?? null));
  return true;
});
