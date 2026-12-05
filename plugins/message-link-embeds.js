// @description Preview explicitly selected message links in the current channel
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/plugins/messageLinkEmbeds
(function(){
"use strict";
let active=true,busy=false;
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const re=/https?:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/channels\/(?:\d{15,20}|@me)\/(\d{15,20})\/(\d{15,20})(?!\d)/g;
function links(c){if(!valid(c.channelId)||typeof c.message?.content!=="string")return [];const found=new Set();for(const m of c.message.content.matchAll(re))if(m[1]===c.channelId){found.add(m[2]);if(found.size>=10)break;}return [...found];}
phoenix.ui.addMessageAction({label:"Preview Linked Message",visible:c=>links(c).length>0,async onPress(c){
 if(!active||busy)return;const a=links(c);if(!a.length)return;busy=true;
 try{const i=a.length===1?0:await phoenix.ui.choose({title:"Choose linked message",options:a.map((_,j)=>"Link "+(j+1))});if(!active||!valid(a[i]))return;
 const r=await phoenix.discord.get("/channels/"+c.channelId+"/messages/"+a[i]);if(!active)return;if(!r.ok)return phoenix.ui.toast("Message unavailable or access denied.");
 const m=r.json();if(m?.id!==a[i]||m.channel_id!==c.channelId)throw Error("Mismatched response");
 const text=typeof m.content==="string"?m.content.replace(/\|\|[\s\S]*?\|\|/g,"[spoiler hidden]"):"";
 await phoenix.ui.showSheet({title:String(m.author?.global_name??m.author?.username??"Linked message").slice(0,100),text:(text||"[No text]")+(m.attachments?.length?"\nAttachments: "+m.attachments.length:""),options:["Close"]});
 }catch(_){if(active)phoenix.ui.toast("Could not preview linked message.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{active=false;});
})();
