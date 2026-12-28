# Putting it on k3s

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../../leftajar/README.md) has, against requests from other websites and against guessing passphrases.

**This belongs to the unfinished 0.2 trial, kept as a record. Use [the current one](../../../leftajar/deploy/README.md).**

Nothing here has been applied to a cluster, and the image has never been built. The files were rendered with `kustomize`, and the tunnel's rules were checked with `cloudflared`.

## What each part exposes

| Part | Open to | Can reach |
|---|---|---|
| `family` | The Ingress only: `https://FAMILY_HOST`, all paths. It is as private as Traefik is: if the router forwards 443, strangers can reach its sign-in | Nothing. No outgoing traffic |
| `updates` | The tunnel only: `https://UPDATE_HOST/update/...` | Nothing. Mounts the releases read-only |
| `cloudflared` | Nothing at home | `updates`, DNS and the internet. Not `family` |

- **Never send `family` through Cloudflare.** It would be able to read the pictures.
- The network policies assume Traefik is in `kube-system` with its usual k3s label.
- **Away from home,** a laptop still gets updates but cannot send pictures if `FAMILY_HOST` is only on the home network. It queues them. Reaching home from outside is not decided.
- Applying this makes a public DNS record for `FAMILY_HOST` (external-dns) and a public certificate log entry, so its name is not a secret.

## Once

1. Build the image from `leftajar/` and import it on the node:
   `docker build -f server/Dockerfile -t leftajar-server:0.1.0 .` (it downloads `tesseract` from Debian) adding `--platform linux/amd64` (or `linux/arm64`) to match the node, then `docker save leftajar-server:0.1.0 | ssh <node> sudo k3s ctr images import -`
2. On the node: `sudo install -d -m 700 -o 1000 -g 1000 /var/lib/leftajar`. The pod will not start without it. Leave it out of snapshots and backups, or "deleted after 7 days" is untrue.
3. Make the tunnel, and send the public name to it: `cloudflared tunnel create leftajar`, `cloudflared tunnel route dns leftajar <UPDATE_HOST>`. Save its credentials here as `credentials.json`.
4. Copy `addresses.env.example`, `family.env.example` and `household.example.json` to the same names without `example`, and fill them in. Git ignores all four files.
5. `kubectl apply -k deploy`

A childId and a folder in `updates` are never a child's name. A changed secret needs `kubectl -n leftajar rollout restart deployment/family`.

## Each release of the extension

```sh
pod=$(kubectl -n leftajar get pod -l app.kubernetes.io/name=family -o name | cut -d/ -f2)
kubectl -n leftajar cp release/staged/. "$pod":/releases/
```

No restart. Both servers check the file against its sha256 and keep the last good release if it is damaged or half copied. `kubectl -n leftajar logs deployment/family` says if one was refused.

## Each release of the server

Update it before the extension. Build with a new tag, import it, change `newTag` in `kustomization.yaml`, apply. Laptops queue while it restarts.
