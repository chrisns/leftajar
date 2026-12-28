import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
  Acknowledgement, CaptureEvent, correctionProblem, CorrectionInput, Day, describePage, groupIntoSessions, helpSites, Hold, isHeld,
  Label, mayForget, PageText, pageKey, routes, siteCovers, standingLabel, StoredEvent, Suggestion, UploadMinute,
} from '#contract';
import { SkipReason } from '#contract/laptop-only';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { day, deviceId, events } from '#fixtures';
import { uploads } from '#fixtures/uploads';

const at = (time: string): string => `2026-12-15T${time}:00Z`;
const first = uploads[0]!.event;
const twoWindows = uploads.find((u) => u.event.windows.length === 2)!.event;
const outside = uploads.find((u) => u.event.note)!.event;

describe('the invented day', () => {
  test('every upload parses and is unchanged', () => {
    for (const upload of uploads) expect(UploadMinute.parse(JSON.parse(JSON.stringify(upload)))).toEqual(upload);
  });
  test('fingerprints match the picture files', () => {
    for (const { event, files } of uploads) for (const file of files) {
      const hash = createHash('sha256').update(Buffer.from(file.base64, 'base64')).digest('hex');
      expect(event.pictures.find((p) => p.id === file.pictureId)!.sha256).toBe(hash);
    }
  });
  test('the contract and the day both bundle for a browser', async () => {
    const result = await build({
      stdin: { contents: "export * from '#contract'; export { day } from '#fixtures';", resolveDir: new URL('../review-a', import.meta.url).pathname },
      bundle: true, platform: 'browser', format: 'esm', write: false, logLevel: 'silent',
    });
    expect(result.errors).toEqual([]);
  });
  test('the whole day parses and is unchanged', () => expect(Day.parse(JSON.parse(JSON.stringify(day)))).toEqual(day));
  test('a day naming an unknown event is refused', () => {
    expect(Day.safeParse({ ...day, events: day.events.slice(1) }).success).toBe(false);
  });
  test('a day holding another child\'s record is refused', () => {
    expect(Day.safeParse({ ...day, looks: [{ ...day.looks[0], childId: 'kit' }] }).success).toBe(false);
  });
});

describe('gaps say nothing', () => {
  const cells = groupIntoSessions(events)[0]!.cells;
  test('a help-site minute and a failed minute are the same but for the time', () => {
    const [help, failed] = ['16:07', '16:08'].map((time) => cells.find((c) => c.minute === at(time))!);
    expect(help).toEqual({ kind: 'gap', minute: at('16:07'), outsideChrome: false });
    expect({ ...failed, minute: '' }).toEqual({ ...help, minute: '' });
  });
  test('an empty minute cannot be sent', () => {
    expect(CaptureEvent.safeParse({ ...first, pictures: [], windows: [], alsoOpen: [] }).success).toBe(false);
  });
  test('an outside-Chrome minute cannot mention any window or page', () => {
    expect(CaptureEvent.safeParse(outside).success).toBe(true);
    expect(CaptureEvent.safeParse({ ...outside, windows: [twoWindows.windows[1]] }).success).toBe(false);
    expect(CaptureEvent.safeParse({ ...outside, alsoOpen: twoWindows.alsoOpen }).success).toBe(false);
  });
  test('no reason, page or count can be added to an event or a grey box', () => {
    const grey = twoWindows.windows[1]!;
    expect(grey.shown).toBeNull();
    for (const reason of SkipReason.options) {
      expect(CaptureEvent.safeParse({ ...first, reason }).success).toBe(false);
      expect(CaptureEvent.safeParse({ ...first, note: reason }).success).toBe(false);
      expect(CaptureEvent.safeParse({ ...twoWindows, windows: [twoWindows.windows[0], { ...grey, reason }] }).success).toBe(false);
    }
    expect(CaptureEvent.safeParse({ ...first, skipped: 2 }).success).toBe(false);
  });
  test('outside capture/, only this test touches the reasons', () => {
    const root = new URL('../', import.meta.url);
    const users = ['contract', 'store', 'find', 'review-a', 'review-b', 'fixtures'].flatMap((dir) =>
      readdirSync(new URL(dir, root), { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|mjs|js)$/.test(f)).map((f) => dir + '/' + f))
      .filter((f) => /laptop-only|SkipReason/.test(readFileSync(new URL(f, root), 'utf8')));
    expect(users.sort()).toEqual(['contract/contract.test.ts', 'contract/laptop-only.ts']);
  });
  test('a private stretch of five minutes splits the session, like a shut lid', () => {
    const without = (...times: string[]) => events.filter((e) => !times.some((t) => e.minute === at(t)));
    expect(groupIntoSessions(events)).toHaveLength(2);
    expect(groupIntoSessions(without('16:09', '16:10'))).toHaveLength(2 /* 4 missing: 16:07 to 16:10 */);
    expect(groupIntoSessions(without('16:09', '16:10', '16:11'))).toHaveLength(3 /* 5 missing */);
  });
});

