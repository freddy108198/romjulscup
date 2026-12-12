#!/bin/sh
# Bygger index.html: src.html -> patch.py -> lekpatch.py -> build.py
set -e
cd "$(dirname "$0")"
python3 patch.py src.html /tmp/rc-out.html >/dev/null
python3 lekpatch.py /tmp/rc-out.html /tmp/rc-out2.html leksikon.json
python3 build.py /tmp/rc-out2.html "${1:-../index.html}" firebase-config.json
