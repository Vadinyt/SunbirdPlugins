// @description Copy a profile bio as a quote for a manual reply
// @version 0.1.0
// @author k1ng_op; SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/k1ng0p/Valenced-Plugins-by-k1ng0p/tree/main/plugins/Profile-replies
(function(){
"use strict";
let alive=true;
phoenix.ui.addProfileTab({title:"Quote bio",async render(c){if(!/^\d{15,20}$/.test(c.userId??""))return [];
 try{const r=await phoenix.discord.get("/users/"+c.userId+"/profile");if(!alive)return [];const bio=r.ok?r.json()?.user_profile?.bio:null;if(typeof bio!=="string"||!bio.trim())return [{type:"text",text:"No public bio."}];
 return [{type:"text",text:bio},{type:"button",label:"Copy quoted bio",onPress(){if(alive)phoenix.ui.copy(bio.split("\n").map(line=>"> "+line).join("\n"));}}];}
 catch(_){return alive?[{type:"text",text:"Profile unavailable."}]:[];}}});
phoenix.onUnload(()=>{alive=false;});
})();
