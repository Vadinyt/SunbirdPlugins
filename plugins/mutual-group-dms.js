// @description Show group DMs you share with the selected profile
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/plugins/mutualGroupDMs
(function(){
"use strict";
let active=true;
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
phoenix.ui.addProfileTab({title:"Mutual Groups",async render(c){
 if(!valid(c.userId)||!valid(c.currentUserId)||c.userId===c.currentUserId)return [{type:"text",text:"Open another user's profile."}];
 try{const r=await phoenix.discord.get("/users/@me/channels");if(!active)return [];if(!r.ok)return [{type:"text",text:"Mutual groups unavailable."}];
 const groups=r.json();if(!Array.isArray(groups))throw Error("Invalid groups");
 const shared=groups.filter(g=>g?.type===3&&Array.isArray(g.recipients)&&g.recipients.some(u=>u?.id===c.userId));
 if(!shared.length)return [{type:"text",text:"No mutual group DMs returned."}];
 return shared.slice(0,100).map(g=>({type:"text",title:String(g.name||"Unnamed group").slice(0,150),text:g.name?"Shared group DM":g.recipients.map(u=>u?.global_name||u?.username||"Member").join(", ").slice(0,400)}));
 }catch(_){return active?[{type:"text",text:"Could not load mutual groups."}]:[];}
}});
phoenix.onUnload(()=>{active=false;});
})();
