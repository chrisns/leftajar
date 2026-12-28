# Putting it on k3s

Nothing here has been applied to a cluster, and the image has never been built. The files were rendered with `kustomize`, and the tunnel's rules were checked with `cloudflared`.

## What each part exposes

| Part | Open to | Can reach |
|---|---|---|
| `family` | The Ingress only: `https://FAMILY_HOST`, all paths. It is as private as Traefik is: if the router forwards 443, strangers can reach its sign-in | Nothing. No outgoing traffic |
| `updates` | The tunnel only: `https://UPDATE_HOST/update/...` | Nothing. Mounts the releases read-only |
| `cloudflared` | Nothing at home | `updates`, DNS and the internet. Not `family` |

- **Never send `family` through Cloudflare.** It would be able to read the pictures.
- The network policies assume Traefik is in `kube-system` with its usual k3s label.
- **Away from home,** a laptop cannot send pictures: it queues them. It gets updates only if this folder's tunnel is running **and** `UPDATE_HOST` is one level below the domain.
- Applying this makes a public DNS record for `FAMILY_HOST` (external-dns) and a public certificate log entry, so its name is not a secret.

## Once

1. Build the image from `leftajar/` and import it on the node:
   `docker build -f server/Dockerfile -t leftajar-server:0.1.0 .` adding `--platform linux/amd64` (or `linux/arm64`) to match the node, then `docker save leftajar-server:0.1.0 | ssh <node> sudo k3s ctr images import -`
2. On the node: `sudo install -d -m 700 -o 1000 -g 1000 /var/lib/leftajar`. The pod will not start without it. Leave it out of snapshots and backups, or "deleted after 7 days" is untrue.
3. Make the tunnel, and send the public name to it: `cloudflared tunnel create leftajar`, `cloudflared tunnel route dns leftajar <UPDATE_HOST>`. Save its credentials here as `credentials.json`.
4. Copy `addresses.env.example`, `family.env.example` and `household.example.json` to the same names without `example`, and fill them in. Git ignores all four files. Two of the values come from a small program that has to be built first. In `leftajar/`:
   ```sh
   npm ci
   npm run build -w @leftajar/server
   node server/dist/admin.mjs new-key       # the picture key, for family.env
   node server/dist/admin.mjs passphrase    # type a passphrase, get its hash for household.json. Once for each parent
   ```
5. `kubectl apply -k deploy`

A childId and a folder in `updates` are never a child's name.

To change one of the four files, or `cloudflared-config.yaml`, edit it and apply again. Only what reads it restarts. If `family` does not come back, `kubectl -n leftajar logs deployment/family` says why. Never change the picture key: a different one is refused.

The old copy stays in the cluster, passphrase hashes and any old key included, until you delete it by hand. `kubectl -n leftajar get secret,configmap` lists them. The newest is the one in use, and holds the picture key: never delete that one.

## Each release of the extension

```sh
pod=$(kubectl -n leftajar get pod -l app.kubernetes.io/name=family -o name | cut -d/ -f2)
kubectl -n leftajar cp release/staged/. "$pod":/releases/
```

No restart. Both servers check the file against its sha256. If it is damaged or half copied, they keep offering the last good release until they restart. After that they offer none, even if an older package is still in the folder. Laptops keep the version they have. `kubectl -n leftajar logs deployment/family` says if one was refused: copy it again.

## Jobs with no page yet

```sh
kubectl -n leftajar exec deployment/family -- node admin.mjs laptops
kubectl -n leftajar exec deployment/family -- node admin.mjs remove-laptop <id>
kubectl -n leftajar exec deployment/family -- node admin.mjs record
kubectl -n leftajar exec deployment/family -- node admin.mjs forget <childId> 2026-12-08T17:05 2026-12-08T17:15   # deletes those pictures for good
kubectl -n leftajar exec deployment/family -- node admin.mjs locked
kubectl -n leftajar exec deployment/family -- node admin.mjs delete-locked <id> "<who>" "<reference>" 2026-12-08   # only once the police have said so
```

## Each release of the server

Update it before the extension. Build with a new tag, import it, change `newTag` in `kustomization.yaml`, apply. Laptops queue while it restarts.

**There is no going back to a server from before "Keep this".** It refuses to start on the newer database, on purpose, because it would delete what is kept. If a new one is bad, mend it and go forward. You have a week before laptops lose pictures.
