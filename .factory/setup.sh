#!/usr/bin/env bash
set -euo pipefail

npm ci
google-chrome --version
if [[ -x node_modules/.bin/playwright ]]; then
  node_modules/.bin/playwright install --with-deps chromium webkit
fi
