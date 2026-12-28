#!/bin/bash
# tunnel.sh LOG args... : a port forward into the lab VM, through docker exec, so nothing is published on the lab machine
: "${LAB_HOST:?}" "${LAB_CONTAINER:?}"
export SSH_ASKPASS="$(cd "$(dirname "$0")" && pwd)/askpass.sh" SSH_ASKPASS_REQUIRE=force DISPLAY=x
L=$1; shift
exec ssh -N "$@" -o ExitOnForwardFailure=yes -o ServerAliveInterval=15 -o LogLevel=ERROR -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no -o PubkeyAuthentication=no -o ProxyCommand="ssh -o BatchMode=yes $LAB_HOST \"docker exec -i $LAB_CONTAINER socat - TCP:127.0.0.1:2222\"" root@127.0.0.1 >> "$L" 2>&1
