# Consolidated migration review

The Valenced inventory remains exactly 84 active entries; 43 disabled entries remain excluded. The Equibird import inventory remains 94 entries, which are a separate requested collection, not 94 confirmed active Valenced plugins.

## Status

- 37 implemented experimental Android JavaScript files, including 18 new adaptations in this integration.
- Existing native alternatives are links/candidates, not duplicated files.
- Theme ports cannot be completed using the documented Android appearance API; native theme and gesture integration is not implemented.
- Source-review and permission-review entries are not delivered as executable code.
- Prior startup tests apply only to the previously tested five standalone modules, not this new bundle.

Valenced status counts: {"adaptation-unverified":10,"blocked-or-review-native":28,"upstream-candidate":11,"blocked-android-theme-api":24,"native-api-replacement":1,"source-audit-required":8,"excluded-reward-automation":1,"local-alternative-candidate":1}

Equibird status counts: {"review-required":27,"source-review-pending":27,"existing-alternative-candidate":11,"adaptation-unverified":27,"android-api-review":2}

## Scope and implementation details

- **copy-file-contents**: Explicitly selected Discord CDN text attachments only; 512 KiB cap; no automatic export.
- **export-messages**: One user-selected message, omits signed attachment links and hidden metadata; no chat history collection.
- **content-warning**: Local client-only spoilers; existing spoilers are preserved. No reveal-all or age restriction changes.
- **clean-channel-name**: Client-side normalization; no server changes; restart to restore cached original names.
- **message-colors**: Native menu and colored notification; no inline swatches.
- **message-fetch-timer**: Request-response latency, not full UI render time; bounded timing state.
- **unindent**: Outgoing and locally displayed incoming fenced blocks; no edit to someone else's server-side message.
- **signature**: Explicit toggle, empty default signature, length guard; avoids accidental repeated suffix.
- **view-icons**: Android chooses avatar/banner and copies URL; no desktop openUrl or submenu dependency.
- **download-all-attachments**: Selected message only; links copied instead of opening many browser windows; no file-write API.
- **show-connections**: No external lookups, no private connections, no background account discovery; copies visible account names.
- **timezones**: Manual offsets only; no location inference or external requests; daylight saving must be adjusted manually; no continuously tracking people.
- **spotify-share-commands**: Uses only signed-in user's existing Discord Spotify activity; no external credentials.
- **tone-indicators**: On-demand explanations; does not alter received message text; avoids ambiguous or sensitive indicators.
- **new-members**: Uses only member join timestamps present on loaded messages; no speculative role icon, no extra member requests.
- **pronouns**: Only self-published profile text; no inference, PronounDB or chat-wide collection.
- **profile-replies**: Bio quote only; no automatic DM creation or sending, no status/emoji reaction feature.
- **staff-tags**: Manual guild-role permission inspection; not native header pills or channel-effective permissions.

All new modules are off by default. Some are deliberately reduced-scope adaptations rather than full parity ports. Review permissions before enabling; bundled modules share their host's permission grants. Android runtime testing remains required. No claim of full migration completion is made.
