# Working on plankton-lab

Guidance for everyone who works on this repository, people and AI coding
agents alike. What the project is and how it's laid out is in the
[README](README.md). This file is about how we work.

## Principles

* **Keep it simple.** Plain HTML, CSS and JavaScript. No build step, no
  frameworks, no package manager. Every page must still work when opened
  straight from `file://` or a USB stick, offline (only the web font comes from
  the internet, and it has a fallback).
* **Made for children.** The activities are for ages 5–11 (KS1–KS2). Use short
  sentences and everyday words, big targets that are easy to tap on a tablet,
  and feedback that encourages rather than scolds. Don't rely on colour
  alone to show something.
* **Small, reviewable changes.** One idea per pull request. Prototype in this
  sandbox. Decide later which activities move to their own repository.
* **Reuse before adding.** Shared code goes in `js/common.js` and
  `js/plankton-art.js`, and shared styles in `css/style.css`. A new activity
  starts as a copy of an existing page in `activities/` and gets an entry in
  `data/activities.js`.
* **Know where images come from.** Only use photos that are public domain,
  CC0, CC BY or CC BY-SA. Add them with `scripts/fetch_images.py` so the author
  and licence go into `images/CREDITS.md`. Drawings made for this project are
  CC BY 4.0. Never commit a photo of a child, or any personal data.

## Checking a change

There are no automated tests. Before opening a pull request:

1. If you changed any `.js` or `.css` file, run
   `python3 scripts/version_assets.py`. It updates the `?v=` stamp on every
   link to that file, so browsers fetch the new copy instead of an old one they
   saved. A check on each pull request fails if you forget.
2. Open `index.html` from disk (not a server) and go to every page you changed.
3. Check the browser console shows no errors.
4. Try it at tablet size and with a mouse.
5. If you changed a drawing, look at it in `tools/gallery.html`.

Say in the pull request what you checked and in which browser.

## Branches and pull requests

* `main` is what's published. Don't commit to it directly.
* Make a branch from the latest `main` for each piece of work. Name it
  `<issue-number>-<short-slug>`, for example `12-ruler-units`, or use just a
  short slug if there's no issue.
* Open a pull request into `main`, even when you're working alone: it records
  what changed and why. Ask someone else to review it when you can, especially
  for teaching content or anything on the public surface (see below).
  Otherwise, look over your own diff before you merge. Don't force-push a
  branch that others are using.
* In the pull request, say what changed and why, how you checked it, and which
  issues it relates to.
* Only write `Fixes #N` (or `Closes` / `Resolves`) for an issue the PR
  completely solves: GitHub closes the issue on merge wherever the phrase
  appears. Otherwise write "part of #N" or "see #N".

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>[optional scope]: <description>
```

* **Types:** `feat` (new activity or feature), `fix`, `docs`, `style`,
  `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
* **Scope** (optional): the activity id or area, e.g.
  `feat(ruler): add millimetre mode`, `fix(art): close copepod antenna path`,
  `docs(notes): add Y5 curriculum links`.
* **Description:** short, imperative, lower case, no full stop.
* **Breaking changes:** add `!` after the type or scope, or a
  `BREAKING CHANGE:` footer (see below for what counts).
* One logical change per commit. Stage files by name rather than everything
  at once.

## Versions and releases

We use [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`). The
version lives only in git tags (`vX.Y.Z`) and their GitHub releases. There's
no version number in the code.

What could break for teachers and other users (the "public surface"):

* activity page URLs and the ids in `data/activities.js`, which teachers
  bookmark and link to
* plankton type keys in `data/plankton-types.js`, which images, scenes and
  answer keys refer to
* saved progress in the browser (`localStorage` keys starting `plankton:`)
* working offline from `file://` with no installation

How to choose the level:

* **Patch:** fixes that don't change any of the above, e.g. a wrong fact, a
  layout bug or a typo.
* **Minor:** additions that don't break anything, e.g. a new activity, a new
  plankton type or a new difficulty level.
* **Major:** removing or renaming an activity or type, changing a URL, or
  anything that loses saved progress or stops offline use.
* **No release:** changes only to docs, tools or repository housekeeping.

While we're below 1.0.0, a breaking change bumps the minor version and is
labelled **Breaking** in the release notes. 1.0.0 means the activities above are
stable enough for teachers to rely on. Maintainers decide when to release. Each
release is a tag on `main` plus a GitHub release with notes grouped as Added,
Changed, Fixed and Removed. Never reuse a version number that has been tagged.

## Code style

* Match the surrounding code: 2-space indentation, `const`/`let`, double
  quotes, semicolons at the end of statements.
* Write comments that explain *why* (a constraint or a non-obvious choice),
  not *what* the code says. Don't leave history in comments ("changed X"):
  that's what commits are for.
* Keep each activity's script at the bottom of its own page. Move code to
  `js/common.js` once a second activity needs it.

## Licences

Code is [MIT](LICENSE). Teaching content (drawings, activity text, facts and
`docs/`) is [CC BY 4.0](LICENSE-CONTENT.md). By contributing you agree your
work is shared under these licences.

## Using AI tools

AI assistants are welcome. Follow the
[CCP-volumeEM guidance on AI use](https://ccp-volume-em.github.io/guide/software/#ai-use):

* The person who opens or merges a pull request is responsible for it, so
  read and check AI-written changes as carefully as your own.
* Acknowledge AI help with an `Assisted-by: <tool> (<model>)` trailer in the
  commit, and say how AI was used in the pull request. Never list an AI as a
  co-author, author or copyright holder.
* Check facts about plankton and curriculum links against a reliable source.
  Don't take them from AI output.
* Don't paste personal, confidential or unpublished material (for example
  school or pupil information) into AI tools.
