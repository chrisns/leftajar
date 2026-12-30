import { isNewer } from '@leftajar/contract';
import { within, words } from './small.ts';
import { recall, remember, type State } from './state.ts';

/**
 * Chrome looks for a new version every five hours or so. The server knows sooner, so we ask Chrome to look.
 * From Chromium's source: after any look Chrome answers 'throttled' for about five hours, until an update installs.
 * An answer of 'throttled' costs nothing and does not lengthen the wait, so asking hourly gets the next look when it is due.
 */
const askAgainMs = 60 * 60_000;
/** An update waits for the child to stop, but not for ever. */
const longestWaitMs = 60 * 60_000;
/** Longer under half-typed work or a running game. */
const longestUnquietMs = 24 * 60 * 60_000;
const tryAgainMs = 24 * 60 * 60_000;
/** Seen in the VM: when the update address does not answer, Chrome says nothing for 40 seconds or more. Pictures wait behind this. */
const answerMs = 10_000;

/** Called with the server's answer. Does nothing unless there is something newer. */
export async function askForUpdate(newest: string | null, now: number, problem: (what: string) => void): Promise<void> {
  if (!newest || !isNewer(newest, chrome.runtime.getManifest().version)) return;
  // One that waits may be a bad one, or may not install. Look for what is newer than it.
  const waiting = await recall('updateWaiting');
  if (waiting && !isNewer(newest, waiting.version)) return;
  const asked = await recall('updateAsked');
  if (asked?.version === newest && now >= asked.at && now - asked.at < askAgainMs) return;
  await remember({ updateAsked: { version: newest, at: now } });
  // Chrome goes on looking after we stop waiting, and tells us through onUpdateAvailable if it finds one.
  const status = await within(chrome.runtime.requestUpdateCheck(), answerMs).then((r) => r.status, (error: unknown) => { problem('Asking Chrome for an update: ' + words(error)); return null; });
  await remember({ updateAsked: { version: newest, at: now, answer: status } });
  if (status === 'no_update') problem('The server has version ' + newest + ' but Chrome found no update.');
  if (status === 'throttled') problem('The server has version ' + newest + ' but Chrome looked not long ago and will not look again yet. That can take about 5 hours.');
}

export async function updateArrived(version: string, now: number): Promise<void> {
  await remember({ updateWaiting: { version, since: now } });
}

/** Restarts into a waiting update. Call only between minutes with nothing being sent. */
export async function applyUpdate(state: State, now: number, quiet: () => Promise<boolean>): Promise<void> {
  const waiting = await recall('updateWaiting');
  if (!waiting) return;
  const last = state.data.restartedFor;
  // Chrome stops an extension that restarts again and again. If this did not work, leave it to Chrome.
  if (last?.version === waiting.version && now - last.at < tryAgainMs) return;
  const waitedMs = now - waiting.since;
  if (waitedMs < longestWaitMs && await chrome.idle.queryState(60) === 'active') return;
  // If it cannot say, an hour is enough: the update may be what mends it.
  if (waitedMs < longestUnquietMs && !await within(quiet(), 10_000).catch(() => waitedMs >= longestWaitMs)) return;
  await state.change((d) => { d.restartedFor = { version: waiting.version, at: now }; });
  chrome.runtime.reload();
}
