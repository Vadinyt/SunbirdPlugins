// @description Apply notification preferences to recently joined servers
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/plugins/newGuildSettings
(function(){
"use strict";
let active=true,busy=false;const seen=new Set(),valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const s=phoenix.settings.define({automatic:{type:"switch",title:"Apply to newly joined servers",default:false},muted:{type:"switch",title:"Mute server",default:false},messages:{type:"select",title:"Notifications",options:[{value:"3",label:"Server default"},{value:"0",label:"All messages"},{value:"1",label:"Only mentions"},{value:"2",label:"Nothing"}],default:"1"},everyone:{type:"switch",title:"Suppress everyone and here",default:true},roles:{type:"switch",title:"Suppress role mentions",default:true},events:{type:"switch",title:"Mute scheduled events",default:false}});
function payload(){const b={muted:s.muted===true,suppress_everyone:s.everyone===true,suppress_roles:s.roles===true,mute_scheduled_events:s.events===true};if(["0","1","2"].includes(s.messages))b.message_notifications=Number(s.messages);return b;}
async function apply(id){const r=await phoenix.discord.patch("/users/@me/guilds/"+id+"/settings",payload());return r.ok;}
if(phoenix.gateway.ready)phoenix.on(phoenix.gateway.ready,()=>seen.clear());
if(phoenix.gateway.guildCreate)phoenix.on(phoenix.gateway.guildCreate,g=>{const age=Date.now()-Date.parse(g?.joined_at??"");if(!active||busy||!s.automatic||!valid(g?.id)||g.lurker||!Number.isFinite(age)||age<0||age>120000||seen.has(g.id))return;seen.add(g.id);if(seen.size>200)seen.delete(seen.keys().next().value);busy=true;apply(g.id).then(ok=>{if(active)phoenix.ui.toast(ok?"New-server notification preferences applied.":"Notification preferences not applied.");}).catch(()=>{if(active)phoenix.ui.toast("Notification preference update unavailable.");}).finally(()=>{busy=false;});});
phoenix.commands.register({name:"apply-guild-notifications",description:"Apply your notification preferences to the current server",async execute(_,c){if(!active||busy||!valid(c.channelId))return;busy=true;
 try{const r=await phoenix.discord.get("/channels/"+c.channelId);if(!active||!r.ok)return;const id=r.json()?.guild_id;if(!valid(id))return void c.reply("Open a server channel.");
 const choice=await phoenix.ui.choose({title:"Apply notification preferences?",message:JSON.stringify(payload(),null,2),options:["Apply","Cancel"]});if(active&&choice===0)c.reply(await apply(id)?"Preferences applied.":"Discord refused the update.");
 }catch(_){if(active)c.reply("Notification preference update unavailable.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{active=false;seen.clear();});
})();
