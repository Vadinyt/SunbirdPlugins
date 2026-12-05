// @description Show recent typing status next to members and DM rows where supported
// @version 0.1.0
// @author SunbirdPlugins contributors; mantikafasi (original reference)
// @platform android
// @enabled false
// @permissions gateway
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/sunbird-tools/sunbird/tree/main/plugins/typing-indicator
(function(){
"use strict";
let alive=true,decoration=null;const ttl=10000,entries=new Map(),valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const s=phoenix.settings.define({show:{type:"switch",title:"Show typing text",default:true}});
if(typeof phoenix.ui.addMemberDecoration!=="function"||!phoenix.gateway.typingStart||typeof phoenix.sleep!=="function"){
 phoenix.ui.toast("Android member decorations are unavailable on this build.");return;
}
decoration=phoenix.ui.addMemberDecoration({render(c){const expiry=entries.get(c.userId);return s.show&&expiry>Date.now()?{text:"…",color:0xffa6a6b0}:null;}});
function refresh(id){if(alive)decoration.update?.(id);}
function remove(id){if(entries.delete(id))refresh(id);}
phoenix.on(phoenix.gateway.typingStart,p=>{
 if(!alive||!valid(p?.user_id))return;
 const id=p.user_id,old=entries.get(id),expiry=Date.now()+ttl;entries.set(id,expiry);
 if(!old)refresh(id);
 if(entries.size>150){const first=entries.keys().next().value;remove(first);}
 if(old)return;
 (async()=>{try{while(alive&&entries.has(id)){const left=entries.get(id)-Date.now();if(left<=0){remove(id);break;}await phoenix.sleep(left);}}catch(_){remove(id);}})();
});
if(phoenix.gateway.messageCreate)phoenix.on(phoenix.gateway.messageCreate,p=>{if(valid(p?.author?.id))remove(p.author.id);});
phoenix.onUnload(()=>{alive=false;entries.clear();decoration?.();});
})();
