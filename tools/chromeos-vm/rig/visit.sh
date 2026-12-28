#!/bin/bash
# visit.sh URL... : each in the right-hand window just after one picture is taken, left there past the next (pictures come at :34)
: "${LAB_DIR:?}" "${LAB_HOST:?}" "${LAB_CONTAINER:?}" "${LAB_RUN:?the run folder on the lab machine}"; RIG="$(cd "$(dirname "$0")" && pwd)"; cd $LAB_DIR
for u in "$@"; do
  while s=$(date +%-S); [ $s -lt 42 ] || [ $s -gt 50 ]; do sleep 1; done
  $RIG/q click 1000 600 -- key ctrl-l -- type "$u" -- key ret; echo "$(date -u +%T) $u"; sleep 38
done
