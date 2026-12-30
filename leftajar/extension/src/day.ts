import { createClient, fetchPicture, helpWords, localDate, noHelpLine, type Call, type DayView, type Minute } from '@leftajar/contract';
import { startChildPage } from '@leftajar/parent';
import { connection } from './address.ts';
import type { TellMessage, TellReply } from './messages.ts';
import { DatabaseShelf } from './shelf-database.ts';
import { myControls } from './my-controls.ts';
import { ourFetch, within } from './small.ts';
import { readSaved } from './state.ts';

/** My pictures. parent/ draws it, so the child and the parent see one day in the same words. */
async function start(): Promise<void> {
  const saved = await readSaved();
  const to = await connection(saved);
  if (!to || !saved.joined) { location.href = 'setup.html'; return; }
  const { deviceId, childName } = saved.joined;
  const link = { ...to, fetch: ourFetch };
  const client = createClient(link);
  const call: Call = (name, input) => client(name, input, AbortSignal.timeout(20_000));
  /** Pictures still on this laptop, by id. */
  const here = new Map<string, { full: string; small: string | null }>();

  async function whenAway(wanted: string | null): Promise<DayView | null> {
    const { keptDays } = saved;
    const shelf = new DatabaseShelf();
    const [waiting, unsent] = [(await shelf.newest(deviceId, 30)).reverse(), await shelf.gaps(deviceId, 500)];
    const oldest = waiting[0];
    if (keptDays === null || !oldest) return null;
    // The household's, so that the times do not change when home answers. This laptop's may be another, or not set up yet.
    const timeZone = saved.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const today = localDate(new Date(Date.now() + saved.clockOffsetMs).toISOString(), timeZone);
    const days = [...new Set(waiting.map((m) => localDate(m.at, timeZone)))].reverse();
    const shown = wanted ?? today;
    const minutes = waiting.filter((m) => localDate(m.at, timeZone) === shown).map((m): Minute => ({ ...m, windows: m.windows.map((w) => {
      if (!w.pictured) return w;
      const { id, takenAt, full, small } = w.picture;
      here.set(id, { full, small });
      return { ...w, picture: { id, takenAt, hasSmall: small !== null } };
    }) }));
    // Missed minutes count here too, or this would look like one unbroken run.
    const gaps = unsent.filter((g) => Date.parse(g.to) > Date.parse(oldest.at) && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
    return { childName, localDate: shown, today, days, timeZone, keptDays, laptops: [{ deviceId, name: 'This laptop', minutes, gaps }], callRules: saved.callRules, ...(saved.copyMessages !== null && { copyMessages: saved.copyMessages }), helpLine: saved.helpLine ?? noHelpLine };
  }

  startChildPage({
    root: document.getElementById('app')!, helpLine: saved.helpLine, call, whenAway, controls: myControls(deviceId),
    tell: async () => {
      const message: TellMessage = { kind: 'tell' };
      const reply = await within(chrome.runtime.sendMessage<TellMessage, TellReply | undefined>(message), 25_000);
      if (!reply?.ok) throw new Error('Not saved');
      return reply.reached;
    },
    loadPicture: async (id, size) => {
      const kept = here.get(id)?.[size];
      return kept ? new Blob([Uint8Array.from(atob(kept), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) : fetchPicture(link, id, size, AbortSignal.timeout(20_000));
    },
  });
}

start().catch(async (error: unknown) => {
  const help = await readSaved().then((saved) => helpWords(saved.helpLine), () => null);
  document.body.textContent = `This page did not work. Please tell a grown-up. It is not your fault. ${help ? help + ' ' : ''}(${String(error)})`;
});
