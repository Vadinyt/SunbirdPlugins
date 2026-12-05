// @description Redacted native view-tree and capability report for Phoenix Android; one bounded, local capture session
// @version 0.2.2
// @author SunbirdPlugins contributors
// @platform android
// @permissions hooks
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
(function(){
"use strict";
const ui=phoenix.ui;
const staticIds=new Set(["composer","send","Record Voice Message","Avatar","suggestions","profile-tab-pages","search.entry","message.actions.root","message.actions.copy_id","message.actions.copy_link","message.actions.copy_text","message.actions.delete","message.actions.edit","message.actions.mark_unread","message.actions.mention","message.actions.reply","message.actions.report","composer.expressions","composer.gift","settings.row.logout"]);
const roots=new Set(["message","composer","channel","guild","server","profile","settings","search","expression","navigation","nav","dm","phoenix","drawer","tab","picker","member","chat","input","send","suggestions","avatar","list","rail","account","folder","voice","media","emoji","sheet","header","footer"]);
const words=new Set([...roots,"actions","root","copy","id","link","text","delete","edit","mark","unread","mention","reply","report","expressions","gift","row","rows","logout","input","content","timestamp","author","button","buttons","icon","icons","custom","sticker","panel","view","container","section","selected","item","items","title","name","label","screen","page","pages","scroll","bar","list","rail","folder","grid","cell","cells","entry","settings","navigation","navigator","tab","tabs","dm","guild","server","channel","avatar","voice","mute","deafen","call","audio","video","image","separator","divider","indicator","badge","body","close","dismiss","open","search","switcher","back","press","long","select","send","home","members","account","picker","typing","new","category","suggested","suggestions","bottom","top","left","right","status","banner","profile","accessory","reaction","reactions","emoji","attachment","attachments","file","files","preview","add","remove","more","menu","header","footer","message","messages","native","control","controls","chat","expression","composer","phoenix","in","app","notification","notifications"]);
function redact(id){
 if(typeof id!=="string"||id.length>160)return "(unnamed/other)";
 if(staticIds.has(id))return id;
 const first=id.split(/[:._-]/)[0].toLowerCase();if(!roots.has(first))return "(unnamed/other)";
 const colon=id.indexOf(":");const head=colon>=0?id.slice(0,colon):id;
 const parts=head.split(/([._-])/).map(p=>/^[._-]$/.test(p)?p:words.has(p.toLowerCase())?p.toLowerCase():"<redacted>");
 return parts.join("")+(colon>=0?":<redacted>":"");
}
const anchors=["composer","send","composer.expressions","composer.gift","message.actions.root","search.entry","suggestions","profile-tab-pages"];
const methods=["root","node","find","findDown","mount","update","onNode","onEvent","patchProps","hide","addHeaderButton","addComposerButton","addMessageAction","addMessageAccessory","addProfileTab","addMemberDecoration","addMessageHeaderDecoration","addChannelDecoration","addServerListButton","importFont","setDefaultFont","restart","openUrl"];
function capabilities(){return Object.fromEntries(methods.map(name=>[name,typeof ui[name]==="function"]));}
let watcherRegistered=false,createdSinceLoad=0,removeWatcher=null;
function safeFind(match){try{const a=ui.find(match);return Array.isArray(a)?a:[];}catch(_){return [];}}
if(typeof ui.onNode==="function"){
 try{
  // Registration activates the Rust mirror before the initial UI batch if loaded at startup.
  // Count notifications only; do not retain node IDs, props, or event payloads.
  removeWatcher=ui.onNode({prefix:""},()=>{createdSinceLoad=Math.min(1000000,createdSinceLoad+1);});
  watcherRegistered=true;
 }catch(_){}
}
function capture(){
 if(typeof ui.root!=="function"||typeof ui.node!=="function")return {error:"Native view-tree API unavailable"};
 let root=null;try{root=ui.root();}catch(_){}
 const named=typeof ui.find==="function"?safeFind({prefix:""}):[];
 const anchorsFound=anchors.map(id=>({id,matches:typeof ui.find==="function"?safeFind(id).length:null}));
 const rootLive=root!=null&&Boolean(ui.node(root));
 const seeds=new Set();
 if(rootLive)seeds.add(root);
 else{
  // Named nodes can be mirrored even if the original Root operation was missed.
  for(const id of named.slice(0,120)){
   let cursor=id;const chain=new Set();
   for(let i=0;i<28&&!chain.has(cursor);i++){
    chain.add(cursor);const n=ui.node(cursor);
    if(!n)break;
    if(n.parent==null||!ui.node(n.parent)){seeds.add(cursor);break;}
    cursor=n.parent;
   }
   if(!seeds.size)seeds.add(id);
  }
 }
 const mirror={rootAvailable:rootLive,namedCount:named.length,watcherRegistered,createdSinceLoad};
 if(!seeds.size)return {error:"No mirrored Phoenix nodes available",mirror,knownAnchors:anchorsFound};
 const queue=[...seeds].map(id=>[id,0,null]),seen=new Set(),counts=new Map(),edges=new Map();let at=0,limit=1200,visited=0;
 while(at<queue.length&&seen.size<limit){
  const [id,depth,parent]=queue[at++];if(seen.has(id)||depth>28)continue;seen.add(id);
  const n=ui.node(id);if(!n)continue;visited++;const aid=redact(n.accessibilityId);
  const kind=typeof n.kind==="string"&&/^[a-zA-Z_]{1,30}$/.test(n.kind)?n.kind:"unknown";
  const key=kind+" "+aid;counts.set(key,(counts.get(key)??0)+1);
  if(parent&&aid!=="(unnamed/other)"){const edge=parent+" -> "+key;edges.set(edge,(edges.get(edge)??0)+1);}
  for(const child of (n.children??[]).slice(0,200))if(queue.length<2500)queue.push([child,depth+1,key]);
 }
 const top=m=>[...m.entries()].sort((a,b)=>a[0].localeCompare(b[0])).slice(0,180).map(([pattern,count])=>({pattern,count}));
 return {schema:3,platform:phoenix.platform,source:rootLive?"root":"named-node-fallback",mirror,nodesVisited:visited,truncated:at<queue.length,patterns:top(counts),parentPatterns:top(edges),knownAnchors:anchorsFound};
}
let alive=true,collecting=false,epoch=0,snapshots=[],fingerprints=new Set(),attempts=0,errors=0,lastFailure=null;
function stop(){collecting=false;epoch++;}
function addSnapshot(){
 attempts++;const snap=capture();if(snap.error){errors++;lastFailure=snap;return;}
 const key=JSON.stringify([snap.patterns,snap.parentPatterns,snap.knownAnchors]);
 if(!fingerprints.has(key)&&snapshots.length<12){fingerprints.add(key);snapshots.push(snap);}
}
async function start(){
 if(!alive||collecting)return ui.toast("A diagnostic capture is already running.");
 if(typeof phoenix.sleep!=="function"||typeof ui.root!=="function")return ui.toast("Capture unavailable on this build.");
 snapshots=[];fingerprints.clear();attempts=0;errors=0;lastFailure=null;collecting=true;const run=++epoch;
 ui.toast("Capture started. Visit the server list, channel list, chat composer, message menu, profile and emoji picker.");
 try{for(let i=0;i<30&&alive&&collecting&&run===epoch;i++){
   try{addSnapshot();}catch(_){errors++;}
   if(i<29&&snapshots.length<12)await phoenix.sleep(1500);else break;
 }}finally{if(alive&&epoch===run){collecting=false;ui.toast("Capture complete: "+snapshots.length+" unique view structures. Open Native Diagnostics settings and copy report.");}}
}
function show(){
 try{ui.copy(JSON.stringify({...capture(),capabilities:capabilities()}));ui.toast("Current structural report copied. Review before sharing.");}
 catch(_){ui.toast("Could not copy current view tree.");}
}
function report(){
 stop();
 try{
  const data={schema:3,platform:phoenix.platform,capabilities:capabilities(),attempts,errors,watcherRegistered,createdSinceLoad,lastFailure,snapshots:snapshots.slice()};
  if(!data.snapshots.length){try{data.current=capture();}catch(_){data.current={error:"Current view capture failed"};}}
  ui.copy(JSON.stringify(data));
  ui.toast("Report copied: "+data.snapshots.length+" unique structures. Paste it into ChatGPT after review.");
 }catch(_){ui.toast("Could not copy report. Check Sunbird console.");phoenix.log?.error?.("Native Diagnostics: clipboard export failed");}
}
ui.addHeaderButton({icon:"res://ic_mana_angle_brackets",label:"Native diagnostics",onPress:show});
phoenix.settings.define({
 capture:{type:"button",title:"Copy current view tree",onPress:show},
 start:{type:"button",title:"Start one multi-screen capture",description:"Visit the relevant screens over approximately 45 seconds. In-memory, local only.",onPress:start},
 report:{type:"button",title:"Stop capture and copy report",onPress:report},
 clear:{type:"button",title:"Discard collected report",onPress(){stop();snapshots=[];fingerprints.clear();attempts=0;errors=0;lastFailure=null;ui.toast("Diagnostic data discarded.");}}
});
phoenix.onUnload(()=>{alive=false;stop();snapshots=[];fingerprints.clear();if(typeof removeWatcher==="function")removeWatcher();});
})();
