// The worker of version 0.2: 0.1's worker, which takes the pictures, and ours beside it. When enforce/ moves into extension/,
// these lines go at the end of its own index.ts.
import { createClient } from '@leftajar-next/contract';
import { decide } from '@leftajar-next/rules';
import '../../../leftajar/extension/src/index.ts';
import { connection } from '../../../leftajar/extension/src/address.ts';
import { ourFetch } from '../../../leftajar/extension/src/small.ts';
import { readSaved } from '../../../leftajar/extension/src/state.ts';
import { startEnforcing } from './worker.ts';

startEnforcing({
  decide,
  line: async () => {
    const saved = await readSaved();
    const at = await connection(saved);
    return at && saved.joined ? { deviceId: saved.joined.deviceId, call: createClient({ ...at, fetch: ourFetch }) } : null;
  },
  serverOffsetMs: async () => (await readSaved()).clockOffsetMs,
});
