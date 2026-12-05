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
