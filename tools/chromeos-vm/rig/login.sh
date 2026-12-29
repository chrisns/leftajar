#!/bin/bash
# login.sh [keep] : signs the pretend child in, no debugging flag, made-up names pointed at pages.py
# Google's own Chrome checks an extension's files and fetches a damaged one again. Chromium does not unless told, so tell it.
: "${LAB_DIR:?}" "${LAB_HOST:?}" "${LAB_CONTAINER:?}" "${LAB_RUN:?the run folder on the lab machine}"; RIG="$(cd "$(dirname "$0")" && pwd)"
M=""; for h in homework.example game.example film.example www.childline.org.uk login.example; do M="$M,MAP $h:80 127.0.0.1:8000"; done
for h in www.google.com maps.google.com www.qwant.com chatgpt.com www.bing.com www.childline.org.uk; do M="$M,MAP $h:443 127.0.0.1:8443"; done
$RIG/vssh "LAB_PASSWORD=$($RIG/askpass.sh) python3 /usr/local/v4/login.py nodev $1 '--x' 'flag=--ignore-certificate-errors' 'flag=--extension-content-verification=enforce_strict' 'flag=--host-resolver-rules=${M#,}' 2>&1 | tail -3"
date -u +%FT%TZ
