import type { Scenario } from '../run.ts';
import { essay, game, juniper } from './pages.ts';

export const serverDown: Scenario = {
  name: 'server-down',
  about: 'replies go missing, then the server goes away, then it comes back',
  start: '2026-12-08 15:55',
  async play(s) {
    const m = await s.enrol(juniper, 'Laptop');
    await s.at('16:00');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('16:20');
    s.setLink(m, 'replies-lost');
    await s.at('16:21');
    await s.give('Alex', juniper, s.moreTime(15));
    await s.at('16:35');
    s.setServer(false);
    s.setLink(m, 'up');
    await s.at('17:01');
    s.turned(m, game, 'no-time-left', '17:00'); // the 15 minutes never arrived
    await m.laptop.open(essay);
    s.sees(m, 'allow', 'homework works with no server');
    await s.at('18:00');
    s.setServer(true);
    await s.at('18:01');
    await m.laptop.open(game);
    s.sees(m, 'allow', 'the gift arrives once the server is back');
    await s.at('18:20');
    s.turned(m, game, 'no-time-left', '18:16'); // once, though it was sent many times
    await s.closeLid(m);
    await s.dayShows(juniper, '2026-12-08', { leisure: 75, homework: 60 }); // resent reports count once
  },
};
