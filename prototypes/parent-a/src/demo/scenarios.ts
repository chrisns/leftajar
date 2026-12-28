import { exampleHousehold, type ActivitySpan, type BlockedVisit, type OpenCategory, type Tab } from '@prototype/contract';
import { instantAt, iso, minute } from '../time.ts';
import type { World } from './server.ts';

const juniper = 'child-juniper';
const rowan = 'child-rowan';
const pages = {
  essay: ['https://docs.google.com/document/d/volcanoes/edit', 'Volcano project - Google Docs'],
  classroom: ['https://classroom.google.com/c/science', 'Science class'],
  search: ['https://www.google.com/search', 'why do volcanoes erupt - Google Search'],
  maths: ['https://www.bbc.co.uk/bitesize/topics/fractions', 'Fractions - BBC Bitesize'],
  spelling: ['https://www.bbc.co.uk/bitesize/articles/spelling', 'Spelling patterns - BBC Bitesize'],
  maze: ['https://scratch.mit.edu/projects/1', 'Maze runner on Scratch'],
  cat: ['https://scratch.mit.edu/projects/2', 'Cat racing on Scratch'],
  video: ['https://www.youtube.com/watch', 'How lava tubes form - YouTube'],
  shorts: ['https://www.youtube.com/shorts/abc', 'YouTube Shorts'],
  library: ['https://library.example/ebooks', 'E-books - Town Library'],
} as const satisfies Record<string, readonly [string, string]>;
type PageName = keyof typeof pages;
const tab = (name: PageName): Tab => ({ tabId: 1, url: pages[name][0], title: pages[name][1] });
const at = (date: string, time: string): number => instantAt(date, time, 'Europe/London');

let count = 0;
const span = (date: string, time: string, minutes: number, category: OpenCategory, page: PageName): ActivitySpan => ({
  id: 'span-' + ++count, tab: tab(page), category, localDate: date,
  startedAt: iso(at(date, time)), endedAt: iso(at(date, time) + minutes * minute), activeSeconds: minutes * 60,
});
const stopped = (date: string, time: string, page: PageName, reason: BlockedVisit['reason']): BlockedVisit =>
  ({ id: 'stop-' + ++count, at: iso(at(date, time)), localDate: date, tab: tab(page), reason });

export const scenarios = {
  afternoon: 'School day, 16:40', quiet: 'Nothing asked', evening: 'After play hours', holiday: 'Christmas holidays',
} as const;
export type ScenarioName = keyof typeof scenarios;

export function scenario(name: ScenarioName): World {
  const date = name === 'holiday' ? '2026-12-22' : '2026-12-08';
  const before = name === 'holiday' ? '2026-12-21' : '2026-12-07';
  const time = { afternoon: '16:40', quiet: '16:40', evening: '20:05', holiday: '10:30' }[name];
  const startsAt = iso(at(date, time));
  /** seen: when a laptop that is now off was last heard from. null for one that is on. */
  const laptop = (childId: string, deviceName: string, page: PageName | null, seen: string | null) => ({
    childId, deviceId: 'laptop-' + childId, name: deviceName, extensionVersion: '0.0.0', policyVersion: 1, locked: false,
    tab: page && tab(page), online: seen === null, lastSeenAt: seen ? iso(at(date, seen)) : startsAt,
  });
  const policies = structuredClone(exampleHousehold.policies);
  const yesterday = [span(before, '16:10', 40, 'leisure', 'cat'), span(before, '17:00', 35, 'homework', 'maths')];

  if (name === 'holiday') {
    return {
      startsAt, policies, usedSeconds: { [juniper]: 1500, [rowan]: 0 }, requests: [], blocked: {},
      devices: [laptop(juniper, 'Juniper’s Chromebook', 'maze', null), laptop(rowan, 'Rowan’s Chromebook', null, '08:12')],
      spans: { [juniper]: [...yesterday, span(date, '10:04', 25, 'leisure', 'maze')], [rowan]: [span(date, '08:00', 10, 'always', 'library')] },
    };
  }
  const evening = name === 'evening';
  const lateAsk: World['requests'] = [
    { childId: juniper, deviceId: 'laptop-' + juniper, request: { id: 'late', kind: 'time', minutes: 15, createdAt: iso(at(date, '20:03')), reason: 'I want to show Dad my game' } },
  ];
  const asks: World['requests'] = [
    { childId: juniper, deviceId: 'laptop-' + juniper, request: { id: 'site', kind: 'site', url: 'https://volcanoes.example/types/shield', createdAt: iso(at(date, '16:31')), reason: 'It is for my volcano project' } },
    { childId: rowan, deviceId: 'laptop-' + rowan, request: { id: 'time', kind: 'time', minutes: 20, createdAt: iso(at(date, '16:38')), reason: 'I am nearly at the end of the maze' } },
  ];
  return {
    startsAt, policies,
    usedSeconds: { [juniper]: (evening ? 48 : 18) * 60, [rowan]: (evening ? 30 : 26) * 60 },
    devices: [
      laptop(juniper, 'Juniper’s Chromebook', evening ? 'library' : 'essay', null),
      laptop(rowan, 'Rowan’s Chromebook', 'maze', evening ? '18:02' : null),
    ],
    requests: name === 'quiet' ? [] : evening ? lateAsk : asks,
    spans: {
      [juniper]: [
        ...yesterday, span(date, '07:52', 6, 'always', 'library'), span(date, '15:46', 14, 'homework', 'classroom'),
        span(date, '16:01', 18, 'leisure', 'cat'), span(date, '16:21', 4, 'always', 'search'), span(date, '16:25', 15, 'homework', 'essay'),
        ...(evening ? [span(date, '16:40', 25, 'homework', 'essay'), span(date, '18:30', 30, 'leisure', 'video'), span(date, '19:50', 15, 'always', 'library')] : []),
      ],
      [rowan]: [
        span(date, '07:40', 12, 'homework', 'spelling'), span(date, '16:00', 11, 'leisure', 'cat'), span(date, '16:12', 15, 'leisure', 'maze'),
        ...(evening ? [span(date, '16:40', 4, 'leisure', 'maze'), span(date, '17:10', 30, 'homework', 'maths')] : []),
      ],
    },
    blocked: {
      [juniper]: [stopped(date, '16:19', 'shorts', 'blocked'), stopped(date, '16:20', 'shorts', 'blocked')],
      [rowan]: [stopped(date, '16:11', 'video', 'ask'), ...(evening ? [stopped(date, '16:45', 'maze', 'no-time-left')] : [])],
    },
  };
}
