// @description Display only public connections returned by Discord in a profile tab
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/plugins/showConnections
(function(){
"use strict";
let alive=true;
phoenix.ui.addProfileTab({title:"Connections",async render(c){if(!/^\d{15,20}$/.test(c.userId??""))return [];
 try{const r=await phoenix.discord.get("/users/"+c.userId+"/profile?with_mutual_guilds=false");if(!alive)return [];if(!r.ok)return [{type:"text",text:"Connections unavailable."}];
 const a=r.json()?.connected_accounts;if(!Array.isArray(a)||!a.length)return [{type:"text",text:"No public connections returned."}];
 return a.filter(x=>typeof x.name==="string"&&typeof x.type==="string"&&x.visibility!==0).slice(0,30).map(x=>({type:"button",label:x.type+" · "+x.name.slice(0,100),onPress(){if(alive)phoenix.ui.copy(x.name);}}));
 }catch(_){return alive?[{type:"text",text:"Connections unavailable."}]:[];}}});
phoenix.onUnload(()=>{alive=false;});
})();
