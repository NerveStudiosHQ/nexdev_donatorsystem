# Changelog

All notable changes to **nex_donatorsystem** are documented here. The top entry is
what gets published to the GitHub release and the Discord announcement, so keep it
curated. Format follows [Keep a Changelog](https://keepachangelog.com/) and this
project adheres to [Semantic Versioning](https://semver.org/).

> How releases work: bump `version` in `fxmanifest.lua`, add a matching
> `## vX.Y.Z` section at the top of this file, then push to `main`. The release
> workflow tags the version, pulls these notes via `detect-version-bump.mjs`
> (`curatedNotes()`), and posts them to Discord. With no matching section it falls
> back to auto-generated notes parsed from commit messages.

## v1.0.7

### Changed
- Locales are now JSON files (`locales/en.json`, `de`, `es`, `fr`, `it`, `nl`, `pl`, `pt`) instead of Lua tables, loaded once at startup via `LoadResourceFile` + `json.decode`.
- Moved the locale loader and the global `T()` translation helper from `locales/_init.lua` to `shared/locale.lua`.

### Notes
- Drop-in update — translations, the `{currency}`/`{shop}` branding, and all in-game/NUI text are unchanged. Replace the full resource folder when updating.

## v1.0.6

Baseline changelog entry for the current shipped release.
Tebex-integrated coin shop / donator system for FiveM (Qbox / qb-core / ESX).

_Curated, per-version notes are tracked here from this release onward — add a new
`## vX.Y.Z` section above this one on each version bump._
