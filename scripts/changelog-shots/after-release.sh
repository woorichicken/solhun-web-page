#!/usr/bin/env bash
# The before/after pictures of a release, after it is out. Nothing here holds a release up: whatever goes wrong, its page keeps the words.
#
#   after-release.sh take <X.Y.Z>            build the two versions, take the pictures, commit them, check that commit. Publishes nothing.
#   after-release.sh publish <X.Y.Z> <SHA>   once somebody has looked at every picture: publish the commit that take named, then verify.
#   after-release.sh verify <X.Y.Z>          compare the live site with the pictures on main. Changes nothing.
#
# Exit: 0 done · 2 wrong use · 3 no scenes file, words only · 75 another run is going on, this one did nothing
#       1 stopped. take never publishes; after publish and verify it means that origin was asked and the pictures are not on main
#       4 the pictures are, or may be, on main and the live site was not confirmed: run verify again, not take
set -euo pipefail

COMMAND=${1:-}; VERSION=${2:-}; LOOKED_AT=${3:-}
usage() { sed -n '2,11p' "$0"; exit 2; }
[[ $COMMAND =~ ^(take|publish|verify)$ && $VERSION =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || usage
[[ $COMMAND != publish || $LOOKED_AT =~ ^[0-9a-f]{40}$ ]] || usage

MAIN_SITE=${SITE_CHECKOUT:-$HOME/Downloads/solhun-web-page}
APP=${APP_CHECKOUT:-$HOME/Downloads/CLImanger}
WORK=${SHOTS_WORK:-$HOME/briefs/changelog-shots}
# A rehearsal takes the tools and the scenes from a branch. What it takes cannot be published.
SITE_REF=${SITE_REF:-origin/main}
LAND=${LAND_SCRIPT:-$HOME/.claude/skills/land/scripts/land.sh}
SITE_URL=https://climanager.solhun.com
BRANCH=changelog-shots/$VERSION
# The commit that was checked. A ref and not a file: git keeps the commit, and nothing in a work folder is read again.
CHECKED_REF=refs/changelog-shots/$VERSION
PICTURES=public/changelog/$VERSION
WORDS=content/changelog/$VERSION.json
SCENES=scripts/changelog-shots/scenes/$VERSION.mjs
NODE_22=/opt/homebrew/opt/node@22/bin
# A folder made here has this file with the folder's own path in it. Nothing else is ever deleted, and nothing that somebody put into one.
MARK=made-by-after-release
LOCK_BUSY=75
LEFT_BY_CHECKS='node_modules/|\.next/|seo-results/|next-env\.d\.ts|tsconfig\.tsbuildinfo'
TRIES=30
SECONDS_BETWEEN_TRIES=10

mkdir -p "$WORK/apps"
WORK=$(cd "$WORK" && pwd -P)
[[ ! -L $WORK/apps && ! -L $WORK/lock ]] || { echo "STOPPED: a link in $WORK"; exit 1; }
if [[ ${SHOTS_LOCKED:-} != 1 ]]; then
  code=0; SHOTS_LOCKED=1 lockf -k -s -t 0 "$WORK/lock" bash "$0" "$@" || code=$?
  [[ $code != "$LOCK_BUSY" ]] || echo 'STOPPED: another run is going on'
  # Killed: it could not say how far it got.
  [[ $code =~ ^([0-4]|$LOCK_BUSY)$ ]] || { [[ $COMMAND == take ]] && code=1 || code=4; }
  exit "$code"
fi

# Until origin has been asked, publish and verify cannot know.
MAYBE_ON_MAIN=1
[[ $COMMAND != take ]] || MAYBE_ON_MAIN=0
finish() {
  local code=$?
  trap - EXIT
  [[ $code == 0 || $code == 3 ]] && exit "$code"
  [[ $MAYBE_ON_MAIN == 0 ]] || exit 4
  exit 1
}
trap finish EXIT
stop() { echo "STOPPED: $1"; exit 1; }
site() { git -C "$MAIN_SITE" "$@"; }
new_folder() { local dir; dir=$(mktemp -d "$1-XXXXXX"); echo "$dir" > "$dir/$MARK"; echo "$dir"; }
made_here() { [[ -d $1 && ! -L $1 && -f $1/$MARK && ! -L $1/$MARK && $(cat "$1/$MARK") == "$1" ]]; }
[[ $COMMAND == verify ]] || LOGS=$(new_folder "$WORK/logs-$VERSION-$COMMAND")

# The built copy of a version: of the commit its tag names now.
built_app() {
  local dir commit
  commit=$(git -C "$APP" rev-parse "v$1^{commit}")
  for dir in "$WORK/apps/v$1-"*; do
    if made_here "$dir" && [[ -f $dir/built && $(cat "$dir/built") == "$commit" ]]; then echo "$dir"; return; fi
  done
}

# Kept for the next release: its new version is the next one's old version.
build_app() {
  local tag=v$1 dir commit
  [[ -z $(built_app "$1") ]] || return 0
  commit=$(git -C "$APP" rev-parse "$tag^{commit}")
  dir=$(new_folder "$WORK/apps/$tag")
  git -c advice.detachedHead=false clone -q --branch "$tag" --depth 1 "file://$APP" "$dir/app.noindex"
  [[ $(git -C "$dir/app.noindex" rev-parse HEAD) == "$commit" ]] || stop "the copy of $tag is not the commit of $tag"
  (cd "$dir/app.noindex" && PATH=$NODE_22:$PATH heavy-run -- sh -c 'npx -y pnpm@10 install --frozen-lockfile && node_modules/.bin/electron-builder install-app-deps && node_modules/.bin/electron-vite build') > "$LOGS/build-$1.log" 2>&1 ||
    stop "version $1 was not built, see $LOGS/build-$1.log"
  echo "$commit" > "$dir/built"
}

# Only finished copies: an unfinished one may still be written by something.
drop_old_apps() {
  local dir
  for dir in "$WORK"/apps/*; do
    [[ $dir != "$1" && $dir != "$2" ]] || continue
    if made_here "$dir" && [[ -f $dir/built ]]; then rm -rf "${dir:?}"; else echo "note: $dir is not a finished copy made here, it is left alone"; fi
  done
}

# Removes a work copy unless there is anything in it that git or the checks did not put there.
drop_copy() {
  local tree=$1
  [[ ! -L $tree && -d $tree && -z $(git -C "$tree" branch --show-current) && -z $(git -C "$tree" status --porcelain) ]] || return 1
  ! git -C "$tree" ls-files --others --ignored --exclude-standard --directory | grep -qvxE "$LEFT_BY_CHECKS" || return 1
  site worktree remove "$tree" 2>/dev/null
}

drop_runs() {
  local run tree
  for run in "$WORK/run-$VERSION-"*; do
    made_here "$run" || continue
    for tree in taken checked; do
      [[ ! -e $run/$tree && ! -L $run/$tree ]] || drop_copy "$run/$tree" || true
    done
    if [[ $(ls -A "$run") == "$MARK" ]]; then rm "${run:?}/${MARK:?}"; rmdir "$run"; else echo "note: $run is left alone, there is something in it"; fi
  done
}

install_site() { (cd "$1" && pnpm install --frozen-lockfile) >> "$LOGS/site.log" 2>&1 || stop "the site's packages, see $LOGS/site.log"; }

# One commit that adds or changes plain picture files of this version and its words, and nothing else.
only_pictures() {
  local commit=$1 changes mode status file pictures=0
  [[ $(site rev-list --parents -n 1 "$commit" | wc -w) -eq 2 ]] || stop 'the commit has not exactly one parent'
  changes=$(site diff-tree -r --no-renames --raw "$commit^" "$commit")
  while IFS=$'\t' read -r status file; do
    read -r _ mode _ _ status <<< "$status"
    [[ $mode == 100644 && $status =~ ^[AM]$ ]] || stop "the commit holds something that is not a plain file: $file"
    if [[ $file == "$WORDS" ]]; then continue
    elif [[ $file == "$PICTURES/"* && ${file#"$PICTURES/"} =~ ^[a-z0-9-]+\.(webp|jpg)$ ]]; then pictures=$((pictures + 1))
    else stop "the commit holds more than the pictures: $file"; fi
  done <<< "$changes"
  [[ $pictures -gt 0 ]] || stop 'the commit changes no picture'
  # The words may be the same as before when pictures are taken again.
  site cat-file -e "$commit:$WORDS" 2>/dev/null || stop 'the commit has no words'
}

take() {
  # First of all: when this run stops, an earlier one must not be taken for it.
  site update-ref --no-deref -d "$CHECKED_REF"
  site fetch -q origin
  git -C "$APP" fetch -q --tags origin
  local base previous run commit
  base=$(site rev-parse "$SITE_REF^{commit}")
  site cat-file -e "$base:$SCENES" 2>/dev/null || { echo "NO PICTURES: $SCENES is not on $SITE_REF; the release has its words only"; exit 3; }
  git -C "$APP" ls-remote --exit-code --tags origin "refs/tags/v$VERSION" > /dev/null || stop "v$VERSION is not released"
  previous=$(git -C "$APP" tag -l 'v[0-9]*.[0-9]*.[0-9]*' | sed 's/^v//' | sort -V | grep -Fx -B1 "$VERSION" | head -1)
  [[ -n $previous && $previous != "$VERSION" ]] || stop "no version before $VERSION"

  drop_runs
  run=$(new_folder "$WORK/run-$VERSION")
  site worktree add -q --detach "$run/taken" "$base"
  install_site "$run/taken"
  build_app "$previous" & local first=$!
  build_app "$VERSION" & local second=$!
  # Both to their end, also when one fails: the lock must not go before they do.
  local before after built=1
  wait "$first" || built=0
  wait "$second" || built=0
  [[ $built == 1 ]] || exit 1
  before=$(built_app "$previous"); after=$(built_app "$VERSION")
  drop_old_apps "$before" "$after"

  (cd "$run/taken" && heavy-run --short -- node scripts/changelog-shots/capture.mjs --before "$before/app.noindex" --after "$after/app.noindex") ||
    stop 'the pictures were not taken, or they show something private'
  git -C "$run/taken" add "$PICTURES" "$WORDS"
  git -C "$run/taken" commit -q -m "feat(changelog): before/after pictures of $VERSION"
  commit=$(git -C "$run/taken" rev-parse HEAD)
  [[ $(git -C "$run/taken" rev-parse HEAD^) == "$base" ]] || stop 'somebody else committed here'
  only_pictures "$commit"

  # From here on the commit alone counts: the checks run on a fresh copy of it.
  site worktree add -q --detach "$run/checked" "$commit"
  install_site "$run/checked"
  (cd "$run/checked" && node scripts/changelog-shots/private.mjs "$VERSION") || stop 'the pictures show something private, or could not be read'
  (cd "$run/checked" && heavy-run -- bash scripts/verify-seo.sh) > "$LOGS/verify-seo.log" 2>&1 || stop "the site's tests, see $LOGS/verify-seo.log"
  [[ $(git -C "$run/checked" rev-parse HEAD) == "$commit" && -z $(git -C "$run/checked" status --porcelain) ]] || stop "$run/checked was changed while it was checked"
  site update-ref --no-deref "$CHECKED_REF" "$commit"
  echo "TAKEN $previous → $VERSION. Nothing is published. Look at every one of these, then run: $0 publish $VERSION $commit"
  find "$run/checked/$PICTURES" -type f | sort
}

# Are exactly the pictures and words of this commit on main?
on_main() { [[ $(site rev-parse "$1:$PICTURES" "$1:$WORDS" 2>/dev/null) == "$(site rev-parse "origin/main:$PICTURES" "origin/main:$WORDS" 2>/dev/null)" ]]; }

# number, state, base and head of the branch's latest PR; nothing when it has none
pull_request() { (cd "$MAIN_SITE" && gh pr view "$BRANCH" --json number,state,baseRefName,headRefOid 2>/dev/null) | jq -r '[.number, .state, .baseRefName, .headRefOid] | join(" ")' || true; }

publish() {
  local commit=$LOOKED_AT pr state base head verdict=4
  site fetch -q origin || stop 'origin does not answer'
  if ! on_main "$commit"; then
    MAYBE_ON_MAIN=0
    [[ $(site rev-parse -q --verify "$CHECKED_REF") == "$commit" ]] || stop "$commit is not what the last take of $VERSION checked"
    only_pictures "$commit"
    site merge-base --is-ancestor "$commit^" origin/main || stop 'the pictures were taken on something that is not on main'
    site push -q origin "$commit:refs/heads/$BRANCH" || stop "origin has another $BRANCH; if it is from an earlier take, close its PR and delete it"
    read -r pr state base head <<< "$(pull_request)"
    if [[ $state != OPEN ]]; then
      (cd "$MAIN_SITE" && gh pr create --base main --head "$BRANCH" --title "Changelog pictures of $VERSION" --body "Pictures of $VERSION and their words, nothing else. Taken and checked by \`scripts/changelog-shots/after-release.sh\`.") > /dev/null
    fi
    for _ in $(seq "$TRIES"); do
      read -r pr state base head <<< "$(pull_request)"
      verdict=4
      if [[ $state == OPEN && $head == "$commit" ]]; then
        [[ $base == main ]] || stop "PR #$pr goes to $base, not to main"
        verdict=0; (cd "$MAIN_SITE" && bash "$LAND" check "$pr") > "$LOGS/land.log" 2>&1 || verdict=$?
        # Right after a PR is opened GitHub has not worked out yet whether it can merge (1.66.0): that is «wait», not «no».
        if [[ $verdict == 2 ]] && grep -q '^VERDICT 2 .*=UNKNOWN' "$LOGS/land.log"; then verdict=4; fi
      fi
      [[ $verdict == 4 ]] || break
      sleep "$SECONDS_BETWEEN_TRIES"
    done
    [[ $verdict == 0 ]] || stop "PR #$pr is not merged: land check says $verdict, its head is $head, see $LOGS/land.log"

    MAYBE_ON_MAIN=1
    # Not «land.sh merge»: that takes whatever the branch holds by now.
    (cd "$MAIN_SITE" && gh pr merge "$pr" --merge --match-head-commit "$commit") > "$LOGS/merge.log" 2>&1 || true
    site fetch -q origin || stop "PR #$pr may be merged; origin does not answer"
    on_main "$commit" || { MAYBE_ON_MAIN=0; stop "PR #$pr was not merged, see $LOGS/merge.log"; }
    site push -q --force-with-lease="refs/heads/$BRANCH:$commit" origin ":refs/heads/$BRANCH" 2>/dev/null || true
  fi

  MAYBE_ON_MAIN=1
  verify
  drop_runs
  site update-ref --no-deref -d "$CHECKED_REF" "$commit" 2>/dev/null || true
  # The app's next post-release needs this checkout clean and up to date.
  if [[ $(site branch --show-current) == main && -z $(site status --porcelain) ]]; then
    site pull -q --ff-only origin main || echo "note: $MAIN_SITE was not brought up to date"
  else
    echo "note: $MAIN_SITE is not a clean main, it is left as it is"
  fi
}

# Is the picture on the page, and not only its name? A whole window (-full) is asked for when somebody presses Enlarge: the page only has its address.
shown_on() {
  local page=$1 src=$2
  case $src in
    */og.jpg) grep -qF "<meta property=\"og:image\" content=\"$SITE_URL$src\"" "$page" ;;
    *-full.webp) grep -qF "$src" "$page" ;;
    *) grep -oE '<img [^>]*>' "$page" | grep -F " src=\"$src\"" > /dev/null ;;
  esac
}

