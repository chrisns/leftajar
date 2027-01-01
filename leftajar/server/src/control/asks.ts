import { createHash } from 'node:crypto';
import { decide } from '@leftajar/rules';
import { addDays, ApiError, covers, isHelpSite, playDay, type Ask, type AskAnswer, type AskAnswerInput, type ChildControl, type Laptop } from '@leftajar/contract';
import { addNew, ordersNow } from './orders.ts';
import { addSite, mustBeOpenable, noRules, rulesOn } from './rules.ts';
import { close, dayNow, endOfDay, open, parent, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { dayMs, iso, keptSince, record } from '../core.ts';

type Row = { id: string; laptop_id: string; child_id: string; at: number; sealed: Uint8Array };
type AnswerRow = { ask_id: string; child_id: string; by_parent: string; at: number; sealed: Uint8Array };
/** What an answer is kept for, whatever the days of the pictures. So it holds no address: only a print of the whole, to know the same answer again. */
export const answerDays = 7;
const aboutAsk = (id: string): string => `ask:${id}`;
const askFrom = (core: ControlCore, row: Row): Ask => open<Ask>(core, row.sealed, aboutAsk(row.id));
/** Kept before its site was put on the help list. Nobody is shown it, and one such row would make the whole reply to the parents fail. */
const isForHelp = (ask: Ask): boolean => ask.kind === 'site' && isHelpSite(ask.url);
const aboutAnswer = (id: string): string => `ask-answer:${id}`;
type KeptAnswer = Pick<AskAnswerInput, 'says' | 'note'> & { /** Not there in a row from before 0.3, which has the whole answer. */ print?: string };
const printOf = (input: AskAnswerInput): string => createHash('sha256').update(JSON.stringify(input)).digest('hex');
const answerFrom = (core: ControlCore, row: AnswerRow): { print: string; answer: AskAnswer } => {
  const input = open<KeptAnswer>(core, row.sealed, aboutAnswer(row.ask_id));
  return { print: input.print ?? printOf(input as unknown as AskAnswerInput), answer: { askId: row.ask_id, says: input.says, note: input.note, by: row.by_parent, at: iso(row.at) } };
};

export function saveAsk(core: ControlCore, laptop: Laptop, ask: Ask): void {
  const at = Math.min(Date.parse(ask.at), core.now());
  if (at <= keptSince(core)) return;
  transaction(core.db, () => {
    const before = get<Row>(core.db, 'SELECT * FROM asks WHERE id = ?', ask.id);
    if (before && before.laptop_id !== laptop.deviceId) throw new ApiError('bad-request', 'That id was used before');
    if (!before) run(core.db, 'INSERT INTO asks (id, laptop_id, child_id, at, sealed) VALUES (?, ?, ?, ?, ?)', ask.id, laptop.deviceId, laptop.childId, at, close(core, ask, aboutAsk(ask.id)));
  });
}

/** The first answer wins. A yes does its work in the same step, so there is never a yes with nothing behind it. Gives back the child it is for. */
export function answerAsk(core: ControlCore, by: string, input: AskAnswerInput): { childId: string; answer: AskAnswer } {
  return transaction(core.db, () => {
    const row = get<Row>(core.db, 'SELECT * FROM asks WHERE id = ? AND at > ?', input.askId, keptSince(core));
    const ask = row && askFrom(core, row);
    if (!ask || isForHelp(ask)) throw new ApiError('not-found', 'No such question');
    const before = get<AnswerRow>(core.db, 'SELECT * FROM ask_answers WHERE ask_id = ?', input.askId);
    if (before) {
      const first = answerFrom(core, before);
      if (before.by_parent === by && first.print === printOf(input)) return { childId: row.child_id, answer: first.answer };
      throw new ApiError('conflict', `${before.by_parent} has already said ${first.answer.says}`);
    }
    if (input.says === 'yes') sayYes(core, by, row.child_id, ask, input);
    const answer: AnswerRow = { ask_id: row.id, child_id: row.child_id, by_parent: by, at: core.now(), sealed: close(core, { says: input.says, note: input.note, print: printOf(input) } satisfies KeptAnswer, aboutAnswer(row.id)) };
    run(core.db, 'INSERT INTO ask_answers (ask_id, child_id, by_parent, at, sealed) VALUES (?, ?, ?, ?, ?)', answer.ask_id, answer.child_id, by, answer.at, answer.sealed);
    const gave = [...(input.minutes === null ? [] : [`${input.minutes} minutes`]), ...(input.open === null ? [] : [`a site as ${input.open.as}, ${input.open.until === null ? 'always' : 'until ' + input.open.until}`])];
    record(core, parent(by), 'answered-ask', row.child_id, [input.says, ...gave].join(', '));
    return { childId: row.child_id, answer: answerFrom(core, answer).answer };
  });
}

function sayYes(core: ControlCore, by: string, childId: string, ask: Ask, { minutes, open: opened }: AskAnswerInput): void {
  // Otherwise the child would read "yes" and find the page still shut.
  if (ask.kind === 'site' && (!opened || !covers(opened.site, ask.url))) throw new ApiError('bad-request', 'A yes must open the page they asked for');
  if (ask.kind === 'time' && minutes === null) throw new ApiError('bad-request', 'A yes must give some minutes');
  const rules = rulesOn(core, childId, dayNow(core));
  if (!rules) throw noRules();
  if (minutes !== null) addNew(core, by, childId, { kind: 'give', day: dayNow(core), minutes });
  if (!opened) return;
  const { site, as, until } = opened;
  if (until === null) {
    // Only a time ask gets here without a page: then the site itself is what must open.
    addSite(core, by, childId, { ...site, kind: as }, ask.kind === 'site' ? ask.url : `https://${site.domain}${site.path ?? '/'}`, ask.kind === 'site' ? ask.title : null);
    return;
  }
  if (Date.parse(until) <= core.now()) throw new ApiError('bad-request', 'That time has passed');
  mustBeOpenable(core, rules, { ...site, kind: as });
  const order = { kind: 'open-site' as const, site, as, from: iso(core.now()), to: until };
  if (ask.kind === 'site') {
    // Asked of the same engine as the laptop has. A closer rule or a closer order may still shut that very page.
    const orders = [...ordersNow(core, childId), { id: 'this', by, at: order.from, what: order }];
    const { site: found } = decide({ rules, now: order.from, url: ask.url, orders, used: null, claim: null });
    if (found === 'closed' || found === 'ask') throw new ApiError('bad-request', 'Another rule would still shut the page they asked for');
  }
  addNew(core, by, childId, order);
}

/** For the child, who may have been away when it was given. */
export const recentAnswers = (core: ControlCore, childId: string): AskAnswer[] =>
  all<AnswerRow>(core.db, 'SELECT * FROM ask_answers WHERE child_id = ? AND at > ? ORDER BY at, rowid', childId, core.now() - answerDays * dayMs).map((r) => answerFrom(core, r).answer);

/** For a parent: every one still waiting, oldest first, then today's answered ones. One about time is only for its own day, as on the laptop. */
export function asksToShow(core: ControlCore, childId: string): ChildControl['asks'] {
  const dayBegan = endOfDay(addDays(dayNow(core), -1), core.household.timeZone);
  const answers = new Map(all<AnswerRow>(core.db, 'SELECT * FROM ask_answers WHERE child_id = ?', childId).map((r) => [r.ask_id, r]));
  const asks = all<Row>(core.db, 'SELECT * FROM asks WHERE child_id = ? AND at > ? ORDER BY at, rowid', childId, keptSince(core))
    .map((row) => ({ row, ask: askFrom(core, row), answered: answers.get(row.id) })).filter(({ ask, answered }) => !isForHelp(ask) && (!answered || answered.at >= dayBegan));
  return [...asks.filter((a) => !a.answered), ...asks.filter((a) => a.answered)]
    .map(({ row, ask, answered }) => ({ ask, deviceId: row.laptop_id, answer: answered ? answerFrom(core, answered).answer : null }))
    .filter(({ ask, answer }) => answer !== null || ask.kind !== 'time' || playDay(ask.at, core.household.timeZone) >= dayNow(core));
}

/** Any answer stays its week: it names no site. */
export function cleanAsks(core: ControlCore, oldest: number): void {
  run(core.db, 'DELETE FROM asks WHERE at <= ?', oldest);
  for (const row of all<Row>(core.db, 'SELECT * FROM asks')) if (isForHelp(askFrom(core, row))) run(core.db, 'DELETE FROM asks WHERE id = ?', row.id);
}
