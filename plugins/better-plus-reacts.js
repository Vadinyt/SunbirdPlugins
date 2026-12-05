// @description React to a recent message using +emoji shorthand
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions messages discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/betterPlusReacts
(function(){
"use strict";
let alive=true,busy=false;
const pattern=/^(\+{1,20})\s*(<a?:(\w+):(\d{15,20})>|(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]|\p{Extended_Pictographic}|\p{Regional_Indicator})*)\s*$/u;
const id=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
phoenix.messages.onSend((text,ctx)=>{
 if(typeof text!=="string"||!id(ctx.channelId))return;const m=text.trim().match(pattern);if(!m)return;
 if(busy){phoenix.ui.toast("A reaction request is already in progress.");return false;}
 busy=true;const channel=ctx.channelId,depth=m[1].length,emoji=encodeURIComponent(m[4]?m[3]+":"+m[4]:m[2]);
 (async()=>{try{const r=await phoenix.discord.get("/channels/"+channel+"/messages?limit="+depth);if(!alive)return;
 if(!r.ok)throw Error("Message lookup failed");const list=r.json(),target=Array.isArray(list)?list[depth-1]:null;if(!id(target?.id))throw Error("No matching message");
 const p=await phoenix.discord.put("/channels/"+channel+"/messages/"+target.id+"/reactions/"+emoji+"/@me");if(alive&&!p.ok)phoenix.ui.toast("Discord did not accept the reaction.");
 }catch(_){if(alive)phoenix.ui.toast("Unable to react to that message.");}finally{busy=false;}})();return false;
});
phoenix.onUnload(()=>{alive=false;});
})();
