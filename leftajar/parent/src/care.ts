import { ApiError, CallRules, type Call, type DayView, type Kept, type LaptopView, type Output, type Overview } from '@leftajar/contract';
import { readRules, rulesForm } from './calls.ts';
import { html, show, type Html } from './html.ts';
import { clock, longDate } from './times.ts';
import { count } from './words.ts';

type Child = Overview['children'][number];
export type CareOptions = {
  call: Call; signal: AbortSignal; timeZone: () => string;
  /** Takes every picture off the page at once. */ hide: () => void;
  /** Something has changed at home. */ refresh: () => void;
  signedOut: () => void;
};
const addDays = (date: string, days: number): string => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
const codeOf = (error: unknown): string | null => (error instanceof ApiError ? error.code : null);

/** "Keep this", "Lock this away", what a parent does about either later, and joining a laptop or cutting one off. */
export function createCare(root: HTMLElement, { call, signal, timeZone, hide, refresh, signedOut }: CareOptions) {
  const dialog = document.createElement('dialog');
  dialog.className = 'care';
  root.append(dialog);
  let opened = 0;
  /** What is behind the sheet may have changed because of it: pictures taken off the page, or a laptop that joined. */
  let behind = false;

  /** Drawn afresh, so that a note typed for one picture is never under another. */
  function ask(inside: Html): number {
    dialog.replaceChildren();
    show(dialog, inside);
    if (!dialog.open) dialog.showModal();
    return ++opened;
  }
  const shut = (): void => { opened += 1; dialog.close(); };
  dialog.addEventListener('click', (event) => { if ((event.target as Element).closest('[data-done]')) shut(); });
  // Cancelled or done, by any way out: what `hide` took off the page comes back, less anything locked.
  dialog.addEventListener('close', () => { dialog.replaceChildren(); if (behind) refresh(); behind = false; });
  const done = html`<button class="wide" type="button" data-done>Done</button>`;

  /** Sends the form. A failure is said under it, and what was typed stays. */
  function onSend(mine: number, send: (typed: FormData) => Promise<Html>, words: (code: string | null) => string): void {
    const form = dialog.querySelector('form')!;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const button = form.querySelector<HTMLButtonElement>('button.main')!;
      const said = form.querySelector<HTMLElement>('[role=alert]')!;
      button.disabled = true;
      said.hidden = true;
      send(new FormData(form)).then((inside) => { refresh(); if (mine === opened) ask(inside); }, (error: unknown) => {
        if (signal.aborted) return;
        const code = codeOf(error);
        if (code === 'unauthorised') { signedOut(); return; }
        if (code === null || code === 'internal') { console.error(error); refresh(); }
        button.disabled = false;
        said.textContent = words(code);
        said.hidden = false;
      });
    });
  }
  const dateField = (today: string, value: string, from: string): Html =>
    html`<label>Look again by<input name="reviewOn" type="date" required value="${value}" min="${from}" max="${addDays(today, 90)}"></label>`;
  const wrongDate = 'That date will not do. Choose one from tomorrow to 90 days away.';
  const noAnswer = 'This may not have got through. Try again. Pressing twice does no harm.';

  return {
    keep(day: DayView, at: string, pictureId: string): void {
      const keepId = crypto.randomUUID(); // One for this form, however often it is sent.
      const mine = ask(html`<h2 tabindex="-1" autofocus>Keep this</h2>
        <p>Not for a naked or sexual picture of anyone under 18. For that, use <b>Lock this away</b>.</p>
        <p>This holds the pictures from 10 minutes before ${clock(at, day.timeZone)} to 5 minutes after, from every laptop ${day.childName} uses, past the ${count(day.keptDays, 'day')}.</p>
        <p>${day.childName} and the other parent will see that you kept them, when, and your note if you write one.</p>
        <p><b>There is no second copy.</b> If the computer at home breaks, they are lost. Write down what you saw as well.</p>
        <p>Is the worry about somebody at home? Then do not press Keep. Ring the police, or the NSPCC on 0808 800 5000, from another phone.</p>
        <form><p class="alarm" role="alert" hidden></p>
          <label>What happened, and who was told, if you can. Facts only<input name="note" maxlength="300" autocomplete="off"></label>
          ${dateField(day.today, addDays(day.today, 14), addDays(day.today, 1))}
          <button class="main wide">Keep</button></form><button class="wide" type="button" data-done>Cancel</button>`);
      onSend(mine, async (typed) => {
        const kept = await call('keepPicture', { keepId, pictureId, note: String(typed.get('note')).trim() || null, reviewOn: String(typed.get('reviewOn')) }, signal);
        return html`<h2>${count(kept.pictures, 'picture')} kept</h2>${Date.parse(kept.from) > Date.parse(at) - 10 * 60_000 && html`<p>Any from before ${clock(kept.from, day.timeZone)} had already been deleted.</p>`}<p>Look again by ${longDate(kept.reviewOn)}. If nobody does, they are deleted on ${longDate(kept.goesOn)}.</p><p>Tell ${day.childName} yourself, before they find it on their page.</p>${done}`;
      }, (code) => (code === 'not-found' ? 'That picture has already been deleted, so nothing was kept. It cannot be brought back.' : code === 'conflict' ? 'That one is kept already. Look under "Kept for longer".' : code === 'forbidden' ? 'That is a picture of a call. Pictures of calls are not kept for longer.'
        : code === 'bad-request' ? wrongDate : noAnswer));
    },
    longer(day: DayView, kept: Kept): void {
      const first = [kept.reviewOn, day.today].sort().at(-1)!;
      const later = [addDays(first, 14), addDays(day.today, 90)].sort()[0]!;
      const mine = ask(html`<h2>Keep for longer</h2><p>${day.childName} will see this. While a school or the police are dealing with it, do this each time.</p>
        <form><p class="alarm" role="alert" hidden></p>${dateField(day.today, later, addDays(first, 1))}<button class="main wide">Keep for longer</button></form><button class="wide" type="button" data-done>Cancel</button>`);
      onSend(mine, async (typed) => {
        const now = await call('keepLonger', { keepId: kept.keepId, reviewOn: String(typed.get('reviewOn')) }, signal);
        return html`<h2>Kept for longer</h2><p>Look again by ${longDate(now.reviewOn)}.</p>${done}`;
      }, (code) => (code === 'not-found' ? 'Those have already been deleted. They cannot be brought back.' : code === 'bad-request' ? wrongDate : noAnswer));
    },
    letGo(day: DayView, kept: Kept): void {
      const mine = ask(html`<h2>Let these go?</h2><p>They go once two parents have pressed this. If you are the only one, that is now. Then those older than ${count(day.keptDays, 'day')} are deleted at once and cannot be brought back. The rest go when their days are up.</p>
        <form><p class="alarm" role="alert" hidden></p><button class="main wide">Let go</button></form><button class="wide" type="button" data-done>Cancel</button>`);
      onSend(mine, async () => {
        const { over } = await call('letGo', { keepId: kept.keepId }, signal);
        return html`<h2>${over ? 'Let go' : 'They stay for now'}</h2>${!over && html`<p>We have noted that you would let them go. The other parent has to press it too. If they do not, they stay until ${longDate(kept.goesOn)}.</p>`}${done}`;
      },
        (code) => (code === 'not-found' ? 'Those have already been let go or deleted.' : noAnswer));
    },
    /** The picture is off the screen before anything is asked: the first thing to do is to stop looking. */
    lock(day: DayView, at: string, pictureIds: string[]): void {
      hide();
      behind = true;
      // "Whole screen" takes every window in that minute: nobody should have to look again to choose.
      const pages = new Set(day.laptops.flatMap((l) => l.minutes).flatMap((m) => m.windows).flatMap((w) => (w.pictured && pictureIds.includes(w.picture.id) ? [w.page.url] : []))).size;
      const several = pages > 1;
      const sure = (problem = ''): void => {
        const mine = ask(html`<h2 tabindex="-1" autofocus>Lock this away</h2>${problem && html`<p class="alarm" role="alert">${problem}</p>`}
          <p>Only for a naked or sexual picture of anyone under 18. That includes one a child took of themselves, and one made by a computer.</p>
          <p>It locks every picture of ${several ? `the ${pages} pages that were on show` : 'that page'} around ${clock(at, day.timeZone)}, so you do not have to look for them.${several && ' Homework beside it is locked too.'} It cannot find the same picture at another address. Once locked, nobody can open them here, you included. <b>This cannot be undone.</b></p>
          <p>Home then keeps no new picture of ${several ? 'those pages' : 'that page'} until one of you says so. The other parent will see that you did this, and the address${several && 'es'}.</p>
          <p>Is the worry about somebody at home? Ring the police first, from another phone.</p>
          <button class="main wide" type="button" data-lock>Lock it away</button><button class="wide" type="button" data-done>Cancel</button>`);
        dialog.querySelector<HTMLButtonElement>('[data-lock]')!.addEventListener('click', (event) => {
          (event.target as HTMLButtonElement).disabled = true;
          call('lockPictures', { pictureIds }, signal).then((locked) => { refresh(); if (mine === opened) after(locked); }, (error: unknown) => {
            if (signal.aborted) return;
            if (codeOf(error) === 'unauthorised') { signedOut(); return; }
            refresh();
            if (mine !== opened) return;
            if (codeOf(error) === 'not-found') ask(steps('That picture is not here any more', 'It was deleted when its days were up, or it is locked away already. Still ring the police.'));
            else { console.error(error); sure('It may not be locked. Leftajar did not answer. Try again. If it still fails, ring the police all the same.'); }
          });
        });
      };
      /** The same page at other times. Counted, never shown, so that nobody has to go and look. */
      const after = ({ pressId, pictures, others }: Output<'lockPictures'>, problem = ''): void => {
        const title = `${count(pictures, 'picture')} locked away`;
        if (others.length === 0) { ask(steps(title)); return; }
        const mine = ask(html`<h2 tabindex="-1" autofocus>${title}</h2>${problem && html`<p class="alarm" role="alert">${problem}</p>`}
          <p>There are more pictures of the same address. On a video or search site they can be of other things. You need not look at them.</p>
          <ul>${others.map((o) => html`<li>${o.child}, ${o.laptop}, ${longDate(o.date)}: ${count(o.pictures, 'picture')}</li>`)}</ul>
          <p><b>Lock those as well?</b> That cannot be undone either.</p>
          <button class="main wide" type="button" data-others>Lock those as well</button><button class="wide" type="button" data-leave>Leave them</button>`);
        dialog.querySelector('[data-leave]')!.addEventListener('click', () => { ask(steps(title)); });
        dialog.querySelector('[data-others]')!.addEventListener('click', (event) => {
          (event.target as HTMLButtonElement).disabled = true;
          call('lockOthers', { pressId }, signal).then((more) => { refresh(); if (mine === opened) ask(steps(`${count(pictures + more.pictures, 'picture')} locked away`)); }, (error: unknown) => {
            if (signal.aborted) return;
            if (codeOf(error) === 'unauthorised') { signedOut(); return; }
            console.error(error);
            if (mine === opened) after({ pressId, pictures, others }, 'The first ones are locked. These may not be. Try again.');
          });
        });
      };
      sure();
    },
    /** Ends what a lock began: home keeping no new picture of that page. */
    pictureAgain(childId: string, child: string, address: string): void {
      const mine = ask(html`<h2>Picture it again?</h2><p class="address">${bare(address)}</p><p>From now on this page is pictured for ${child} like any other. What is locked away stays locked.</p>
        <form><p class="alarm" role="alert" hidden></p><button class="main wide">Picture it again</button></form><button class="wide" type="button" data-done>Cancel</button>`);
      onSend(mine, async () => { await call('pictureAgain', { childId, address }, signal); return html`<h2>It will be pictured again</h2>${done}`; },
        (code) => (code === 'not-found' ? 'That page is pictured again already.' : noAnswer));
    },
    /** A code for one laptop. */
    async join({ childId, name }: Child): Promise<void> {
      const title = html`<h2 tabindex="-1" autofocus>Join a laptop for ${name}</h2>`;
      const mine = ask(html`${title}<p>Making a code</p>${done}`);
      behind = true;
      try {
        const { code, expiresAt } = await call('makePairingCode', { childId }, signal);
        // A late reply must not put one child's code where the other's is showing: that laptop's pictures would be kept under the wrong name.
        if (mine === opened) ask(html`${title}<p>When the laptop asks for a code, type this one:</p><p class="code">${code.slice(0, 4)}-${code.slice(4)}</p>
          <p>It works once, until ${clock(expiresAt, timeZone())}. Making another code for ${name}, on any phone, ends this one. Everything that laptop pictures will be kept under ${name}'s name.</p>${done}`);
      } catch (error) {
        if (signal.aborted) return;
        if (codeOf(error) === 'unauthorised') { signedOut(); return; }
        if (mine === opened) ask(html`${title}<p class="alarm" role="alert">Leftajar did not answer. Close this and try again.</p>${done}`);
      }
    },
    /** Lost, stolen or given away. */
    cutOff({ name }: Child, laptop: LaptopView): void {
      const mine = ask(html`<h2 tabindex="-1" autofocus>Cut off ${laptop.name}?</h2><p>It is joined for ${name}. It can send nothing more here, and see nothing here. Pictures already here stay until their days are up. To use it again you need a new code.</p>
        <p>This does not lock the laptop. If it was stolen, reset ${name}'s Google password too.</p>
        <form><p class="alarm" role="alert" hidden></p><button class="main wide">Cut it off</button></form><button class="wide" type="button" data-done>Cancel</button>`);
      onSend(mine, async () => { await call('removeLaptop', { deviceId: laptop.deviceId }, signal); return html`<h2>${laptop.name} is cut off</h2>${done}`; },
        (code) => (code === 'not-found' ? 'It was cut off already.' : 'This may not have got through. If the laptop is still in the list, try again.'));
    },
    /** For one child, or the same for each of several. */
    callRules(children: readonly Child[]): void {
      const [first, ...others] = children;
      if (!first) return;
      const who = others.length > 0 ? 'everyone' : first.name;
      const same = others.every((c) => JSON.stringify(c.callRules ?? null) === JSON.stringify(first.callRules ?? null));
      const mine = ask(html`<h2>Calls ${who} can make</h2>${!same && html`<p><b>They are not all the same now.</b> These are ${first.name}'s. Saving gives them to everyone.</p>`}
        <p>${others.length > 0 ? 'Each child' : first.name} can see what you choose. A call that is not allowed closes by itself. One already going when the time ends gets 10 minutes to say goodbye.</p>
        <p>This works in Chrome only, for the services we know. It cannot stop Android apps. Check with school before you stop Meet or Teams.</p>
        <form>${rulesForm(first.callRules ?? null)}<p class="alarm" role="alert" hidden></p><button class="main wide">Save${others.length > 0 && ' for everyone'}</button></form><button class="wide" type="button" data-done>Cancel</button>`);
      onSend(mine, async (typed) => {
        const rules = readRules(typed);
        if (!CallRules.nullable().safeParse(rules).success) throw new ApiError('bad-request', 'Those times will not do');
        // One after another. If one fails, trying again saves the same thing twice for those before it, which changes nothing.
        for (const { childId } of children) await call('saveCallRules', { childId, rules }, signal);
        return html`<h2>Saved</h2><p>${others.length > 0 ? 'Each laptop' : `${first.name}'s laptop`} hears of it within about a minute, if it is on and can reach home. Tell ${others.length > 0 ? 'the children' : first.name} yourself.</p>${done}`;
      }, (code) => (code === 'bad-request' ? 'Those times will not do. Each must end after it starts, on the same day.' : noAnswer));
    },
    /** For whoever comes back to it later. */
    steps(): void { ask(steps('Pictures locked away')); },
    remove(): void { if (dialog.open) dialog.close(); dialog.remove(); },
  };
}

/** An address to read, never a link. */
export const bare = (address: string): string => address.replace(/^https?:\/\//, '');

/** What to do, in order. Take advice before changing it. */
export const steps = (title: string, more = ''): Html => html`<h2>${title}</h2>${more && html`<p>${more}</p>`}<ol>
  <li><b>Close this.</b> Do not look for more.</li>
  <li><b>Do not copy it, photograph it or send it</b> to anyone. Not the other parent, not the school, not the police.</li>
  <li><b>Ring the police today.</b> 999 if a child is in danger now, otherwise 101. Say what your home system did, that the picture is still on the computer at home, and that whoever runs that computer could still reach it. Ask if it should be kept, collected or deleted.</li>
  <li>Write down the time, the name, the reference and what they said.</li>
  <li>Switch the laptop off. It may still hold copies, so leave it off until the police say. Do not reset it.</li>
  <li>Tell your child they are not in trouble and that you will help.</li></ol>
  <p>It is not deleted after the usual days. When the police say so, whoever runs the computer at home deletes it there.</p><button class="wide" type="button" data-done>Done</button>`;
