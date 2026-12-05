# Native continuation v0.5.0

## Changes
- Standalone Character Counter: uses the exact `composer` accessibility ID and `changeText` event from Sunbird's Android mirror, with a coalesced mounted text counter and no stored draft content.
- Standalone Font Manager: Android's real TTF/OTF picker and font selection; existing default-font restore action. Not a font redistribution.
- Android Composer Controls: reversible hide rules using the verified native IDs.
- Android Typing Indicator: ephemeral member/DM decorations rather than desktop channel-row indicators.
- 18 scoped native appearance palettes, including Rosé Pine, Rosieblue, Darkened Amethyst and More Purple.
- Built-in catalog and export of only this bundle's enabled feature flags. Not a general installer or an export of other plugins' settings.

## Boundaries
Native Character Counter, appearance and font selection require physical Android tests. The original Server Drawer 120Hz (gesture routing, virtualization, server navigation), live editor animations, native media controls, Bluetooth audio routing, full icon and theme replacement require native API work beyond these verified anchors. Solar is an icon pack, not a palette. Features that depend on private APIs, unavailable source, privileged account actions or unsafe monitoring are not silently replaced or claimed completed. The 84 active Valenced and 94 archive entries remain independently tracked. Native hooks stay in separate files, with no broadened grant for the regular all-in-one bundle.

## Source evidence
- https://github.com/sunbird-tools/sunbird/blob/main/crates/ui-mobile/src/mirror.rs
- https://github.com/sunbird-tools/sunbird/blob/main/crates/runtime-mobile/src/patches/events.rs
- https://github.com/sunbird-tools/sunbird/blob/main/crates/runtime-mobile/src/js/view.rs
- https://github.com/sunbird-tools/sunbird/blob/main/crates/runtime/phoenix.d.ts

The tests use API mocks, not an Android emulator or the target phone. No claim of production readiness or 120 Hz measured performance.
