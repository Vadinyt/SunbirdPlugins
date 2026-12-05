// @description Hide optional native composer buttons and restore them independently
// @version 0.1.0
// @author Palm, mantikafasi (feature references); SunbirdPlugins contributors
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/sunbird-tools/sunbird/tree/main/plugins/hide-composer-buttons
(function(){
"use strict";
const ui=phoenix.ui,removers=new Map();
const ids={gift:"composer.gift",voice:"Record Voice Message"};
function apply(key,on){
 const old=removers.get(key);
 if(old){old();removers.delete(key);}
 if(on&&typeof ui.hide==="function")removers.set(key,ui.hide(ids[key]));
}
const s=phoenix.settings.define({
 gift:{type:"switch",title:"Hide gift button",default:true,onChange:v=>apply("gift",v)},
 voice:{type:"switch",title:"Hide voice message button",default:false,onChange:v=>apply("voice",v)}
});
for(const k of Object.keys(ids))apply(k,s[k]===true);
phoenix.onUnload(()=>{for(const r of removers.values())r();removers.clear();});
})();
