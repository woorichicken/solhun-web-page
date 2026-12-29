# Before/after pictures of a release

`/changelog/<version>` shows what changed on screen. Its pictures are files of this repository, one set per release:

| Where | What |
|---|---|
| `scripts/changelog-shots/scenes/<version>.mjs` | What to show and how to get there: title, words, the part to cut out, the steps |
| `content/changelog/<version>.json` | Written by the script; the page reads it |
| `public/changelog/<version>/` | The pictures (webp, at most 150 KB each) and `og.jpg` |

A release without a scenes file is fine: its page has the words only.

## The next release

Before it, with the release notes: write what looks different and get it onto `main` (a scenes file alone changes nothing on the site).

- Copy the newest scenes file to `scenes/<version>.mjs` and write 2–8 things. Keep to what the notes say, and only what the old version
  really did otherwise: take both sides and look. Nothing looks different: no file.
- `title` is also the line in the page's contents list, which is as narrow as 120px: keep it under about 45 characters, and different from the others.
  `id` is where that line leads. `screens`, `notes`, `improvements`, `fixes` and `patches` are taken by the page (the build stops).
- The same steps run in both apps. Use `side` only for a control that one of them does not have.
- `clip` cuts the same part out of both; the whole window is kept for Enlarge. Without `clip` the whole window is the picture; mark the changed part with `highlight` (percent).
- `isNew: true` when there was nothing before. It gets one picture, marked New.
- `demoOptions()` may give `env` and `prepare()`: variables for the app, and files made before it starts (a pretend `ssh`, a Git repository).
- `appWords`: words the app itself has on that screen which are also a name on this Mac. Only the page is read without them, the finished picture is not.
- `shown()` says what must be on the screen, on each side. The picture waits for it and is thrown away when it is no longer true afterwards.
  Wait with `until()` in `run()` too, not for a time.

After it, when the release is public and in the changelog:

```bash
scripts/changelog-shots/after-release.sh take <version>      # builds both versions, takes, commits, checks a fresh copy of that commit
# look at EVERY picture it lists, the whole windows too
scripts/changelog-shots/after-release.sh publish <version> <commit>   # the commit take named: PR, merge, then verify
scripts/changelog-shots/after-release.sh verify <version>    # the live page and pictures against main; changes nothing
```

| Exit | Meaning | Then |
|---|---|---|
| 0 | done | |
| 1 | stopped, this run published nothing | the release keeps its words, which is fine |
| 3 | no scenes file | the same |
| 4 | on main, or may be, and the live site was not confirmed | `verify` again, not `take` |
| 75 | another run is going on, this one did nothing | later |

`publish` sends the commit whose pictures were looked at, and only while it is also the one the last `take` checked
(`refs/changelog-shots/<version>`). What happens to a work folder after the check does not matter. Everything is done under
`~/briefs/changelog-shots`: the app's `post-release` stops when the main checkout of this repository is not clean. The script deletes only
folders it made itself, and leaves one alone (with a note) when there is something else in it, so what a stopped run left stays until
somebody deletes it.

To try a scenes file before the release, build two checkouts of CLImanger (Node 22, `npx pnpm@10 install --frozen-lockfile`,
`node_modules/.bin/electron-builder install-app-deps`, `node_modules/.bin/electron-vite build`; without the second the app stops at an error
window) and run `heavy-run --short -- node scripts/changelog-shots/capture.mjs --before <old> --after <new>`. `--only a,b` takes some again.

## What is in the pictures

Only the made-up projects of `../app-screenshots/lib.mjs`, with a pretend agent and its own user data. `private.mjs` stops everything when
a page, or the words read out of a finished picture (`tesseract`), hold a name this Mac knows (its own, its user, the projects and sessions
of its CLI Manager), a home folder, a mail address that is not `example.com`, a key, or Korean. It says which picture and what kind, never
the word. Bots mostly have plain names («inbox»), which it cannot tell from the app's own words, so `demo.mjs` refuses to
start when the app lists any bot but the made-up ones. The check does not see faces, logos or a badly drawn word, so the look at every picture stays.
System Monitor gets made-up numbers (`scenes/1.63.0-resources.mjs`): the real ones name what runs on the Mac.
