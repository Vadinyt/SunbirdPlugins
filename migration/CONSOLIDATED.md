# Consolidated integration and remaining runtime work

Scope: 84 enabled Valenced entries, 94 Equibird archive entries. Disabled Valenced entries remain excluded.

## v0.6.0

- 65 regular implemented adaptations; 4 additional native modules in the optional full bundle (all disabled by default except the previously enabled regular defaults).
- One installation URL for the full bundle, with native permission `hooks`; regular bundle remains available with a narrower grant.
- 10 new source-based implementations.
- New tests verify no access-control bypass, selected-channel scope, preserved settings flags, same-format JPEG extension and no unintended writes.

- auto-show-all-channels: Original notification flag preserved except opt-in bit 16384. Requires fresh account-scoped flags from READY/settings events; declines if absent. Automatic recent-join behavior is opt-in. No access-control modification.
- mutual-group-dms: Profile-triggered read of your own group list, only common groups, no persistent history or background cache.
- message-link-embeds: Same open channel only, server permission checks, no auto-fetch or external content, spoilers remain hidden. Native sheet instead of automatic embeds.
- ignore-calls: Account-scoped local ringing list; no calls placed, no server state changes. Requires incoming call events exposed by installed Phoenix runtime.
- reply-ping-control: Incoming replies only, own reply notifications. Changes local event mention list; does not ping anyone or change the outgoing reply.
- show-badges-in-chat: Native header decorations from public_flags only, bounded in-memory cache. Generic colored badge glyphs, not counterfeit Discord badges; actual labels in message menu.
- hide-messages: Session-only selected message IDs, no content retention or deletion events. Filter applies on reload and incoming events; no server writes.
- fix-file-extensions: Only same-format JPEG aliases and explicit matching MIME. Does not disguise different file formats, change file contents, or bypass upload restrictions.
- new-guild-settings: Recent-join automation explicitly opt-in; manual command confirms current server only. No mass edits or server administration.
- sed-enhanced: Literal replacement preview/copy only, selected recent own message; no implicit deletion, regular-expression execution or edit. Not full original parity.

## Remaining runtime requirements

- Android outgoing presence: upstream declares gateway.onSend desktop-only. Native mobile opcode 3 integration with typed payload and privacy/entitlement safeguards is required for RPC/idle/activity plugins.
- Server Drawer: Android-native view hierarchy, safe navigation callbacks, server/folder data, virtualized rows, gestures and frame timing must be established for the installed Phoenix build. The original source has native-driven transforms and optimized lists; a menu page is not equivalent.
- Themes and Solar: native color-token and drawable resource mapping, including rollback; the scoped appearance plugin does not replace all tokens or assets.
- Calls/media: Android playback, audio focus, routing and upload/binary APIs must be established; a fake network-only plugin is not a complete implementation.
- Unknown UI anchors: capture exact semantic view IDs using the existing native diagnostics on server rail, channel list, account row and emoji picker. The API's `suggestions` anchor is also used for command suggestions; do not hide it as though it were the server Suggested category.
- Keep native confirmation dialogs for destructive operations, Discord access restrictions, account security and user privacy intact. No automatic quest completion or hidden content access.

Valenced status counts: {"adaptation-unverified":14,"blocked-or-review-native":20,"experimental-native-palette":18,"experimental-native-recreation":4,"native-api-replacement":1,"source-audit-required":5,"blocked-mobile-outgoing-gateway":2,"experimental-native-diagnostics":1,"blocked-android-theme-api":5,"upstream-candidate":7,"not-recreated-destructive-auto-confirm":1,"local-bundle-manager-alternative":3,"excluded-reward-automation":1,"blocked-native-icon-api":1,"local-alternative-candidate":1}

Equibird status counts: {"review-required":20,"blocked-mobile-outgoing-gateway":5,"adaptation-unverified":51,"existing-alternative-candidate":11,"source-review-pending":6,"android-api-review":1}

The full bundle contains executable modules only. There are no fake implementations for blocked entries. The API mocks and CI cannot replace actual on-device validation. Native parity is not complete.
