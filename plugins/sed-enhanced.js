// @description Preview literal text replacements in your most recent own message
// @version 0.1.0
// @author dawn, Willow, kat (original); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/sedEnhanced
(function(){
"use strict";
let active=true,busy=false;const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
phoenix.commands.register({name:"sed-preview",description:"Preview a literal replacement: /sed-preview old | new",async execute(a,c){
 if(!active||busy||!valid(c.channelId)||!valid(c.currentUserId))return;
 const i=a.indexOf(" | ");if(i<=0)return void c.reply("Usage: /sed-preview old | new");
 const find=a.slice(0,i),replace=a.slice(i+3);if(!find||find.length>500||replace.length>2000)return void c.reply("Invalid replacement length.");
 busy=true;
 try{const r=await phoenix.discord.get("/channels/"+c.channelId+"/messages?limit=25");if(!active||!r.ok)return;const a=r.json();const m=Array.isArray(a)?a.find(x=>x.author?.id===c.currentUserId&&!x.webhook_id):null;
 if(!m||typeof m.content!=="string")return void c.reply("No recent own message found.");
 const out=m.content.split(find).join(replace);if(!out.trim()||out.length>2000||out===m.content)return void c.reply("No valid non-empty replacement within 2000 characters.");
 const choice=await phoenix.ui.showSheet({title:"Replacement preview",text:out,options:["Copy replacement","Close"]});if(active&&choice===0)phoenix.ui.copy(out);
 }catch(_){if(active)c.reply("Message replacement unavailable.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{active=false;});
})();
