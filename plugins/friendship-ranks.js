// @description Show the signed-in user's existing friendship duration in a profile tab
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/friendshipRanks
(function(){
"use strict";
let alive=true;const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const ranks=[[0,"Sprout"],[30,"Blooming"],[90,"Burning"],[183,"Fighter"],[365,"Star"],[730,"Royal"],[1827,"Besties"]];
phoenix.ui.addProfileTab({title:"Friendship Rank",async render(c){if(!valid(c.userId)||c.userId===c.currentUserId)return [{type:"text",text:"Your own profile."}];
 try{const r=await phoenix.discord.get("/users/@me/relationships");if(!alive)return [];if(!r.ok)return [{type:"text",text:"Friendship date unavailable."}];
 const a=r.json();const rel=Array.isArray(a)?a.find(x=>x.id===c.userId&&x.type===1):null;const date=Date.parse(rel?.since??"");if(!Number.isFinite(date)||date>Date.now())return [{type:"text",text:"No friendship date returned."}];
 const days=Math.floor((Date.now()-date)/86400000),rank=ranks.filter(([d])=>days>=d).at(-1)[1];
 return [{type:"text",title:rank,text:"Friends since "+new Date(date).toISOString().slice(0,10)+" ("+days+" days)."}];}catch(_){return alive?[{type:"text",text:"Friendship date unavailable."}]:[];}}});
phoenix.onUnload(()=>{alive=false;});
})();
