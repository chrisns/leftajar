import { usualHelpLine } from '@leftajar/contract';
import { managedSettings } from './address.ts';
import { button, el, helpLine, notice, root } from './dom.ts';
import type { FromOurs, Reply } from './enforce/messages.ts';
import type { JoinMessage, JoinReply } from './messages.ts';
import { readSaved } from './state.ts';

/** Asks until Chrome says: guessing would offer an address box on a laptop that has one set. */
async function settled(): ReturnType<typeof managedSettings> {
  for (;;) { try { return await managedSettings(); } catch (error) { console.warn(error); } }
}
const wait = "One moment. Chrome is getting this laptop's settings, which can take a minute when it has just started.";
async function show(): Promise<void> {
  const main = root();
  main.replaceChildren(el('h1', 'Set up Leftajar'), el('p', wait));
  const saved = await readSaved();
  if (saved.joined && !saved.refused) {
    main.replaceChildren(el('h1', 'Set up Leftajar'), el('p', `This laptop has joined. It belongs to ${saved.joined.childName}.`),
      el('p', 'Now look together. Open a page you both like and stay for two minutes. Then press the Leftajar sign.'), button('See the pictures', () => { location.href = 'day.html'; }, 'main'), guardForm());
  } else {
    const forgotten = saved.joined ? [
      el('p', 'Home has forgotten this laptop. It is not your fault. It still takes pictures. Please get a grown-up.', 'card'),
      helpLine(saved.helpLine) ?? '',
      button(saved.helpLine === usualHelpLine ? 'My pictures and Childline' : 'My pictures', () => { location.href = 'day.html'; }),
      el('p', `For a grown-up: the server no longer knows this laptop. Join it again with a new code for ${saved.joined.childName}. Pictures not yet sent are then kept. A code for another child deletes them.`)] : [];
    // Only the form needs the settings, and Chrome may never give them. The child's own page does not wait.
    if (forgotten.length > 0) main.replaceChildren(el('h1', 'Set up Leftajar'), ...forgotten, el('p', wait));
    const managed = await settled();
    main.replaceChildren(el('h1', 'Set up Leftajar'), ...forgotten);
    main.append(el('p', 'For a grown-up and a child, together. Read this out loud first.' + (saved.joined ? '' : ' Pictures start when the laptop joins.')), notice(saved.keptDays, saved.joined !== null && saved.copyMessages === true, saved.helpLine === usualHelpLine), form(managed));
  }
  if (saved.problems.length > 0) {
    const notes = el('details');
    notes.append(el('summary', 'Notes for a grown-up'), ...saved.problems.toReversed().map((p) => el('p', new Date(p.at).toLocaleString('en-GB') + ': ' + p.what, 'soft')));
    main.append(notes);
  }
}

/** For a laptop with Android apps. Shut, so that nobody without them has to read it. */
function guardForm(): HTMLElement {
  const made = el('form');
  const box = el('label', 'Code from Leftajar Guard');
  const code = el('input');
  Object.assign(code, { required: true, autocomplete: 'off', spellcheck: false });
  box.append(code);
  const go = el('button', 'Join the guard');
  const said = el('p');
  said.setAttribute('role', 'status');
  made.append(el('p', 'With Leftajar Guard, an Android app, the limits hold for Android apps too. Open it from the launcher, give it the two permissions it asks for, and type its code here.'), box, go, said);
  made.addEventListener('submit', (event) => {
    event.preventDefault();
    go.disabled = true;
    said.textContent = 'Joining...';
    chrome.runtime.sendMessage<FromOurs, Reply>({ kind: 'leftajar-ours', url: null, do: { what: 'guard', code: code.value } }).then((reply) => {
      said.textContent = reply.ok ? 'Joined. Limits now hold for Android apps too. Choose what each app is on the parent page.' : reply.message;
      if (reply.ok) code.value = '';
    }).catch((error: unknown) => { said.textContent = String(error); }).finally(() => { go.disabled = false; });
  });
  const all = el('details');
  all.append(el('summary', 'Android apps'), made);
  return all;
}

function form(managed: { serverUrl?: string | undefined; laptopName?: string | undefined }): HTMLElement {
  const made = el('form', '', 'card');
  const field = (label: string, value: string): HTMLInputElement => {
    const box = el('label', label);
    const input = el('input');
    Object.assign(input, { required: true, value, autocomplete: 'off', spellcheck: false });
    box.append(input);
    made.append(box);
    return input;
  };
  made.append(el('h2', 'Join this laptop'));
  const address = managed.serverUrl ? null : field('Server address', '');
  const laptopName = field('A name for this laptop', managed.laptopName ?? '');
  const code = field('Code from the parent page', '');
  const go = el('button', 'We have read this. Join and start pictures', 'main');
  const said = el('p');
  said.setAttribute('role', 'status');
  made.append(go, said);
  made.addEventListener('submit', (event) => {
    event.preventDefault();
    go.disabled = true;
    said.textContent = 'Joining...';
    const message: JoinMessage = { kind: 'join', address: address?.value ?? null, code: code.value, laptopName: laptopName.value };
    chrome.runtime.sendMessage<JoinMessage, JoinReply>(message).then(async (reply) => {
      if (reply.ok) await show(); else said.textContent = reply.message;
    }).catch((error: unknown) => { said.textContent = String(error); }).finally(() => { go.disabled = false; });
  });
  return made;
}

show().catch((error: unknown) => { root().replaceChildren(el('p', 'This page did not work: ' + String(error))); });
