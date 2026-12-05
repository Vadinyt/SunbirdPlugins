# Android recreation v0.4.0

- 53 regular Android JavaScript adaptations (12 Valenced and 41 Equibird).
- Two separately installed native experimental plugins: native appearance (14 source-derived dark palettes) and native diagnostics.
- Appearance registers scoped Rust-side prop rules for known Phoenix 356207 accessibility IDs. It is not complete Android theming; no wallpaper, full color-token replacement, blur, or profile theme integration.
- Native hooks are deliberately not included in the all-in-one permission union. User review is required before enabling them.
- No arbitrary remote code loading, app credentials or archive private settings.
- Remaining native work includes full server drawer / gesture integration, live composer input, audio routing, media playback, and complete theme token rewriting. Source code alone cannot establish compatible ABI or real frame pacing.
- New standalone scripts and regular modules are experimental; native device tests not yet performed.

## Implemented recreations

- better-plus-reacts: One explicit typed reaction, up to 20 recent messages; respects server permissions and limits.
- husk: No Nitro bypass; Discord decides if the emoji may be used.
- ingtoninator: Off by default; protects links, mentions, custom emoji, code and slash commands.
- replace-google-search: No external request from the plugin; copies link because openUrl is desktop-only.
- polish-wording: English-only opt-in transformations; avoids ambiguous words such as 'well', links, quote blocks and code.
- no-track: Exact POST paths only; no auth, security, age checks or crash reporting changes.
- repeat-messages: One explicitly confirmed send only; mention suppression; no repeated or scheduled posting.
- more-commands: Eight local-only commands; no remote APIs, sexualized commands, targeting, wagering or spam.
- song-link: Uses only the selected public song URL, after confirmation, and copies result on Android.
- sticker-blocker: Local-only filter; no deletion or synthetic gateway events; bounded list.
- client-side-block: User-controlled local filtering only; no synthetic deletion, no server block changes.
- silence-users: Only changes local event mentions; DMs and server notification settings unchanged.
- friendship-ranks: Uses only the account's own relationship data when opening a profile; no persisted history.
- hide-media: Session-only memory; local update event, not HTTP deletion; reload channel after disabling to restore.
- attachment-info: Recreation exposes received attachment sizes; not the original Android media-picker overlay.
- quoter: Manual quote preview and copy; no native image/GIF quote generation or automatic send.

## Testing
CI runs syntax checks for regular and native scripts, bundle generation, the existing test suite, and new mock-runtime assertions. The native appearance uses actual documented patchProps calls and selectors, not a settings-only mock. Restart Discord to apply and after disabling to restore existing native nodes. Use Discord dark appearance with these palettes.
