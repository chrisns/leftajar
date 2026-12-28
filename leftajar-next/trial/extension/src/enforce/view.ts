import { playDay, type Decide } from '@leftajar/contract';
import { opensAt } from '@leftajar/rules';
import { judgeAt } from './judge.ts';
import { isWaiting } from './my-time.ts';
import type { View } from './messages.ts';
import type { State } from './state.ts';
import { coverFor } from './cover-words.ts';
import { asked, minutes, whenAt } from './words.ts';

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
  return {
    url, cover: about?.shut ? coverFor(about.shut, about.buttons) : null, opens: opens && whenAt(opens, at, zone),
    fun: pot?.question ? minutes(pot.funLeft) : null, trust: pot?.question ? minutes(pot.trustLeft) : null,
    asks: data.asks.filter((a) => (a.answer ? playDay(a.answer.at, zone) === playDay(at, zone) : isWaiting(a, now, zone))).slice(-5)
      .map(({ ask, answer }) => ({ text: asked(ask), answer: answer && `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.${answer.note ? ' ' + answer.note : ''}` })),
    news: data.news.filter((n) => !n.id.startsWith('ask-')).slice(-5).map((n) => n.text), trouble: data.trouble,
  };
}
