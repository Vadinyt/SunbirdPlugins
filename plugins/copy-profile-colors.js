// @description Copy visible profile theme colors on request
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/copy-profile-colors.js; original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/copyProfileColors
let active=true;
const isColor=v=>Number.isInteger(v)&&v>=0&&v<=0xffffff;
const hex=n=>"#"+n.toString(16).padStart(6,"0");
phoenix.ui.addMessageAction({label:"Copy Profile Colors",visible:ctx=>/^\d{15,20}$/.test(ctx.message?.author?.id??""),async onPress(ctx){
 const id=ctx.message?.author?.id;if(!/^\d{15,20}$/.test(id??""))return;
 try{const res=await phoenix.discord.get("/users/"+id+"/profile");if(!active)return;
 if(!res.ok)throw Error("Profile unavailable");const c=res.json()?.user_profile?.theme_colors;
 if(!Array.isArray(c)||!isColor(c[0])||!isColor(c[1]))return phoenix.ui.toast("No profile colors found.");
 phoenix.ui.copy("Primary-color "+hex(c[0])+", Secondary-Color "+hex(c[1]));phoenix.ui.toast("Profile colors copied.");
 }catch(_){if(active)phoenix.ui.toast("Could not load profile colors.");}
}});
phoenix.onUnload(()=>{active=false;});
