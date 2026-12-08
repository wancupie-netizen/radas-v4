# RADAS dashboard home review

Baseline: `d9c2e5c0879c7e275174da165dc66dc4e819318b`.

The Dashboard now introduces the signed-in user, shows the existing credit snapshot,
links to the existing tools, and offers five recent playable videos before Video Ideas.

- Welcome text uses the existing email-name helper, with validated account-name fallback.
- Credit zero and unavailable are distinct. Credits/Top Up open the existing dialogs.
- Four shortcut cards contain original inline SVG characters with CSS animation.
  Animation pauses outside the viewport and while the document is hidden; reduced-motion
  users see static artwork. SVG decoration is hidden from assistive technology.
- Create Video, Affiliate Products and Hook & Prompt use the existing tab/URL handlers.
  Video Ideas scrolls to the existing YouTube gallery. Playback stays click-only, 9:16.
- Studio stays mounted with its original form, pending request, poller and history loader.
  The Dashboard receives history snapshots/status through callbacks; it adds no history
  poller, provider requests, debit, refund or storage download for listing.
- Only ready, completed, unrefunded, unexpired matching records are listed, newest first,
  deduplicated and limited to five. View all opens Studio's original bounded history.
  Preview uses the original generation ID and preserves any current generation/form.
- On successful refresh, ready entries no longer in authoritative history are removed.
  Local finalizing completions remain available to Studio. An outage preserves cached
  entries and displays an explicit unavailable message.
- History uses decorative video icons, not fabricated thumbnails. Existing RADAS data
  does not include thumbnail files; listing must not download MP4s for this purpose.
- Existing sidebar (including sticky desktop behavior), clean topbar, admin permissions,
  footer pricing, payment packages and backend generation/credit rules are unchanged.

No SQL, migration, environment-variable or new service changes are required.

## Validation

- `check:dashboard-home`: real component callbacks, shared history/dialogs, readiness,
  expiry/refund/order/dedup guards, zero/unavailable states, original-ID preview,
  in-progress request/prompt preservation, no POST, animation visibility and cleanup.
- Existing Dashboard SQL/API/UI, workspace greeting, Hook & Prompt UI, affiliate
  navigation, generation timer UI and finalization UI checks.
- TypeScript and optimized Next.js build.
- `preview-dashboard-home.cjs --check`: real authenticated Next.js SSR/API/SDK with
  loopback fixtures; sample stored MP4 bytes; foreign/anonymous denial; existing
  example CRUD visibility/replay behavior; no provider calls or credit writes.
- Real headless Chromium against the fixture: hydration, credit and payment dialogs,
  four desktop/two mobile shortcut columns, Video Ideas scroll, reduced motion,
  View all, original-video playback and download, back navigation; 820/390/320px
  without horizontal overflow; zero POST and no uncaught page errors.

The existing `check-english-ui.cjs` Command Center token checksum mismatch is unchanged
from the baseline; this feature does not update that check or Command Center content.

## Local review and deployment

Run the supplied Apply-Local.ps1 from the fully extracted review package. It checks
remote main, creates an isolated worktree, verifies exact file hashes, runs relevant
checks/build and a fixture-only runtime test. It does not copy .env.local or run SQL.
Start `node scripts/preview-dashboard-home.cjs` in that worktree; open the printed
CUSTOMER_PREVIEW_URL. Sample balances/history are in memory, sample MP4s are synthetic,
and all server external HTTPS is blocked except the loopback mock Supabase routing.
Real YouTube media loads in the browser only on user interaction.

After owner visual acceptance, commit only the reviewed feature files; exclude generated
next-env.d.ts if build changes it. Push/deploy only after separate owner authorization.
Confirm that exact commit reaches Railway SUCCESS. Then review actual desktop/mobile
Dashboard credit, tool navigation, existing-video playback, History and Video Ideas.
No paid generation is required for the dashboard acceptance checks.

Rollback: revert this feature commit and redeploy. No database or configuration rollback.
