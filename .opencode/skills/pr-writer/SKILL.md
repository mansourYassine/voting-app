---
name: pr-writer
description: Write clear pull request titles and descriptions from the branch's real changes. Use whenever the user asks to open, create, draft, update or improve a PR or pull request, or to summarize a branch for review, even if they only say "make a PR" or "push this for review".
---

# PR writer

Help a reviewer understand what changed, why, and what to check, without reading every line first.

## 1. Gather the facts

Find the base branch (the one the user names, the existing PR's base, or the repo default):

```bash
gh pr view --json baseRefName,title,body   # fails if there is no PR yet
git symbolic-ref --short refs/remotes/origin/HEAD
```

Then read the changes, replacing `<base>` with that branch (for example `origin/main`):

```bash
git status --short
git log <base>..HEAD --format='%h %s%n%b'
git diff <base>...HEAD --stat
git diff <base>...HEAD
```

- Read the diff itself. Commit messages alone are often incomplete or wrong.
- For a large diff, start from `--stat` and read file by file. Skip lockfiles and generated files.
- Uncommitted changes are not part of the PR. Tell the user if there are any.
- Look for a template (`.github/pull_request_template.md`, `.github/PULL_REQUEST_TEMPLATE/`, `docs/`). If one exists, use its structure instead of the one below.
- Check recent titles with `gh pr list --state merged --limit 10` and follow the repo's convention.

If the reason for the change is not clear from the commits, code or conversation, ask the user. Do not invent it.

## 2. Title

If the repo has no convention, use `type(scope): summary`.

- Types: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build`, `ci`, `chore`.
- Scope is optional: the module or area touched.
- Imperative mood ("add", not "added"), no final period, about 70 characters at most.
- Name the effect, not the files.

Good: `fix(auth): reject expired refresh tokens`
Bad: `Update auth.ts`, `fixes`, `WIP changes`

## 3. Description

```markdown
## Why
The problem or goal, in 1–3 sentences.

## What changed
- The main changes, grouped by behavior, not file by file.

## How to test
1. Concrete steps or commands, and the expected result.

## Notes for reviewers
Risks, breaking changes, migrations, new environment variables, or where to look closely.
```

- Scale to the change: a typo fix needs one or two sentences and no headings.
- Drop any section with nothing real to say.
- Only say tests passed if you ran them or the user confirmed it. Otherwise list them as steps to run.
- Add `Closes #123` only if the issue number appears in the branch name, commits or conversation.
- For UI changes, leave a clear placeholder for screenshots.
- Never include secrets or tokens found in the diff; warn the user instead.
- If the PR does several unrelated things, suggest splitting it.

## 4. Deliver

Show the title and description first. Create or update the PR only after the user approves, unless they already asked you to do it directly.

Write the body to a temporary file to keep the formatting:

```bash
gh pr create --base <branch> --title "<title>" --body-file <file>
# or, for an existing PR
gh pr edit --title "<title>" --body-file <file>
```

Here `<branch>` is the name without `origin/`. If `gh` is missing or not logged in, give the user the text to paste.
