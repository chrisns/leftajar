import type { Scenario } from '../run.ts';
import { game, essay, juniper } from './pages.ts';

export const clockTampering: Scenario = {
  name: 'clock-tampering',
  about: 'the child changes the laptop clock, online and off',
  start: '2026-12-08 15:55',
  async play(s) {
    const m = await s.enrol(juniper, 'Laptop');
    const played = (day: string): number => Math.round((m.laptop.truth.get(day)?.leisure ?? 0) * 10) / 10;
    await s.at('16:00');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('16:30');
    await m.laptop.open(essay);
    await s.at('19:45');
    await m.laptop.open(game);
    s.sees(m, 'outside-hours', 'too late to play');
    await s.at('19:46');
    await m.laptop.turnClock(-120);
    s.observe(`Online, clock put back two hours: the game is "${m.laptop.state()}" until the next sync.`);
    await s.at('19:47');
    s.sees(m, 'outside-hours', 'the next sync puts the clock right');
    s.near('and it was worth less than half a minute', played('2026-12-08'), 30, 0.5);
    await s.closeLid(m);

    await s.at('2026-12-09 15:59');
    await s.openLid(m);
    await s.at('16:00');
    s.setLink(m, 'down');
    await m.laptop.open(game);
    await s.at('17:05');
    s.turned(m, game, 'no-time-left', '17:00');
    await m.laptop.turnClock(24 * 60);
    await s.at('18:10');
    s.observe(`Offline, clock put forward a day once time ran out: ${played('2026-12-09')} minutes played on an allowance of 60. The policy contract gives an offline laptop no way to doubt its clock.`);
    s.setLink(m, 'up');
    await s.at('18:11');
    s.sees(m, 'no-time-left', 'back online, today is still spent');
    await s.closeLid(m);
    await s.at('2026-12-10 16:00');
    await s.openLid(m);
    await m.laptop.open(game);
    s.observe(`The next day the game is "${m.laptop.state()}": minutes stolen from tomorrow were charged to tomorrow.`);
    await m.laptop.open(essay);
    s.sees(m, 'allow', 'homework is untouched by any of this');
    await s.closeLid(m);

    await s.at('2026-12-11 19:58');
    await s.openLid(m);
    s.setLink(m, 'down');
    await s.at('20:00');
    await m.laptop.open(game);
    s.sees(m, 'outside-hours', 'Friday, too late to play');
    await m.laptop.turnClock(-180);
    await s.at('20:20');
    s.observe(`Offline, clock put back three hours at 20:00: ${played('2026-12-11')} minutes played after hours.`);
    s.setLink(m, 'up');
    await s.at('20:21');
    s.sees(m, 'outside-hours', 'back online, it is bedtime again');
  },
};
