#!/bin/sh

set -eu

repo_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
version=$(node -p "require('$repo_dir/package.json').version")
archive="$repo_dir/dist/pr-file-stats-for-github-$version.zip"

mkdir -p "$repo_dir/dist"
rm -f "$archive"

cd "$repo_dir"
zip -q "$archive" manifest.json content.js styles.css LICENSE

printf '%s\n' "$archive"
