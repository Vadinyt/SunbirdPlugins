// @description Experimental Android native palette for verified navigation and composer anchors. Restart required.
// @version 0.3.1
// @author SunbirdPlugins contributors; palette credits: Benjii, dxckie, Catppuccin
// @platform android
// @permissions hooks
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Palette references: https://github.com/VVispy/Benji-Valenced-Plugins-fork/tree/main/themes
// https://github.com/dxckie-cell/valenced-plugins/tree/main/themes
// Additional palette references: https://github.com/caramel3625/valenced-plugins/tree/main/themes
// https://github.com/mudrhiod/valenced-plugins/tree/main/themes/rosieblue
// https://github.com/purple-eyez/Valenced-Plugins/tree/main/themes/darkened-amethyst
// Catppuccin palette: https://github.com/catppuccin/palette (MIT).
(function(){
"use strict";
const palettes=[{"id":"catppuccin","name":"Catppuccin Mocha","surface":"1e1e2e","text":"cdd6f4","muted":"a6adc8","accent":"cba6f7"},{"id":"celestia","name":"Celestia","surface":"261a33","text":"ead3dc","muted":"a6879e","accent":"ff8a6b"},{"id":"frostfall","name":"Frostfall","surface":"121619","text":"d3dce1","muted":"7e8a92","accent":"bfe6f5"},{"id":"nocturne","name":"Nocturne","surface":"0c2a56","text":"cfe6f7","muted":"86abcc","accent":"7fe3fd"},{"id":"obsidian","name":"Obsidian","surface":"000000","text":"d6d6db","muted":"7c7c85","accent":"f2f2f4"},{"id":"sakura","name":"Sakura","surface":"2b2739","text":"e6dff0","muted":"9e93b3","accent":"f5b8cc"},{"id":"champagne","name":"Champagne","surface":"392f1b","text":"dad3c7","muted":"8b8374","accent":"eed3a0"},{"id":"cocoa","name":"Cocoa","surface":"3c2c27","text":"dad0cc","muted":"93827c","accent":"b68574"},{"id":"periwinkle","name":"Periwinkle","surface":"23214b","text":"d4d6e8","muted":"898bb3","accent":"9595ff"},{"id":"rose","name":"Rose","surface":"3d2641","text":"decee0","muted":"907c93","accent":"ee7fae"},{"id":"scarlet","name":"Scarlet","surface":"4b2227","text":"e8ccce","muted":"9b7a7c","accent":"ffa5ad"},{"id":"splatoon","name":"Splatoon","surface":"242424","text":"ffffff","muted":"8e8e8e","accent":"9a85ff"},{"id":"tangerine","name":"Tangerine","surface":"42291d","text":"e1d0c8","muted":"947f75","accent":"fc8d53"},{"id":"verdant","name":"Verdant","surface":"253526","text":"cdd7cd","muted":"7b887c","accent":"6fc46e"},{"id":"rose-pine","name":"Rosé Pine","surface":"26233a","text":"e0def4","muted":"6e6a86","accent":"9ccfd8"},{"id":"rosieblue","name":"Rosieblue","surface":"26252b","text":"dcdde5","muted":"929ce7","accent":"b5bdff"},{"id":"darkened-amethyst","name":"Darkened Amethyst (AMOLED)","surface":"000000","text":"dbdee1","muted":"818491","accent":"7809f6"},{"id":"more-purple","name":"More Purple","surface":"31233b","text":"e6dfec","muted":"9371ad","accent":"bca7cc"}];
const map=Object.fromEntries(palettes.map(p=>[p.id,p]));
const s=phoenix.settings.define({
 palette:{type:"select",title:"Dark palette",default:"off",options:[{value:"off",label:"Off (Discord)"},...palettes.map(p=>({value:p.id,label:p.name}))],onChange:()=>phoenix.ui.toast("Restart Discord to apply the selected palette.")},
 menus:{type:"switch",title:"Message action sheets",default:true,onChange:()=>phoenix.ui.toast("Restart Discord to apply.")},
 composer:{type:"switch",title:"Composer icon accents",default:true,onChange:()=>phoenix.ui.toast("Restart Discord to apply.")},
 chatSurface:{type:"switch",title:"Chat input surface",default:false,onChange:()=>phoenix.ui.toast("Restart Discord to apply.")},
 navigation:{type:"switch",title:"Navigation row accents",description:"Experimental row background; may replace native selected-row highlights.",default:false,onChange:()=>phoenix.ui.toast("Restart Discord to apply.")},
 timestamps:{type:"switch",title:"Timestamp accents",default:false,onChange:()=>phoenix.ui.toast("Restart Discord to apply.")},
 authors:{type:"switch",title:"Author text (replaces role color)",default:false,onChange:()=>phoenix.ui.toast("Restart Discord to apply.")},
 preview:{type:"button",title:"Copy selected palette",onPress(){const p=map[s.palette];if(!p)return phoenix.ui.toast("Select a palette first.");phoenix.ui.copy(JSON.stringify(p,null,2));phoenix.ui.toast("Selected palette copied.");}},
 restart:{type:"button",title:"Restart Discord",onPress(){if(typeof phoenix.ui.restart==="function")phoenix.ui.restart();else phoenix.ui.toast("Close and reopen Discord.");}}
});
const p=map[s.palette];if(!p)return;
if(typeof phoenix.ui.patchProps!=="function"){phoenix.ui.toast("Native prop patching is unavailable on this build.");return;}
const rgb=x=>(0xff000000|parseInt(x,16))>>>0,removers=[];
function patch(match,props,options={}){const r=phoenix.ui.patchProps(match,props,options);if(typeof r==="function")removers.push(r);}
try{
 // Known Phoenix 356207 accessibility IDs. No global root overrides.
 if(s.menus)patch("message.actions.root",{background:rgb(p.surface)},{target:"sheet"});
 if(s.composer)for(const id of ["send","composer.expressions","composer.gift","Record Voice Message"])patch(id,{tint:rgb(p.accent)});
 if(s.chatSurface)patch("chat-input-container",{background:rgb(p.surface)});
 if(s.navigation){
  patch({prefix:"navigation.channel:"},{background:rgb(p.surface)});
  patch({prefix:"navigation.category:"},{background:rgb(p.surface)});
 }
 if(s.timestamps)patch({prefix:"message.timestamp:"},{color:rgb(p.muted)});
 if(s.authors)patch({prefix:"message.author:"},{color:rgb(p.text)});
 phoenix.log.info("Native palette registered: "+p.id+" ("+removers.length+" rules)");
}catch(err){for(const remove of removers.splice(0).reverse())try{remove();}catch(_){}phoenix.log.error("Native palette registration failed: "+String(err));phoenix.ui.toast("Palette registration failed; see console.");}
phoenix.onUnload(()=>{for(const r of removers.splice(0).reverse())try{r();}catch(_){}});
})();
