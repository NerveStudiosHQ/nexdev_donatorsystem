# Changelog

All notable changes to **nexdev_donatorsystem** are documented here. The top entry is
what gets published to the GitHub release and the Discord announcement, so keep it
curated. Format follows [Keep a Changelog](https://keepachangelog.com/) and this
project adheres to [Semantic Versioning](https://semver.org/).

> How releases work: bump `version` in `fxmanifest.lua`, add a matching
> `## vX.Y.Z` section at the top of this file, then push to `main`. The release
> workflow tags the version, pulls these notes via `detect-version-bump.mjs`
> (`curatedNotes()`), and posts them to Discord. With no matching section it falls
> back to auto-generated notes parsed from commit messages.

## v1.0.8

### Added
- Discord avatars in the menu top bar: the server resolves each player's Discord avatar server-side (through a Cloudflare-worker Discord API proxy, cached per player) and shows it in the circle next to the name and balance. Falls back to the player's initial when no Discord is linked or no avatar is set.

### Changed
- The "Open Tebex Store" / "Need more {currency}?" buttons now open `Config.StoreURL` through FiveM's native "open this website?" prompt, launching the player's real browser, instead of copying the link to the clipboard. The menu stays open while the prompt is shown.
- The menu top bar now shows the player's FiveM account name instead of their framework character name.

### Notes
- Drop-in update — replace the full resource folder. Avatars require players to have Discord running when they launch FiveM (so the `discord:` identifier exists).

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
