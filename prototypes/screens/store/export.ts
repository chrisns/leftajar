import { minutesBetween } from '#contract';
import { activeHold } from './care.ts';
import { type Core, dayOf, iso, type Parent } from './core.ts';
import { missing } from './errors.ts';
import { openPicture } from './events.ts';
import { recordView } from './looks.ts';

const escape = (text: string): string => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * One file for a school or the police: the chosen pictures from something kept, untouched, with times, page, note and
 * fingerprints. It opens in any browser, needs no network and can be printed to PDF. Once saved it is no longer sealed.
 */
export async function exportHold(core: Core, parent: Parent, input: { childId: string; holdId: string; pictureIds: string[] }): Promise<string> {
  const hold = await activeHold(core, input.childId, input.holdId);
  const inHold = new Set(hold.fingerprints.map((f) => f.pictureId));
  if (input.pictureIds.some((id) => !inHold.has(id))) throw missing();
  const time = (moment: string): string => new Intl.DateTimeFormat('en-GB', { timeZone: core.home.timeZone, dateStyle: 'full', timeStyle: 'long' }).format(new Date(moment));

  const parts: { takenAt: string; html: string }[] = [];
  for (const id of new Set(input.pictureIds)) {
    const { file: { picture, base64 }, event } = await openPicture(core, input.childId, id);
    const pages = event.windows.flatMap((w) => (w.shown?.pictureId === id ? [w.shown.page] : []));
    const late = minutesBetween(picture.takenAt, event.receivedAt);
    const rows: [string, string][] = [
      ...pages.flatMap((page): [string, string][] => [['Page title', page.title], ['Address', page.url + (page.video ? ' (video ' + page.video + ')' : '')]]),
      ['Laptop\'s clock', time(picture.takenAt)], ['Reached our server', time(event.receivedAt) + (late > 5 ? ` (${late} minutes later)` : '')],
      ['SHA-256', picture.sha256], ['Picture id', picture.id],
    ];
    parts.push({ takenAt: picture.takenAt, html: `<section><img alt="" src="data:${picture.mime};base64,${base64}"><dl>${
      rows.map(([k, v]) => `<dt>${escape(k)}</dt><dd>${escape(v)}</dd>`).join('')}</dl></section>` });
  }
  parts.sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));
  const note = hold.because.kind === 'parent' ? `${hold.because.name} wrote: ${hold.because.note}` : 'Kept because the child asked for help.';
  const html = `<!doctype html><html lang="en-GB"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>Kept pictures</title>
<style>body{font:16px/1.5 sans-serif;max-width:60rem;margin:2rem auto;padding:0 1rem}img{max-width:100%;border:1px solid #888}section{break-inside:avoid;margin:2rem 0}
dt{font-weight:bold}dd{margin:0 0 .5rem;overflow-wrap:anywhere}</style>
<h1>Kept pictures</h1><p>${escape(note)}</p>
<p>${parts.length} of ${hold.fingerprints.length} kept pictures. Made by ${escape(parent.name)}, ${escape(time(iso(core.now())))}.</p>
<p>One picture is taken each minute, so shorter things are missed. A SHA-256 shows that a picture has not changed since it reached our server.
It does not prove who typed something. Names are as the page showed them.</p>
${parts.map((p) => p.html).join('\n')}</html>`;
  recordView(core, parent, { action: 'exported', childId: input.childId, subject: input.holdId, day: dayOf(core, hold.span.from), what: 'exported' });
  return html;
}
