import type { BlockReason, OpenCategory } from '@prototype/contract';

// Invented days for the invented household. Times are minutes-of-day clocks in the household's time zone.

type Page = { url: string; title: string };
export type SeedSpan = { from: string; /** null while it is still going on. */ to: string | null; page: Page; category: OpenCategory };
export type SeedChild = {
  spans: SeedSpan[];
  blocked: { at: string; page: Page; reason: BlockReason }[];
  /** null while the laptop is talking to us. */
  silentSince: string | null;
  request: { at: string; reason: string | null; ask: { kind: 'time'; minutes: number } | { kind: 'site'; url: string } } | null;
};
export type Scene = { localDate: string; time: string; juniper: SeedChild; rowan: SeedChild };

const page = (url: string, title: string): Page => ({ url, title });
const pages = {
  essay: page('https://docs.google.com/document/d/volcano/edit', 'Volcano report'),
  classroom: page('https://classroom.google.com/', 'Classroom: Oak Class'),
  bitesize: page('https://www.bbc.co.uk/bitesize/subjects', 'KS2 Science, BBC Bitesize'),
  scratch: page('https://scratch.mit.edu/projects/editor/', 'Castle game on Scratch'),
  youtube: page('https://www.youtube.com/watch', 'How volcanoes work, YouTube'),
  shorts: page('https://www.youtube.com/shorts/abc', 'YouTube Shorts'),
  chat: page('https://chat.example/room', 'Chat'),
  library: page('https://library.example/books', 'Library: dragon books'),
  maths: page('https://maths-puzzles.example/numbers', 'Maths puzzles, Oak Class'),
};

const school: Scene = {
  localDate: '2026-12-08', time: '17:10',
  juniper: {
    spans: [
      { from: '15:48', to: '16:18', page: pages.essay, category: 'homework' },
      { from: '16:20', to: '16:42', page: pages.scratch, category: 'leisure' },
      { from: '16:44', to: '16:58', page: pages.bitesize, category: 'homework' },
      { from: '17:00', to: null, page: pages.youtube, category: 'leisure' },
    ],
    blocked: [
      { at: '16:43', page: pages.shorts, reason: 'blocked' }, { at: '16:59', page: pages.chat, reason: 'blocked' },
      { at: '16:59', page: pages.maths, reason: 'ask' },
    ],
    silentSince: null,
    request: { at: '16:59', reason: 'It is for maths homework', ask: { kind: 'site', url: pages.maths.url } },
  },
  rowan: {
    spans: [
      { from: '15:55', to: '16:15', page: pages.classroom, category: 'homework' },
      { from: '16:17', to: '16:43', page: pages.scratch, category: 'leisure' },
      { from: '16:45', to: null, page: pages.library, category: 'always' },
    ],
    blocked: [{ at: '16:44', page: pages.youtube, reason: 'ask' }],
    silentSince: null,
    request: { at: '17:06', reason: 'I have nearly finished my castle', ask: { kind: 'time', minutes: 20 } },
  },
};

const holiday: Scene = {
  localDate: '2026-12-22', time: '14:20',
  juniper: {
    spans: [
      { from: '09:40', to: '10:25', page: pages.scratch, category: 'leisure' },
      { from: '11:00', to: '11:25', page: pages.essay, category: 'homework' },
      { from: '13:50', to: null, page: pages.youtube, category: 'leisure' },
    ],
    blocked: [], silentSince: null, request: null,
  },
  rowan: {
    spans: [{ from: '10:05', to: '10:50', page: pages.scratch, category: 'leisure' }],
    blocked: [], silentSince: '10:52', request: null,
  },
};

const evening: Scene = {
  localDate: '2026-12-08', time: '19:40',
  juniper: { ...school.juniper, spans: school.juniper.spans.map((s) => (s.to ? s : { ...s, to: '17:20' })), request: null },
  rowan: {
    ...school.rowan, spans: school.rowan.spans.map((s) => (s.to ? s : { ...s, to: '17:05' })),
    request: { at: '19:36', reason: null, ask: { kind: 'time', minutes: 15 } },
  },
};

export const scenes = { school, holiday, evening };
export type SceneName = keyof typeof scenes;
