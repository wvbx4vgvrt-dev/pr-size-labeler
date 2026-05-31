# Contributing

Thanks for your interest in improving **PR Size Labeler**! Contributions of all
sizes are welcome — bug reports, new file/size heuristics, docs, and tests.

## Getting started

```bash
git clone https://github.com/wvbx4vgvrt-dev/pr-size-labeler.git
cd pr-size-labeler
node --test        # run the unit tests
```

There is no build step and no runtime dependencies — the Action runs on Node 20
and the GitHub REST API only.

## Project layout

- `index.js` — the Action entrypoint (reads the event, applies labels).
- `src/size.js` — the pure size-bucketing logic. Start here for most changes.
- `test/size.test.js` — unit tests for the bucketing logic.
- `action.yml` — Action metadata, inputs, and outputs.

## Making a change

1. Fork the repo and create a branch: `git checkout -b my-change`.
2. Keep the size logic pure and covered by a test in `test/size.test.js`.
3. Run `node --test` and make sure everything passes.
4. Open a pull request. CI runs the test suite automatically, and this very
   Action will label your PR with its size.

## Guidelines

- Prefer small, focused PRs — they are easier to review (and they'll earn a
  smaller size label!).
- Match the existing code style; no new dependencies without discussion.
- Update `README.md` and `CHANGELOG.md` when behavior changes.

## Reporting bugs

Open an issue with a short description, what you expected, and what happened.
A minimal reproduction (a sample workflow or PR) helps a lot.
