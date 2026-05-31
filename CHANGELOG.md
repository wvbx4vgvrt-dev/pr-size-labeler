# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [1.0.0] - 2026-05-30

### Added
- Initial release.
- Automatically labels pull requests with a size bucket
  (`size/XS`, `size/S`, `size/M`, `size/L`, `size/XL`) based on the number of
  changed lines.
- Configurable thresholds via the `thresholds` input.
- Optional `count-deletions` toggle to count added lines only.
- Configurable `label-prefix`.
- Auto-creates size labels with sensible colors and removes stale size labels.
- Exposes `size` and `label` outputs for downstream steps.
- Zero runtime dependencies (Node 20 + GitHub REST API only).
- Unit test suite run in CI via `node --test`.
