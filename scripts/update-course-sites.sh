#!/usr/bin/env bash
# Copies the textbook, DS Gym and DS Arena into public/, leaving out author-only files.
# Usage: scripts/update-course-sites.sh TEXTBOOK_DIR DS_GYM_DIR DS_ARENA_SITE_DIR
# The folders under public/ are replaced each time, so edit the originals, not the copies.
set -euo pipefail
[ $# -eq 3 ] || { sed -n '2,4p' "$0"; exit 1; }
root="$(cd "$(dirname "$0")/.." && pwd)"

copy() { # source, name, then the files and folders to publish
  local src="$1" out="$root/public/$2" name="$2"; shift 2
  [ -f "$src/index.html" ] || { echo "No index.html in $src" >&2; exit 1; }
  rm -rf "$out"; mkdir -p "$out"
  (cd "$src" && tar -cf - "$@") | tar -xf - -C "$out"
  find "$out" -name .DS_Store -delete
  # The pages use relative links, which break at "/name" without a trailing slash.
  NAME="$name" perl -0pi -e '
    s/^<meta name="claude:search"[^\n]*\n//mg;
    s{(<meta charset="utf-8">\n)}{$1<script>if (location.pathname === "/$ENV{NAME}") location.replace("/$ENV{NAME}/index.html" + location.search + location.hash);</script>\n};
  ' "$out/index.html"
  grep -q 'location.replace' "$out/index.html" || { echo "Could not prepare $name/index.html" >&2; exit 1; }
}

(cd "$1" && ls chapter-*.html) > /dev/null
copy "$1" textbook index.html $(cd "$1" && ls chapter-*.html) css js
copy "$2" ds-gym index.html content css js
copy "$3" ds-arena index.html css js lib problems
echo "Updated public/textbook, public/ds-gym and public/ds-arena."
