// @description Copy one selected message as text or JSON
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/exportMessages
(function(){
"use strict";
let alive=true;
phoenix.ui.addMessageAction({label:"Export Message",visible:c=>Boolean(c.message),async onPress(c){
 const m=c.message;if(!m)return;
 const i=await phoenix.ui.choose({title:"Export format",options:["Text","JSON"]});if(!alive||i<0||i>1)return;
 const safe={id:m.id,channel_id:m.channel_id,author:{id:m.author?.id,username:m.author?.username,global_name:m.author?.global_name},timestamp:m.timestamp,edited_timestamp:m.edited_timestamp,content:m.content,attachments:(m.attachments??[]).map(a=>({filename:a.filename,size:a.size})),embeds:(m.embeds??[]).map(a=>({title:a.title}))};
 const text=i===1?JSON.stringify(safe,null,2):"["+String(m.timestamp??"")+"] "+String(m.author?.global_name??m.author?.username??"Unknown")+":\n"+String(m.content??"")+(safe.attachments.length?"\nAttachments: "+safe.attachments.map(a=>a.filename).join(", "):"");
 const action=await phoenix.ui.showSheet({title:"Selected message",text,monospace:i===1,highlight:i===1,options:["Copy","Close"]});if(alive&&action===0)phoenix.ui.copy(text);
}});
phoenix.onUnload(()=>{alive=false;});
})();
