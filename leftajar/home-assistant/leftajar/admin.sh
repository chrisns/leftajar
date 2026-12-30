#!/bin/sh
# The jobs with no page, such as `record` and `forget`: server/README.md. Run it inside Home Assistant's container:
#   sh /config/custom_components/leftajar/admin.sh <the pictures' folder> <the job> ...
set -eu
# The household is a file only while the server runs. `forget` and `delete-locked` need it.
folder=${1:?Say the folder the pictures are in}
shift
node=$(python3 -c 'import importlib.util, pathlib; print(pathlib.Path(importlib.util.find_spec("nodejs_wheel").origin).parent / "bin" / "node")')
export LEFTAJAR_DATA_DIR="$folder/data" LEFTAJAR_HOUSEHOLD="$(ls -t "${TMPDIR:-/tmp}"/leftajar-*/household.json 2>/dev/null | head -1)" NODE_NO_WARNINGS=1
exec "$node" "$(dirname "$0")/server/admin.mjs" "$@"
