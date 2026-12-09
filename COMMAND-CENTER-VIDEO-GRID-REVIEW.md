# Command Center video grid

Base: `1d8d0c381f6e33909da8289497ce666a7ec7d2c1`.

The Isteri Malam Video List changes from full-width rows to visible video cards:
4 columns above 1000px, 3 at 761–1000px, 2 at 561–760px, 1 at 560px or less.
The existing 1080px Command Center width and other project views are retained.

YouTube cards load a lazy thumbnail from a canonical video ID. Facebook, direct
files and unsupported links show a source-labelled poster. Missing thumbnails
fall back to the same poster. No server metadata lookup is added. Thumbnails
contact YouTube's image host with no referrer; players still load only on click.
Shorts and Reels use 9:16; landscape uses 16:9 without cropping. Only one player
is mounted at a time. Closing or changing previews restores the poster. The
original Open action remains available when the source cannot be embedded.

Existing titles, URLs, record IDs, ordering, postedTo checkboxes, add/edit/delete
handlers, saved-state normalization, cloud conflict/retry logic and seed notes
are preserved. The offline test checks every top-level script statement outside
the four presentation functions against the reviewed baseline. No API, auth,
database, pricing, credit, provider or Railway configuration changes are needed.

## Validation

- `node scripts/check-command-center-videos.cjs`: URL guards, thumbnails/fallback,
  no eager players, focus, single preview, add/duplicate/edit/delete, save failure
  rollback, posted flags, legacy reload and unrelated state preservation.
- `node scripts/check-command-center.cjs`: actual route owner/auth/cache guards.
- `node scripts/check-command-center-cloud.cjs`: isolated PostgreSQL and actual API
  handlers; RLS, cross-browser restore, offline/lost response/stale save recovery.
- `node scripts/check-wan-sufi-content.cjs`: seed and content preservation.
- `node scripts/preview-command-center-videos.cjs --check`: full shipped HTML and
  local synthetic-state gateway. All preview edits stay in memory and disappear
  when stopped; no credentials or production services are used.
- Production build including TypeScript passed.
- Actual Chromium at 1920, 1440, 1024, 1000, 800, 760, 640, 560, 390 and 320px:
  responsive columns, no horizontal overflow, both aspect ratios, keyboard/click
  previews, fallback, checkbox reload, CRUD/cancel/empty state. External browser
  traffic was blocked or mocked. No live provider playback is claimed.

Existing `check-english-ui.cjs` has an older Command Center token snapshot that
already disagrees with this baseline. It is not updated or bypassed by this UI
change. Use the focused unchanged-statement guard and checks above for this patch.

## Review and release

Run the packaged Apply-Local.ps1 in Windows to create an isolated worktree and
repeat the checks. Run Preview-Local.ps1 from the same extracted package to open
the actual HTML with synthetic records. Review desktop and phone widths.
Sample external links may be unavailable. Production source playback needs
owner verification after an approved release.

No commit, push or deployment is performed by these review scripts. A separately
approved normal push may trigger Railway auto-deployment. Verify the exact commit
reaches SUCCESS, then test real saved YouTube/Facebook links and posting flags.
If rollback is needed, revert the feature commit normally; no data migration or
state reset is required. Do not reset or overwrite existing account data.
