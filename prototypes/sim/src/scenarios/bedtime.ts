import type { Scenario } from '../run.ts';
import { childline, essay, game, juniper, rowan } from './pages.ts';

export const bedtime: Scenario = {
  name: 'bedtime',
  about: 'homework hours end in the middle of a document',
  start: '2026-12-08 18:25',
  async play(s) {
    // Rowan's homework closes at 19:00. Juniper's never does.
    const r = await s.enrol(rowan, 'Rowan');
    const j = await s.enrol(juniper, 'Juniper');
    await s.at('18:30');
    await s.openLid(r);
    await r.laptop.open(essay);
    await s.at('18:55');
    s.observe(`Five minutes before Rowan's document closes, the engine says recheckAt ${r.laptop.front?.verdict.recheckAt}. The contract allows an early recheckAt, so a laptop cannot warn from it alone.`);
    await s.at('19:01');
    s.turned(r, essay, 'outside-hours', '19:00');
    await r.laptop.open(childline);
    s.sees(r, 'allow', 'help site opens after hours');
    await s.at('19:05');
    await r.laptop.open(essay);
    await s.give('Alex', rowan, s.openUntil('20:00'));
    await s.at('19:06');
    s.sees(r, 'outside-hours', 'longer leisure hours do not open homework');
    await s.at('19:10');
    await s.give('Alex', rowan, s.siteUntil('docs.google.com', 'homework', '19:12'));
    await s.at('19:11');
    s.sees(r, 'outside-hours', 'nor does granting the site as homework: homework still keeps its hours');
    await s.at('19:12');
    await s.give('Alex', rowan, s.siteUntil('docs.google.com', 'always', '19:30'));
    s.observe('No grant extends homework hours. The only one-off way to finish the document is to grant the site as "always", which the day view then does not count as homework.');
    await s.at('19:35');
    s.turned(r, essay, 'allow', '19:12');
    s.turned(r, essay, 'outside-hours', '19:30');
    await s.closeLid(r);
    await s.dayShows(rowan, '2026-12-08', { homework: 30, leisure: 0 });

    await s.at('23:00');
    await s.openLid(j);
    await j.laptop.open(essay);
    await s.at('2026-12-09 00:30');
    s.sees(j, 'allow', 'homework runs across midnight');
    await j.laptop.open(game);
    s.sees(j, 'outside-hours', 'a new day does not open leisure hours');
    s.equal('but it does bring a new allowance', j.laptop.front?.verdict.leisureSecondsLeft, 3600);
    await s.closeLid(j);
    await s.dayShows(juniper, '2026-12-08', { homework: 60 });
    await s.dayShows(juniper, '2026-12-09', { homework: 30 });
  },
};
