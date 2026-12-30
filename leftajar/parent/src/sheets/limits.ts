import { ClockTime, dayType, LocalDate, mostFunMinutes, RulesDraft, type DayType } from '@leftajar/contract';
import { html, type Html } from '../html.ts';
import { newestRules, senderFor, waitingRules, type Host } from '../host.ts';
import { problemWith } from '../judge.ts';
import { edited, firstRules, type Edit } from '../saving.ts';
import { dayWords, minutesOf, siteWords, tomorrowOf, trustWords, unlistedWords } from '../say.ts';
import { longDate } from '../times.ts';
import { chips, field, stepper, well, type Sheet } from '../sheet.ts';

type Night = keyof RulesDraft['nights'];
const dayNames: Record<DayType, string> = { school: 'School days', weekend: 'Weekends', holiday: 'Holidays' };
const at = (type: DayType) => `On ${dayNames[type].toLowerCase()}`;
const shutsAtFirst = { beforeSchool: '20:00', other: '20:30' } as const;

/**
 * One child's limits. Every change is kept by name until it is saved, so closing by mistake loses nothing, and another
 * parent's save in the meantime is built on and not undone.
 */
export function limitsSheet(host: Host, childId: string, kept: Map<string, Edit>): Sheet {
  const sender = senderFor(host, (e) => (e.code === 'conflict' ? 'The other parent has just changed these limits. Your changes are still here, now on top of theirs. Look, then save again.' : null));
  const control = () => host.child(childId).control;
  const start = (): RulesDraft => newestRules(control()) ?? firstRules(host.timeZone(), control().day);
  const draft = (): RulesDraft => edited(start(), kept.values());
  let showing: DayType = dayType(start().calendar, control().day);
  let from: 'today' | 'tomorrow' = 'tomorrow';
  let holiday = { name: '', first: '', last: '' };
  /** Times half typed are not times yet. */
  const wrongTimes = new Map<string, string>();

  const setTime = (key: string, value: string, set: (draft: RulesDraft, time: string) => void): void => {
    if (!ClockTime.safeParse(value).success) { wrongTimes.set(key, value); return; }
    wrongTimes.delete(key);
    kept.set(key, (d) => { set(d, value); });
  };
  const time = (key: string, label: string, value: string): Html => html`<div data-key="${key}">${field(key, label, wrongTimes.get(key) ?? value, { type: 'time' })}</div>`;

  function problem(): string | null {
    if (wrongTimes.size > 0) return 'One of the times is missing or not between 04:00 and 23:59.';
    const read = RulesDraft.safeParse(draft());
    return read.success ? problemWith(read.data) : read.error.issues[0]!.message + '.';
  }
  function holidays(rules: RulesDraft): Html {
    const { calendar } = rules;
    const coming = calendar.daysOff.filter((d) => d.dates.to >= control().day).sort((a, b) => a.dates.from.localeCompare(b.dates.from));
    const ready = LocalDate.safeParse(holiday.first).success;
    return html`<div class="ask-row"><h3>Days with no school</h3>
      <p class="soft">${calendar.terms.length > 0 ? `Term dates are known until ${longDate(calendar.knownUntil)} ${calendar.knownUntil.slice(0, 4)}. After that, Monday to Friday count as school days.` : 'Monday to Friday are school days, except these.'}</p></div>
      ${coming.length > 0 && html`<ul class="list">${coming.map((d) => html`<li data-key="${d.name + d.dates.from}"><span><b>${d.name}</b><small>${d.dates.from === d.dates.to ? longDate(d.dates.from) : `${longDate(d.dates.from)} to ${longDate(d.dates.to)}`}</small></span>
        <button type="button" class="quiet" data-tap="drop" data-value="${d.name + '|' + d.dates.from}" aria-label="Remove ${d.name}">Remove</button></li>`)}</ul>`}
      ${field('name', 'What is it?', holiday.name, { hint: 'Snow day, half term' })}
      <div class="pair">${field('first', 'First day', holiday.first, { type: 'date' })}${field('last', 'Last day', holiday.last, { type: 'date' })}</div>
      <button type="button" class="quiet wide" data-tap="add" ${!ready && 'disabled'}>Add these days</button>`;
  }

  return {
    title: () => `${host.child(childId).name}'s limits`,
    body: () => {
      const { name } = host.child(childId);
      const rules = draft();
      const first = newestRules(control()) === null;
      const plan = rules.days[showing];
      const { beforeSchool, other } = rules.nights;
      const waiting = waitingRules(control());
      return html`${first && html`<p class="heads-up">${name} has no limits yet: nothing is counted or shut. These numbers are only a place to start.</p>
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
        ${holidays(rules)}
        ${chips('from', 'Start', [{ value: 'tomorrow', words: 'Tomorrow' }, { value: 'today', words: 'Today' }], from)}
        ${kept.size > 0 && html`<button type="button" class="quiet wide" data-tap="undo">Throw away these changes</button>`}`;
    },
    foot: () => {
      const wrong = problem();
      if (wrong) return html`<p class="heads-up" role="alert">${wrong}</p>`;
      if (kept.size === 0 && newestRules(control()) !== null) return html``;
      const [day, today] = [tomorrowOf(control().day), from === 'today'];
      return well(dayWords(draft(), today ? control().day : day).join(' '), today && waitingRules(control()) !== null && 'This starts everything set for tomorrow today.');
    },
    main: () => ({ words: kept.size === 0 && newestRules(control()) !== null ? 'Nothing changed yet' : `Save, from ${from}`, off: problem() !== null || (kept.size === 0 && newestRules(control()) !== null) }),
    typed: (name, value) => {
      const [what, which = ''] = name.split('-') as [string, string?];
      if (what === 'opens') { const type = which as DayType; setTime(name, value, (d, t) => { d.days[type].funOpens = t; }); }
      else if (what === 'closes') { const night = which as Night; setTime(name, value, (d, t) => { d.nights[night].funCloses = t; }); }
      else if (what === 'homework') { const night = which as Night; setTime(name, value, (d, t) => { d.nights[night].laptopCloses = t; }); }
      else holiday = { ...holiday, [name]: value };
    },
    tap: (what, value) => {
      const rules = draft();
      switch (what) {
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
        case 'add': {
          const { name, first } = holiday;
          const last = holiday.last < first ? first : holiday.last;
          kept.set('add-' + first, (d) => { d.calendar.daysOff.push({ name: name.trim() || 'No school', dates: { from: first, to: last } }); });
          holiday = { name: '', first: '', last: '' };
          break;
        }
        case 'drop': { const [name, first] = value.split('|'); kept.delete('add-' + first); kept.set('drop-' + value, (d) => { d.calendar.daysOff = d.calendar.daysOff.filter((o) => o.name !== name || o.dates.from !== first); }); break; }
        case 'undo': kept.clear(); wrongTimes.clear(); break;
      }
    },
    press() {
      const rules = draft();
      const [basedOn, when] = [newestRules(control())?.version ?? 0, from];
      const sent = [...kept];
      return sender.start([async () => {
        await host.call('saveRules', { childId, basedOn, from: when, draft: rules });
        // Only what went is done with. More may have been changed since, in this sheet opened again.
        for (const [key, edit] of sent) if (kept.get(key) === edit) kept.delete(key);
      }]);
    },
    after: () => host.refresh(),
    sender,
  };
}
/** In quarters of an hour, or finer. A number between two steps goes to the nearest one that way. */
const step = (now: number, way: string, most: number, by = 15): number =>
  Math.min(most, Math.max(0, way === '1' ? (Math.floor(now / by) + 1) * by : (Math.ceil(now / by) - 1) * by));
