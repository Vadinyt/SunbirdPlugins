// @description Hide selected sticker IDs in this client
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/stickerBlocker
(function(){
"use strict";
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const saved=phoenix.storage.get("blocked"),blocked=new Set(Array.isArray(saved)?saved.filter(valid).slice(0,500):[]);
function strip(m){if(!m||!Array.isArray(m.sticker_items))return false;const a=m.sticker_items.filter(x=>!blocked.has(x.id));if(a.length===m.sticker_items.length)return false;m.sticker_items=a;if(Array.isArray(m.stickers))m.stickers=m.stickers.filter(x=>!blocked.has(x.id));return true;}
for(const sig of [phoenix.gateway.messageCreate,phoenix.gateway.messageUpdate])if(sig)phoenix.hook(sig,{before:m=>{strip(m);}});
phoenix.discord.onResponse({method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"},r=>{if(!blocked.size||r.status!==200||!/\/messages(\?|$)/.test(r.path))return;const a=r.json();if(!Array.isArray(a))return;let changed=false;for(const m of a)changed=strip(m)||changed;if(changed)return{body:a};});
phoenix.ui.addMessageAction({label:"Block Stickers Locally",visible:c=>(c.message?.sticker_items??[]).some(x=>valid(x.id)),onPress(c){for(const x of c.message?.sticker_items??[])if(valid(x.id)&&blocked.size<500)blocked.add(x.id);phoenix.storage.set("blocked",[...blocked]);phoenix.ui.toast("Saved local sticker filter. Reload the channel to apply.");}});
phoenix.commands.register({name:"unblock-stickers",description:"Clear local sticker filter",execute(_,c){blocked.clear();phoenix.storage.set("blocked",[]);c.reply("Sticker filter cleared. Reload the channel.");}});
})();
