// @description Import a local TTF/OTF and choose Discord or Android system font
// @version 0.1.0
// @author SunbirdPlugins contributors; klfnn (native font changer reference)
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/sunbird-tools/sunbird/tree/main/plugins/font-changer
(function(){
"use strict";
let active=true,busy=false;
const ui=phoenix.ui;
const supported=()=>typeof ui.setDefaultFont==="function"&&typeof ui.importFont==="function";
async function apply(face,ask){
 if(!active||!supported()||busy)return;
 busy=true;
 try{
  const ok=await ui.setDefaultFont(face);if(!active)return;
  if(!ok){ui.toast("Font could not be applied. Import a valid font first.");return;}
  if(ask){const i=await ui.choose({title:"Restart Discord?",message:"Existing text updates after a restart.",options:["Restart","Later"]});if(active&&i===0&&typeof ui.restart==="function")ui.restart();}
 }catch(_){if(active)ui.toast("Font change failed.");}finally{busy=false;}
}
async function importFile(){
 if(!active||busy||!supported())return ui.toast("Font import is unavailable on this build.");
 busy=true;let ok=false;
 try{ok=await ui.importFont();}catch(_){if(active)ui.toast("Font import failed.");}finally{busy=false;}
 if(active&&ok){settings.face="imported";await apply("imported",true);}
}
const settings=phoenix.settings.define({
 face:{type:"select",title:"Active font",options:[{value:"discord",label:"Discord default"},{value:"system",label:"Android system font"},{value:"imported",label:"Imported local font"}],default:"discord",onChange:v=>apply(v,true)},
 import:{type:"button",title:"Import TTF / OTF",onPress:importFile}
});
if(supported()&&settings.face!=="discord")void apply(settings.face,false);
phoenix.onUnload(()=>{active=false;});
})();