describe('capture events', () => {
  test('a whole-screen picture is refused while a window must not be pictured', () => {
    const picture = { ...twoWindows.pictures[0]!, source: { kind: 'whole-screen' as const, displayId: 'd1' } };
    expect(CaptureEvent.safeParse({ ...twoWindows, pictures: [picture] }).success).toBe(false);
    expect(CaptureEvent.safeParse({ ...twoWindows, pictures: [picture], windows: [twoWindows.windows[0]] }).success).toBe(true);
    // An Android app over an empty desktop: a picture with no Chrome window at all.
    expect(CaptureEvent.safeParse({ ...twoWindows, pictures: [picture], windows: [] }).success).toBe(true);
  });
  test('a window picture needs its window, and the minute must match', () => {
    expect(CaptureEvent.safeParse({ ...first, windows: [] }).success).toBe(false);
    expect(CaptureEvent.safeParse({ ...first, minute: at('16:01') }).success).toBe(false);
  });
  test('the timer is the only trigger', () => expect(CaptureEvent.safeParse({ ...first, why: 'page-change' }).success).toBe(false));
  test('two pictures in one minute are both kept, and order of arrival does not matter', () => {
    const slipped = StoredEvent.parse({ ...events[0]!, id: 'e-extra' });
    const sessions = groupIntoSessions([slipped, ...events]);
    expect(sessions[0]!.cells[0]).toMatchObject({ eventIds: expect.arrayContaining(['e-extra', events[0]!.id]) });
    expect(groupIntoSessions([...events].reverse())).toEqual(groupIntoSessions(events));
  });
  test('two laptops never share a session', () => {
    const other = events.map((e) => ({ ...e, id: 'x' + e.id, deviceId: 'laptop-2' }));
    expect(groupIntoSessions([...events, ...other]).map((s) => s.deviceId).sort()).toEqual([deviceId, deviceId, 'laptop-2', 'laptop-2']);
  });
});

describe('pages', () => {
  test('searches and fragments are dropped; the video id is kept', () => {
    expect(describePage('https://search.example/find?q=private#x', 'Results')).toEqual({ url: 'https://search.example/find', title: 'Results', video: null });
    expect(pageKey(describePage('https://www.youtube.com/watch?v=abc123&list=zz', 'A')!)).toBe('https://www.youtube.com/watch#abc123');
    expect(describePage('chrome://settings/', 'Settings')).toBeNull();
  });
  test('help sites cover their subdomains and nothing that only looks like them', () => {
    const covered = (url: string) => helpSites.some((s) => siteCovers(s, url));
    expect(covered('https://www.childline.org.uk/get-support/')).toBe(true);
    expect(covered('https://notchildline.org.uk/')).toBe(false);
    expect(covered('https://childline.org.uk.example/')).toBe(false);
  });
});

describe('page text', () => {
  test('unreadable cannot carry an empty list', () => {
    const shut = { state: 'panel-shut' };
    expect(PageText.safeParse({ comments: { state: 'unreadable', messages: [] }, chat: shut }).success).toBe(false);
    expect(PageText.safeParse({ comments: { state: 'read', messages: [], cutShort: false }, chat: shut }).success).toBe(true);
  });
});

describe('acknowledgement', () => {
  const saved = first.pictures.map((p) => ({ pictureId: p.id, sha256: p.sha256 }));
  const forget = (ack: unknown) => mayForget(first, Acknowledgement.parse(ack));
  test('forget only what is safely stored or refused for good', () => {
    expect(forget({ eventId: first.id, result: 'have-it', saved, refused: [] })).toBe(true);
    expect(forget({ eventId: first.id, result: 'have-it', saved: [], refused: [saved[0]!.pictureId] })).toBe(true);
    expect(forget({ eventId: first.id, result: 'have-it', saved: [], refused: [] })).toBe(false);
    expect(forget({ eventId: first.id, result: 'discard' })).toBe(true);
    expect(forget({ eventId: first.id, result: 'retry', afterSeconds: 60 })).toBe(false);
    expect(forget({ eventId: 'other', result: 'have-it', saved, refused: [] })).toBe(false);
    expect(forget({ eventId: first.id, result: 'have-it', saved: [{ ...saved[0], sha256: '0'.repeat(64) }], refused: [] })).toBe(false);
  });
  test('an upload with a missing file is refused', () => {
    expect(UploadMinute.safeParse({ event: first, files: [] }).success).toBe(false);
  });
});

