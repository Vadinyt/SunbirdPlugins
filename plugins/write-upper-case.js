// @description Capitalize the beginning of sentences you send
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// @permissions messages
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/write-upper-case.js; original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/writeUpperCase
const settings=phoenix.settings.define({blockedWords:{type:"text",title:"Don't capitalize",description:"Comma-separated sentence prefixes",default:"http, https, ok"}});
phoenix.messages.onSend(text=>{
 if(typeof text!=="string"||text.startsWith("/")||text.includes(String.fromCharCode(96)))return;
 const blocked=String(settings.blockedWords??"").split(",").map(w=>w.trim().toLowerCase()).filter(Boolean);
 const result=text.replace(/(^|[.!?]+["')\]]*\s+)(\S+)/gu,(all,prefix,word)=>blocked.some(w=>word.toLowerCase().startsWith(w))?all:prefix+word.charAt(0).toUpperCase()+word.slice(1));
 if(result!==text)return result;
});
