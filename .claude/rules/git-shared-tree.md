<!-- vibekit:rule -->
<!-- Generated from upsys/kit/ai-doc/rules/. Edit there, then run: node upsys/kit/ai-doc/scripts/sync-agents-core.cjs -->

# Git with parallel sessions

Several sessions work the same repos at once, and each one commits and pushes its own work. `command-guard` refuses the commands that would take or destroy someone else's.

**When git refuses something or a worktree misbehaves, grep `~/Studio/upsys/kit/ai-doc/references/git-shared-tree.md` for the error's own words before you try a fix.** It holds every case so far with its cause.

## Commit and push

- **`git add -- <your paths>`, then `git commit --only -- <your paths>`, then push**, once the change is verified. The add is there because `--only` refuses a new file.
- **A file another session also has dirty goes through `~/Studio/upsys/kit/scripts/git-commit-mine.mjs`.** Before your first edit, run `snapshot --id <you> <paths>`. When done, run `commit --id <you> -m <message-file> <paths>`, with `--dry-run` first to check every hunk is yours. Exit 3: your edit sits on their lines, so move it or commit with `--whole <path>`. Exit 6: run the `git restore --staged` it prints before any other commit, or that commit reverts the work.
- **3 or more sessions in one file:** apply your edit in a `git worktree add --detach <abs path> origin/main` and push `HEAD:main` from there.
- **A rejected push, or main behind origin:** run `~/Studio/upsys/kit/scripts/git-sync-main.sh <repo>`. Never `--autostash`.
- **`index.lock: File exists`:** another session's git is running. Wait and rerun. Delete the lock only when `pgrep -x git` finds nothing. If it's still held after a minute, commit from a detached worktree.

## Other people's work

- Never stash, restore or drop a file you didn't change. To test without it, copy it to the scratchpad.
- Your own file reads as reverted: another session stashed it. Run `git checkout stash@{0} -- <paths>` and leave the entry.
- Two agents never edit one generated catalog (`.xcstrings`, a lockfile, a schema JSON) or one test file at once. Give the file one owner.
- A generated file that conflicts on rebase is never merged by hand: take either side and rerun its generator.

## Worktrees

- Give `git worktree add` an absolute path. An upsys tree that needs a real install goes outside the repo (`~/Studio/.<job>-<task>`).
- Link each `node_modules` from the main checkout, then run binaries by path (`node_modules/.bin/vp`). Never run `pnpm` there: it rewrites the main checkout's packages. For SvelteKit, copy `node_modules/$app` into the tree for every app the build imports.
- Deploy from a tree only once your commit is on origin/main, and log it to a file named after your task.
- Remove the tree once its commits are on origin and `git status` shows nothing of yours: `cd <main checkout> && git worktree remove --force <path> && git branch -D <branch>`, as the last call of the job. Never chain an `rm -rf` after it with `;`. A subagent leaves its own tree for the session that spawned it.
