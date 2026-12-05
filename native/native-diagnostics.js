// @description Local, redacted Phoenix Android view-tree diagnostics for native plugin development
// @version 0.1.0
// @author SunbirdPlugins contributors
// @platform android
// @permissions hooks
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
(function(){
"use strict";
const semantic=/^(?:message|composer|channel|guild|server|profile|settings|search|expression|navigation|nav|dm|phoenix|drawer|tab|picker|member|chat|input|send|suggestions|Avatar|Record Voice Message)(?:[._:-]|$)/;
function redact(id){if(typeof id!=="string"||id.length>120||!semantic.test(id))return "(unnamed/other)";return id.replace(/:[^.:]+/g,":<redacted>").replace(/\d{5,}/g,"<id>").replace(/[^A-Za-z0-9_.:<>\- ]/g,"?");}
function capture(){
 const ui=phoenix.ui;
 if(typeof ui.root!=="function"||typeof ui.node!=="function")return {error:"Native view-tree API unavailable"};
 const root=ui.root();if(root==null)return {error:"No active Phoenix root"};
 const queue=[[root,0]],seen=new Set(),counts=new Map(),edges=new Map();let at=0,max=2000;
 while(at<queue.length&&seen.size<max){const [id,depth]=queue[at++];if(seen.has(id)||depth>35)continue;seen.add(id);
 const n=ui.node(id);if(!n)continue;const aid=redact(n.accessibilityId),kind=typeof n.kind==="string"&&/^[a-zA-Z_]{1,30}$/.test(n.kind)?n.kind:"unknown";
 const key=kind+" "+aid;counts.set(key,(counts.get(key)??0)+1);
 if(n.parent!=null){const p=ui.node(n.parent),edge=redact(p?.accessibilityId)+" -> "+aid;if(aid!=="(unnamed/other)")edges.set(edge,(edges.get(edge)??0)+1);}
 for(const child of (n.children??[]).slice(0,300))if(queue.length<4000)queue.push([child,depth+1]);
 }
 const top=m=>[...m.entries()].sort((a,b)=>a[0].localeCompare(b[0])).slice(0,250).map(([pattern,count])=>({pattern,count}));
 return {schema:1,platform:phoenix.platform,nodesVisited:seen.size,truncated:at<queue.length,patterns:top(counts),parentPatterns:top(edges),knownAnchors:["send","composer.expressions","message.actions.root","search.entry","suggestions","profile-tab-pages"].map(id=>({id,matches:typeof ui.find==="function"?ui.find(id).length:null}))};
}
function show(){try{const report=JSON.stringify(capture(),null,2);phoenix.ui.openPage({title:"Native diagnostics",sections:[{type:"text",text:"Redacted structure only: no message text, account IDs, tokens, node IDs or settings."},{type:"code",text:report,monospace:true},{type:"buttons",buttons:[{label:"Copy report",onPress:()=>phoenix.ui.copy(report)}]}]});}catch(_){phoenix.ui.toast("Could not capture native tree.");}}
phoenix.ui.addHeaderButton({icon:"res://ic_mana_angle_brackets",label:"Native diagnostics",onPress:show});
phoenix.settings.define({capture:{type:"button",title:"Capture current view tree",onPress:show}});
})();
