# The ChromeOS test rig

Scripts that run Leftajar on ChromiumOS, Google's open test image, in a VM. Made-up child, made-up pages, Google's fake policy server, throwaway keys. No real account.

**Run on 28 December 2026 and it works** (PROVEN), on Chrome 160 with `leftajar`. The commands in steps 9 to 11 are right. Name the run folder in `LAB_RUN` as well. New: `login.sh [keep]` signs in with the made-up names set, `visit.sh URL...` shows each page across one picture, `shot.sh NAME` takes two screens and keeps the second, `home.mjs` asks the home server or presses Keep and Lock. `home.mjs` and `visit.sh` need the same names set.

Rules for every run: `docs/swarm/TEST-PLAN.md`. This folder replaces the older `login.py`, `vm.sh`, `vssh` and `cdp.py` one level up. The `Dockerfile` there is still the one to use.

## Set these first

```bash
export LAB_DIR="$PWD/tools/chromeos-vm/build"   # from the top of the repository. Git ignores it
export LAB_HOST=...                             # the machine that runs the container, as ssh knows it
export LAB_CONTAINER=cros-test
export LAB_EXTENSION=...                        # the throwaway id that stage-vm.ts prints
mkdir -p "$LAB_DIR"
```

Keep `LAB_DIR` under about 80 characters, or ssh cannot make its shared connection there. Everything a run makes goes in it: keys, stage, logs, pictures. None of it is ever committed.

## What runs where

| Where | Files |
|---|---|
| The desktop computer | `q` (keys, mouse, screen), `vssh` (a command in the VM), `tunnel.sh` with `askpass.sh`, `push.sh`, `ctl.mjs` (logs every request to `log.jsonl`), `tap.sh` (presses Shift every 20 seconds while `$LAB_DIR/present` exists) |
| The container, in `/vm` | `vm.sh`, `q.py` |
| The VM, in `/usr/local/v4` | Everything in `inside/`: `dm.py` (policy server), `pages.py` (made-up sites), `login.py`, `inp.py` (real keyboard), `cdp.py` and `watch.py` (fault finding only), `v.webm` (a test pattern, 2 minutes 30) |

`test0000` is the test image's own public password, not ours. `login.py` is given it as `LAB_PASSWORD`, from `askpass.sh`.

## Start order

Run the `./` commands from this folder, all with the names above set. Ask a parent before downloading an image or starting a VM. Keep the desktop computer awake.

1. **Stage the package**, from `leftajar/`. About a quarter of an hour. A new folder and key each time, never the real signing key.
   `node proof/scripts/stage-vm.ts --out "$LAB_DIR/stage" --key "$LAB_DIR/throwaway.pem"`
2. **Edit `$LAB_DIR/stage/pol.json`**: add `laptopName` beside `serverUrl`, and `"DeveloperToolsAvailability": 2` under `user`. If a second sign-in with `keep` hangs, take the second one out.
3. **Copy `vm.sh` and `q.py`** into a new run folder on the lab machine. `vm.sh` must stay executable.
4. **Start the container** there. The image is the unpacked test image, read-only. `cros-test` is built from the `Dockerfile` one level up.
   `docker run -d --name cros-test --restart no --memory 5g --device /dev/kvm -v <run folder>:/vm -v <image>.bin:/base/base.bin:ro cros-test /vm/vm.sh`
5. **Wait for `./vssh 'echo up'`** to answer.
6. **Copy `pol.json` into `inside/`**, then `./push.sh`. Git ignores that copy. Delete it afterwards.
7. **Servers on the desktop computer:** `"$LAB_DIR/stage/start.sh"`, which uses 8080 and 8081. Then `node ctl.mjs`, which listens on 18080 and 18081 and passes everything on.
8. **Tunnel:** `./tunnel.sh "$LAB_DIR/tun.log" -R 8080:127.0.0.1:18080 -R 8081:127.0.0.1:18081`. It stays in the foreground.
9. **Policy server:** `./vssh 'cd /usr/local/v4 && python3 dm.py gen pol.json && python3 dm.py start'`
10. **Pages:** `./vssh 'nohup python3 /usr/local/v4/pages.py >/dev/null 2>&1 &'`
11. **Sign in, last of all:** `./vssh "LAB_PASSWORD=$(./askpass.sh) python3 /usr/local/v4/login.py nodev"`. It prints `LOGGED IN`. To sign the same child in again, add `keep`.

