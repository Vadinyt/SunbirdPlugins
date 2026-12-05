// @description Temporarily hide media in a selected message locally
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions gateway
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/hideMedia
(function(){
"use strict";
const saved=new Map();let alive=true;const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const key=c=>c.channelId+":"+c.messageId,has=c=>Array.isArray(c.message?.attachments)&&c.message.attachments.length||Array.isArray(c.message?.embeds)&&c.message.embeds.length;
phoenix.ui.addMessageAction({label:"Hide Media Locally",visible:c=>valid(c.channelId)&&valid(c.messageId)&&Boolean(has(c))&&!saved.has(key(c)),onPress(c){
 if(!alive||!phoenix.gateway.messageUpdate||!c.message||saved.size>=50)return phoenix.ui.toast("Local hide unavailable or session limit reached.");
 saved.set(key(c),{channel_id:c.channelId,id:c.messageId,attachments:c.message.attachments??[],embeds:c.message.embeds??[]});
 phoenix.enqueue(phoenix.gateway.messageUpdate,{id:c.messageId,channel_id:c.channelId,attachments:[],embeds:[]});phoenix.ui.toast("Media hidden in this session.");}});
phoenix.ui.addMessageAction({label:"Restore Hidden Media",visible:c=>saved.has(key(c)),onPress(c){const original=saved.get(key(c));if(!alive||!original||!phoenix.gateway.messageUpdate)return;phoenix.enqueue(phoenix.gateway.messageUpdate,original);saved.delete(key(c));}});
phoenix.onUnload(()=>{alive=false;saved.clear();});
})();
