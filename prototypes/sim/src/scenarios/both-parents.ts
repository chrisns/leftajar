import { ApiError } from '@prototype/contract';
import type { Scenario } from '../run.ts';
import { childline, essay, game, juniper, unlisted } from './pages.ts';

export const bothParents: Scenario = {
  name: 'both-parents',
  about: 'Alex and Sam act at the same moment',
  start: '2026-12-10 15:55',
  async play(s) {
    const m = await s.enrol(juniper, 'Laptop');
    const outcomes = async (...jobs: Promise<unknown>[]): Promise<string[]> =>
      (await Promise.allSettled(jobs)).map((r) => (r.status === 'fulfilled' ? 'done' : r.reason instanceof ApiError ? r.reason.code : String(r.reason)));
    await s.at('16:00');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('17:01');
    await Promise.all([s.give('Alex', juniper, s.moreTime(15)), s.give('Sam', juniper, s.moreTime(15))]);
    await s.at('17:35');
    s.turned(m, game, 'no-time-left', '17:31'); // the README adds up every time grant for the day
    s.observe('Both parents tapped "15 more" and the child got 30. That follows the README, but may not be what either meant.');

    await m.laptop.open(unlisted);
    await s.askForSite(m, unlisted);
    const answers = await outcomes(
      s.answer('Alex', { grants: [s.siteUntil('unlisted.example', 'homework', '19:00')], addRule: null }),
      s.answer('Sam', { grants: [], addRule: null }));
    await s.at('17:36');
    s.observe(`Alex said yes and Sam said no at once: ${answers.join(' and ')}, and the child sees "${m.laptop.state()}". The README does not say who wins.`);

    const blockGame = (): Promise<void> => s.edit('Alex', juniper, 'blocks Scratch', (p) => ({ ...p, rules: p.rules.map((r) => (r.id === 'scratch' ? { ...r, category: 'blocked' } : r)) }));
    const longerDays = (): Promise<void> => s.edit('Sam', juniper, '90 minutes on school days', (p) => ({ ...p, plans: { ...p.plans, school: { ...p.plans.school!, leisureMinutes: 90 } } }));
    await s.at('17:45');
    const saves = await outcomes(blockGame(), longerDays());
    s.equal('one save wins, the other is told of a conflict', saves.toSorted(), ['conflict', 'done']);
    await (saves[0] === 'conflict' ? blockGame() : longerDays());
    const saved = await s.parent('Alex', 'getPolicy', { childId: juniper });
    s.equal('after trying again, neither change is lost', [saved.rules.find((r) => r.id === 'scratch')?.category, saved.plans.school?.leisureMinutes], ['blocked', 90]);
    await s.at('17:46');
    await m.laptop.open(game);
    s.sees(m, 'blocked', 'the laptop has both changes');

    await s.at('18:00');
    await m.laptop.open(essay);
    await s.command('Alex', juniper, { type: 'lock', until: null, note: 'Dinner' });
    await s.at('18:01');
    s.sees(m, 'locked', 'a lock stops homework too');
    await m.laptop.open(childline);
    s.sees(m, 'allow', 'help site opens on a locked laptop');
    await s.at('18:05');
    await m.laptop.open(essay);
    await s.command('Sam', juniper, { type: 'unlock' });
    await s.at('18:06');
    s.sees(m, 'allow', 'the other parent can unlock it');
    await s.at('18:10');
    await Promise.all([s.command('Alex', juniper, { type: 'lock', until: null, note: null }), s.command('Sam', juniper, { type: 'unlock' })]);
    await s.at('18:11');
    s.observe(`Lock and unlock sent in the same moment, in that order: the laptop ends up "${m.laptop.state()}".`);
  },
};
