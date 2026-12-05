// @description Temporarily hide selected messages in the local client
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/hideMessages
(function(){
"use strict";
let active=true;const hidden=new Set(),valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x),key=(c,m)=>c+":"+m;
function isHidden(m){return valid(m?.channel_id)&&valid(m?.id)&&hidden.has(key(m.channel_id,m.id));}
for(const sig of [phoenix.gateway.messageCreate,phoenix.gateway.messageUpdate])if(sig)phoenix.hook(sig,{before:m=>isHidden(m)?false:undefined});
phoenix.discord.onResponse({method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"},r=>{if(!hidden.size||r.status!==200||!/\/messages(\?|$)/.test(r.path))return;const a=r.json();if(!Array.isArray(a))return;const out=a.filter(m=>!isHidden(m));if(out.length!==a.length)return{body:out};});
phoenix.ui.addMessageAction({label:"Hide Message Locally",visible:c=>valid(c.channelId)&&valid(c.messageId),onPress(c){if(!active||!valid(c.channelId)||!valid(c.messageId))return;if(hidden.size>=200)return phoenix.ui.toast("Local hide list full.");hidden.add(key(c.channelId,c.messageId));phoenix.ui.toast("Message hidden on next channel reload. /unhide-local restores the list.");}});
phoenix.commands.register({name:"unhide-local",description:"Restore locally hidden messages on channel reload",execute(_,c){hidden.clear();c.reply("Local hide list cleared. Reopen the channel.");}});
phoenix.onUnload(()=>{active=false;hidden.clear();});
})();
