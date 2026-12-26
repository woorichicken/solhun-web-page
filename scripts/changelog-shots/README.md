# Before/after pictures of a release

`/changelog/<version>` shows what changed on screen. Its pictures are files of this repository, one set per release:

| Where | What |
|---|---|
| `scripts/changelog-shots/scenes/<version>.mjs` | What to show and how to get there: title, words, the part to cut out, the steps |
| `content/changelog/<version>.json` | Written by the script; the page reads it |
| `public/changelog/<version>/` | The pictures (webp, at most 150 KB each) and `og.jpg` |

A release without a scenes file is fine: its page has the words only.

## The next release

1. Check out the two tags of CLImanger in folders of their own, and build both (Node 22):
   `pnpm install --frozen-lockfile`, `node_modules/.bin/electron-builder install-app-deps`, `node_modules/.bin/electron-vite build`.
   Without `install-app-deps` the app stops at an error window and no picture is taken.
2. Copy the newest scenes file to `scenes/<version>.mjs` and write 4–8 things that look different. Keep to what the release notes say.
   - The same steps run in both apps. Use `side` only for a control that one of them does not have.
   - `clip` cuts the same part out of both; the whole window is kept for Enlarge. Without `clip` the whole window is the picture; mark the changed part with `highlight` (percent).
   - `isNew: true` when there was nothing before. It gets one picture, marked New.
3. Take them:

   ```bash
   heavy-run --short -- node scripts/changelog-shots/capture.mjs --before <checkout of the old tag> --after <checkout of the new tag>
   ```

   `--only chat-reply,bot-jobs` takes some of them again and keeps the rest.
4. **Look at every picture**, the whole windows too. Then `pnpm shots:check` and `bash scripts/verify-seo.sh`.

## What is in the pictures

Only the made-up projects of `../app-screenshots/lib.mjs`, with a pretend agent and its own user data. The script stops when a page
shows this Mac's name, its user, its home folder or a mail address that is not `example.com`. It reads text, not pixels, so the look in step 4 stays.
System Monitor gets made-up numbers (`scenes/1.63.0-resources.mjs`): the real ones name what runs on the Mac.

## Not part of a release

A release does not wait for this. Do it afterwards, in a worktree with its own commit: the app's `post-release` step stops when the
main checkout of this repository is not clean or is ahead of `origin/main`.
