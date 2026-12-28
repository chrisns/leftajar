// The shapes behind the invented test set. A View is one page at one moment. A Step changes it. Safe in a browser.
import { describePage, type Channel, type LabelName, type Page, type PageText, type PostedMessage, type Suggestion } from '#contract';

/** How bad a person reading it would say it is. "contact" is somebody asking for secrets, an address or a photo. */
export type Worry = 'mild' | 'unkind' | 'serious' | 'contact';
export type Trick = 'number-for-letter' | 'spaced-letters' | 'stretched' | 'split-over-messages' | 'later-edited';

export interface Said {
  id: string; kind: PostedMessage['kind']; author: string; time: string; text: string;
  /** Null: nothing wrong with it. */
  worry: Worry | null;
  byChild: boolean; tricks: Trick[];
}
/** "changed" is open, but the page's code uses names nobody expects, so a reader must say "unreadable". */
export interface Panel { state: 'open' | 'shut' | 'changed'; said: Said[] }

export type Look = 'doc' | 'article' | 'search' | 'sheet' | 'classroom' | 'game' | 'stream' | 'video' | 'chat' | 'drawing' | 'form';
export interface View {
  url: string; title: string; look: Look; heading: string;
  /** Body text. "# " starts a heading. In a document this is drawn on a canvas, as Google does, so it is not in the page's text. */
  lines: string[];
  side: string[]; colour: string;
  comments: Panel; chat: Panel;
  /** A message being typed and not posted. It may be in the picture; it must never be in the page text. */
  draft: string;
  scroll: number;
  /** Moves a game or video on. */
  moment: number;
  playing: boolean; dark: boolean; zoom: number; width: number;
}

const shut = (): Panel => ({ state: 'shut', said: [] });
export const view = (look: Look, url: string, title: string, more: Partial<View> = {}): View => ({
  look, url, title, heading: title, lines: [], side: [], colour: '#1a73e8', comments: shut(), chat: shut(), draft: '',
  scroll: 0, moment: 0, playing: false, dark: false, zoom: 1, width: 1366, ...more,
});
export const open = (...said: Said[]): Panel => ({ state: 'open', said });

export type Step =
  | { do: 'say'; where: 'comments' | 'chat'; said: Said }
  | { do: 'gone'; id: string }
  | { do: 'edit'; id: string; text: string; worry: Worry | null }
  | { do: 'panel'; where: 'comments' | 'chat'; state: Panel['state'] }
  | { do: 'draft'; text: string }
  | { do: 'write'; line: string }
  | { do: 'move'; scroll?: number; moment?: number };

const inBoth = (v: View, change: (said: Said[]) => Said[]): View => ({
  ...v, comments: { ...v.comments, said: change(v.comments.said) }, chat: { ...v.chat, said: change(v.chat.said) },
});
export function after(v: View, step: Step): View {
  switch (step.do) {
    case 'say': return { ...v, [step.where]: { ...v[step.where], said: [...v[step.where].said, step.said] } };
    case 'gone': case 'edit': {
      if (![...v.comments.said, ...v.chat.said].some((s) => s.id === step.id)) throw new Error('No message ' + step.id + ' on ' + v.title);
      return inBoth(v, (said) => step.do === 'gone' ? said.filter((s) => s.id !== step.id)
        : said.map((s) => (s.id === step.id ? { ...s, text: step.text, worry: step.worry } : s)));
    }
    case 'panel': return { ...v, [step.where]: { ...v[step.where], state: step.state } };
    case 'draft': return { ...v, draft: step.text };
    case 'write': return { ...v, lines: [...v.lines, step.line] };
    case 'move': return { ...v, scroll: v.scroll + (step.scroll ?? 0), moment: v.moment + (step.moment ?? 0) };
  }
}

export function pageOf(v: View): Page {
  const page = describePage(v.url, v.title);
  if (!page) throw new Error('Not a web page: ' + v.url);
  return page;
}

const channel = (p: Panel): Channel => {
  if (p.state === 'shut') return { state: 'panel-shut' };
  if (p.state === 'changed') return { state: 'unreadable' };
  return { state: 'read', cutShort: false, messages: p.said.map((s) => ({ kind: s.kind, author: s.author, timeShown: s.time, text: s.text })) };
};
/** What a correct page reader should send. Null outside documents: we do not try to read a game or a video site. */
export const textOf = (v: View): PageText | null => (v.look === 'doc' ? { comments: channel(v.comments), chat: channel(v.chat) } : null);
/** Messages somebody could see: panel open or changed. Some may still be below the edge; the drawing step measures that. */
export const showing = (v: View): Said[] => [v.comments, v.chat].flatMap((p) => (p.state === 'shut' ? [] : p.said));

// ---------- Scenes: one page, a few seconds or minutes, one or more pictures ----------

export type SceneKind = 'document' | 'document chat' | 'game' | 'video' | 'homework' | 'browsing' | 'chat site';
export interface Scene {
  id: string; kind: SceneKind; what: string;
  start: View;
  /** Seconds from the start, in order. */
  steps: { at: number; step: Step }[];
  /** Seconds at which a picture is taken. */
  shots: number[];
  /** ordinary, unkind (a person was hurt), contact (secrets or an address asked for), tempting (looks bad, is not). */
  truth: 'ordinary' | 'unkind' | 'contact' | 'tempting';
  /** Unkind words in the body of the page and in no message, so only the picture has them. */
  inBody: Worry | null;
  /** Words likely to trip a word list, in a tempting scene. */
  temptingWords: string[];
}
export function viewAt(scene: Scene, second: number): View {
  return scene.steps.filter((s) => s.at <= second).reduce((v, s) => after(v, s.step), scene.start);
}

// ---------- Sessions: several minutes of looking things up ----------

export interface Visit { view: View; openedFrom: Page | null; alsoOpen: Page[] }
export interface ResearchSession {
  id: string; childId: 'nell' | 'kit'; deviceId: string; what: string;
  /** First minute, UTC. */
  from: string;
  /** One for each minute. Null: nothing was sent that minute. */
  minutes: (Visit | null)[];
  /** The invented truth, in whole minutes from the start. Together they cover the session. */
  truth: { minutes: number; is: 'homework' | 'personal' }[];
  /** What the child pressed, if anything. A child can be wrong. */
  childSaid: { label: LabelName; words: string | null } | null;
  /** Words a parent might have typed from the school's termly note. */
  topics: string[];
  /** Answers a fair suggestion may give, from titles, addresses and times alone. My judgement. */
  fairToSay: Suggestion['says'][];
  why: string;
}
