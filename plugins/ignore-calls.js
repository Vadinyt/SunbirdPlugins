// @description Mute ringing locally in a selected DM or group conversation
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/ignoreCalls
(function(){
"use strict";
let active=true,me=null;const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const key=id=>"channels-"+id;
function list(){const x=me&&phoenix.storage.get(key(me));return new Set(Array.isArray(x)?x.filter(valid).slice(0,300):[]);}
if(phoenix.gateway.ready)phoenix.on(phoenix.gateway.ready,p=>{me=valid(p?.user?.id)?p.user.id:null;});
if(typeof phoenix.discord.me==="function")phoenix.discord.me().then(u=>{if(active&&!me&&valid(u?.id))me=u.id;}).catch(()=>{});
function quiet(call){if(!active||!me||!valid(call?.channel_id)||!Array.isArray(call.ringing)||!call.ringing.includes(me)||!list().has(call.channel_id))return;call.ringing=call.ringing.filter(id=>id!==me);}
for(const sig of [phoenix.gateway.callCreate,phoenix.gateway.callUpdate])if(sig)phoenix.hook(sig,{before:quiet});
phoenix.commands.register({name:"ignore-calls",description:"Toggle local ringing for the current DM/group",async execute(_,c){
 if(!active||!valid(c.channelId)||!valid(c.currentUserId))return;
 try{const r=await phoenix.discord.get("/channels/"+c.channelId);if(!active||!r.ok||![1,3].includes(r.json()?.type))return void c.reply("Open a DM or group DM.");
 if(me&&me!==c.currentUserId)return void c.reply("Account mismatch; reconnect first.");me=c.currentUserId;
 const a=list();if(a.has(c.channelId))a.delete(c.channelId);else if(a.size<300)a.add(c.channelId);else return void c.reply("Local call mute list full.");
 phoenix.storage.set(key(me),[...a]);c.reply(a.has(c.channelId)?"Ringing muted here on this client.":"Ringing restored here.");
 }catch(_){if(active)c.reply("Call mute unavailable.");}
}});
phoenix.onUnload(()=>{active=false;me=null;});
})();
