// @description Display color codes from messages in a native viewer
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/messageColors
(function(){
"use strict";
const s=phoenix.settings.define({enableShortHexCodes:{type:"switch",title:"Three-digit hex colors",default:true}});
let alive=true;
const hex=n=>Math.round(n).toString(16).padStart(2,"0");
function colors(text){if(typeof text!=="string"||text.length>100000)return [];const out=new Map();
 for(const m of text.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/gi)){if(m[1].length===3&&!s.enableShortHexCodes)continue;const h=m[1].length===3?m[1].split("").map(x=>x+x).join(""):m[1];out.set("#"+h.toUpperCase(),Number.parseInt(h,16));if(out.size>=20)break;}
 for(const m of text.matchAll(/\b(rgb|hsl)\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(%?)\s*,\s*(\d+(?:\.\d+)?)(%?)\s*\)/gi)){if(out.size>=20)break;let [a,b,c]=[Number(m[2]),Number(m[3]),Number(m[5])];
 if(m[1].toLowerCase()==="hsl"){if(m[4]!=="%"||m[6]!=="%"||b>100||c>100)continue;const h=((a%360)+360)%360;b/=100;c/=100;const f=n=>{const k=(n+h/30)%12;return (c-b*Math.min(c,1-c)*Math.max(-1,Math.min(k-3,9-k,1)))*255;};[a,b,c]=[f(0),f(8),f(4)];}else if(m[4]||m[6]||[a,b,c].some(x=>x<0||x>255))continue;
 const h=(hex(a)+hex(b)+hex(c)).toUpperCase();out.set("#"+h,Number.parseInt(h,16));}
 return [...out.entries()];}
phoenix.ui.addMessageAction({label:"Show Colors",visible:c=>colors(c.message?.content).length>0,async onPress(c){const list=colors(c.message?.content);if(!list.length)return;
 const choice=await phoenix.ui.choose({title:"Select color",options:list.map(x=>x[0])});if(!alive||!list[choice])return;
 phoenix.ui.copy(list[choice][0]);phoenix.ui.notify({title:list[choice][0],body:"Color copied",accent:(0xff000000|list[choice][1])>>>0});}});
phoenix.onUnload(()=>{alive=false;});
})();
