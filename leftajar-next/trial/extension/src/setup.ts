import { managedSettings } from './address.ts';
import { button, el, notice, root } from './dom.ts';
import type { JoinMessage, JoinReply } from './messages.ts';
import { readSaved } from './state.ts';

/** Asks until Chrome says: guessing would offer an address box on a laptop that has one set. */
async function settled(): ReturnType<typeof managedSettings> {
  for (;;) { try { return await managedSettings(); } catch (error) { console.warn(error); } }
}
async function show(): Promise<void> {
  const main = root();
  main.replaceChildren(el('h1', 'Set up Leftajar'), el('p', "One moment. Chrome is getting this laptop's settings, which can take a minute when it has just started."));
  const [saved, managed] = [await readSaved(), await settled()];
  main.replaceChildren(el('h1', 'Set up Leftajar'));
  if (saved.joined && !saved.refused) {
    main.append(el('p', `This laptop has joined. It belongs to ${saved.joined.childName}.`), button('See the pictures', () => { location.href = 'day.html'; }, 'main'));
  } else {
    if (saved.refused) main.append(el('p', 'The server no longer knows this laptop. Join it again with a new code. Pictures not yet sent are kept if it is for the same child.', 'card'));
    main.append(el('p', 'For a grown-up and a child, together. Read this out loud first. Pictures start when the laptop joins.'), notice(saved.keptDays), form(managed));
  }
  if (saved.problems.length > 0) {
    const notes = el('details');
    notes.append(el('summary', 'Notes for a grown-up'), ...saved.problems.toReversed().map((p) => el('p', new Date(p.at).toLocaleString('en-GB') + ': ' + p.what, 'soft')));
    main.append(notes);
  }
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
