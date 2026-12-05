// @description React to a selected message with one configured emoji
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/husk
(function(){
"use strict";
let alive=true,busy=false;const id=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const s=phoenix.settings.define({emojiName:{type:"text",title:"Emoji",default:"husk"},emojiID:{type:"text",title:"Custom emoji ID (empty for Unicode)",default:"1026532993923293184"}});
phoenix.ui.addMessageAction({label:"Husk",visible:c=>id(c.channelId)&&id(c.messageId),async onPress(c){
 if(busy||!alive)return;const name=String(s.emojiName??"").trim(),eid=String(s.emojiID??"").trim();
 if(!name||name.length>64||eid&&(!id(eid)||!/^\w+$/.test(name)))return phoenix.ui.toast("Invalid emoji settings.");
 busy=true;try{const r=await phoenix.discord.put("/channels/"+c.channelId+"/messages/"+c.messageId+"/reactions/"+encodeURIComponent(eid?name+":"+eid:name)+"/@me");if(alive&&!r.ok)phoenix.ui.toast("Reaction not accepted by Discord.");}catch(_){if(alive)phoenix.ui.toast("Unable to react.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{alive=false;});
})();
