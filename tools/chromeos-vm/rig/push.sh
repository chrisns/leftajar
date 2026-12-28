#!/bin/bash
# copies inside/ to /usr/local/v4 in the lab VM
: "${LAB_HOST:?}" "${LAB_CONTAINER:?}" "${LAB_DIR:?}"
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE/inside" && tar cf - --no-mac-metadata . | base64 | (echo "mkdir -p /usr/local/v4 && base64 -d <<'E' | tar xf - -C /usr/local/v4 2>/dev/null"; cat; echo; echo E; echo "chmod -R a+rX /usr/local/v4; ls /usr/local/v4") > "$LAB_DIR/up.sh" && "$HERE/vssh" "" ; ssh -o BatchMode=yes -o ControlPath="$LAB_DIR/cm" "$LAB_HOST" "docker exec -i $LAB_CONTAINER sshpass -p test0000 ssh -p 2222 -o LogLevel=ERROR -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no root@127.0.0.1 bash -s" < "$LAB_DIR/up.sh"
