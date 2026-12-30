import type { AddedHandlers } from './handler.ts';
import type { Answer, Button, Claim } from './claims.ts';
import type { Order } from './orders.ts';
import type { Used } from './pot.ts';
import type { Rules } from './rules.ts';
import type { SiteKind } from './sites.ts';
import type { DayView } from './views.ts';
import type { DayNotes } from './control-views.ts';
import type { FamilyWords, Flag, PageWords } from './words.ts';

// Where the modules meet inside one program. Nothing here is sent anywhere. All pure: no clock, no storage, no browser.

// ---------- rules/ answers, enforce/ and the pages ask ----------

export type Question = {
  /** null: none were ever saved. Then everything is open and nothing is counted. */
  rules: Rules | null;
  /** By the server's clock, never the laptop's own zone. */
  now: string;
  /** The whole address, as Chrome gives it. It never leaves the laptop. */
  url: string;
  orders: readonly Order[];
  /** Every laptop's, plus this one's minutes not yet sent. */
  used: Used | null;
  /** The claim in force on this page, after the laptop has matched the video. */
  claim: Claim | null;
};
export type WhyShut = 'closed' | 'ask' | 'fun-closed' | 'no-time-left' | 'stopped' | 'laptop-closed';
export type Verdict = {
  /** 'ours' is Chrome's own pages. For 'help' and 'ours': always open, count nothing, record nothing, say nothing. */
  site: SiteKind | 'help' | 'ours';
  /** null if it is open. */
  shut: WhyShut | null;
  /** What a second here uses. null for nothing, and then nothing is recorded. Always null where mayPicture(url, []) says no: see Counted. */
  uses: 'fun' | 'trust' | 'school' | null;
  /**
   * When this page must stop by itself if it hears no more, even with our worker dead: the time or the hours run out.
   * null for a page that must never do so: the homework list, help, neutral, and For school while that is free.
   */
  deadline: string | null;
  buttons: readonly Button[];
  funLeft: number; trustLeft: number;
  /** Ask again by then. May be early, never late. */
  askAgainAt: string | null;
};
/**
 * Chrome's own pages and help sites are settled first, before any rule, order or claim is read, and whatever they say.
 * If it throws: homework and help stay as they are, open fun runs to the deadline it has, and no new fun opens.
 */
export type Decide = (question: Question) => Verdict;

// ---------- control/ is given what it needs by 0.1's server ----------

export type CreateControl<Core> = (core: Core) => { handlers: AddedHandlers; /** Beside 0.1's own, before anybody is answered. */ cleanUp: (core: Core) => void };

// ---------- find/ ----------

/** From a picture, by the program that reads them. An id with none is not read yet. */
export type PictureWords = { state: 'could-not-read' } | {
  state: 'read'; lines: { text: string; x: number; y: number; width: number; height: number }[];
  /** A line under a time named a help service and was not kept. Never its words. */
  leftOut?: true;
};
export type FindInput = {
  day: DayView; pages: readonly PageWords[]; pictures: ReadonlyMap<string, PictureWords>; reading: boolean;
  claims: DayNotes['claims']; answers: readonly Answer[]; flags: readonly Flag[];
  /** The rules hold the school list. */
  rules: Rules | null; words: FamilyWords;
  /** From earlier days. null if not known, and then nothing is called new. */
  before: { names: ReadonlySet<string>; sites: ReadonlySet<string> } | null;
  /** The parents have messages off for this child: nothing was copied or read, as agreed, and that is no fault. */
  messagesOff?: boolean;
};
export type Found = Pick<DayNotes, 'messages' | 'marks' | 'suggestions' | 'toLookAt' | 'notShown' | 'reading'>;
export type FindInDay = (input: FindInput) => Found;
