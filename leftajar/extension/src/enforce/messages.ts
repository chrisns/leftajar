import type { Ask, AskAnswer, Button, Claim, Order, Rules, Used } from '@leftajar/contract';

/** What is drawn over a page that must stop. */
export type Cover = { title: string; body: string; /** When it opens by itself, such as "16:00 tomorrow". */ opens?: string; ask: 'time' | 'site' | null; buttons: Button[]; /** The button says "I still need this page" and not "For school": see stillWords. */ still?: boolean; /** A box for a one-time code. */ code?: boolean; /** The home's help line, in words. Left out if there is none, or if our worker never answered. */ help?: string; /** Our own fault: a page still inside the time it was given carries on. */ fault: boolean };
/** What a second here is taken from. 'homework' and 'nothing' are taken from nothing: the second is a page on no list of homework, such as a search. */
export type Counts = 'fun' | 'free' | 'homework' | 'nothing';
/** The small strip at the bottom of every page, so that a child always knows whether time counts, and as what. */
export type Strip = { counts: Counts; time: string; buttons: Button[]; /** As on a cover. */ still?: boolean; claim: { button: Button; words: string | null } | null };
export type Say = { id: string; text: string; /** Nobody seems to be there: it stays until somebody moves. */ wait?: boolean };

/** From the worker to our script in a web page. The whole of it each time, so a lost one mends itself. */
export type ForPage = {
  kind: 'leftajar-page';
  cover: Cover | null;
  /** On the parents' own list of games: nothing on it is a child's work, so it is left and not only covered. */
  game: boolean;
  /** The site inside a blank tab, whose own address would tell our "not open" page nothing. null for any other page. */
  inside: string | null;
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
  /** A one-time code, as it was typed. */
  | { what: 'code'; typed: string }
  | { what: 'ask'; for: 'time' | 'site'; words: string | null };
/** leave: the page will not keep its cover, or would not go when told. */
export type FromPage = { kind: 'leftajar-page'; do: { what: 'hello' } | { what: 'here' } | { what: 'leave' } | Act };
/** From our own page, which may speak of a page that is not open. */
/** guard: join this laptop to its guard app, with the code that app shows. */
export type FromOurs = { kind: 'leftajar-ours'; url: string | null; do: { what: 'view' } | { what: 'guard'; code: string } | Mine | Act };
/** From the child's own page of pictures. Its asks and claims come with their ids, so either may be sent again. */
export type Mine = { what: 'my-time' } | { what: 'keep-ask'; ask: Ask } | { what: 'keep-claim'; claim: Claim };
/** What this laptop holds. `used` has the minutes not sent yet. */
export type MyTime = { at: string; day: string; rules: Rules[]; orders: Order[]; used: Used | null; /** Can a one-time code be typed? */ codes: boolean; asks: { ask: Ask; sent: boolean; answer: AskAnswer | null; /** Nobody answered in time, so it may be asked again. */ lapsed: boolean }[] };
export type Reply = { ok: true; value: unknown } | { ok: false; message: string };

export type View = {
  url: string | null; cover: Cover | null; opens: string | null;
  /** Time left today, in words. null before a parent has saved any rules. */
  fun: string | null; trust: string | null; /** The parents have chosen a clock for sites on no list. */ still: boolean; /** As above. */ code: boolean;
  asks: { text: string; answer: string | null }[]; /** What this page would ask for has been asked already, and nobody has answered. */ waiting: boolean; news: string[];
  /** Said to a grown-up. Never which page. */
  trouble: string | null;
};
