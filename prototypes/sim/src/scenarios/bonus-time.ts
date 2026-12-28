import type { Scenario } from '../run.ts';
import { essay, game, juniper, unlisted } from './pages.ts';

export const bonusTime: Scenario = {
  name: 'bonus-time',
  about: 'asking for more, and what a yes means',
  start: '2026-12-08 15:55',
  async play(s) {
    const m = await s.enrol(juniper, 'Laptop');
    await s.at('16:00');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('17:01');
    s.turned(m, game, 'no-time-left', '17:00');
    await s.askForTime(m, 15);
    await s.at('17:05');
    await s.answer('Alex', { grants: [s.moreTime(15)], addRule: null });
    await s.at('17:25');
    s.turned(m, game, 'allow', '17:05');
    s.turned(m, game, 'no-time-left', '17:20');

    await s.at('20:00');
    await s.askForTime(m, 15);
    await s.answer('Sam', { grants: [s.moreTime(15)], addRule: null });
    await s.at('20:05');
    s.sees(m, 'outside-hours', 'minutes alone do not open closed hours');
    await s.give('Sam', juniper, s.openUntil('21:00'));
    await s.at('20:25');
    s.turned(m, game, 'allow', '20:05');
    s.turned(m, game, 'no-time-left', '20:20');
    await s.closeLid(m);
    await s.dayShows(juniper, '2026-12-08', { leisure: 90 });

    await s.at('2026-12-09 16:00');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('17:05');
    s.turned(m, game, 'no-time-left', '17:00'); // yesterday's extras are gone
    await m.laptop.open(unlisted);
    s.sees(m, 'ask', 'an unlisted site must be asked for');
    await s.askForSite(m, unlisted);
    await s.at('17:10');
    await s.answer('Alex', { grants: [], addRule: { id: s.world.id('rule'), match: { domain: 'unlisted.example', path: null }, category: 'homework' } });
    await s.at('17:40');
    s.turned(m, unlisted, 'allow', '17:10');
    await m.laptop.open(essay);
    await s.at('17:45');
    await s.closeLid(m);
    await s.dayShows(juniper, '2026-12-09', { leisure: 60, homework: 35 });
  },
};
