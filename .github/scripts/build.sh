#!/usr/bin/env bash
# Build of textutils, run from the root of the checkout on a Windows runner (Git Bash).
# 1. check that README.md, README_RU.md and src/textutils.js name the same version, and that bin and asset agree
# 2. download batget, install batpak with it into a fresh banix root
# 3. for every command: batpak apply <bin>.bat from a manifest with textutils.js, textutils.wsf and <bin>.cmd
# 4. run test/<name>.cmd with the commands in src/ and with the packs; the output must equal test/<name>.out
# 5. on a push to main: release v<version> with the packs and SHA256SUMS if it does not exist yet
# Outside GitHub Actions it stops after step 4.
set -euo pipefail

PKG=$PWD
OWNER=slnknrr-dev
BANIX_TAG=${BANIX_TAG:-v0.1.4}
WORK=${RUNNER_TEMP:-${TMPDIR:-/tmp}}/textutils
ROOT=$WORK/root
OUT=$WORK/out
rm -rf "$WORK"; mkdir -p "$ROOT" "$OUT"

fail() { echo "::error::$*"; exit 1; }
win() { cygpath -w "$1"; }
run() { cmd //d //c "$*" </dev/null; }

table() { tr -d '\r' < "$1" | awk '/^\| field \| value \|/ { t = 1 } t && /^\|/ { print; next } t { exit }'; }
field() {
  table "$2" | awk -F'|' -v k="$1" '{ gsub(/^ +| +$/, "", $2); if ($2 == k) { v = $3; gsub(/^ +| +$/, "", v); gsub(/`|\[\]|\[|\]/, "", v); print v; exit } }'
}

# --- 1. record ---
VERSION=$(field version README.md); TAG=v$VERSION
BINS=$(field bin README.md); ASSETS=$(field asset README.md)
echo "textutils $VERSION: $BINS"
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "version '$VERSION' in README.md is not major.minor.patch"
diff <(table README.md) <(table README_RU.md) || fail "the field table of README_RU.md differs from README.md"
grep -qx "var VERSION = \"$VERSION\";" <(tr -d '\r' < src/textutils.js) || fail "VERSION in src/textutils.js is not $VERSION"
WANT=$(for b in $BINS; do echo "$b.bat"; done | sort | tr '\n' ' ')
HAVE=$(for a in $ASSETS; do echo "$a"; done | sort | tr '\n' ' ')
[ "$WANT" = "$HAVE" ] || fail "asset must list <bin>.bat for every bin: '$HAVE' is not '$WANT'"
for b in $BINS; do
  [ -f "src/$b.cmd" ] || fail "bin lists $b, but src/$b.cmd is missing"
  grep -q "<job id=\"$b\">" src/textutils.wsf || fail "src/textutils.wsf has no job $b"
done
for f in $(git ls-files '*.cmd' '*.wsf' '*.js'); do
  if ! perl -ne '$b = 1 unless /\r\n\z/; END { exit($b ? 1 : 0) }' "$f"; then fail "$f has lines without CRLF"; fi
done

# --- 2. batget, batpak ---
curl -fsSL --retry 5 --retry-all-errors --retry-delay 3 -o "$WORK/batget.bat" \
  "https://github.com/$OWNER/banix-system-in-batchfile-for-sysadmin/releases/download/$BANIX_TAG/batget.bat"
export BANIX_ROOT; BANIX_ROOT=$(win "$ROOT")
run "$(win "$WORK/batget.bat") -y -L en install batpak" || fail "batget could not install batpak"
BATPAK=$(win "$ROOT/.babin/batpak.bat")

# --- 3. packs ---
for b in $BINS; do
  ini=$WORK/$b.ini
  {
    echo "name=textutils"
    echo "default=$TAG"
    echo
    echo "[textutils.js@$TAG]"; echo "src=$(win "$PKG/src/textutils.js")"
    echo "[textutils.wsf@$TAG]"; echo "src=$(win "$PKG/src/textutils.wsf")"
    echo "[$b.cmd@$TAG]"; echo "src=$(win "$PKG/src/$b.cmd")"; echo "run=exe"; echo "entry=1"
  } > "$ini"
  run "$BATPAK apply $(win "$OUT/$b.bat") $(win "$ini")" || fail "batpak apply $b.bat failed"
  run "$BATPAK verify $(win "$OUT/$b.bat")" || fail "batpak verify $b.bat failed"
done
run "$BATPAK ls $(win "$OUT/grep.bat") -l"
rm -rf "${LOCALAPPDATA:-/nonexistent}/batpak/textutils/$TAG" 2>/dev/null || true

# --- 4. tests ---
for t in $(git ls-files 'test/*.cmd'); do
  name=$(basename "$t" .cmd)
  [ -f "test/$name.out" ] || fail "test/$name.out is missing"
  for mode in script pack; do
    if [ "$mode" = script ]; then TU=$(win "$PKG/src"); X=.cmd; else TU=$(win "$OUT"); X=.bat; fi
    got="$WORK/test.$name.$mode.txt"
    run "set TU=$TU&& set X=$X&& cd /d $(win "$PKG/test") && call $name.cmd" > "$got" 2>&1 || true
    if diff <(tr -d '\r' < "test/$name.out") <(tr -d '\r' < "$got"); then echo "test $name ($mode): ok"
    else fail "test $name ($mode) printed other lines than test/$name.out"; fi
  done
done

( cd "$PKG" && sha256sum src/textutils.js src/textutils.wsf $(for b in $BINS; do echo "src/$b.cmd"; done) ) | sed 's/ \*/  /' > "$OUT/SHA256SUMS"
( cd "$OUT" && sha256sum $(for b in $BINS; do echo "$b.bat"; done) ) | sed 's/ \*/  /' >> "$OUT/SHA256SUMS"
cat "$OUT/SHA256SUMS"

# --- 5. release ---
[ "${GITHUB_ACTIONS:-}" = true ] || { echo "not on GitHub Actions: no release"; exit 0; }
[ "$GITHUB_EVENT_NAME" = push ] || [ "$GITHUB_EVENT_NAME" = workflow_dispatch ] || { echo "$GITHUB_EVENT_NAME: no release"; exit 0; }
[ "$GITHUB_REF" = refs/heads/main ] || { echo "$GITHUB_REF: no release"; exit 0; }
if gh release view "$TAG" --repo "$GITHUB_REPOSITORY" >/dev/null 2>&1; then echo "$TAG is released already"; exit 0; fi
NOTES="Install with \`batget install textutils\`. Every command is one .bat file that runs without banix around it; the packs share their cache in %LOCALAPPDATA%\\batpak\\textutils\\$TAG. SHA256SUMS covers the sources and every pack."
gh release create "$TAG" --repo "$GITHUB_REPOSITORY" --target "$GITHUB_SHA" --title "$TAG" --notes "$NOTES" "$OUT"/*.bat "$OUT/SHA256SUMS" || fail "release $TAG failed"
echo "released $TAG"
