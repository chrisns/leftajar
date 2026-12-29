import type { Decide } from '@leftajar/contract';
import { opensAt, roomForFun } from '@leftajar/rules';
import { judgeAt, stillAt } from './judge.ts';
import { asksToShow } from './my-time.ts';
import type { View } from './messages.ts';
import type { State } from './state.ts';
import { coverFor, mayBeHomework } from './cover-words.ts';
import { asked, lapsedWords, minutes, whenAt } from './words.ts';

/** What our own page shows. It works this out alone, from what is saved, when our worker does not answer. */
export function viewOf(state: State, now: number, decide: Decide, url: string | null): View {
  const { data } = state;
  const judge = judgeAt(state, now, decide);
  const about = url === null ? null : judge.of(url);
  // Any page that is on no list: it knows what is left today.
  const pot = judge.rules ? judge.of('https://unlisted.invalid/') : null;
  const at = new Date(now).toISOString();
  const zone = judge.rules?.timeZone ?? 'Europe/London';
  // Tomorrow never comes for a site that is closed.
  const opens = about?.shut && about.question && about.shut !== 'closed' && about.shut !== 'ask' ? opensAt(about.question, data.rules) : null;
  const cover = about?.shut ? coverFor(about.shut, about.buttons, about.site, stillAt(about)) : null;
  // Here the page never opened, so there is nothing of it to keep.
  if (cover && mayBeHomework(about!.shut!, about!.site)) cover.body = 'That is why this page is not open. It is on no list yet.' + (cover.still ? ' If you still need it, press the button.' : '');
  return {
    url, cover: cover ?? (url === null && data.unjoined ? coverFor('not-joined') : null), opens: opens && whenAt(opens, at, zone),
    // Finding out stops with fun, so neither may say more than the hours left.
    fun: pot?.question ? minutes(Math.min(pot.funLeft, roomForFun(pot.question))) : null, trust: pot?.question ? minutes(Math.min(pot.trustLeft, roomForFun(pot.question))) : null,
    still: judge.rules?.unlistedAfter !== undefined,
    asks: asksToShow(data, now, zone)
      .map(({ ask, unsent, answer, lapsed }) => ({ text: asked(ask), answer: lapsed ? lapsedWords(!unsent) : answer && `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.${answer.note ? ' ' + answer.note : ''}` })),
    news: data.news.filter((n) => !n.id.startsWith('ask-')).slice(-5).map((n) => n.text), trouble: data.trouble,
  };
}
