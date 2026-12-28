# Home server

One Node process, one SQLite file and a folder of pictures. It answers every call in the shared contract. It has only been run inside tests.

**It cannot start in production yet.** Parents have no real way to sign in: passkeys need a verifier and a way to add the first one. Development mode works, on this computer only.

## Use it in a test

```ts
import { createServer, developmentSignIn } from '@prototype/server';

const server = createServer({
  dataDir, household: exampleHousehold, notifier: null, onInternalError: (e) => { throw e; },
  signIn: developmentSignIn({ secret, nodeEnv: process.env.NODE_ENV }),   // secret: 32 random characters you make
});
const call = createClient({ origin: 'http://test.invalid', token, fetch: server.fetch });
```

A parent token comes from `POST /auth/finish` with `{ parent, secret }`. A laptop token comes from `createEnrolmentCode`, then `enrol`. `test/helpers.ts` does both. Pass `now` to control the date; held requests still wait in real time.

## Run it on this computer

```sh
PROTOTYPE_MODE=development PROTOTYPE_ORIGIN=http://localhost:8080 \
PROTOTYPE_DATA_DIR=./data PROTOTYPE_HOUSEHOLD=./household.json node server/src/main.ts
```

- The household file has the shape of `exampleHousehold`: parent names, and a first policy for each child. It adds children the database has not met and never changes one it has. Taking a parent out signs them out at the next start.
- It prints a secret for signing in. Set `PROTOTYPE_DEV_SECRET` to keep the same one.

## Beyond the contract

| Route | What it does |
|---|---|
| `POST /auth/begin`, `/auth/finish`, `/auth/sign-out` | Parent sign-in. A session lasts 30 days |
| `GET /live` | Server-sent events that say "news" and carry nothing else. The listener then calls `sync` or `overview`. Optional: held `sync` works without it |
| `GET /health` | `{ "ok": true }` |

## What it decides that the contract does not

- A command is sent again after 5 seconds without an answer. A second `sync` from one laptop frees its first.
- Pages, pictures and requests the policy does not allow are dropped with a success reply. An error would make the laptop resend for ever.
- A picture that says a parent asked for it is kept only if one did, of that laptop, and only the first for each request.
- The database and its log can be read only by the account that runs the server, whatever the folder allows.
- Making a site confidential also deletes what was already stored about it, answers and one-offs included. Old policy versions still name it.
- With under 200 MB free it refuses pictures, and the laptop keeps them to try again. With a full disk it still gives laptops the rules it has. Old pictures are deleted first, since that needs no room. Starting does need a little, so 1 MB is kept aside in `prototype.sqlite-spare`. A start that finds the disk full spends it, and the next tidy-up puts it back. This was tried once by hand on a full 12 MB disk image. A server whose disk was already too full to set it aside will not start until something is deleted.
- A question dated before the days we keep, or over a day ahead, is dated when it arrived.
- A laptop whose rules this server never made, as after a restored backup, shows as behind. It keeps its own, which are newer, until a parent next saves anything. Until then its syncs are not held, so a pause can take half a minute to arrive.
- Leisure time comes from each laptop's own running total. That total only rises.
- A command sent again with the same `onceId` is not a new command, even once a laptop has answered it. It is remembered for as long as commands are.
- Anyone may start a passkey sign-in, so the server keeps nothing for those who do: the attempt is sealed and the browser brings it back. One that has signed a parent in does not work again. A restart ends those under way.
- Wrong enrolment codes: 30 in ten minutes, then everyone waits. A child may have 20 unanswered requests and 1,500 pictures a day.
- The audit log records sign-ins, policy saves, commands, decisions, enrolment codes and every picture opened, for a year. Opening a day's activity is not recorded.
- Old policy versions are kept for good. Nothing backs up the data directory.

## Not real yet

| Part | State |
|---|---|
| Passkeys | The challenge, session and counter steps are written and tested with a stand-in. The signature check and adding a passkey are missing. `main.ts` refuses production because of it |
| Notices to a home automation system, if a household has one | Written from its documentation, tested with a stand-in, connected to nothing |
| Web push | Throws |
| Dockerfile | Never built |
| Parent page | Not served from here. `app/src/home.ts` puts it in front, at the same address, as there are no cross-origin headers |
| Removing a lost laptop, reading the audit log | No call in the contract. `server.auditLog()` reads the log in-process |
