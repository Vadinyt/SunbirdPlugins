// @description Inspect guild-wide staff role permissions of a selected message author
// @version 0.1.0
// @author bleelblep, Fiery, siguma; SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/bleelblep/bleel-bazinga-repo/tree/main/plugins/staff-tags
(function(){
"use strict";
let alive=true,busy=false;const id=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
async function get(path){const r=await phoenix.discord.get(path);if(!r.ok)throw Error("Unavailable");return r.json();}
function tag(bits){const any=(...n)=>n.some(x=>(bits&(1n<<BigInt(x)))!==0n);if(any(3))return "ADMIN";if(any(4,5,28,29))return "STAFF";if(any(1,2,13))return "MOD";if(any(22,23,24))return "VC Mod";if(any(40))return "Chat Mod";return "No staff permission bit found";}
phoenix.ui.addMessageAction({label:"Inspect Staff Tag",visible:c=>id(c.channelId)&&id(c.message?.author?.id),async onPress(c){
 if(!alive||busy)return;busy=true;
 try{if(c.message?.webhook_id){phoenix.ui.toast("WEBHOOK");return;}const uid=c.message.author.id,channel=await get("/channels/"+c.channelId);if(!alive)return;if(!id(channel?.guild_id))return phoenix.ui.toast("Not a server channel.");
 const gid=channel.guild_id,g=await get("/guilds/"+gid);if(!alive)return;if(g?.owner_id===uid)return phoenix.ui.toast("OWNER");
 const member=await get("/guilds/"+gid+"/members/"+uid);if(!alive)return;const roles=Array.isArray(g?.roles)?g.roles:await get("/guilds/"+gid+"/roles");if(!alive)return;if(!Array.isArray(member?.roles)||!Array.isArray(roles))throw Error("Missing roles");
 const ids=new Set([gid,...member.roles]);let bits=0n,found=0;for(const r of roles)if(ids.has(r.id)&&/^\d+$/.test(r.permissions??"")){bits|=BigInt(r.permissions);found++;}
 if(found!==ids.size)return phoenix.ui.toast("Role information incomplete.");phoenix.ui.toast(tag(bits)+" · guild roles only");
 }catch(_){if(alive)phoenix.ui.toast("Staff permissions unavailable.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{alive=false;});
})();
