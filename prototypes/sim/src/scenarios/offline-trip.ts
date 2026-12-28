import type { Scenario } from '../run.ts';
import { childline, essay, game, juniper } from './pages.ts';

export const offlineTrip: Scenario = {
  name: 'offline-trip',
  about: 'a weekend away with no network',
  start: '2026-12-11 15:55',
  async play(s) {
    const m = await s.enrol(juniper, 'Laptop');
    await s.at('16:00');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('16:20');
    s.setLink(m, 'down');
    await s.at('17:05');
    s.turned(m, game, 'no-time-left', '17:00');
    await s.closeLid(m);

    await s.at('2026-12-12 09:30');
    await s.openLid(m);
    await m.laptop.open(game);
    s.sees(m, 'allow', 'Saturday has its own allowance, with no server to ask');
    await s.at('10:00');
    await s.edit('Sam', juniper, 'blocks Scratch', (p) => ({ ...p, rules: p.rules.map((r) => (r.id === 'scratch' ? { ...r, category: 'blocked' } : r)) }));
    await s.at('10:05');
    await s.command('Alex', juniper, { type: 'lock', until: null, note: null }, 3_600_000);
    await s.at('10:10');
    s.sees(m, 'allow', 'changes wait until the laptop is back');
    await m.laptop.open(childline);
    s.sees(m, 'allow', 'help site opens offline');
    await s.at('10:12');
    await m.laptop.open(game);
    await s.at('11:35');
    s.turned(m, game, 'no-time-left', '11:32'); // 40 played before 10:10, 80 after 10:12
    await s.askForTime(m, 15);
    s.equal('the request has not arrived', (await s.parent('Alex', 'overview', {})).openRequests.length, 0);
    await m.laptop.open(essay);
    await s.at('12:00');
    await s.closeLid(m);

    await s.at('2026-12-13 10:00');
    s.setLink(m, 'up');
    await s.openLid(m);
    await m.laptop.open(game);
    s.sees(m, 'blocked', 'the new rule applies on return, and the lock that expired does not');
    s.equal('the request has arrived', (await s.parent('Alex', 'overview', {})).openRequests.length, 1);
    await s.dayShows(juniper, '2026-12-11', { leisure: 60 });
    await s.dayShows(juniper, '2026-12-12', { leisure: 120, homework: 25 });
    s.observe('A "15 more minutes" request made offline on Saturday reaches the parents on Sunday, when it no longer means anything. Requests carry no expiry.');
  },
};
