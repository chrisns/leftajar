#!/bin/bash
# shot.sh NAME : two dumps a second apart, the second kept in $LAB_DIR/shots
: "${LAB_DIR:?}" "${LAB_HOST:?}" "${LAB_CONTAINER:?}" "${LAB_RUN:?the run folder on the lab machine}"; RIG="$(cd "$(dirname "$0")" && pwd)"; mkdir -p $LAB_DIR/shots
$RIG/q shot /vm/a.png -- sleep 1.2 -- shot /vm/$1.png >/dev/null
ssh -o BatchMode=yes -o ControlPath=$LAB_DIR/cm $LAB_HOST "cat $LAB_RUN/$1.png" > $LAB_DIR/shots/$1.png; ls -la $LAB_DIR/shots/$1.png | awk '{print $5,$9}'
