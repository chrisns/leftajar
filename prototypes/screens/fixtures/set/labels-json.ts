// The same labels as one plain file, for tools that are not TypeScript.
import { addMinutes } from '#contract';
import { labels, truthAt } from './labels.ts';
import { pageOf } from './model.ts';
import { sessionPictures } from './pictures.generated.ts';
import { sessions } from './sessions.ts';

export const labelsJson = (): string => JSON.stringify({
  note: 'Invented people, pages and messages. Made by draw.ts. Do not edit.',
  scenes: labels,
  sessions: sessions.map((s) => ({
    id: s.id, childId: s.childId, what: s.what, childSaid: s.childSaid, topics: s.topics, fairToSay: s.fairToSay, why: s.why,
    minutes: s.minutes.map((visit, i) => ({
      minute: addMinutes(s.from, i), picture: sessionPictures[s.id as keyof typeof sessionPictures][i] ?? null,
      page: visit && pageOf(visit.view), truth: truthAt(s, i),
    })),
  })),
}, null, 1) + '\n';
