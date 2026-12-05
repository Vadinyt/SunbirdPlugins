// @description Show explicitly published Discord profile pronouns on demand
// @version 0.1.0
// @author bleelblep; SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/bleelblep/bleel-bazinga-repo/tree/main/plugins/pronouns
(function(){
"use strict";
let alive=true;
phoenix.ui.addProfileTab({title:"Pronouns",async render(c){if(!/^\d{15,20}$/.test(c.userId??""))return [];
 try{const r=await phoenix.discord.get("/users/"+c.userId+"/profile");if(!alive)return [];const p=r.ok?r.json()?.user_profile?.pronouns:null;
 return [{type:"text",title:"Discord profile",text:typeof p==="string"&&p.trim()?p.trim().slice(0,100):"No pronouns published."}];}
 catch(_){return alive?[{type:"text",text:"Profile unavailable."}]:[];}}});
phoenix.onUnload(()=>{alive=false;});
})();
