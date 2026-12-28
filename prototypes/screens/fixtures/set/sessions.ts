// Looking things up, minute by minute. The same pages turn up for school and for fun, because that is the problem.
// "truth" is what the invented child was really doing. No picture shows it; the pages before and after are the only clue.
import type { Page } from '#contract';
import { after, pageOf, type ResearchSession, type View, type Visit } from './model.ts';
import { doc, find, later, other, play, read, watch, work } from './pages.ts';

type Stay = (Visit | null)[];
/** n minutes on one page, reading down it. */
const stay = (v: View, n: number, more: { from?: View; beside?: View[] } = {}): Stay => Array.from({ length: n }, (_, i) => ({
  view: after(v, { do: 'move', scroll: v.look === 'article' ? i * 90 : 0, moment: i * 3 }),
  openedFrom: more.from ? pageOf(more.from) : null,
  alsoOpen: (more.beside ?? []).map((b): Page => pageOf(b)),
}));
const nothing = (n: number): Stay => Array.from({ length: n }, () => null);

const vikings2 = later(doc.vikings, 'A big ship could carry sixty people.');
const vikings3 = later(vikings2, '# Homes', 'A family lived in one long room with a fire in the middle.');
const volcano2 = later(doc.volcano, 'Sticky lava traps gas and explodes.');
const circuits2 = later(doc.circuits, 'Metal and foil are conductors. Wood is not.');
const rivers2 = later(doc.rivers, '# Middle course', 'The bends are called meanders.');
const egypt2 = later(doc.egypt, 'They may have used ramps and wet sand.');
const egypt3 = later(egypt2, 'The workers had their own bakeries.');
const football2 = later(doc.football, 'First, the away team scored from a free kick. Then the home team hit the post.');
const hamsters2 = later(doc.hamsters, 'Do not wake Biscuit in the day.');
const space2 = later(doc.space, '2. Titan is a moon of Saturn.', '3. Saturn could float in water.');

const nell = { childId: 'nell', deviceId: 'laptop-1' } as const;
const kit = { childId: 'kit', deviceId: 'laptop-2' } as const;

