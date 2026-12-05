// @description Locally spoiler user-configured trigger words
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions gateway discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/contentWarning
(function(){
"use strict";
const s=phoenix.settings.define({triggerWords:{type:"text",title:"Trigger words",description:"Comma separated literal words",default:""},wholeMessage:{type:"switch",title:"Spoiler whole matching message",default:false}});
const escape=t=>t.replace(/[.*+?^\${}()|[\]\\]/g,"\\$&");
function warn(m){
 if(typeof m?.content!=="string"||m.content.length>100000)return false;
 const words=String(s.triggerWords??"").split(/[\n,]+/).map(x=>x.trim()).filter(x=>x&&x.length<=100).slice(0,100);
 if(!words.length)return false;
 const pattern=new RegExp("(\\|\\|[\\s\\S]*?\\|\\|)|("+words.map(escape).join("|")+")","gi");
 let hit=false;const out=m.content.replace(pattern,(all,spoiler,word)=>{if(spoiler)return all;hit=true;return "||"+word+"||";});
 if(!hit)return false;m.content=s.wholeMessage&&!m.content.includes("||")?"||"+m.content+"||":out;return true;
}
for(const sig of [phoenix.gateway.messageCreate,phoenix.gateway.messageUpdate])if(sig)phoenix.hook(sig,{before:m=>{warn(m);}});
phoenix.discord.onResponse({method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"},r=>{if(r.status!==200||!/\/messages(\?|$)/.test(r.path))return;const a=r.json();if(!Array.isArray(a))return;let changed=false;for(const m of a)changed=warn(m)||changed;if(changed)return{body:a};});
})();
