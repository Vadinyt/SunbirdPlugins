// @description Correct contractions, capitalization and optional punctuation in your outgoing text
// @version 0.1.0
// @author Samwich, WKoA; SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions messages
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/polishWording
(function(){
"use strict";
const s=phoenix.settings.define({fixApostrophes:{type:"switch",title:"Fix missing apostrophes",default:true},expandContractions:{type:"switch",title:"Expand contractions",default:false},fixCapitalization:{type:"switch",title:"Capitalize sentences",default:false},fixPunctuation:{type:"switch",title:"Add ending punctuation",default:false},blockedWords:{type:"text",title:"Do not capitalize (comma separated)",default:"ok, lol"},noPeriodWords:{type:"text",title:"No period after (comma separated)",default:"lol, lmao, ok"}});
const expanded={"don't":"do not","can't":"cannot","won't":"will not","isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not","didn't":"did not","doesn't":"does not","couldn't":"could not","shouldn't":"should not","wouldn't":"would not","haven't":"have not","hasn't":"has not","i'm":"I am","you're":"you are","we're":"we are","they're":"they are","i've":"I have","you've":"you have","i'll":"I will","you'll":"you will","that's":"that is","what's":"what is"};
const missing=Object.fromEntries(Object.keys(expanded).map(k=>[k.replace(/'/g,""),k]));
const list=t=>String(t??"").toLowerCase().split(",").map(x=>x.trim()).filter(Boolean);
const caseLike=(old,newText)=>old===old.toUpperCase()?newText.toUpperCase():/^[A-Z]/.test(old)?newText[0].toUpperCase()+newText.slice(1):newText;
phoenix.messages.onSend(text=>{
 if(typeof text!=="string"||text.startsWith("/")||text.length>2000||text.includes(String.fromCharCode(96))||/https?:\/\/|<[@#:a]|(?:^|\n)\s*>/.test(text))return;
 let out=text;
 if(s.fixApostrophes)out=out.replace(/\b[A-Za-z]+\b/g,w=>Object.hasOwn(missing,w.toLowerCase())?caseLike(w,missing[w.toLowerCase()]):w);
 if(s.expandContractions)out=out.replace(/\b[A-Za-z]+'[A-Za-z]+\b/g,w=>Object.hasOwn(expanded,w.toLowerCase())?caseLike(w,expanded[w.toLowerCase()]):w);
 if(s.fixCapitalization){const blocked=list(s.blockedWords);out=out.replace(/(^|[.!?]\s+|\n+)([A-Za-z])/g,(m,p,c,i)=>blocked.some(w=>out.slice(i+p.length).toLowerCase().startsWith(w))?m:p+c.toUpperCase());}
 if(s.fixPunctuation){const skip=list(s.noPeriodWords);out=out.split("\n").map(line=>/[A-Za-z0-9]$/.test(line)&&!skip.some(x=>line.toLowerCase().endsWith(x))?line+".":line).join("\n");}
 if(out!==text&&out.length<=2000)return out;
});
})();
