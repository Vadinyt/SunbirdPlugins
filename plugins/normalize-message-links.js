// @description Normalize canary and PTB Discord links in sent and received messages
// @version 1.0.1
// @author bb010g (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// @permissions gateway messages discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/normalize-message-links.js; original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/normalizeMessageLinks
const settings=phoenix.settings.define({incoming:{type:"switch",title:"Also normalize received links",default:true}});
const normalize=text=>text.replace(/\bhttps?:\/\/(?:canary\.|ptb\.)(discord(?:app)?\.com)\//gi,"https://$1/");
phoenix.messages.onSend(text=>{if(typeof text!=="string")return;const out=normalize(text);if(out!==text)return out;});
function rewrite(m){if(!settings.incoming||typeof m?.content!=="string")return false;const before=m.content;m.content=normalize(before);return before!==m.content;}
for(const sig of [phoenix.gateway.messageCreate,phoenix.gateway.messageUpdate])if(sig)phoenix.hook(sig,{before:m=>void rewrite(m)});
phoenix.discord.onResponse({method:"GET",pathPrefix:"/channels/",pathIncludes:"/messages"},res=>{if(res.status!==200||!/\/messages(\?|$)/.test(res.path))return;const list=res.json();if(!Array.isArray(list))return;let changed=false;for(const m of list)changed=rewrite(m)||changed;if(changed)return{body:list};});
