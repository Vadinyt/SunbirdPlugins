// @description Remove common indentation from fenced code blocks
// @version 0.1.0
// @author Ven (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions gateway messages discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/plugins/unindent
(function(){
"use strict";
const fence=String.fromCharCode(96);
const pattern=new RegExp("("+fence+"{3,}[^\\n]*\\n)([\\s\\S]*?)(\\n"+fence+"{3,})(?=\\s|$)","g");
function fix(t){if(typeof t!=="string"||t.length>100000)return t;return t.replace(pattern,(all,start,body,end)=>{const a=body.replace(/\t/g,"    ").split("\n"),nonempty=a.filter(x=>x.trim());if(!nonempty.length)return all;const n=Math.min(...nonempty.map(x=>x.match(/^ */)[0].length));if(!n)return all;return start+a.map(x=>x.slice(Math.min(n,x.match(/^ */)[0].length))).join("\n")+end;});}
phoenix.messages.onSend(t=>{if(typeof t!=="string"||t.startsWith("/"))return;const out=fix(t);if(out!==t)return out;});
function change(m){const t=m?.content,out=fix(t);if(t===out)return false;m.content=out;return true;}
for(const sig of [phoenix.gateway.messageCreate,phoenix.gateway.messageUpdate])if(sig)phoenix.hook(sig,{before:m=>{change(m);}});
phoenix.discord.onResponse({method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"},r=>{if(r.status!==200||!/\/messages(\?|$)/.test(r.path))return;const a=r.json();if(!Array.isArray(a))return;let changed=false;for(const m of a)changed=change(m)||changed;if(changed)return{body:a};});
})();
