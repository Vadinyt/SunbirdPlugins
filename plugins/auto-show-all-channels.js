// @description Apply Discord's Show All Channels preference in a community server
// @version 0.1.0
// @author MarkLong0467 (original); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/MarkLong0467/EskimoPlugins/tree/main/plugins/auto-show-all-channels
(function(){
"use strict";
let active=true,busy=false,account=null;const flags=new Map(),fresh=new Set(),BIT=16384;
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const s=phoenix.settings.define({automatic:{type:"switch",title:"Apply when joining a community server",default:false,description:"Only changes your own onboarding display preference; does not change channel permissions."}});
function remember(x){if(valid(x?.guild_id)&&Number.isSafeInteger(x.flags)&&x.flags>=0&&x.flags<=0xffffffff){flags.set(x.guild_id,x.flags);if(flags.size>1000)flags.delete(flags.keys().next().value);}}
if(phoenix.gateway.ready)phoenix.on(phoenix.gateway.ready,p=>{flags.clear();fresh.clear();account=valid(p?.user?.id)?p.user.id:null;for(const x of p?.user_guild_settings?.entries??[])remember(x);});
if(phoenix.gateway.userGuildSettingsUpdate)phoenix.on(phoenix.gateway.userGuildSettingsUpdate,remember);
if(phoenix.gateway.userGuildSettingsGuildUpdate)phoenix.on(phoenix.gateway.userGuildSettingsGuildUpdate,remember);
async function update(gid,uid){
 if(!active||!valid(gid)||!valid(uid)||uid!==account||!flags.has(gid))return "Current server preference unavailable; no change made. Reconnect Discord.";
 const old=flags.get(gid);if((old&BIT)===0)return "Show All Channels is already enabled.";
 const response=await phoenix.discord.patch("/users/@me/guilds/"+gid+"/settings",{flags:old-(old&BIT)});
 if(!active||account!==uid)return "Account changed.";
 if(!response.ok)return "Discord refused the preference change.";
 const returned=response.json();if(returned?.guild_id===gid&&Number.isSafeInteger(returned.flags))remember(returned);
 return returned?.guild_id===gid&&Number.isSafeInteger(returned.flags)&&(returned.flags&BIT)===0?"Show All Channels enabled.":"Preference submitted; check the server menu after reconnecting.";
}
if(phoenix.gateway.guildCreate)phoenix.on(phoenix.gateway.guildCreate,g=>{
 const joined=Date.parse(g?.joined_at??""),age=Date.now()-joined;
 if(!active||!s.automatic||busy||!account||!valid(g?.id)||!g.features?.includes("COMMUNITY")||g.lurker||!Number.isFinite(age)||age<0||age>120000||fresh.has(g.id)||!flags.has(g.id))return;
 const uid=account;fresh.add(g.id);if(fresh.size>200)fresh.delete(fresh.keys().next().value);
 busy=true;update(g.id,uid).then(msg=>{if(active&&account===uid)phoenix.ui.toast(msg);}).catch(()=>{if(active)phoenix.ui.toast("Preference update unavailable.");}).finally(()=>{busy=false;});
});
phoenix.commands.register({name:"show-all-channels",description:"Enable your community server's Show All Channels preference",async execute(_,c){
 if(busy||!active||!valid(c.channelId)||!valid(c.currentUserId))return;busy=true;
 try{const r=await phoenix.discord.get("/channels/"+c.channelId);if(!active||!r.ok)return;const gid=r.json()?.guild_id;if(!valid(gid))return void c.reply("Open a community server channel.");
 const g=await phoenix.discord.get("/guilds/"+gid);if(!active||!g.ok||!g.json()?.features?.includes("COMMUNITY"))return void c.reply("This is not a verified community server.");
 if(c.currentUserId!==account||!flags.has(gid))return void c.reply("Server preference unavailable. Reconnect first; nothing was changed.");
 if((flags.get(gid)&BIT)===0)return void c.reply("Show All Channels already enabled.");
 const choice=await phoenix.ui.choose({title:"Show all channels?",message:"Change your display preference for this server only. Channel access and age restrictions are unchanged.",options:["Enable","Cancel"]});
 if(active&&choice===0)c.reply(await update(gid,c.currentUserId));
 }catch(_){if(active)c.reply("Preference update unavailable; check Discord's server menu.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{active=false;flags.clear();fresh.clear();});
})();
