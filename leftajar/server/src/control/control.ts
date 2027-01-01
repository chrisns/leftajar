import { canObey, type AddedHandlers, type ChildControl, type CreateControl } from '@leftajar/contract';
import { appsOn, saveApps } from './apps.ts';
import { saveAnswer, saveCorrection } from './answers.ts';
import { answerAsk, asksToShow, saveAsk } from './asks.ts';
import { checkIn, lastCheckIn } from './check-in.ts';
import { saveClaims } from './claims.ts';
import { cleanUpControl } from './clean-up.ts';
import { saveCounted } from './counted.ts';
import { openedPicture } from './opened.ts';
import { flagPicture, raiseFlag, savePageWords, saveWords, sawFlag, unseenFlags } from './flags.ts';
import { createNews } from './news.ts';
import { dayNotes } from './notes.ts';
import { ordersWithArrivals, press, takeBack, takenBackUnheard } from './orders.ts';
import { codesView, saveUsedCodes, setCodes } from './plane-codes.ts';
import { rulesToHold, saveRules } from './rules.ts';
import { search } from './search.ts';
import { dayNow, type ControlCore } from './shared.ts';
import { usedOn, usedOnDaysOf } from './used.ts';
import { childNamed, laptopsOf } from '../laptops.ts';
import { iso, messagesOn } from '../core.ts';

/** The server's side of every call 0.2 adds. A laptop waiting in checkIn is told at once of anything a parent changes for its child. */
export const createControl: CreateControl<ControlCore> = (core) => {
  const news = createNews(core);
  const handlers: AddedHandlers = {
    checkIn: (said, { caller, request }) => checkIn(core, news, caller, said, request.signal),
    myRules: async ({ knows }, { caller }) => ({ rules: rulesToHold(core, caller.childId, { knows }) }),
    async sendCounted({ minutes }, { caller }) { saveCounted(core, caller, minutes); return { used: usedOnDaysOf(core, caller.childId, minutes) }; },
    async sendClaims({ claims }, { caller }) { saveClaims(core, caller, claims); return {}; },
    async sendCodes({ codes }, { caller }) { saveUsedCodes(core, caller, codes); news.tell(caller.childId); return {}; },
    async sendApps(apps, { caller }) { saveApps(core, caller, apps); return {}; },
    async ask(ask, { caller }) { saveAsk(core, caller, ask); return {}; },
    async sendPageWords({ pages }, { caller }) { savePageWords(core, caller, pages); return {}; },
    async raiseFlag(flag, { caller }) { raiseFlag(core, caller, flag); return {}; },
    myNotes: async ({ localDate }, { caller }) => dayNotes(core, caller, caller.childId, localDate),

    control: async () => ({ serverTime: iso(core.now()), children: core.household.children.map(({ childId }) => childControl(core, childId)), maySearch: core.household.children.some((c) => messagesOn(core, c.childId)) }),
    async press(input, { caller }) { press(core, caller.name, input); news.tell(input.childId); return {}; },
    async takeBack(input, { caller }) { takeBack(core, caller.name, input); news.tell(input.childId); return {}; },
    async setCodes(input, { caller }) { const { childId, secret } = setCodes(core, caller.name, input); news.tell(childId); return { secret }; },
    async answerAsk(input, { caller }) { const { childId, answer } = answerAsk(core, caller.name, input); news.tell(childId); return answer; },
    async saveRules(input, { caller }) { const rules = saveRules(core, caller.name, input); news.tell(input.childId); return rules; },
    async notes({ childId, localDate }, { caller }) { childNamed(core, childId); return dayNotes(core, caller, childId, localDate); },
    async answer(input, { caller }) { const answer = saveAnswer(core, caller.name, input); news.tell(input.childId); return answer; },
    async correct(input, { caller }) { const correction = saveCorrection(core, caller.name, input); news.tell(input.childId); return correction; },
    async saveWords(words, { caller }) { saveWords(core, caller.name, words); return {}; },
    search: async ({ childId, words }, { caller }) => search(core, caller.name, childId, words),
    async openedPicture({ pictureId }) { openedPicture(core, pictureId); return {}; },
    async flagPicture(input, { caller }) { flagPicture(core, caller.name, input); return {}; },
    async sawFlag(input, { caller }) { sawFlag(core, caller.name, input); return {}; },
  };
  return { handlers, cleanUp: cleanUpControl };
};

function childControl(core: ControlCore, childId: string): ChildControl {
  const day = dayNow(core);
  const laptops = laptopsOf(core, childId).filter((l) => l.removed_at === null);
  const takenBack = takenBackUnheard(core, childId, laptops);
  return {
    childId, day, rules: rulesToHold(core, childId), used: usedOn(core, childId, day),
    orders: ordersWithArrivals(core, childId, laptops), ...(takenBack.length > 0 ? { takenBack } : {}), asks: asksToShow(core, childId), unseenFlags: unseenFlags(core, childId),
    laptops: laptops.map((l) => ({ deviceId: l.id, canObey: canObey(l.version), codes: codesView(core, l.id), ...appsOn(core, l.id, childId), ...lastCheckIn(core, l.id) })),
  };
}
