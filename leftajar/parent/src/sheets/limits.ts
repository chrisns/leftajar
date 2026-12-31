import { ClockTime, dayType, mostFunMinutes, RulesDraft, rulesFor, type DayType } from '@leftajar/contract';
import { html, type Html } from '../html.ts';
import { newestRules, senderFor, waitingRules, type Host, type ShownChild } from '../host.ts';
import { problemWith } from '../judge.ts';
import { differences, edited, firstRules, limitsOf, withLimits, type Edit } from '../saving.ts';
import { dayWords, minutesOf, siteWords, tomorrowOf, trustWords, unlistedWords } from '../say.ts';
import { longDate } from '../times.ts';
import { chips, field, stepper, well, type Sheet } from '../sheet.ts';

type Night = keyof RulesDraft['nights'];
const dayNames: Record<DayType, string> = { school: 'School days', weekend: 'Weekends', holiday: 'Holidays' };
const at = (type: DayType) => `On ${dayNames[type].toLowerCase()}`;
const shutsAtFirst = { beforeSchool: '20:00', other: '20:30' } as const;

/** Every child at once. No childId is empty. */
export const everyone = '';
/** What is changed and not saved yet, by childId, or `everyone`. */
export type KeptEdits = Map<string, Map<string, Edit>>;
const list = (names: readonly string[]): string => names.join(' and ');

/**
 * Limits, for one child or for all of them at once. Every change is kept by name until it is saved, so closing by mistake loses
 * nothing, and another parent's save in the meantime is built on and not undone.
 *
 * Home keeps each child's own rules, and a laptop knows of no other. "Everyone" makes the same change to each, so what one child has
 * that is different stays so until a parent changes that very thing for everyone.
 */
