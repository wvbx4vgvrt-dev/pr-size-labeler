# PR Size Labeler

> A zero-dependency GitHub Action that automatically labels pull requests with a
> size bucket — `size/XS`, `size/S`, `size/M`, `size/L`, `size/XL` — based on how
> many lines they change. Reviewers see PR size at a glance.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Tests](https://github.com/wvbx4vgvrt-dev/pr-size-labeler/actions/workflows/test.yml/badge.svg)](https://github.com/wvbx4vgvrt-dev/pr-size-labeler/actions/workflows/test.yml)

Small PRs get reviewed faster. This action makes PR size visible by adding a
single, color-coded label to every pull request and keeping it up to date as the
PR grows or shrinks.

## Features

- 🏷️ Adds exactly one `size/*` label per PR and removes outdated ones.
- 🎨 Auto-creates the labels with sensible colors (green → red).
- ⚙️ Configurable thresholds and label prefix.
- ➕ Optionally count deletions or added lines only.
- 🪶 **Zero dependencies** — pure Node 20 + the GitHub REST API. No build step.

## Usage

Create `.github/workflows/size-labeler.yml` in your repository:

```yaml
name: PR Size Labeler

on:
  pull_request:
    types: [opened, synchronize, reopened]

permissions:
  pull-requests: write

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - uses: wvbx4vgvrt-dev/pr-size-labeler@v1
```

That's it. Open a pull request and it will be labeled automatically.

## Inputs

| Input | Default | Description |
| --- | --- | --- |
| `token` | `${{ github.token }}` | Token used to read the PR and manage labels. |
| `label-prefix` | `size/` | Prefix for the size labels. |
| `thresholds` | `XS=10,S=30,M=100,L=500` | Exclusive upper bounds per size. `>= L` becomes `XL`. |
| `count-deletions` | `true` | Count deleted lines too. Set `false` to count additions only. |

## Outputs

| Output | Description |
| --- | --- |
| `size` | The computed bucket: `XS`, `S`, `M`, `L`, or `XL`. |
| `label` | The full label applied, e.g. `size/M`. |

## How sizing works

The action reads the pull request's `additions` and `deletions` from the event
payload, sums them (additions only if `count-deletions: false`), and maps the
total to a bucket using the thresholds:

| Changed lines | Label |
| --- | --- |
| `< 10` | `size/XS` |
| `< 30` | `size/S` |
| `< 100` | `size/M` |
| `< 500` | `size/L` |
| `>= 500` | `size/XL` |

### Custom thresholds

```yaml
      - uses: wvbx4vgvrt-dev/pr-size-labeler@v1
        with:
          thresholds: 'XS=20,S=50,M=200,L=800'
          count-deletions: 'false'
```

## Permissions

The workflow needs permission to manage labels on pull requests:

```yaml
permissions:
  pull-requests: write
```

## Development

```bash
node --test        # run the unit tests
```

The size-bucketing logic lives in [`src/size.js`](src/size.js) and is fully
unit-tested. The action entrypoint is [`index.js`](index.js).

## License

[MIT](LICENSE)