# Says what is wrong with the live site, or nothing.
live_problem() {
  local scratch=$1 file code
  code=$(curl -s -o "$scratch/page" -w '%{http_code}' "$SITE_URL/changelog/$VERSION") || code="nothing ($code)"
  [[ $code == 200 ]] || { echo "the page answers $code"; return; }
  while IFS= read -r file; do
    shown_on "$scratch/page" "/${file#public/}" || { echo "the page does not show ${file##*/}"; return; }
    code=$(curl -s -o "$scratch/live" -w '%{http_code}' "$SITE_URL/${file#public/}") || code="nothing ($code)"
    [[ $code == 200 ]] || { echo "${file##*/} answers $code"; return; }
    site show "origin/main:$file" > "$scratch/main"
    cmp -s "$scratch/main" "$scratch/live" || { echo "${file##*/} is not the picture on main"; return; }
  done < "$scratch/files"
}

verify() {
  local scratch count problem
  [[ $COMMAND == publish ]] || site fetch -q origin || stop 'origin does not answer'
  scratch=$(mktemp -d "${TMPDIR:-/tmp}/changelog-verify-XXXXXX")
  site ls-tree -r --name-only origin/main -- "$PICTURES/" > "$scratch/files"
  count=$(wc -l < "$scratch/files" | tr -d ' ')
  [[ $count -gt 0 ]] || { MAYBE_ON_MAIN=0; stop "no pictures of $VERSION are on main"; }
  for _ in $(seq "$TRIES"); do
    problem=$(live_problem "$scratch")
    [[ -n $problem ]] || break
    sleep "$SECONDS_BETWEEN_TRIES"
  done
  rm -rf "${scratch:?}"
  [[ -z $problem ]] || { echo "NOT CONFIRMED: the pictures are on main, but $problem. Try again: $0 verify $VERSION"; exit 4; }
  echo "PUBLISHED $SITE_URL/changelog/$VERSION: the page and $count pictures are live, the same as on main"
}

# One line, so that nothing more is read from this file: a pull may change it meanwhile.
"$COMMAND"; exit