export function limitsSheet(host: Host, startWith: string, keptEdits: KeptEdits): Sheet {
  let who = startWith;
  /** Whose are saved already, in a save for everyone that did not get to the end. */
  let through: string[] = [];
  const sender = senderFor(host, (e) => {
    const some = through.length > 0 ? ` ${list(through)}: saved already.` : '';
    if (e.code === 'conflict') return `The other parent has just changed these limits. Your changes are still here, now on top of theirs.${some} Look, then save again.`;
    return some && e.code === 'bad-request' ? `Home would not do this: ${e.message}.${some}` : null;
  });
  const editsOf = (whose: string): Map<string, Edit> => { const all = keptEdits.get(whose) ?? new Map<string, Edit>(); keptEdits.set(whose, all); return all; };
  const whose = (): readonly ShownChild[] => (who === everyone ? host.children() : [host.child(who)]);
  /** Whose numbers are on show: for everyone, those of the first child who has any. */
  const shown = (): ShownChild => whose().find((c) => newestRules(c.control) !== null) ?? whose()[0]!;
  const control = () => shown().control;
  const without = (): ShownChild[] => whose().filter((c) => newestRules(c.control) === null);
  /** A child with none starts from those on show, sites as well. Not the calendar, which Home Assistant sends for each child. */
  const startOf = (child: ShownChild): RulesDraft => {
    const [rules, model] = [newestRules(child.control), newestRules(control())];
    if (rules) return rules;
    const first = firstRules(host.timeZone(), child.control.day);
    return model ? { ...RulesDraft.parse(model), calendar: first.calendar } : first;
  };
  const start = (): RulesDraft => startOf(shown());
  const draftOf = (child: ShownChild): RulesDraft => edited(startOf(child), editsOf(who).values());
  const draft = (): RulesDraft => draftOf(shown());
  /** Is there nothing to save for this child? One whose newest only start tomorrow has something, if these are to start today. */
  const isDone = (child: ShownChild): boolean => {
    const newest = newestRules(child.control);
    return newest !== null && (from === 'tomorrow' || newest === rulesFor(child.control.rules, child.control.day)) && JSON.stringify(RulesDraft.parse(newest)) === JSON.stringify(RulesDraft.parse(draftOf(child)));
  };
  const unchanged = (): boolean => editsOf(who).size === 0 && without().length === 0;
  let showing: DayType = dayType(start().calendar, control().day);
  let from: 'today' | 'tomorrow' = 'tomorrow';
  /** Times half typed are not times yet. */
  const wrongTimes = new Map<string, string>();

  const setTime = (key: string, value: string, set: (draft: RulesDraft, time: string) => void): void => {
    if (!ClockTime.safeParse(value).success) { wrongTimes.set(key, value); return; }
    wrongTimes.delete(key);
    editsOf(who).set(key, (d) => { set(d, value); });
  };
  const time = (key: string, label: string, value: string): Html => html`<div data-key="${key}">${field(key, label, wrongTimes.get(key) ?? value, { type: 'time' })}</div>`;

  function problem(): string | null {
    if (wrongTimes.size > 0) return 'One of the times is missing or not between 04:00 and 23:59.';
    for (const child of whose()) {
      const read = RulesDraft.safeParse(draftOf(child));
      const wrong = read.success ? problemWith(read.data) : read.error.issues[0]!.message + '.';
      if (wrong) return whose().length > 1 ? `${child.name}: ${wrong}` : wrong;
    }
    return null;
  }
  function holidays(child: ShownChild): Html {
    const { calendar } = startOf(child);
    const coming = calendar.daysOff.filter((d) => d.dates.to >= child.control.day).sort((a, b) => a.dates.from.localeCompare(b.dates.from));
    return html`<div class="ask-row" data-key="holidays-${child.childId}"><h3>Days with no school${whose().length > 1 && `, ${child.name}`}</h3>
      <p class="soft">${coming.length === 0 && 'None is coming up, so Monday to Friday are school days. '}They come from the calendar chosen for ${child.name} in Home Assistant, in Leftajar's settings, under Change child.${calendar.terms.length > 0 && ` Term dates are known until ${longDate(calendar.knownUntil)} ${calendar.knownUntil.slice(0, 4)}. After that, Monday to Friday count as school days.`}</p></div>
      ${coming.length > 0 && html`<ul class="list" data-key="days-off-${child.childId}">${coming.map((d) => html`<li data-key="${d.name + d.dates.from}"><span><b>${d.name}</b><small>${d.dates.from === d.dates.to ? longDate(d.dates.from) : `${longDate(d.dates.from)} to ${longDate(d.dates.to)}`}</small></span></li>`)}</ul>`}`;
  }

  /** Before a change for everyone: who is not like the one on show, and in what. */
  function apart(): Html | false {
    const others = whose().filter((c) => c !== shown() && newestRules(c.control) !== null).map((c) => ({ name: c.name, what: differences(draft(), draftOf(c)) })).filter((o) => o.what.length > 0);
    return others.length > 0 && html`<div class="heads-up" data-key="apart"><p>These are ${shown().name}'s.${others.map((o) => ` ${o.name} has something different for: ${o.what.join(', ')}.`).join('')}</p>
      <p>That stays different, unless you change it here.</p><button type="button" class="quiet" data-tap="same">Give everyone ${shown().name}'s</button></div>`;
  }
  const words = (child: ShownChild): string => dayWords(draftOf(child), from === 'today' ? child.control.day : tomorrowOf(child.control.day)).join(' ');

  return {
    title: () => (who === everyone ? "Everyone's limits" : `${host.child(who).name}'s limits`),
    body: () => {
      const { name } = shown();
      const none = without();
      const kept = editsOf(who);
      const rules = draft();
      const first = newestRules(control()) === null;
      const plan = rules.days[showing];
      const { beforeSchool, other } = rules.nights;
      const waiting = waitingRules(control());
      return html`${host.children().length > 1 && chips('who', 'Who for?', [{ value: everyone, words: 'Everyone' }, ...host.children().map((c) => ({ value: c.childId, words: c.name }))], who)}
        ${who === everyone && html`<p class="soft">The same limits for each child. Each has their own minutes to use.</p>`}
        ${apart()}
        ${!first && none.length > 0 && html`<p class="heads-up">${list(none.map((c) => c.name))} ${none.length > 1 ? 'have' : 'has'} no limits yet. Saving gives ${none.length > 1 ? 'them' : 'that child'} ${name}'s, with the same list of sites.</p>`}
        ${first && html`<p class="heads-up">${who === everyone ? 'Nobody has limits' : `${name} has no limits`} yet: nothing is counted or shut. These numbers are only a place to start.</p>
          <p class="soft">These sites start as fun: ${rules.sites.map(siteWords).join(', ')}. After saving, add other games and the sites school sets.</p>`}
        ${waiting && html`<p class="heads-up">${waiting.savedBy} has changed these, starting tomorrow. You are looking at tomorrow's.</p>`}
        ${chips('showing', 'Which days?', (Object.keys(dayNames) as DayType[]).map((d) => ({ value: d, words: dayNames[d] })), showing)}
        ${stepper('fun', `${at(showing)}, fun for`, minutesOf(plan.funMinutes), plan.funMinutes > 0, plan.funMinutes < mostFunMinutes)}
        ${time('opens-' + showing, `${at(showing)}, fun opens at`, plan.funOpens)}
        <div class="ask-row"><h3>Fun shuts at</h3>
        <div class="pair">${time('closes-beforeSchool', 'Before a school day', beforeSchool.funCloses)}${time('closes-other', 'Any other night', other.funCloses)}</div></div>
        ${chips('homework', 'Homework at night', [{ value: 'open', words: 'Never shuts' }, { value: 'shut', words: 'Shuts at a time' }], beforeSchool.laptopCloses === null && other.laptopCloses === null ? 'open' : 'shut')}
        ${(beforeSchool.laptopCloses !== null || other.laptopCloses !== null) && html`<div class="pair">${time('homework-beforeSchool', 'Before a school day', beforeSchool.laptopCloses ?? '')}${time('homework-other', 'Any other night', other.laptopCloses ?? '')}</div>`}
        <div class="ask-row"><h3>${rules.unlistedAfter ? 'Sites on no list' : "The child's two buttons"}</h3><p class="soft">${rules.unlistedAfter && rules.unlisted === 'either' ? unlistedWords(rules) + ' ' : ''}${trustWords(rules)}</p></div>
        ${stepper('trust', 'Free minutes a day', minutesOf(rules.trustMinutes), rules.trustMinutes > 0, rules.trustMinutes < 120)}
        ${chips('after', 'When they are gone, a site on no list', [{ value: 'uses-fun', words: 'Uses fun time' }, { value: 'stays-free', words: 'Stays free' }], rules.unlistedAfter ?? '')}
        ${chips('past', rules.unlistedAfter ? 'And a video marked "For school"' : 'When they are gone, "For school"', [{ value: 'stays-free', words: 'Stays free' }, { value: 'uses-fun', words: 'Uses fun time' }], rules.schoolPastTrust)}
        ${rules.unlistedAfter === undefined && chips('take', 'If it was not for school, may you take minutes?', [{ value: 'no', words: 'Never' }, { value: 'yes', words: 'Up to half a day' }], rules.mayTakeMinutes ? 'yes' : 'no')}
        ${chips('unlisted', 'A site on no list', [{ value: 'either', words: rules.unlistedAfter ? 'Free minutes first' : 'The child says' }, { value: 'just-play', words: 'Is fun' }, { value: 'ask', words: 'Ask first' }], rules.unlisted)}
        ${!(rules.unlistedAfter && rules.unlisted === 'either') && html`<p class="soft">${unlistedWords(rules)}</p>`}
        ${whose().map(holidays)}
        ${chips('from', 'Start', [{ value: 'tomorrow', words: 'Tomorrow' }, { value: 'today', words: 'Today' }], from)}
        ${kept.size > 0 && html`<button type="button" class="quiet wide" data-tap="undo">Throw away these changes</button>`}`;
    },
    foot: () => {
      const wrong = problem();
      if (wrong) return html`<p class="heads-up" role="alert">${wrong}</p>`;
      if (unchanged()) return html``;
      const each = whose().map((c) => ({ name: c.name, says: words(c) }));
      const alike = each.every((e) => e.says === each[0]!.says);
      return well(...(alike ? [each[0]!.says] : each.map((e) => `${e.name}: ${e.says}`)), from === 'today' && whose().some((c) => waitingRules(c.control) !== null) && 'This starts everything set for tomorrow today.');
    },
    main: () => ({ words: unchanged() ? 'Nothing changed yet' : `Save${who === everyone ? ' for everyone' : ''}, from ${from}`, off: problem() !== null || unchanged() }),
    typed: (name, value) => {
      const [what, which = ''] = name.split('-') as [string, string?];
      if (what === 'opens') { const type = which as DayType; setTime(name, value, (d, t) => { d.days[type].funOpens = t; }); }
      else if (what === 'closes') { const night = which as Night; setTime(name, value, (d, t) => { d.nights[night].funCloses = t; }); }
      else if (what === 'homework') { const night = which as Night; setTime(name, value, (d, t) => { d.nights[night].laptopCloses = t; }); }
    },
    tap: (what, value) => {
      const [rules, kept] = [draft(), editsOf(who)];
      switch (what) {
        // What was changed and not saved goes with the parent, and is not left behind to turn up later.
        case 'who': if (value !== who) { who = value; for (const [key, edit] of kept) editsOf(who).set(key, edit); kept.clear(); } break;
        // First, so that a later change goes on top of it. What was changed before is in it.
        case 'same': kept.clear(); kept.set('same', withLimits(limitsOf(rules))); break;
        case 'showing': showing = value as DayType; break;
        case 'from': from = value as typeof from; break;
        case 'fun': { const [type, most] = [showing, step(rules.days[showing].funMinutes, value, mostFunMinutes)]; kept.set('fun-' + type, (d) => { d.days[type].funMinutes = most; }); break; }
        case 'trust': { const most = step(rules.trustMinutes, value, 120, 5); kept.set('trust', (d) => { d.trustMinutes = most; }); break; }
        case 'past': kept.set('past', (d) => { d.schoolPastTrust = value as RulesDraft['schoolPastTrust']; }); break;
        case 'after': kept.set('after', (d) => { d.unlistedAfter = value as NonNullable<RulesDraft['unlistedAfter']>; }); break;
        case 'take': kept.set('take', (d) => { d.mayTakeMinutes = value === 'yes'; }); break;
        case 'unlisted': kept.set('unlisted', (d) => { d.unlisted = value as RulesDraft['unlisted']; }); break;
        case 'homework': for (const night of ['beforeSchool', 'other'] as const) {
          wrongTimes.delete('homework-' + night);
          kept.set('homework-' + night, (d) => {
            const { funCloses, laptopCloses } = d.nights[night];
            const first = funCloses > shutsAtFirst[night] ? funCloses : shutsAtFirst[night];
            d.nights[night].laptopCloses = value === 'open' ? null : laptopCloses ?? first;
          });
        } break;
        case 'undo': kept.clear(); wrongTimes.clear(); break;
      }
    },
    press() {
      const [when, kept] = [from, editsOf(who)];
      const sent = [...kept];
      through = [];
      return sender.start([
        // One whose save got through before another's failed has nothing left to save.
        ...whose().filter((c) => !isDone(c)).map((child) => {
          const [draft, basedOn] = [draftOf(child), newestRules(child.control)?.version ?? 0];
          return async () => {
            await host.call('saveRules', { childId: child.childId, basedOn, from: when, draft });
            if (whose().length > 1) through.push(child.name);
          };
        }),
        // Only what went is done with. More may have been changed since, in this sheet opened again.
        async () => { for (const [key, edit] of sent) if (kept.get(key) === edit) kept.delete(key); },
      ]);
    },
    after: () => host.refresh(),
    sender,
  };
}
/** In quarters of an hour, or finer. A number between two steps goes to the nearest one that way. */
const step = (now: number, way: string, most: number, by = 15): number =>
  Math.min(most, Math.max(0, way === '1' ? (Math.floor(now / by) + 1) * by : (Math.ceil(now / by) - 1) * by));
