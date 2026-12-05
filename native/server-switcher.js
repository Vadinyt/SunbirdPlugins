// @description Experimental native server quick switcher for Phoenix 358202: select a currently rendered server without synthetic navigation guesses.
// @version 0.1.1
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
const s=phoenix.settings.define({
 compact:{type:"switch",title:"Compact server row padding (experimental)",default:false,onChange:()=>ui.toast("Restart Discord to apply server row spacing.")},
});
if(typeof ui.find!=="function"||typeof ui.node!=="function"||typeof ui.dispatch!=="function"||typeof ui.onNode!=="function"){
 ui.toast("Native server navigation is unavailable on this build.");return;
}
// Ensure view observation is activated even if no other raw UI plugin is enabled.
removeWatcher=ui.onNode({prefix},()=>{});
const removers=[];
if(s.compact&&typeof ui.patchProps==="function")removers.push(ui.patchProps({prefix},{margin:[0,1,0,1]},{}));
function liveRows(){
 const rows=new Map();
 for(const node of ui.find({prefix}).slice(0,200)){
  const info=ui.node(node),aid=info?.accessibilityId;
  if(typeof aid!=="string"||!aid.startsWith(prefix)||!Array.isArray(info.on)||!info.on.includes("press"))continue;
  const id=aid.slice(prefix.length);
  if(valid(id)&&!rows.has(id))rows.set(id,node);
 }
 return rows;
}
async function open(){
 if(!active||busy)return;
 busy=true;
 try{
  const rows=liveRows();
  if(!rows.size)return ui.toast("No server rows with a native press action are available. Open the server list.");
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
removers.push(ui.addHeaderButton({icon:"res://ic_mana_panel_open",label:"Switch server",onPress:open}));
phoenix.onUnload(()=>{active=false;for(const remove of removers)if(typeof remove==="function")remove();if(typeof removeWatcher==="function")removeWatcher();});
})();
