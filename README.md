# SunbirdPlugins

Experimental Android migration of the 84 enabled Valenced plugins from the 2026-12-05 export. The 43 disabled plugins are deliberately excluded. No private settings, account IDs, chat history or tokens are committed.

Target: Discord Phoenix / Sunbird on Android, with Galaxy S23+ arm64 and 120 Hz as the eventual device test target. API reference pinned to [Sunbird cf5356392253](https://github.com/sunbird-tools/sunbird/blob/cf53563922538caeeefd11da2dbd369544777afb/crates/runtime/phoenix.d.ts). Upstream has native Rust SDK plugins in addition to the documented JavaScript plugin interface; the two adaptations here use that JS interface.

## Status — experimental, not a complete port

- 84 scoped entries in `migration/inventory.json`.
- 2 source-based JS adaptations: Animal Commands and Selectable Bios. Both deliberately start disabled. They require real Android validation and are not exact UI equivalents.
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
