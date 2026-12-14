#!/usr/bin/env bash

set -euo pipefail

readonly load_failure='"Failed to load extension"'
readonly canary_name='omp-load-check-canary'

the_compiled_omp() {
  type -ap omp | grep -v /node_modules/ | head -n 1 || true
}

stop_when_omp_is_missing() {
  if [[ -z $compiled_omp ]]; then
    echo "omp is not installed. Install the compiled omp program as https://omp.sh/docs/install describes." >&2
    exit 2
  fi
}

make_a_throwaway_folder() {
  mktemp -d
}

throw_away() {
  local folder="$1"
  if command -v trash >/dev/null; then
    trash "$folder"
  fi
}

pack_the_extension_into() {
  local folder="$1"
  npm pack --silent --pack-destination "$folder"
}

unpack_the_extension_in() {
  local folder="$1" tarball="$2"
  tar -xzf "$folder/$tarball" -C "$folder"
}

name_of_the_extension_in() {
  local package="$1"
  node -p 'require(process.argv[1]).name' "$package/package.json"
}

also_list_the_new_root_in() {
  local package="$1"
  node -e 'const fs = require("fs"); const file = process.argv[1]; const manifest = JSON.parse(fs.readFileSync(file, "utf8")); manifest.omp.extensions.push("./src/modules/root/personality.ts"); fs.writeFileSync(file, JSON.stringify(manifest));' "$package/package.json"
}

write_the_canary_into() {
  local canary="$1"
  mkdir "$canary"
  printf '{"name":"%s","version":"0.0.0","type":"module","omp":{"extensions":["./canary.ts"]}}\n' "$canary_name" >"$canary/package.json"
  printf 'import "%s-missing-package";\nexport default function canary() {}\n' "$canary_name" >"$canary/canary.ts"
}

isolated_omp() {
  local home="$1"
  shift
  (cd "$home" && env -i HOME="$home" PATH="$PATH" "$compiled_omp" "$@")
}

link_the_extension_in_omp() {
  local home="$1" package="$2"
  isolated_omp "$home" plugin link "$package"
}

render_the_system_prompt() {
  local home="$1"
  isolated_omp "$home" render-system --no-project --no-skills --no-rules
}

load_failures_naming() {
  local home="$1" name="$2"
  grep -hsF -- "$load_failure" "$home"/.omp/logs/*.log | grep -F -- "/node_modules/$name/"
}

main() {
  local tarball home extension_name version
  compiled_omp="$(the_compiled_omp)"
  stop_when_omp_is_missing
  version="$("$compiled_omp" --version)"
  folder="$(make_a_throwaway_folder)"
  trap 'throw_away "$folder"' EXIT
  home="$folder/home"
  mkdir "$home"
  tarball="$(pack_the_extension_into "$folder")"
  unpack_the_extension_in "$folder" "$tarball"
  extension_name="$(name_of_the_extension_in "$folder/package")"
  also_list_the_new_root_in "$folder/package"
  write_the_canary_into "$folder/canary"
  link_the_extension_in_omp "$home" "$folder/package"
  link_the_extension_in_omp "$home" "$folder/canary"
  render_the_system_prompt "$home" >/dev/null
  if ! load_failures_naming "$home" "$canary_name" >/dev/null; then
    echo "$version reported no load failure for the canary extension, so this check can no longer tell a failed load from a good one" >&2
    exit 3
  fi
  if load_failures_naming "$home" "$extension_name" >&2; then
    echo "$version did not load the packed extension" >&2
    exit 1
  fi
  echo "$version loaded the packed extension"
}

main "$@"
