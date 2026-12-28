import type { Button } from '@leftajar-next/contract';

/** What is drawn over a page that must stop. */
export type Cover = { title: string; body: string; ask: 'time' | 'site' | null; buttons: Button[]; /** Our own fault: a page still inside the time it was given carries on. */ fault: boolean };
/** The small strip in the corner of a page that could be either, or that uses fun time. */
export type Strip = { time: string; buttons: Button[]; claim: { button: Button; words: string | null } | null };
export type Say = { id: string; text: string };

/** From the worker to our script in a web page. The whole of it each time, so a lost one mends itself. */
export type ForPage = {
  kind: 'leftajar-page';
  cover: Cover | null;
  /** On the parents' own list of games: nothing on it is a child's work, so it is left and not only covered. */
  game: boolean;
  /** The page keeps this itself and acts on it with our worker dead. null: it never stops by itself. */
  stop: { inMs: number; /** By this laptop's clock, for after a sleep. */ at: number; warnings: (Say & { inMs: number })[]; cover: Cover } | null;
  strip: Strip | null;
  say: Say[];
};

/** What a child does. */
export type Act =
  | { what: 'press'; button: Button }
  | { what: 'words'; words: string }
  | { what: 'finish' }
  | { what: 'ask'; for: 'time' | 'site'; words: string | null };
export type FromPage = { kind: 'leftajar-page'; do: { what: 'hello' } | { what: 'here' } | Act };
/** From our own page, which may speak of a page that is not open. */
export type FromOurs = { kind: 'leftajar-ours'; url: string | null; do: { what: 'view' } | Act };
export type Reply = { ok: true; value: unknown } | { ok: false; message: string };

export type View = {
  url: string | null; cover: Cover | null; opens: string | null;
  /** Time left today, in words. null before a parent has saved any rules. */
  fun: string | null; trust: string | null;
  asks: { text: string; answer: string | null }[]; news: string[];
  /** Said to a grown-up. Never which page. */
  trouble: string | null;
};