Steps 7 to 11 must be done again after a VM restart, with `keep`. The exact commands in 9 to 11 were not recorded, so they are a GUESS from the scripts.

**The made-up site names.** `pages.py` listens on port 8000, and how the names reached it was not recorded. Try this extra word for `login.py`, in quotes. GUESS:
`"flag=--host-resolver-rules=MAP homework.example 127.0.0.1:8000,MAP game.example 127.0.0.1:8000"`
An older way, with a hosts file, is in `docs/desktop-shots/rig/setup.sh`.

**Joining.** Sign in to `http://127.0.0.1:8080` on the desktop computer as Alex, with the passphrase in `$LAB_DIR/stage/passphrase.txt`, and make a code. In the VM, type `chrome-extension://<LAB_EXTENSION>/setup.html` in a new tab with `inp.py`, Tab to the code box, type the code, press Enter. The laptop name box comes first and is already filled in. `inp.py` types small letters only, which the code box accepts. The `pair` line in `log.jsonl` is the proof.

**Stop.** Stop only what you started: `tap.sh`, the tunnel, `ctl.mjs`, `start.sh`, then the `cros-test` container.

## Traps

- **`stage-vm.ts` looks stuck for about ten minutes** after its unit tests. It is running the browser suites and prints nothing until they end.
- **An update waits while Shift is pressed every 20 seconds.** Move `present` away for two minutes, then put it back.
- Google's, Qwant's and ChatGPT's names need https: `pages.py` answers on 8443 with a made-up certificate and `login.sh` tells Chrome to accept it.
- **Chromium leaves out the file checks that Google's own Chrome has.** Without `--extension-content-verification=enforce_strict` a damaged Leftajar stays damaged here, and a real Chromebook would have mended it. `login.sh` gives it. Give it to `login.py` too. Leftajar must also be installed while it is on: that is when Chrome notes what each file should hold.
- **To cut the power:** `docker kill` the container and start it again. New files can wait in memory for 10 minutes or more before ChromeOS writes them to the disk, so a cut soon after an update empties them. Run `sync` inside first if you do not want that.
- To move both clocks: `stop tlsdated`, `date -s "+6 days"` in the VM, and start the family server with a changed `Date.now`.

- **Judge from what the servers saw, never from a screenshot.** `q shot` has returned old frames. If you must look, take two, a second apart.
- **Attach nothing after sign-in.** `nodev` still opens a debugging port, and using it keeps our worker awake and hides faults. `cdp.py` and `watch.py` are never for a verdict. With `DeveloperToolsAvailability` 2 the view goes blank or hangs.
- **Leave out `nofetch` and `keep` at a new user's first sign-in**, or it comes up unmanaged.
- **Never use a version number twice on one disk.**
- **Never point every name at `pages.py`.** It would break the test of Google's switches.
- **A key counts as use. Mouse movement did not.** A still page goes idle after two minutes.
- **New permission questions cannot be seen here:** the sign-in helper refuses them.
- **Sleep and the lid need a real Chromebook.** The VM froze after waking.
- After moving the clock, delete `/var/cache/tlsdated/timestamp` before the time service restarts.
- `watch.py` needs its id passed in: `./vssh "LAB_EXTENSION=$LAB_EXTENSION python3 /usr/local/v4/watch.py 600"`

## First check

Only with a parent's yes to a lab VM. Do steps 1 to 11 on a fresh disk. Pass:

1. `./vssh 'echo up'` prints `up`, and `./push.sh` lists seven files and `pol.json`.
2. `login.py` prints `LOGGED IN`, and `/usr/local/v4/dm/dm.log` shows a policy fetch.
3. Within 10 minutes `$LAB_DIR/log.jsonl` has a request through `updates` with `installedby=policy`.

## Left out on purpose

The staged package, its keys and passphrase, the old server starter, `up.sh` (made by `push.sh`), policy files, logs, disk images and pictures. Also three small one-off helpers for that run: a phone-page screenshot, an undo release and a publish step. `stage-vm.ts` makes the publish step now.
