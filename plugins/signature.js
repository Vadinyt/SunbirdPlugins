// @description Append a user-configured signature with an opt-in composer toggle
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions messages
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/signature
(function(){
"use strict";
let on=phoenix.storage.get("enabled")===true,button=null;
const label=()=>on?"Signature (on)":"Signature (off)";
const s=phoenix.settings.define({name:{type:"text",title:"Signature text",default:""},textHeader:{type:"text",title:"Prefix",default:">"},showIcon:{type:"switch",title:"Show composer toggle",default:true,onChange:showButton}});
function toggle(){on=!on;phoenix.storage.set("enabled",on);button?.update({label:label(),tint:on?0xff5865f2:null});}
function showButton(show){if(button)button();button=null;if(show)button=phoenix.ui.addComposerButton({icon:"res://ic_mana_pencil",label:label(),tint:on?0xff5865f2:undefined,onPress:toggle});}
showButton(s.showIcon);
phoenix.messages.onSend(text=>{if(!on||typeof text!=="string"||!text.trim()||text.startsWith("/")||!String(s.name??"").trim())return;
 const footer=(s.textHeader?String(s.textHeader)+" ":"")+String(s.name);
 if(text.endsWith("\n"+footer)||text.length+footer.length+1>2000)return;return text+"\n"+footer;});
})();
