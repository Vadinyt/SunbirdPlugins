// @description Copy or explicitly repeat a selected plain-text message
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/repeatMessages
(function(){
"use strict";
let alive=true,busy=false;const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
phoenix.ui.addMessageAction({label:"Repeat Message",visible:c=>Boolean(c.message?.content?.trim()),async onPress(c){
 if(!alive||busy)return;const content=c.message?.content;if(typeof content!=="string"||!content.trim())return;
 busy=true;try{const i=await phoenix.ui.showSheet({title:"Repeat this message?",text:content,options:["Copy text","Send once","Cancel"]});if(!alive)return;if(i===0){phoenix.ui.copy(content);return;}if(i!==1||!valid(c.channelId)||content.length>2000)return;
 const r=await phoenix.discord.post("/channels/"+c.channelId+"/messages",{content,allowed_mentions:{parse:[]}});if(alive&&!r.ok)phoenix.ui.toast("Message not sent.");
 }catch(_){if(alive)phoenix.ui.toast("Could not repeat message.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{alive=false;});
})();
