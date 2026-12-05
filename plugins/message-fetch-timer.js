// @description Measure message history request latency
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/messageFetchTimer
(function(){
"use strict";
const s=phoenix.settings.define({showMs:{type:"switch",title:"Milliseconds",default:true},toast:{type:"switch",title:"Show toast after loading",default:false}});
const starts=new Map();let last=null;
const label=()=>last===null?"No message load measured":("Messages loaded in "+(s.showMs?last+" ms":(last/1000).toFixed(2)+" s"));
const filter={method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"};
const button=phoenix.ui.addComposerButton({icon:"res://ic_mana_clock",label:label(),onPress(){phoenix.ui.toast(label());}});
phoenix.discord.onRequest(filter,r=>{if(!/\/messages(\?|$)/.test(r.path))return;const now=Date.now();starts.set(r.path,now);if(starts.size>128)starts.delete(starts.keys().next().value);});
phoenix.discord.onResponse(filter,r=>{if(!starts.has(r.path))return;const t=starts.get(r.path);starts.delete(r.path);if(r.status!==200)return;last=Math.max(0,Date.now()-t);button.update({label:label()});if(s.toast)phoenix.ui.toast(label());});
phoenix.onUnload(()=>{starts.clear();});
})();