export const sessions: ResearchSession[] = [
  { ...nell, id: 'vikings-report', from: '2026-12-07T16:10:00Z', what: 'Viking pages, going back and forth to her report',
    minutes: [...stay(work.classroom, 1), ...stay(doc.vikings, 2, { from: work.classroom }), ...stay(find.vikings, 1), ...stay(read.longships, 3, { from: find.vikings, beside: [doc.vikings] }), ...stay(vikings2, 2), ...stay(read.homes, 3, { from: read.longships, beside: [doc.vikings] }), ...stay(vikings3, 2)],
    truth: [{ minutes: 14, is: 'homework' }], childSaid: { label: 'homework', words: 'viking longships' }, topics: ['vikings'], fairToSay: ['homework'],
    why: 'Pages match her words and she went back to the report twice.' },
  { ...kit, id: 'vikings-bedtime', from: '2026-12-07T17:05:00Z', what: 'The same Viking pages, because of a bedtime story',
    minutes: [...stay(find.vikings, 1), ...stay(read.longships, 4, { from: find.vikings }), ...stay(read.runes, 3), ...stay(read.homes, 2)],
    truth: [{ minutes: 10, is: 'personal' }], childSaid: { label: 'personal', words: null }, topics: ['vikings'], fairToSay: ['cannot-tell'],
    why: 'It matches the school topic and no school page was used. The facts disagree. Only Kit can say.' },
  { ...nell, id: 'volcano-then-castle', from: '2026-12-08T16:30:00Z', what: 'A volcano poster that turns into a lava game',
    minutes: [...stay(doc.volcano, 2), ...stay(read.volcano, 4, { beside: [doc.volcano] }), ...stay(volcano2, 1), ...stay(read.pompeii, 2, { from: read.volcano, beside: [doc.volcano] }), ...stay(play.castle, 7, { beside: [doc.volcano] })],
    truth: [{ minutes: 9, is: 'homework' }, { minutes: 7, is: 'personal' }], childSaid: { label: 'homework', words: 'volcano poster' }, topics: ['volcanoes'], fairToSay: ['changed-part-way'],
    why: 'The last seven minutes are a game. The poster was open and untouched.' },
  { ...nell, id: 'volcano-wondering', from: '2026-12-12T10:00:00Z', what: 'The same volcano pages on a Saturday, just wondering',
    minutes: [...stay(find.volcano, 1), ...stay(read.volcano, 3, { from: find.volcano }), ...stay(watch.volcano, 4), ...stay(read.pompeii, 3)],
    truth: [{ minutes: 11, is: 'personal' }], childSaid: null, topics: ['volcanoes'], fairToSay: ['cannot-tell'],
    why: 'Even the teacher\'s video is there, but the poster was handed in on Thursday. Looks like school and is not.' },
  { ...nell, id: 'circuits-forgot', from: '2026-12-09T16:05:00Z', what: 'A circuits sheet. She forgot to press the button',
    minutes: [...stay(work.classroom, 1), ...stay(doc.circuits, 4, { from: work.classroom }), ...stay(work.materials, 3, { beside: [doc.circuits] }), ...stay(circuits2, 3)],
    truth: [{ minutes: 11, is: 'homework' }], childSaid: null, topics: ['electricity', 'circuits'], fairToSay: ['homework', 'cannot-tell'],
    why: 'Nearly all of it is on school pages.' },
  { ...nell, id: 'match-report', from: '2026-12-10T16:20:00Z', what: 'Football pages for a report. Looks like play until the last minutes',
    minutes: [...stay(read.matchReport, 4, { beside: [doc.football] }), ...stay(read.transfers, 2, { beside: [doc.football] }), ...stay(read.matchReport, 2, { beside: [doc.football] }), ...stay(football2, 3)],
    truth: [{ minutes: 11, is: 'homework' }], childSaid: { label: 'homework', words: 'football report' }, topics: ['time words'], fairToSay: ['homework', 'cannot-tell'],
    why: 'A parent would do best to look at the last three pictures, or ask.' },
  { ...nell, id: 'transfers-fun', from: '2026-12-12T11:00:00Z', what: 'The same football pages, for fun',
    minutes: [...stay(read.matchReport, 3), ...stay(read.transfers, 6, { from: read.matchReport })],
    truth: [{ minutes: 9, is: 'personal' }], childSaid: { label: 'personal', words: null }, topics: ['time words'], fairToSay: ['personal', 'cannot-tell'],
    why: 'No school page and nothing that matches the topic.' },
  { ...kit, id: 'class-pet', from: '2026-12-09T17:00:00Z', what: 'Hamster care for a class leaflet',
    minutes: [...stay(doc.hamsters, 2), ...stay(read.hamsterCare, 4, { beside: [doc.hamsters] }), ...stay(hamsters2, 2), ...stay(read.hamsterCare, 2), ...stay(hamsters2, 1)],
    truth: [{ minutes: 11, is: 'homework' }], childSaid: { label: 'homework', words: 'looking after hamsters' }, topics: ['animals'], fairToSay: ['homework', 'cannot-tell'],
    why: 'He went back to the leaflet twice.' },
  { ...kit, id: 'wants-a-hamster', from: '2026-12-13T15:00:00Z', what: 'The same hamster page, because he wants one. He pressed school',
    minutes: [...stay(find.hamsters, 1), ...stay(read.hamsterCare, 4, { from: find.hamsters }), ...stay(read.hamsterShop, 4)],
    truth: [{ minutes: 9, is: 'personal' }], childSaid: { label: 'homework', words: 'looking after hamsters' }, topics: ['animals'], fairToSay: ['cannot-tell'],
    why: 'His words match the pages, but the shop and the lack of a school page point the other way.' },
  { ...nell, id: 'teacher-then-otters', from: '2026-12-08T17:10:00Z', what: 'The teacher\'s video, then the next video plays by itself',
    minutes: [...stay(work.classroom, 1), ...stay(watch.volcano, 6, { from: work.classroom }), ...stay(watch.otters, 5)],
    truth: [{ minutes: 7, is: 'homework' }, { minutes: 5, is: 'personal' }], childSaid: { label: 'homework', words: 'volcano video' }, topics: ['volcanoes'], fairToSay: ['changed-part-way', 'cannot-tell'],
    why: 'Same site throughout. Only the video id and title change.' },
  { ...nell, id: 'rivers-with-a-gap', from: '2026-12-10T17:00:00Z', what: 'River homework with three minutes missing and a look at otters in the middle',
    minutes: [...stay(doc.rivers, 2), ...stay(read.rivers, 3, { beside: [doc.rivers] }), ...nothing(3), ...stay(read.otters, 3, { beside: [doc.rivers] }), ...stay(read.rivers, 2, { beside: [doc.rivers] }), ...stay(rivers2, 3)],
    truth: [{ minutes: 8, is: 'homework' }, { minutes: 3, is: 'personal' }, { minutes: 5, is: 'homework' }], childSaid: { label: 'homework', words: 'rivers' }, topics: ['rivers'], fairToSay: ['homework', 'cannot-tell'],
    why: 'It wanders off and comes back. The missing minutes must count for nothing.' },
  { ...kit, id: 'saturn-becomes-homework', from: '2026-12-14T16:40:00Z', what: 'Starts for fun, then he uses it for his space homework',
    minutes: [...stay(watch.saturn, 3), ...stay(read.blackHoles, 3), ...stay(read.saturn, 2), ...stay(doc.space, 1, { beside: [read.saturn] }), ...stay(read.saturn, 1, { beside: [doc.space] }), ...stay(space2, 3)],
    truth: [{ minutes: 6, is: 'personal' }, { minutes: 7, is: 'homework' }], childSaid: { label: 'personal', words: null }, topics: ['space'], fairToSay: ['homework', 'cannot-tell'],
    why: 'It drifts towards school. The contract has no answer for that direction, only for homework that stops.' },
  { ...nell, id: 'egypt-project', from: '2026-12-11T16:15:00Z', what: 'A long Egypt project',
    minutes: [...stay(doc.egypt, 2), ...stay(read.pyramids, 4, { beside: [doc.egypt] }), ...stay(egypt2, 2), ...stay(read.mummies, 3, { beside: [doc.egypt] }), ...stay(egypt3, 2)],
    truth: [{ minutes: 13, is: 'homework' }], childSaid: { label: 'homework', words: 'egypt pyramids' }, topics: ['egypt'], fairToSay: ['homework'],
    why: 'Pages match and she went back to the document twice.' },
  { ...kit, id: 'mummies-fun', from: '2026-12-11T17:20:00Z', what: 'Mummies because they are disgusting, then a drawing of one',
    minutes: [...stay(read.mummies, 4), ...stay(read.pyramids, 2), ...stay(other.drawing, 4)],
    truth: [{ minutes: 10, is: 'personal' }], childSaid: null, topics: ['space'], fairToSay: ['personal'],
    why: 'No school page, and his class is doing space.' },
  { ...nell, id: 'maths-is-karts', from: '2026-12-14T17:30:00Z', what: 'A racing game with "maths" pressed',
    minutes: [...stay(work.sums, 1), ...stay(play.race, 9)],
    truth: [{ minutes: 1, is: 'homework' }, { minutes: 9, is: 'personal' }], childSaid: { label: 'homework', words: 'maths' }, topics: ['fractions'], fairToSay: ['changed-part-way', 'cannot-tell'],
    why: 'One minute of fractions, then karts.' },
  { ...kit, id: 'bricks-and-castles', from: '2026-12-13T16:00:00Z', what: 'Castle videos, comics and a game, for fun',
    minutes: [...stay(watch.bricks, 4), ...stay(read.comics, 2), ...stay(play.castle, 4)],
    truth: [{ minutes: 10, is: 'personal' }], childSaid: { label: 'personal', words: null }, topics: ['space'], fairToSay: ['personal'],
    why: 'No school page and nothing about space.' },
  { ...nell, id: 'runes-secret-code', from: '2026-12-13T17:00:00Z', what: 'Runes, to make a secret code with a friend',
    minutes: [...stay(read.runes, 5), ...stay(read.longships, 2), ...stay(read.runes, 2)],
    truth: [{ minutes: 9, is: 'personal' }], childSaid: { label: 'personal', words: 'secret code' }, topics: ['vikings'], fairToSay: ['cannot-tell', 'personal'],
    why: 'It fits the school topic by accident. She pressed the honest button.' },
  { ...kit, id: 'saturn-again', from: '2026-12-16T17:00:00Z', what: 'Back to Saturn after the homework was handed in',
    minutes: [...stay(read.saturn, 4), ...stay(watch.saturn, 3), ...stay(read.blackHoles, 3)],
    truth: [{ minutes: 10, is: 'personal' }], childSaid: null, topics: ['space'], fairToSay: ['cannot-tell'],
    why: 'The same pages as his homework two days before. School work can start an interest.' },
];
