import { createClient } from '@prototype/contract';
import { createFake, startParentApp } from './index.ts';

/** The page on its own, against the pretend household. #at=2027-01-12T18:20:00Z starts it at another moment. */
const asked = new URLSearchParams(location.hash.slice(1)).get('at');
const fake = createFake({ startAt: asked ?? '2026-12-22T16:42:00Z', realNow: () => Date.now() });
const call = createClient({ origin: 'http://pretend.invalid', token: fake.token, fetch: fake.fetch });
const app = startParentApp({ root: document.getElementById('app')!, call, banner: 'Practice page. Pretend children, no real laptops.' });

setTimeout(() => {
  fake.ask('child-juniper', { id: 'ask-time', kind: 'time', createdAt: fake.now(), minutes: 20, reason: 'Nearly finished my level' });
}, 20_000);

/** For the browser check, and for trying things in the console. */
Object.assign(globalThis, { practice: { ...fake, refresh: app.refresh } });
