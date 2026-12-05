// @description Copy downloadable attachment links from a selected message
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/downloadAllAttachments
(function(){
"use strict";
let alive=true;
const files=m=>(m?.attachments??[]).filter(a=>typeof a.url==="string"&&/^https:\/\/(?:cdn\.discordapp\.com|media\.discordapp\.net)\//.test(a.url)).slice(0,30);
phoenix.ui.addMessageAction({label:"Copy Attachment Links",visible:c=>files(c.message).length>0,async onPress(c){const a=files(c.message);if(!a.length)return;
 const text=a.map(f=>f.filename+"\n"+f.url).join("\n\n");const i=await phoenix.ui.showSheet({title:"Attachments",text,options:["Copy all links","Close"]});if(alive&&i===0)phoenix.ui.copy(a.map(f=>f.url).join("\n"));}});
phoenix.onUnload(()=>{alive=false;});
})();
