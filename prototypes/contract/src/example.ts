import { helpSites, Policy, type Rule } from './policy.ts';

/** An invented household for tests and demos. Nobody here is real. Not a recommended set of rules. */
const rule = (id: string, domain: string, path: string | null, category: Rule['category']): Rule =>
  ({ id, match: { domain, path }, category });

const allDay = [{ from: '00:00', to: '24:00' }];
const shared = {
  timeZone: 'Europe/London',
  issuedAt: '2026-12-01T09:00:00Z',
  defaultCategory: 'ask',
  week: { mon: 'school', tue: 'school', wed: 'school', thu: 'school', fri: 'school', sat: 'weekend', sun: 'weekend' },
  calendar: [
    { label: 'Christmas holidays', from: '2026-12-19', to: '2027-01-04', plan: 'holiday' },
    { label: 'Screen-free day', from: '2027-02-14', to: '2027-02-14', plan: 'screen-free' },
  ],
  grants: [],
  warnAtMinutes: [10, 5, 1],
  confidential: [...helpSites],
  retentionDays: 7,
} as const;

const rules = [
  rule('classroom', 'classroom.google.com', null, 'homework'),
  rule('docs', 'docs.google.com', null, 'homework'),
  rule('drive', 'drive.google.com', null, 'homework'),
  rule('bitesize', 'bbc.co.uk', '/bitesize', 'homework'),
  rule('bbc', 'bbc.co.uk', null, 'leisure'),
  rule('search', 'google.com', null, 'always'),
  rule('library', 'library.example', null, 'always'),
  rule('scratch', 'scratch.mit.edu', null, 'leisure'),
  rule('youtube', 'youtube.com', null, 'leisure'),
  rule('shorts', 'youtube.com', '/shorts', 'blocked'),
  rule('chat', 'chat.example', null, 'blocked'),
];
const homeworkOnly = { leisureMinutes: 0, leisureWindows: [], homeworkWindows: allDay };

export const exampleHousehold = {
  parents: [{ name: 'Alex' }, { name: 'Sam' }],
  policies: [
    Policy.parse({
      ...shared, childId: 'child-juniper', childName: 'Juniper', version: 1, rules,
      plans: {
        school: { leisureMinutes: 60, leisureWindows: [{ from: '16:00', to: '19:30' }], homeworkWindows: allDay },
        weekend: { leisureMinutes: 120, leisureWindows: [{ from: '09:00', to: '12:00' }, { from: '14:00', to: '20:00' }], homeworkWindows: allDay },
        holiday: { leisureMinutes: 150, leisureWindows: [{ from: '09:00', to: '20:00' }], homeworkWindows: allDay },
        'screen-free': homeworkOnly,
      },
      screenshots: { mode: 'on-request', everyMinutes: null, neverCapture: [{ domain: 'mail.google.com', path: null }] },
    }),
    Policy.parse({
      ...shared, childId: 'child-rowan', childName: 'Rowan', version: 1,
      rules: rules.filter((r) => r.id !== 'youtube' && r.id !== 'shorts').concat(rule('youtube', 'youtube.com', null, 'ask')),
      plans: {
        school: { leisureMinutes: 30, leisureWindows: [{ from: '16:00', to: '18:00' }], homeworkWindows: [{ from: '07:00', to: '19:00' }] },
        weekend: { leisureMinutes: 60, leisureWindows: [{ from: '09:00', to: '18:00' }], homeworkWindows: [{ from: '07:00', to: '19:00' }] },
        holiday: { leisureMinutes: 90, leisureWindows: [{ from: '09:00', to: '18:00' }], homeworkWindows: [{ from: '07:00', to: '19:00' }] },
        'screen-free': homeworkOnly,
      },
      screenshots: { mode: 'off', everyMinutes: null, neverCapture: [] },
    }),
  ],
};
