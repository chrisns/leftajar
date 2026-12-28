import {
  addMinutes, correctionProblem, type Input, type Label, minutesBetween, MinutesCorrection, Span, standingLabel, type Suggestion,
} from '#contract';
import { type Caller, childOf, type Core, dayOf, iso, type Laptop, type Parent, requireDevice, secretOf } from './core.ts';
import { all, get, run } from './db.ts';
import { StoreError } from './errors.ts';

type LabelRow = { id: string; device_id: string; from_minute: string; to_minute: string; at: number; sealed: Uint8Array };

async function saveLabel(core: Core, caller: Caller, childId: string, label: Pick<Label, 'id' | 'span' | 'label' | 'setBy'>): Promise<Label> {
  requireDevice(core, childId, label.span.deviceId);
  const digest = core.vault.digest(secretOf(caller), label);
  const before = get<{ digest: string; at: number }>(core.db, 'SELECT digest, at FROM labels WHERE child_id = ? AND id = ?', childId, label.id);
  if (before && before.digest !== digest) throw new StoreError('conflict', 'That id was used for something else');
  const at = before?.at ?? core.now();
  if (!before) {
    const sealed = await core.vault.sealJson({ label: label.label, setBy: label.setBy });
    run(core.db, `INSERT INTO labels (child_id, id, device_id, from_minute, to_minute, local_date, at, digest, sealed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      childId, label.id, label.span.deviceId, label.span.from, label.span.to, dayOf(core, label.span.from), at, digest, sealed);
  }
  return { ...label, childId, at: iso(at) };
}

/** Changes no minutes. Works while the pictures are locked. */
export function sayWhatFor(core: Core, laptop: Laptop, input: Input<'sayWhatFor'>): Promise<Label> {
  const span = Span.safeParse({ deviceId: laptop.deviceId, from: input.from, to: input.to });
  if (!span.success) throw new StoreError('bad-request', 'Not a stretch of time');
  return saveLabel(core, laptop, laptop.childId, { id: input.id, span: span.data, label: input.label, setBy: { who: 'child', words: input.words } });
}
export function labelByParent(core: Core, parent: Parent, input: Input<'label'>): Promise<Label> {
  childOf(core, input.childId);
  return saveLabel(core, parent, input.childId, { id: input.id, span: input.span, label: input.label, setBy: { who: 'parent', name: parent.name } });
}

export async function labelsWhere(core: Core, childId: string, where: string, ...values: string[]): Promise<Label[]> {
  const rows = all<LabelRow>(core.db, `SELECT id, device_id, from_minute, to_minute, at, sealed FROM labels WHERE child_id = ? AND ${where} ORDER BY at, rowid`, childId, ...values);
  const labels: Label[] = [];
  for (const row of rows) {
    labels.push({
      id: row.id, childId, span: { deviceId: row.device_id, from: row.from_minute, to: row.to_minute }, at: iso(row.at),
      ...await core.vault.openJson(row.sealed) as Pick<Label, 'label' | 'setBy'>,
    });
  }
  return labels;
}

type CorrectionRow = {
  id: string; device_id: string; from_minute: string; to_minute: string; label_id: string; kind: 'give-back' | 'take';
  minutes: number; applies_on: string; by_name: string; at: number; suggestion_sealed: Uint8Array | null;
};
async function toCorrection(core: Core, childId: string, row: CorrectionRow): Promise<MinutesCorrection> {
  return MinutesCorrection.parse({
    id: row.id, childId, span: { deviceId: row.device_id, from: row.from_minute, to: row.to_minute }, labelId: row.label_id, kind: row.kind,
    minutes: row.minutes, appliesOn: row.applies_on, by: row.by_name, at: iso(row.at),
    suggestionShown: row.suggestion_sealed ? await core.vault.openJson(row.suggestion_sealed) as Suggestion : null,
  });
}
export async function correctionsOn(core: Core, childId: string, localDate: string): Promise<MinutesCorrection[]> {
  const rows = all<CorrectionRow>(core.db, 'SELECT * FROM corrections WHERE child_id = ? AND local_date = ? ORDER BY at, rowid', childId, localDate);
  const found: MinutesCorrection[] = [];
  for (const row of rows) found.push(await toCorrection(core, childId, row));
  return found;
}

/** Writes one line. It never changes the first count: the clock adds these lines up for itself. */
export async function correctMinutes(core: Core, parent: Parent, input: Input<'correctMinutes'>): Promise<MinutesCorrection> {
  const { childId, span } = input;
  childOf(core, childId);
  requireDevice(core, childId, span.deviceId);
  const digest = core.vault.digest(null, { by: parent.name, input });
  const before = get<CorrectionRow & { digest: string }>(core.db, 'SELECT * FROM corrections WHERE child_id = ? AND id = ?', childId, input.id);
  if (before) {
    if (before.digest !== digest) throw new StoreError('conflict', 'That id was used for something else');
    return toCorrection(core, childId, before);
  }

  const labels = await labelsWhere(core, childId, 'device_id = ? AND from_minute < ? AND ? < to_minute', span.deviceId, span.to, span.from);
  const problem = correctionProblem(input, labels, core.home.choices.mayTakeMinutes);
  if (problem) throw new StoreError('not-allowed', problem);
  const needed = input.kind === 'give-back' ? 'homework' : 'personal';
  for (let minute = span.from; minute < span.to; minute = addMinutes(minute, 1)) {
    if (standingLabel(labels, span.deviceId, minute)?.label !== needed) throw new StoreError('not-allowed', 'A later or stronger answer covers part of that stretch');
  }

  if (!core.ledger) throw new StoreError('not-built', 'The clock is not connected, so the minutes really charged cannot be checked');
  const used = await core.ledger(childId, span);
  if (used.charged < 0 || used.notCharged < 0 || used.charged + used.notCharged > minutesBetween(span.from, span.to)) throw new Error('The clock gave impossible minutes');
  // Earlier lines that touch this stretch count in full. That can refuse a fair one, but never gives the same minutes twice.
  const { given, taken } = get<{ given: number; taken: number }>(core.db, `SELECT
      COALESCE(SUM(CASE kind WHEN 'give-back' THEN minutes END), 0) AS given, COALESCE(SUM(CASE kind WHEN 'take' THEN minutes END), 0) AS taken
    FROM corrections WHERE child_id = ? AND device_id = ? AND from_minute < ? AND ? < to_minute`, childId, span.deviceId, span.to, span.from)!;
  const most = input.kind === 'give-back' ? used.charged + taken - given : used.notCharged + given - taken;
  if (input.minutes > most) throw new StoreError('not-allowed', input.kind === 'give-back' ? 'More minutes than were charged' : 'More minutes than were left uncharged');

  run(core.db, `INSERT INTO corrections (child_id, id, device_id, from_minute, to_minute, local_date, label_id, kind, minutes, applies_on, by_name, at, digest, suggestion_sealed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  childId, input.id, span.deviceId, span.from, span.to, dayOf(core, span.from), input.labelId, input.kind, input.minutes, input.appliesOn,
  parent.name, core.now(), digest, input.suggestionShown && await core.vault.sealJson(input.suggestionShown));
  return toCorrection(core, childId, get<CorrectionRow>(core.db, 'SELECT * FROM corrections WHERE child_id = ? AND id = ?', childId, input.id)!);
}
