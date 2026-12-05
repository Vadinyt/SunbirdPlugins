// @description Mute chosen authors locally without altering server state
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/clientSideBlock
(function(){
"use strict";
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x),raw=phoenix.storage.get("blocked"),blocked=new Set(Array.isArray(raw)?raw.filter(valid).slice(0,500):[]);
const s=phoenix.settings.define({users:{type:"text",title:"Additional blocked user IDs",default:""},hideReplies:{type:"switch",title:"Hide replies to blocked users",default:false},hideTyping:{type:"switch",title:"Hide their typing events",default:true}});
let configured=new Set();let previous=null;function ids(){if(previous!==s.users){previous=s.users;configured=new Set(String(previous??"").split(/[,\s]+/).filter(valid).slice(0,500));}return configured;}
const has=x=>blocked.has(x)||ids().has(x);
const hidden=m=>Boolean(m&&(has(m.author?.id)||s.hideReplies&&has(m.referenced_message?.author?.id)));
for(const sig of [phoenix.gateway.messageCreate,phoenix.gateway.messageUpdate])if(sig)phoenix.hook(sig,{before:m=>hidden(m)?false:undefined});
if(phoenix.gateway.typingStart)phoenix.hook(phoenix.gateway.typingStart,{before:t=>s.hideTyping&&has(t?.user_id)?false:undefined});
phoenix.discord.onResponse({method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"},r=>{if(r.status!==200||!/\/messages(\?|$)/.test(r.path))return;const a=r.json();if(!Array.isArray(a))return;const out=a.filter(m=>!hidden(m));if(out.length!==a.length)return{body:out};});
phoenix.ui.addMessageAction({label:"Block Author Locally",visible:c=>valid(c.message?.author?.id)&&c.message.author.id!==c.currentUserId,onPress(c){const id=c.message.author.id;if(blocked.size>=500)return phoenix.ui.toast("Local block list full.");blocked.add(id);phoenix.storage.set("blocked",[...blocked]);phoenix.ui.toast("Local block saved. Reload the channel.");}});
phoenix.commands.register({name:"unblock-local",description:"Remove local block: user ID or all",execute(a,c){const id=a.trim();if(id==="all")blocked.clear();else if(valid(id))blocked.delete(id);else return void c.reply("Enter a user ID or all.");phoenix.storage.set("blocked",[...blocked]);c.reply("Local menu blocks updated; check manual IDs and reload.");}});
})();
