# SunbirdPlugins

Experimental Android migration of the 84 enabled Valenced plugins from the 2026-12-05 export. The 43 disabled plugins are deliberately excluded. No private settings, account IDs, chat history or tokens are committed.

Target: Discord Phoenix / Sunbird on Android, with Galaxy S23+ arm64 and 120 Hz as the eventual device test target. API reference pinned to [Sunbird cf5356392253](https://github.com/sunbird-tools/sunbird/blob/cf53563922538caeeefd11da2dbd369544777afb/crates/runtime/phoenix.d.ts). Upstream has native Rust SDK plugins in addition to the documented JavaScript plugin interface; the adaptations here use that JS interface.

## Status — experimental, not a complete port

- 84 scoped entries in `migration/inventory.json`.
- 6 source-based JS adaptations. All deliberately start disabled; all require real Android validation and have documented feature gaps.
- 11 source entries have upstream alternative candidates (some share Font Changer). Install from Sunbird's official catalog rather than bundling copies. Verify Android and feature parity; no automatic enablement.
- All other entries require source review, permission review, or native API work.

## Test installation

Run `node --test tests/*.test.mjs` with Node 22. CI checks syntax and mock API behavior, not native runtime compatibility. On a compatible Sunbird Android build, download an individual `.js` from the workflow artifact, open Discord Settings → Sunbird → install from file, review requested permissions and enable it. Disable or uninstall it if it behaves unexpectedly.

Animal Commands implements all 14 original animal command names and individual toggles. Since direct composer insertion is not documented in this JS API, it copies the HTTPS result to the clipboard instead of automatically sending anything. Providers are external and may be unavailable.

Selectable Bios adds a Bio tab and copy action instead of modifying the original About Me view; it requests only the profile being opened and keeps no bio history. The native text-selection gesture is not implemented.

Plus Font: use upstream Font Changer's Android import option with your existing local font. This repo does not redistribute fonts. Server Drawer 120Hz needs a native view/gesture implementation and measured frame pacing before any 120 Hz claim.

## Attribution and licensing

Original Animal Commands: [Xezjk](https://github.com/xezjk/valenced-plugins/tree/main/plugins/animal-commands), GPL-3.0. Original Selectable Bios: [Loki-vtx](https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/selectable-bios), GPL-3.0. Adaptations in this repository are GPL-3.0-only. Upstream Sunbird is EUPL-1.2; its code is referenced, not vendored. Review each plugin's license individually before distribution.

No stable release yet. The initial workflow publishes a test artifact only; tagged releases should follow native validation.

## Added Android adaptations (second batch)

| Original | Experimental implementation | Limitations |
|---|---|---|
| Server Info | `/serverinfo` opens native page; queries current guild only; copies ID and available links | No original server-menu hook, live updates or friends list |
| Who Reacted | Message menu → Who reacted?; select normal/super reaction, read up to 100 returned users | No inline avatar row; results on demand only |
| Shiki Codeblocks | Message menu → View code blocks; highlighted native viewer and copy | No actual Shiki engine, theme mapping or inline modification |
| Repo Post | Settings: preview/copy, confirm update of your own post, restore last text | Manual only; GitHub raw URLs ending in post.json; ownership and conflict checks; previous text stored locally |

Repo Post does not send anything automatically. The configured thread and message are checked against the signed-in account immediately before an edit. Mentions are disabled on update. No token extraction. The local backup belongs to one account and target post. Original source references: [Server Info](https://github.com/MarkLong0467/EskimoPlugins/tree/main/plugins/server-info), [Repo Post](https://github.com/MarkLong0467/EskimoPlugins/tree/main/plugins/repo-post), [Who Reacted](https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/who-reacted), [Shiki Codeblocks](https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/shiki-codeblocks). Original repositories are GPL-3.0.

## Android startup test — 2026-12-05

Device console confirms five experimental plugins loaded. This is startup validation only, not feature validation. Repo Post 0.1.0 failed manifest parsing because its permissions used a comma. Version 0.1.1 uses whitespace as required by the upstream permission parser; device retest pending. CI now validates permission banner tokens.

## All-in-one bundle

Single install URL (Settings → Sunbird → Install plugin → From a URL):

```
https://raw.githubusercontent.com/Vadinyt/SunbirdPlugins/main/sunbird-plugins.js
```

The generated static script contains every implemented Android JavaScript adaptation listed in the active migration inventory. It is not a custom native repository feed or installer. All modules share the host plugin's permission grant; the bundle declares the union of their permissions. Individual module settings and storage keys are namespaced. Five initial non-post-editing modules are on by default within the bundle; Repo Post and future additions default off. The bundle itself starts disabled. Change individual switches in its settings and restart Discord for changes to take effect. Disable overlapping standalone adaptations before enabling the bundle. Settings from standalone plugins do not transfer automatically. Existing upstream alternatives are not included.

CI regenerates the bundle and tests the individual sources and bundle before publishing the updated static script on main. Reinstall using the same URL to update; Sunbird's official-catalog updater does not automatically track third-party sources. This is experimental and needs Android functional testing. No downloaded script evaluation or self-installing code is used.

## Equibird import (user-provided archive)

The 94-file `plugins.zip` contains Equicord ports credited to Equibird. See `migration/equibird.json` for the separate import inventory. 13 reviewed source-based adaptations are added, with original attribution and GPL-3.0-or-later notices. They start disabled and are included in the static all-in-one bundle. The original 84-entry Valenced inventory remains unchanged. Other entries are duplicate candidates, require native API work, or still need review; they are not shipped. No archive plugin is claimed device-tested. The bundle permission union now includes gateway and messages for the optional message-processing modules; individual standalone files remain available if you prefer narrower permissions. Equicord's upstream source is https://github.com/Equicord/Equicord and the public Equibird fork is https://github.com/femboypuppy/equibird. The ZIP does not specify a precise upstream commit. The original authorship notices are preserved. The GoogleThat adaptation omits arbitrary custom search hosts, and unit conversion fixes the original trailing-zero bug and overlapping speed rules.

## Consolidated migration v0.3.0

The full active inventory and imported archive are tracked in [migration/REVIEW.md](migration/REVIEW.md). 37 experimental Android implementations are now included in the generated bundle. New modules default off. Full Android parity is not claimed, and unverified native features are explicitly recorded as blocked or needing review.

## Native recreation v0.4.0

See [recreation report](migration/RECREATION.md). The regular bundle now contains 53 modules. Separately install [native-appearance.js](https://raw.githubusercontent.com/Vadinyt/SunbirdPlugins/main/native/native-appearance.js) or [native-diagnostics.js](https://raw.githubusercontent.com/Vadinyt/SunbirdPlugins/main/native/native-diagnostics.js). These use the broad hooks permission and start disabled. Appearance is scoped to verified native anchors rather than claiming whole-app theme parity. Restart after changing presets or disabling. Native diagnostic reports are copied locally only and redact snowflakes; review before sharing.

## v0.5.0

See [native continuation](migration/NATIVE-CONTINUATION.md). New standalone native Character Counter and Font Manager, 18 appearance presets, two regular Android recreations, and a generated bundle catalog / flag-only export. Full native parity and device tests remain unfinished.

## v0.6.0 — consolidated build

**Full install URL:** https://raw.githubusercontent.com/Vadinyt/SunbirdPlugins/main/sunbird-plugins-full.js

The full variant includes 65 regular adaptations and 4 native experiments. The native features default off and require the broad hooks permission. Do not enable both bundles or overlapping standalone plugins. Existing standard URL still provides the narrower-permission bundle. [Consolidated implementation and remaining runtime requirements](migration/CONSOLIDATED.md). Device verification remains pending; not all original features are implemented.

## v0.6.1 — Phoenix 358202 compatibility audit

[Static APK audit and single-session native capture](migration/APK-358202.md). Native Diagnostics v0.2.0 adds local, bounded multi-screen structural capture and API availability reporting. No APK or proprietary resources are published. Native functionality remains subject to device testing.

## v0.7.0 — verified Android anchors

Device structural capture succeeded. Optional Native Appearance navigation/composer background rules and Native Server Switcher are included in the full bundle. Both remain experimental; server switcher is a quick-selection alternative, not a full Server Drawer 120Hz replacement.

## v0.7.1 — native patch options compatibility

The Phoenix 358202 device log showed `Error converting from js 'undefined' into type 'object'` during palette registration. Native Appearance now always supplies an actual options object to `patchProps`; the compact server switcher uses the same convention. Regression tests mimic the strict Rust argument conversion. On-device rendering remains unverified. Keep only one bundle active, and disable equivalent standalone plugins. Other Sunbird host initialization and DNS warnings are not addressed by this fix.

## v0.7.2 — server switcher and settings compatibility

Android's NodeInfo.on is populated from Mirror.list_on; ordinary server rows may report no press. Server Switcher now also observes actual, non-intercepted empty-payload server presses and checks the current node before forwarding a selected press. It offers /server-switch if the header button is unavailable. It does not navigate to unverified rows, replace the server drawer, or claim 120 Hz animation performance. The catalog and startup-status report copy directly from settings without requiring openPage. A returned initializer is not proof of working functionality. Tests cover empty list_on, recycled nodes, unsupported payloads and missing navigator.

## v0.7.3 — server press wrapper compatibility

The device test confirmed /server-switch executes but found no verified presses. The new implementation resolves a native press target to a single associated server row through bounded structural traversal, rejects ambiguous shared containers and nonempty event payloads, and revalidates the association before dispatch. The status command copies aggregate counts only. This is still a quick-switcher, not the original animated drawer. The live character counter was visibly rendered on the user's device.