describe('homework or own interest', () => {
  const span = { deviceId, from: at('16:09'), to: at('16:19') };
  const label = (id: string, who: 'child' | 'Jo' | 'Mal', name: Label['label'], time: string): Label => Label.parse({
    id, childId: 'nell', span, label: name, at: at(time), setBy: who === 'child' ? { who, words: null } : { who: 'parent', name: who },
  });
  const stands = (...labels: Label[]) => standingLabel(labels, deviceId, at('16:10'))?.id ?? null;

  test('software cannot set a label', () => {
    expect(Label.safeParse({ ...label('a', 'child', 'homework', '17:00'), setBy: { who: 'software' } }).success).toBe(false);
  });
  test('whose answer stands', () => {
    const child = label('child', 'child', 'homework', '16:10');
    expect(stands()).toBeNull();
    expect(stands(child)).toBe('child');
    expect(stands(child, label('jo', 'Jo', 'personal', '18:00'))).toBe('jo');
    expect(stands(child, label('jo', 'Jo', 'not-sure', '18:00'))).toBe('child');
    const [yes, no] = [label('jo', 'Jo', 'homework', '18:00'), label('mal', 'Mal', 'personal', '18:05')];
    expect([stands(child, yes, no), stands(no, yes, child)]).toEqual(['jo', 'jo']);
    expect(stands(yes, no, label('jo2', 'Jo', 'personal', '18:10'))).not.toBe('jo');
    expect(standingLabel([yes], deviceId, at('16:19'))).toBeNull();
    expect(standingLabel([yes], 'laptop-2', at('16:10'))).toBeNull();
  });

  const good = day.suggestions[0]!;
  test('a suggestion cannot carry minutes or a score', () => {
    expect(Suggestion.safeParse(good).success).toBe(true);
    expect(Suggestion.safeParse({ ...good, minutes: 6 }).success).toBe(false);
    expect(Suggestion.safeParse({ ...good, score: 0.9 }).success).toBe(false);
  });
  test('thin or mixed evidence can only say cannot-tell', () => {
    const one = { ...good, says: 'personal', changedAt: null, reasons: good.reasons.slice(0, 1) };
    expect(Suggestion.safeParse(one).success).toBe(false);
    expect(Suggestion.safeParse({ ...one, says: 'cannot-tell' }).success).toBe(true);
    expect(Suggestion.safeParse({ ...one, reasons: good.reasons, pictures: 4 }).success).toBe(false);
    expect(Suggestion.safeParse({ ...one, reasons: [...good.reasons, { ...good.reasons[0], kind: 'returned-to-schoolwork' }] }).success).toBe(false);
  });

  test('minutes move only on a parent\'s own label, inside it, and taking is off by default', () => {
    const correct = (labelId: string, kind: 'give-back' | 'take', more = {}) => CorrectionInput.parse(
      { id: 'c', childId: 'nell', span, labelId, kind, minutes: 5, appliesOn: '2026-12-15', suggestionShown: null, ...more });
    const labels = [label('child', 'child', 'homework', '16:10'), label('yes', 'Jo', 'homework', '18:00'), label('no', 'Mal', 'personal', '18:00')];
    expect(correctionProblem(correct('yes', 'give-back'), labels, false)).toBeNull();
    expect(correctionProblem(correct('child', 'give-back'), labels, false)).toContain('parent');
    expect(correctionProblem(correct('no', 'give-back'), labels, false)).toContain('homework');
    expect(correctionProblem(correct('no', 'take'), labels, false)).toContain('turned off');
    expect(correctionProblem(correct('no', 'take'), labels, true)).toBeNull();
    expect(correctionProblem(correct('yes', 'give-back', { span: { ...span, to: at('16:30') } }), labels, false)).toContain('Outside');
    expect(CorrectionInput.safeParse({ ...correct('yes', 'give-back'), minutes: 11 }).success).toBe(false);
  });
});

describe('keeping and who may ask', () => {
  test('a hold covers late arrivals, ends when released, and is reviewed within 90 days', () => {
    const hold = day.holds[0]!;
    expect(isHeld([hold], deviceId, at('16:11'))).toBe(true);
    expect(isHeld([hold], deviceId, at('16:12'))).toBe(false);
    expect(isHeld([{ ...hold, released: { by: 'Jo', at: at('18:00') } }], deviceId, at('16:06'))).toBe(false);
    expect(Hold.safeParse({ ...hold, reviewOn: '2027-06-01' }).success).toBe(false);
    expect(Hold.safeParse({ ...hold, reviewOn: '2027-06-01', renewedAt: '2027-03-10T18:00:00Z' }).success).toBe(true);
  });
  test('no laptop call can name a child, a person or a time of asking', () => {
    for (const [name, r] of Object.entries(routes)) {
      if (r.caller !== 'laptop') continue;
      const keys = Object.keys((r.input as unknown as { shape: object }).shape);
      expect({ name, bad: keys.filter((k) => ['childId', 'deviceId', 'by', 'setBy', 'at'].includes(k)) }).toEqual({ name, bad: [] });
    }
  });
});
