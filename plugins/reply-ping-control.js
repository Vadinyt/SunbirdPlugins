// @description Customize local notifications for replies to your own messages
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/replyPingControl
(function(){
"use strict";
let active=true,me=null;
const s=phoenix.settings.define({always:{type:"switch",title:"Notify for replies to my messages",default:false},allow:{type:"text",title:"Always notify from user IDs",default:""},deny:{type:"text",title:"Never notify from user IDs",default:""}});
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const ids=x=>new Set(String(x??"").split(/[,\s]+/).filter(valid).slice(0,300));
function set(u){if(active&&valid(u?.id))me={id:u.id,username:u.username,global_name:u.global_name??null,avatar:u.avatar??null,discriminator:u.discriminator??"0"};}
if(typeof phoenix.discord.me==="function")phoenix.discord.me().then(u=>{if(!me)set(u);}).catch(()=>{});
if(phoenix.gateway.ready)phoenix.on(phoenix.gateway.ready,p=>{me=null;set(p?.user);});
if(phoenix.gateway.userUpdate)phoenix.on(phoenix.gateway.userUpdate,set);
if(phoenix.gateway.messageCreate)phoenix.hook(phoenix.gateway.messageCreate,{before(m){
 if(!active||!me||m?.referenced_message?.author?.id!==me.id||!valid(m?.author?.id)||m.author.id===me.id||!Array.isArray(m.mentions))return;
 if(ids(s.deny).has(m.author.id)){m.mentions=m.mentions.filter(u=>u.id!==me.id);return;}
 if((s.always||ids(s.allow).has(m.author.id))&&!m.mentions.some(u=>u.id===me.id))m.mentions=[...m.mentions,{...me}];
}});
phoenix.onUnload(()=>{active=false;me=null;});
})();
