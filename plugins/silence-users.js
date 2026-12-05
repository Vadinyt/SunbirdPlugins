// @description Suppress local guild mention notifications from chosen authors
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions gateway
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/silenceUsers
(function(){
"use strict";
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x),raw=phoenix.storage.get("silenced"),chosen=new Set(Array.isArray(raw)?raw.filter(valid).slice(0,500):[]);
const s=phoenix.settings.define({users:{type:"text",title:"Additional silenced user IDs",default:""}});
let rawIds=null,extra=new Set();function muted(x){if(rawIds!==s.users){rawIds=s.users;extra=new Set(String(rawIds??"").split(/[,\s]+/).filter(valid).slice(0,500));}return chosen.has(x)||extra.has(x);}
function quiet(m){if(!m?.guild_id||!muted(m.author?.id))return;m.mention_everyone=false;m.mention_roles=[];m.mentions=[];}
for(const sig of [phoenix.gateway.messageCreate,phoenix.gateway.messageUpdate])if(sig)phoenix.hook(sig,{before:quiet});
phoenix.ui.addMessageAction({label:"Toggle Local Ping Mute",visible:c=>valid(c.message?.author?.id)&&c.message.author.id!==c.currentUserId,onPress(c){const id=c.message.author.id;if(chosen.has(id))chosen.delete(id);else if(chosen.size<500)chosen.add(id);phoenix.storage.set("silenced",[...chosen]);phoenix.ui.toast(muted(id)?"Local guild pings muted":"Local guild pings restored");}});
})();
