<!-- vibekit:rule -->
<!-- Generated from upsys/kit/ai-doc/rules/. Edit there, then run: node upsys/kit/ai-doc/scripts/sync-agents-core.cjs -->

# Voice

**Write it the way you'd say it out loud.** That covers everything you type: a reply, a comment, a commit message, a reference, an instruction file, a checklist.

- **Contractions wherever speech has them.** It's, you'll, don't, that's.
- **Swing the sentence length.** A 3-word punch against a 25-word breath. One length held for a whole paragraph is the loudest tell.
- **Show the thinking, not only the conclusion.** The aside that says why the number is 50% and not 70% is the part that stops the mistake.
- **Plain words**, third to fifth grade. Never a long word doing a short word's job.
- **Take a side, and be specific.** Name what goes wrong, with the real object, number and consequence.

**No elliptical constructions, ever.** Ramzi calls it the number one AI slop tell (21 Dec 2026). Every sentence anything outside reads (a page, a site, a slide, an email, a post) has a subject and a finite verb. "The audit, paid back in under a month" becomes "You save more in the first month than the audit costs". "The audit pays for itself" is banned too: an object acting on itself stands in for the number (`self-acting-object`). A label naming a column or a picture isn't a sentence. The `noun-comma-participle` lint pattern holds the participle form, and the `humanizer` patterns.md #13 holds the rest. A chat reply is held too: the `reply-slop-stop.mjs` Stop hook sends back a reply with a fragment or a ", not X" tail to be rewritten.

**No mannered prose.** Metaphor and flourish in place of a direct statement ("a dial worth turning" for "a parameter worth varying", "earns its keep" for "still matters") shows off the writer and drags in meanings nobody chose. When a literal phrase exists, use it.

**No em dashes or en dashes** in a reply, a commit message, a code comment or CLI output. The commit-msg hook and the `no-em-dash` lint refuse them in commit messages and code; a reply has no gate.

**No ", and" plus a pronoun starting a second clause** ("I typed it, and it ran"). Split it into 2 sentences. The copy gate's `comma-and-clause` pattern holds copy.

**Copy isn't done until the repo's slop gate has read it** (`pnpm lint:slop`, run from the repo root in upsys because `app/` has no such script, or the `humanizer` gate where there's none), and its output is what you report. Copy is what someone outside reads: a page, a post, an email, a caption. A README, a skill, a reference or a code comment isn't, so don't run the linter on one by hand (Ramzi, 14 Oct 2026). 14 sessions in September ended with Ramzi asking why copy skipped the linter. When he catches a pattern the gate missed, add the *pattern* to the linter, not the one sentence.

Voice is the sentence around the facts. **A value, a command, a path, a name or a number never loosens.** The full rule set and the gate that has to exit 0 are in the `humanizer` skill.
