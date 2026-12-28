#!/bin/sh
# Asks whether home is well, and tells a watcher outside the house only if it is. The watcher emails when it hears nothing.
# It needs HOST (the family server's name) and PING (the watcher's secret address: never put it in the repository).
# Run it every few minutes on an always-on machine at home that is not in the cluster. Nothing about the family is sent.
# Quiet if the server does not answer "ok", or its certificate is refused or has under 14 days left.
curl -fsS --max-time 20 "https://$HOST:${PORT:-443}/health" | grep -qx ok \
  && echo | openssl s_client -connect "$HOST:${PORT:-443}" -servername "$HOST" 2>/dev/null | openssl x509 -noout -checkend 1209600 >/dev/null \
  && curl -fsS --max-time 20 "$PING" >/dev/null
