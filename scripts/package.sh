#!/usr/bin/env bash
# Build player downloads on macOS or Linux. The source tree stays out of the ZIP.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(cat VERSION)
node build.cjs
node tests/bundle.cjs
mkdir -p dist
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp index.html "$tmp/Whitewatch.html"
cp docs/Play.txt "$tmp/Play.txt"
(
  cd "$tmp"
  zip -q -X "Whitewatch-v$version.zip" Whitewatch.html Play.txt
  unzip -tq "Whitewatch-v$version.zip"
  if command -v sha256sum >/dev/null; then
    sha256sum Whitewatch.html "Whitewatch-v$version.zip" > SHA256SUMS
  else
    shasum -a 256 Whitewatch.html "Whitewatch-v$version.zip" > SHA256SUMS
  fi
)
cp "$tmp/Whitewatch.html" "$tmp/Whitewatch-v$version.zip" "$tmp/SHA256SUMS" dist/
