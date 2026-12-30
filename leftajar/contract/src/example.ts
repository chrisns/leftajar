import { Rules } from './rules.ts';

/** Made-up children for tests and practice pages, the same two as 0.1's. The numbers are placeholders: no parent has chosen them. */
const both = {
  timeZone: 'Europe/London',
  calendar: {
    terms: [{ from: '2026-09-02', to: '2026-12-18' }, { from: '2027-01-05', to: '2027-03-25' }, { from: '2027-04-12', to: '2027-07-21' }],
    daysOff: [{ name: 'Half term', dates: { from: '2027-02-15', to: '2027-02-19' } }, { name: 'Training day', dates: { from: '2027-01-22', to: '2027-01-22' } }],
    knownUntil: '2027-08-31', chosen: [],
  },
  nights: { beforeSchool: { funCloses: '19:00', laptopCloses: null }, other: { funCloses: '20:00', laptopCloses: null } },
  schoolPastTrust: 'stays-free', mayTakeMinutes: false, warnAt: [10, 3],
  version: 1, startsOn: '2026-12-01', savedBy: 'Alex', savedAt: '2026-11-30T20:00:00Z',
};
const plan = (funMinutes: number, funOpens: string) => ({ funMinutes, funOpens, laptopOpens: null });
const sites = [
  { domain: 'bbc.co.uk', path: '/bitesize', kind: 'school' }, { domain: 'sums.example', path: null, kind: 'school' },
  { domain: 'library.example', path: null, kind: 'neutral' },
  { domain: 'youtube.com', path: null, kind: 'play' }, { domain: 'youtube.com', path: '/shorts', kind: 'closed' },
  { domain: 'cloudgame.example', path: null, kind: 'just-play' }, { domain: 'games.example', path: null, kind: 'just-play' },
];
export const exampleRules = {
  juniper: Rules.parse({ ...both, childId: 'child-1', sites, unlisted: 'either', trustMinutes: 30,
    days: { school: plan(60, '15:30'), weekend: plan(120, '08:00'), holiday: plan(120, '08:00') } }),
  rowan: Rules.parse({ ...both, childId: 'child-2', sites, unlisted: 'ask', trustMinutes: 15,
    days: { school: plan(30, '15:30'), weekend: plan(60, '08:00'), holiday: plan(60, '08:00') } }),
};
