<!-- vibekit:rule -->
<!-- Generated from upsys/kit/ai-doc/rules/. Edit there, then run: node upsys/kit/ai-doc/scripts/sync-agents-core.cjs -->

# The shell a Bash call gets

Every Bash call starts a fresh shell at the repo root. Write absolute paths, or `cd` inside the same call.

**When a command fails in a way you didn't expect, grep `~/Studio/upsys/kit/ai-doc/references/shell-traps.md` for the error's own words before you try a fix.** It holds every case so far with its cause: Playwright and package loading, SvelteKit 500s, ffmpeg, `simctl`, WebFetch. The `command-guard` hook refuses the traps it can see. These it can't:

- **An agent isolated in a worktree writes everything out literally.** No `$(...)`, variable, loop, heredoc, brace list or `xargs` near a git command or a path. Git gets a call of its own, with no pipe and no `export PATH` beside it. Read main's state with `git show origin/main:<path>` from inside the tree.
- **zsh never splits a variable on spaces.** `F="a b"; git add $F` passes one path. Write the paths out or use an array: `F=(a b); git add -- $F`.
- **Paths here hold spaces and emoji** (iCloud's `Mobile Documents`, `brain/`). A script splits file lists on `\0` or newlines, and takes them from `git ls-files -z`, never from a tree walk, which also reaches ignored vendored files.
- **macOS `xargs -I{}` caps its command at 255 bytes.** Put the body in a script.
- **Check a `$(pgrep ...)` before you use it**, because it's empty when the app isn't running.

Edit source with the Edit tool. Script a change only when it repeats across many files, then typecheck right after.

**A svelte-check, vitest, tsc, build or Playwright run that seems hung is probably queued.** Check `~/bin/heavy-gate.py status` before you kill it, because a rerun joins the back of the queue. A dev server that exits 143 with no error was stopped by the same gate: start yours again.

**Split a slow command into its independent parts and run them side by side in one call**, and keep a check you write under about a minute. Every test still runs, as often as before.

**Fetch a list of sites with `curl -sL -A "Mozilla/5.0"`.** WebFetch's own safety check is rate-limited, and its refusal says nothing about the site. Take each address from a search result, never a guess.
