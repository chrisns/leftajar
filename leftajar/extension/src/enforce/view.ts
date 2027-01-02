import { copied, reportableUrl, type Decide } from '@leftajar/contract';
import { roomForFun } from '@leftajar/rules';
import { withBox } from './deliver.ts';
import { judgeAt, stillAt } from './judge.ts';
import { asksToShow, isWaiting } from './my-time.ts';
import type { View } from './messages.ts';
import type { State } from './state.ts';
import { coverFor, mayBeHomework } from './cover-words.ts';
import { answered, asked, lapsedWords, leftOf, newsNow } from './words.ts';

/** What our own page shows. It works this out alone, from what is saved, when our worker does not answer. */
export function viewOf(state: State, now: number, decide: Decide, url: string | null): View {
  const { data } = state;
  const judge = judgeAt(state, now, decide);
  const about = url === null ? null : judge.of(url);
  // Any page that is on no list: it knows what is left today.
  const pot = judge.rules ? judge.of('https://unlisted.invalid/') : null;
  const at = new Date(now).toISOString();
  const zone = judge.rules?.timeZone ?? 'Europe/London';
  const cover = about?.shut ? withBox(coverFor(about.shut, about.buttons, about.site, stillAt(about)), about, judge) : null;
  // Here the page never opened, so there is nothing of it to keep.
  if (cover && mayBeHomework(about!.shut!, about!.site)) cover.body = 'That is why this page is not open. It is on no list yet.' + (cover.still ? ' If you still need it, press the button.' : '');
  const wants = cover ? cover.ask : url === null ? 'time' : null;
  const sites = wants === 'site' ? [url!, ...copied(url!)].map(reportableUrl) : [];
  return {
    url, cover: cover ?? (url === null && data.unjoined ? coverFor('not-joined') : null), opens: about && judge.opens(about),
    // Finding out stops with fun, so neither may say more than the hours left.
    fun: pot?.question ? leftOf(Math.min(pot.funLeft, roomForFun(pot.question))) : null, trust: pot?.question ? leftOf(Math.min(pot.trustLeft, roomForFun(pot.question))) : null,
    still: judge.rules?.unlistedAfter !== undefined, code: judge.codes,
    asks: asksToShow(data, now, zone)
      .map(({ ask, unsent, answer, lapsed }) => ({ text: asked(ask), answer: lapsed ? lapsedWords(!unsent) : answer && answered(answer) })),
    waiting: data.asks.some((a) => isWaiting(a, now, zone) && (a.ask.kind === 'time' ? wants === 'time' : sites.includes(a.ask.url))),
    news: data.news.filter((n) => !n.id.startsWith('ask-')).flatMap((n) => newsNow(n, data, at, zone) ?? []).slice(-5), trouble: data.trouble,
  };
}
