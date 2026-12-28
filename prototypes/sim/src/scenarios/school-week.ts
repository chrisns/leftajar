import type { Scenario } from '../run.ts';
import { bitesize, childline, essay, game, juniper, library, rowan } from './pages.ts';

export const schoolWeek: Scenario = {
  name: 'school-week',
  about: 'both children, Monday to Sunday',
  start: '2026-12-07 15:55',
  async play(s) {
    const j = await s.enrol(juniper, 'Juniper');
    const r = await s.enrol(rowan, 'Rowan');
    for (const day of ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']) {
      const shortGame = day === '2026-12-09';
      await s.at(`${day} 16:00`);
      await s.openLid(j);
      await j.laptop.open(essay);
      await s.at('16:10');
      await s.openLid(r);
      await r.laptop.open(bitesize);
      await s.at('16:40');
      await r.laptop.open(game);
      await s.at('16:45');
      await j.laptop.open(game);
      if (shortGame) { await s.at('17:05'); await j.laptop.open(essay); }
      await s.at('17:10');
      s.turned(r, game, 'no-time-left', '17:10'); // 30 minutes a day
      await r.laptop.open(library);
      await s.at('17:30');
      await s.closeLid(r);
      await s.at('17:45');
      if (!shortGame) s.turned(j, game, 'no-time-left', '17:45'); // 60 a day, and Wednesday's spare 40 is not carried over
      await j.laptop.open(essay);
      await s.at('18:15');
      await s.closeLid(j);
      await s.dayShows(juniper, day, shortGame ? { homework: 115, leisure: 20 } : { homework: 75, leisure: 60 });
      await s.dayShows(rowan, day, { homework: 30, leisure: 30 });
    }
    await s.at('2026-12-12 09:00');
    await s.openLid(j);
    await j.laptop.open(game);
    await s.at('10:00');
    await s.openLid(r);
    await r.laptop.open(game);
    await s.at('10:30');
    await s.closeLid(j);
    await s.at('11:00');
    s.turned(r, game, 'no-time-left', '11:00');
    await s.closeLid(r);
    await s.at('14:00');
    await s.openLid(j);
    await j.laptop.open(game);
    await s.at('14:30');
    s.turned(j, game, 'no-time-left', '14:30');
    await s.closeLid(j);
    await s.dayShows(juniper, '2026-12-12', { homework: 0, leisure: 120 });
    await s.dayShows(rowan, '2026-12-12', { homework: 0, leisure: 60 });

    await s.at('2026-12-13 17:00');
    await s.openLid(j);
    await j.laptop.open(essay);
    await s.at('18:00');
    await j.laptop.open(childline);
    s.sees(j, 'allow', 'help site opens, and the time there appears nowhere');
    await s.at('18:10');
    await j.laptop.open(essay);
    await s.at('20:00');
    await s.closeLid(j);
    await s.dayShows(juniper, '2026-12-13', { homework: 170, leisure: 0 });
  },
};
