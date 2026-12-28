#!/bin/bash
# a child pressing Shift every 20 seconds while the file "present" is there. No clicks. The file is "$LAB_DIR/present".
: "${LAB_DIR:?}"
HERE="$(cd "$(dirname "$0")" && pwd)"
while true; do [ -f "$LAB_DIR/present" ] && "$HERE/q" key shift; sleep 20; done
