#!/usr/bin/env bash
set -euo pipefail

npm run lint
npm run build
npm test --if-present

run=".verification/evidence/factory-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$run"
url=http://127.0.0.1:4173/
node_modules/.bin/vite preview --host 127.0.0.1 --port 4173 --strictPort > "$run/preview.log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
curl --fail --silent --show-error --retry 20 --retry-delay 1 --retry-connrefused --output /dev/null "$url"
kill -0 "$server" || { echo "The preview server stopped."; cat "$run/preview.log"; exit 1; }

chrome=(google-chrome --headless "--window-size=1440,900" --virtual-time-budget=5000)
"${chrome[@]}" --dump-dom "$url" > "$run/home.html"
grep -Eq '<div id="root"><[^/]' "$run/home.html" || { echo "The built home page is empty."; exit 1; }
"${chrome[@]}" --screenshot="$PWD/$run/home.png" "$url"
echo "The built home page renders."
