#!/bin/bash
# tunnel.sh LOG args... : a port forward into cros-test's machine, through docker exec, so nothing is published on the host
export SSH_ASKPASS=/tmp/screens-vm2/askpass.sh SSH_ASKPASS_REQUIRE=force DISPLAY=x
L=$1; shift
exec ssh -N "$@" -o ExitOnForwardFailure=yes -o ServerAliveInterval=15 -o LogLevel=ERROR -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no -o PubkeyAuthentication=no -o ProxyCommand='ssh -o BatchMode=yes vm-host.example "docker exec -i cros-test socat - TCP:127.0.0.1:2222"' root@127.0.0.1 >> $L 2>&1
