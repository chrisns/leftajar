import { answerDays, cleanAsks } from './asks.ts';
import { cleanRules } from './rules.ts';
import { dayNow, type ControlCore } from './shared.ts';
import { dayMs, keptSince, messagesOn, readingOn } from '../core.ts';
import { recordDays } from '../clean-up.ts';
import { run, transaction } from '../db.ts';

/**
 * Must run BEFORE 0.1's own, which ends by emptying the write-ahead log: deleted rows also sit there. Words copied from
 * a page, or read in a picture, go with the row of their picture, or here if a parent keeps the picture for longer: they were only ever promised the usual days. Every read checks the age too, so nothing shows while it waits.
 */
export function cleanUpControl(core: ControlCore): void {
  const [oldest, now] = [keptSince(core), core.now()];
  transaction(core.db, () => {
    const { db } = core;
    // Turned off means gone, and not only hidden. This also runs at each start, before anybody is answered.
    for (const [table, isOn] of [['page_words', messagesOn], ['picture_words', readingOn]] as const) {
      const on = core.household.children.filter((c) => isOn(core, c.childId)).map((c) => c.childId);
      run(db, `DELETE FROM ${table} WHERE picture_id IN (SELECT id FROM pictures WHERE child_id NOT IN (${on.map(() => '?').join(', ')}))`, ...on);
    }
    for (const table of ['page_words', 'picture_words']) run(db, `DELETE FROM ${table} WHERE picture_id IN (SELECT id FROM pictures WHERE at <= ?)`, oldest);
    run(db, 'DELETE FROM counted WHERE at <= ?', oldest);
    run(db, 'DELETE FROM claims WHERE to_at <= ?', oldest);
    run(db, 'DELETE FROM answers WHERE to_at <= ?', oldest);
    // One for a day still to come counts towards the most that may be taken from it.
    run(db, 'DELETE FROM corrections WHERE to_at <= ? AND day < ?', oldest, dayNow(core));
    run(db, 'DELETE FROM orders WHERE ends_at <= ?', oldest);
    cleanAsks(core, oldest);
    run(db, 'DELETE FROM ask_answers WHERE at <= ?', now - answerDays * dayMs);
    run(db, 'DELETE FROM codes_used WHERE at <= ?', oldest);
    run(db, 'DELETE FROM searches WHERE at <= ?', oldest);
    // Never one that no parent has opened.
    run(db, 'DELETE FROM flags WHERE about_at <= ? AND seen_at IS NOT NULL', oldest);
    cleanRules(core, now - recordDays * dayMs);
  });
}
