// @description Experimental native server quick switcher for Phoenix 358202: select a currently rendered server without synthetic navigation guesses.
// @version 0.1.3
// @author SunbirdPlugins contributors
// @platform android
// @permissions hooks discord-read
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
(function(){
"use strict";
const ui=phoenix.ui;
const prefix="navigation.server:";
const valid=x=>typeof x==="string"&&/^\d{15,20}$/.test(x);
let active=true,busy=false,removeWatcher=null;
const observed=new Map();
const counts={presses:0,matched:0,rejectedPayload:0,unmatched:0,verified:0};
function serverAid(n){const aid=n?.accessibilityId;return typeof aid==="string"&&aid.startsWith(prefix)&&valid(aid.slice(prefix.length))?aid:null;}
// Resolve the event target and its own named row, not a sibling or a shared list.
function associatedRow(target){
 let n=ui.node(target);
 if(!n)return null;
 for(let depth=0;depth<6&&n;depth++){
  const aid=serverAid(n);if(aid)return {row:n.id??target,aid};
  if(n.accessibilityId||n.parent==null||n.list!=null)break;
  n=ui.node(n.parent);
 }
 n=ui.node(target);if(!n||n.accessibilityId||n.list!=null)return null;
 const queue=[...(n.children??[])].map(id=>[id,1]),seen=new Set(),matches=[];
 for(let at=0;at<queue.length;at++){
  if(at>=48)return null;
  const [id,depth]=queue[at];if(seen.has(id))continue;seen.add(id);
  const c=ui.node(id);if(!c)continue;
  const aid=serverAid(c);if(aid){matches.push({row:id,aid});if(matches.length>1)return null;continue;}
  if(c.accessibilityId||c.list!=null||depth>=4)continue;
  for(const k of c.children??[])queue.push([k,depth+1]);
 }
 return matches.length===1?matches[0]:null;
}
function status(){const rows=liveRows();return JSON.stringify({format:"server-switcher-v2",rendered:ui.find({prefix}).length,eligible:rows.size,...counts});}
const s=phoenix.settings.define({
 report:{type:"button",title:"Copy server switcher status",onPress(){ui.copy(status());ui.toast("Server switcher status copied.");}},
 compact:{type:"switch",title:"Compact server row padding (experimental)",default:false,onChange:()=>ui.toast("Restart Discord to apply server row spacing.")},
});
if(typeof ui.find!=="function"||typeof ui.node!=="function"||typeof ui.dispatch!=="function"||typeof ui.onNode!=="function"){
 ui.toast("Native server navigation is unavailable on this build.");return;
}
// Ensure view observation is activated even if no other raw UI plugin is enabled.
removeWatcher=ui.onNode({prefix},node=>{for(const [target,entry] of observed)if(target===node.id||entry.row===node.id)observed.delete(target);});
const removers=[];
// Android's NodeInfo.on is derived from list_on, which is not the event array of
// an ordinary server button. Observe real, non-intercepted presses as evidence.
if(typeof ui.onEvent==="function"){
 removers.push(ui.onEvent("press",ev=>{
  if(!active||!Number.isInteger(ev.node))return;
  counts.presses++;
  const info=ui.node(ev.node);
  if(!info||ev.accessibilityId!=null&&info.accessibilityId!==ev.accessibilityId){counts.unmatched++;return;}
  const entry=associatedRow(ev.node);
  if(!entry){counts.unmatched++;return;}
  counts.matched++;
  const p=ev.payload;
  if(p!=null&&(typeof p!=="object"||Array.isArray(p)||Object.keys(p).length!==0)){counts.rejectedPayload++;return;}
  observed.delete(ev.node);observed.set(ev.node,entry);counts.verified++;
  if(observed.size>200)observed.delete(observed.keys().next().value);
 },{intercept:false}));
}
if(s.compact&&typeof ui.patchProps==="function")removers.push(ui.patchProps({prefix},{margin:[0,1,0,1]},{}));
function liveRows(){
 const rows=new Map();
 for(const node of ui.find({prefix}).slice(0,200)){
  const info=ui.node(node),aid=info?.accessibilityId;
  if(typeof aid!=="string"||!aid.startsWith(prefix))continue;
  const declared=Array.isArray(info.on)&&info.on.includes("press");
    const id=aid.slice(prefix.length);
  if(declared&&valid(id)&&!rows.has(id))rows.set(id,node);
 }
 for(const [target,entry] of observed){
  const current=associatedRow(target);
  if(!current||current.row!==entry.row||current.aid!==entry.aid)continue;
  const id=current.aid.slice(prefix.length);
  if(!rows.has(id))rows.set(id,target);
 }
 return rows;
}
async function open(){
 if(!active||busy)return;
 busy=true;
 try{
  const rows=liveRows();
  if(!rows.size)return ui.toast("No verified server presses yet. Tap server icons normally. Use /server-switch-status for local diagnostic counts.");
  const r=await phoenix.discord.get("/users/@me/guilds");
  if(!active)return;
  if(!r.ok)return ui.toast("Server names unavailable.");
  const guilds=r.json();
  if(!Array.isArray(guilds))return ui.toast("Server list unavailable.");
  const list=guilds.filter(g=>rows.has(g?.id)&&typeof g.name==="string").slice(0,100);
  if(!list.length)return ui.toast("No matching rendered servers.");
  const index=await ui.choose({title:"Switch server",options:list.map(g=>String(g.name).replace(/[\r\n]/g," ").slice(0,100))});
  if(!active||!Number.isInteger(index)||!list[index])return;
  // Resolve again after the user picks: recycled native rows may no longer correspond.
  const id=list[index].id,node=liveRows().get(id);
  if(node==null)return ui.toast("Server row changed; open the server list and retry.");
  if(!ui.dispatch(node,"press",{}))ui.toast("Native server navigation was not accepted.");
 }catch(_){if(active)ui.toast("Server switcher unavailable in this screen.");}finally{busy=false;}
}
if(typeof phoenix.commands?.register==="function"){
 removers.push(phoenix.commands.register({name:"server-switch-status",description:"Copy server switcher diagnostic counts",execute(){ui.copy(status());ui.toast("Server switcher status copied.");}}));
 removers.push(phoenix.commands.register({name:"server-switch",description:"Switch to a verified live server row",execute(){return open();}}));
}
if(typeof ui.addHeaderButton==="function"){
 try{removers.push(ui.addHeaderButton({icon:"res://ic_mana_puzzle_piece_plus",label:"Switch server",onPress:open}));}
 catch(_){phoenix.log?.warn?.("Server Switcher: header unavailable; use /server-switch.");}
}
phoenix.onUnload(()=>{active=false;observed.clear();for(const remove of removers)if(typeof remove==="function")remove();if(typeof removeWatcher==="function")removeWatcher();});
})();
