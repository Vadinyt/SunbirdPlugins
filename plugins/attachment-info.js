// @description Inspect filenames, types and sizes of selected message attachments
// @version 0.1.0
// @author contrabags, Palm; SunbirdPlugins Android recreation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/file-size-on-picker
(function(){
"use strict";
let alive=true;
const fmt=n=>!Number.isFinite(n)||n<0?"Unknown":n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KiB":(n/1048576).toFixed(2)+" MiB";
phoenix.ui.addMessageAction({label:"Attachment Info",visible:c=>Boolean(c.message?.attachments?.length),async onPress(c){if(!alive)return;const files=(c.message?.attachments??[]).slice(0,30);if(!files.length)return;
 const text=files.map(a=>[String(a.filename??"Unnamed"),"Size: "+fmt(a.size),"Type: "+String(a.content_type??"Unknown"),...(Number.isFinite(a.width)&&Number.isFinite(a.height)?[a.width+" × "+a.height+" px"]:[])].join("\n")).join("\n\n");
 await phoenix.ui.showSheet({title:"Attachment information",text,options:["Close"]});}});
phoenix.onUnload(()=>{alive=false;});
})();
