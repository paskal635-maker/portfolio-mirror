#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$root"

has_script() {
  local pkg="$1"
  local name="$2"
  node -e 'const p=require(process.argv[1]); process.exit(p.scripts && p.scripts[process.argv[2]] ? 0 : 1)' "$pkg" "$name"
}

run_demo() {
  local name="$1"
  local dir="$root/demos/$name"
  echo "== $name =="
  if [[ ! -d "$dir" ]]; then
    echo "missing demo directory: demos/$name"
    return 1
  fi
  if [[ ! -f "$dir/package.json" ]]; then
    echo "$name: no package.json; no install"
    echo "$name: no test script"
    echo "$name: no build script"
    return 0
  fi

  pushd "$dir" >/dev/null
  if [[ -f package-lock.json ]]; then
    echo "$name: npm ci"
    npm ci
  else
    echo "$name: npm install"
    npm install
  fi

  if has_script "$dir/package.json" test; then
    echo "$name: npm test"
    npm test
  else
    echo "$name: no test script"
  fi

  if has_script "$dir/package.json" build; then
    echo "$name: npm run build"
    npm run build
  else
    echo "$name: no build script"
  fi
  popd >/dev/null
}

run_demo briefforge
run_demo pulseboard
run_demo signaldesk
echo "demos passed"
