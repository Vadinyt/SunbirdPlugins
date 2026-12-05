// @description Display public Discord account badge indicators next to message authors
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/showBadgesInChat
(function(){
"use strict";
if(typeof phoenix.ui.addMessageHeaderDecoration!=="function"){phoenix.ui.toast("Header badges unavailable on this build.");return;}
const bits=[[0,"Staff",0xff5865f2],[1,"Partner",0xff5865f2],[2,"HypeSquad",0xfffbb848],[3,"Bug Hunter",0xff3ba55c],[6,"Bravery",0xff9c84ef],[7,"Brilliance",0xfff47b68],[8,"Balance",0xff45ddc0],[9,"Early Supporter",0xffeb459e],[14,"Golden Bug Hunter",0xfffaa61a],[17,"Early Verified Bot Developer",0xff3e70dd],[18,"Moderator Programs Alumni",0xff57f287],[22,"Active Developer",0xff23a55a]];
const cache=new Map(),valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2 3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6l-9-4Zm-1 14-4-4 1.5-1.5L11 13l5-5 1.5 1.5L11 16Z"/></svg>';
const names=f=>bits.filter(([b])=>(f&(1<<b))!==0);
const d=phoenix.ui.addMessageHeaderDecoration({priority:5,render({userId}){const f=cache.get(userId)??0;const badges=names(f);return badges.length?{text:"",icons:badges.map(([,,color])=>({svg,color}))}:null;}});
function learn(u){if(!valid(u?.id)||!Number.isSafeInteger(u.public_flags)||u.public_flags<0||cache.get(u.id)===u.public_flags)return;
 cache.set(u.id,u.public_flags);if(cache.size>1000){const first=cache.keys().next().value;cache.delete(first);d.update?.(first);}d.update?.(u.id);
}
if(phoenix.gateway.messageCreate)phoenix.on(phoenix.gateway.messageCreate,m=>learn(m?.author));
phoenix.discord.onResponse({method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"},r=>{if(r.status!==200||!/\/messages(\?|$)/.test(r.path))return;const a=r.json();if(Array.isArray(a))for(const m of a.slice(0,100))learn(m.author);});
phoenix.ui.addMessageAction({label:"Public Account Badges",visible:c=>Number.isSafeInteger(c.message?.author?.public_flags)&&names(c.message.author.public_flags).length>0,async onPress(c){const list=names(c.message?.author?.public_flags??0);if(list.length)await phoenix.ui.showSheet({title:"Public account badges",text:list.map(([,label])=>label).join("\n"),options:["Close"]});}});
phoenix.onUnload(()=>{cache.clear();d();});
})();
