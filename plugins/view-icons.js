// @description Copy full-size public avatar or banner links
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/plugins/viewIcons
(function(){
"use strict";
let alive=true;
const s=phoenix.settings.define({format:{type:"select",title:"Static image format",options:[{value:"png"},{value:"webp"},{value:"jpg"}],default:"png"},imgSize:{type:"select",title:"Image size",options:["128","256","512","1024","2048","4096"].map(value=>({value})),default:"1024"}});
const valid=id=>/^\d{15,20}$/.test(id??"");
function asset(kind,id,hash){if(!valid(id)||typeof hash!=="string"||!/^(?:a_)?[0-9a-f]+$/i.test(hash))return null;return "https://cdn.discordapp.com/"+kind+"/"+id+"/"+hash+"."+(hash.startsWith("a_")?"gif":s.format)+"?size="+s.imgSize;}
phoenix.ui.addMessageAction({label:"View Icons",visible:c=>valid(c.message?.author?.id),async onPress(c){const u=c.message?.author;if(!valid(u?.id))return;
 try{const choice=await phoenix.ui.choose({title:"Copy image link",options:["Avatar","Banner"]});if(!alive||choice<0)return;let url;
 if(choice===0){url=asset("avatars",u.id,u.avatar);if(!url)url="https://cdn.discordapp.com/embed/avatars/"+Number((BigInt(u.id)>>22n)%6n)+".png";}
 else{const r=await phoenix.discord.get("/users/"+u.id+"/profile");if(!alive)return;if(r.ok)url=asset("banners",u.id,r.json()?.user?.banner);}
 if(!url)return phoenix.ui.toast("No image available.");phoenix.ui.copy(url);phoenix.ui.toast("Image URL copied.");
 }catch(_){if(alive)phoenix.ui.toast("Image unavailable.");}}});
phoenix.onUnload(()=>{alive=false;});
})();
