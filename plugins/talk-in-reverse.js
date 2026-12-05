// @description Reverse outgoing text when the composer toggle is enabled
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// @permissions messages
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/talk-in-reverse.js; original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/talkInReverse
let on=phoenix.storage.get("on")===true;
const label=()=>on?"Talk in reverse (on)":"Talk in reverse (off)";
const button=phoenix.ui.addComposerButton({icon:"res://ic_mana_angle_brackets",label:label(),tint:on?0xff5865f2:undefined,onPress(){on=!on;phoenix.storage.set("on",on);button.update({label:label(),tint:on?0xff5865f2:null});}});
phoenix.messages.onSend(text=>{if(on&&typeof text==="string"&&text.trim()&&!text.startsWith("/"))return Array.from(text).reverse().join("");});
