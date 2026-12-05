// @description Native live message character counter; only the character count is retained
// @version 0.1.0
// @author thororen (original), SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions hooks
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/character-counter
(function(){
"use strict";
const ui=phoenix.ui;
const s=phoenix.settings.define({
 limit:{type:"select",title:"Message limit",options:[{value:"2000",label:"2,000 characters"},{value:"4000",label:"4,000 characters"}],default:"2000"},
 interval:{type:"select",title:"Refresh interval",options:[{value:"100",label:"100 ms"},{value:"180",label:"180 ms"},{value:"300",label:"300 ms"}],default:"180"},
 contrast:{type:"select",title:"Appearance",options:[{value:"dark",label:"Dark Discord"},{value:"light",label:"Light Discord"}],default:"dark"}
});
let alive=true,pending=false,latest=null,shown=null,removeMount=null,removers=[];
const limit=()=>s.limit==="4000"?4000:2000;
function clear(){
 if(removeMount){try{removeMount();}catch(_){}removeMount=null;}
 shown=null;
}
function attach(node,count){
 const info=ui.node(node);
 if(!info||info.accessibilityId!=="composer"||info.parent==null||info.sheet!=null)return;
 const key=node+":"+count+":"+limit()+":"+s.contrast;
 if(shown===key)return;
 clear();
 const color=count>limit()?0xfff23f42:count>=limit()*.9?0xffd9a441:s.contrast==="light"?0xff555963:0xffaeb2bc;
 removeMount=ui.mount(info.parent,{kind:"text",props:{text:count+" / "+limit(),color,fontSize:10,maxLines:1,margin:[4,0,4,0]}},{before:"end"});
 shown=key;
}
function schedule(){
 if(pending||!alive)return;
 pending=true;
 (async()=>{
  try{
   await phoenix.sleep(Math.max(100,Math.min(300,Number(s.interval)||180)));
   if(alive&&latest)attach(latest.node,latest.count);
  }catch(_){if(alive)phoenix.log.warn("Character Counter: could not mount native counter");}
  finally{pending=false;}
 })();
}
if(typeof ui.onEvent!=="function"||typeof ui.mount!=="function"||typeof ui.node!=="function"||typeof phoenix.sleep!=="function"){
 ui.toast("Character Counter: native view API unavailable.");return;
}
removers.push(ui.onEvent("changeText",ev=>{
 if(!alive||ev.accessibilityId!=="composer"||typeof ev.payload?.text!=="string")return;
 // Never persist, transmit, log or retain draft contents.
 latest={node:ev.node,count:ev.payload.text.length};
 schedule();
},{intercept:false}));
removers.push(ui.onNode("composer",node=>{
 if(latest&&latest.node!==node.id){latest=null;clear();}
}));
phoenix.onUnload(()=>{alive=false;latest=null;clear();for(const r of removers.splice(0))try{r();}catch(_){}});
})();
