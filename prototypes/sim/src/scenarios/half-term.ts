import type { Scenario } from '../run.ts';
import { essay, game, juniper } from './pages.ts';

export const halfTerm: Scenario = {
  name: 'half-term',
  about: 'a parent adds half-term, next to a screen-free day',
  start: '2027-02-10 19:00',
  async play(s) {
    const m = await s.enrol(juniper, 'Laptop');
    await s.edit('Alex', juniper, 'adds half-term, 15 to 19 February', (p) =>
      ({ ...p, calendar: [...p.calendar, { label: 'Half-term', from: '2027-02-15', to: '2027-02-19', plan: 'holiday' }] }));
    const morning = async (day: string, state: 'allow' | 'outside-hours', label: string): Promise<void> => {
      await s.at(`${day} 10:00`);
      await s.openLid(m);
      await m.laptop.open(game);
      s.sees(m, state, label);
      await s.at('10:05');
      await s.closeLid(m);
    };
    await morning('2027-02-12', 'outside-hours', 'Friday morning is still a school day');
    await morning('2027-02-13', 'allow', 'Saturday is a weekend');
    await s.at('2027-02-14 10:00');
    await s.openLid(m);
    await m.laptop.open(game);
    s.sees(m, 'outside-hours', 'screen-free Sunday has no leisure');
    await m.laptop.open(essay);
    s.sees(m, 'allow', 'screen-free Sunday still has homework');
    await s.closeLid(m);
    await s.at('2027-02-15 08:55');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('11:35');
    s.turned(m, game, 'allow', '09:00');
    s.turned(m, game, 'no-time-left', '11:30'); // 150 minutes in the holidays
    await s.closeLid(m);
    await morning('2027-02-19', 'allow', 'the last day of half-term counts');
    await morning('2027-02-20', 'allow', 'then an ordinary Saturday');
    await morning('2027-02-22', 'outside-hours', 'and back to school on Monday');
  },
};
