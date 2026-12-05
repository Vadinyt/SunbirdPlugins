// @description Add the ington suffix to an eligible word when explicitly toggled
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions messages
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/ingtoninator
(function(){
"use strict";
let on=phoenix.storage.get("on")===true;const label=()=>on?"Ingtoninator (on)":"Ingtoninator (off)";
const button=phoenix.ui.addComposerButton({icon:"res://ic_mana_angle_brackets",label:label(),tint:on?0xff5865f2:undefined,onPress(){on=!on;phoenix.storage.set("on",on);button.update({label:label(),tint:on?0xff5865f2:null});}});
phoenix.messages.onSend(text=>{if(!on||typeof text!=="string"||text.startsWith("/")||text.length>2000||text.includes(String.fromCharCode(96)))return;
 const protectedRanges=[...text.matchAll(/https?:\/\/\S+|<[^>\n]+>/g)].map(m=>[m.index,m.index+m[0].length]);
 const words=[...text.matchAll(/\b[A-Za-z]{2,}\b/g)].filter(m=>!/[aeouy]$/i.test(m[0])&&!/ington$/i.test(m[0])&&!protectedRanges.some(([a,b])=>m.index<b&&m.index+m[0].length>a));
 if(!words.length)return;const m=words[Math.floor(Math.random()*words.length)],w=m[0],upper=w.toUpperCase();let end="INGTON";
 for(const suffix of ["INGTO","INGT","ING","IN","I"])if(upper.endsWith(suffix)){end="INGTON".slice(suffix.length);break;}
 if(w!==upper)end=end.toLowerCase();const i=m.index+w.length;if(text.length+end.length<=2000)return text.slice(0,i)+end+text.slice(i);
});
})();
