// @description View and copy text attachments on demand
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions http
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/plugins/copyFileContents
(function(){
"use strict";
let alive=true,busy=false;
const ext=/\.(txt|md|log|json|jsonc|ya?ml|toml|ini|cfg|csv|tsv|xml|html?|css|js|mjs|cjs|jsx|ts|tsx|py|rb|rs|go|java|kt|c|h|cpp|swift|sh|sql|diff|patch|properties)$/i;
const files=m=>(m?.attachments??[]).filter(a=>typeof a.url==="string"&&/^https:\/\/(?:cdn\.discordapp\.com|media\.discordapp\.net)\//.test(a.url)&&typeof a.size==="number"&&a.size>=0&&a.size<=524288&&((a.content_type??"").startsWith("text/")||ext.test(a.filename??""))).slice(0,20);
phoenix.ui.addMessageAction({label:"Copy File Contents",visible:c=>files(c.message).length>0,async onPress(c){
 if(busy||!alive)return;busy=true;
 try{const a=files(c.message);if(!a.length)return;const i=a.length===1?0:await phoenix.ui.choose({title:"Select text file",options:a.map(f=>f.filename)});if(!alive||!a[i])return;
 const r=await phoenix.fetch(a[i].url);if(!alive)return;if(!r.ok)throw Error("HTTP "+r.status);
 const text=r.text();if(typeof text!=="string"||text.length>524288||text.includes("\0"))throw Error("Not a supported text file");
 const choice=await phoenix.ui.showSheet({title:a[i].filename,text,monospace:true,highlight:true,options:["Copy","Close"]});if(alive&&choice===0)phoenix.ui.copy(text);
 }catch(_){if(alive)phoenix.ui.toast("Could not read the text attachment.");}finally{busy=false;}
}});
phoenix.onUnload(()=>{alive=false;});
})();
