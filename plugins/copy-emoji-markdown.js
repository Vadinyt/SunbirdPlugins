// @description Copy custom emoji markdown from messages and reactions
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/copy-emoji-markdown.js; original: https://github.com/Equicord/Equicord/tree/main/src/plugins/copyEmojiMarkdown
let active=true;
function emojisOf(m){
 const found=new Map();
 for(const [markdown,animated,name,id] of (m?.content??"").matchAll(/<(a?):(\w+):(\d{15,20})>/g))found.set(id,{markdown,label:(animated?"Animated ":"")+":"+name+":"});
 for(const r of m?.reactions??[]){
  const e=r?.emoji;if(!/^\d{15,20}$/.test(e?.id??"")||found.has(e.id))continue;
  const name=(e.name??"emoji").replace(/~\d+$/,"");if(!/^\w+$/.test(name))continue;
  found.set(e.id,{markdown:"<"+(e.animated?"a":"")+":"+name+":"+e.id+">",label:":"+name+": (reaction)"});
 }
 return [...found.values()].slice(0,100);
}
phoenix.ui.addMessageAction({label:"Copy Emoji Markdown",visible:ctx=>emojisOf(ctx.message).length>0,async onPress(ctx){
 const emojis=emojisOf(ctx.message);if(!emojis.length)return;
 const i=emojis.length===1?0:await phoenix.ui.choose({title:"Copy emoji markdown",options:[...emojis.map(e=>e.label),"Copy all"]});
 if(!active||!Number.isInteger(i)||i<0||i>emojis.length)return;
 phoenix.ui.copy(i===emojis.length?emojis.map(e=>e.markdown).join(" "):emojis[i].markdown);
 phoenix.ui.toast("Copied emoji markdown");
}});
phoenix.onUnload(()=>{active=false;});
