// @description Normalize equivalent JPEG filename extensions when MIME type confirms JPEG
// @version 0.1.0
// @author thororen (original), Equibird port; SunbirdPlugins contributors
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Feature reference: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/fixFileExtensions
(function(){
"use strict";
const s=phoenix.settings.define({enabled:{type:"switch",title:"Normalize verified JPEG aliases",default:true}});
const mime=x=>String(x??"").toLowerCase().split(";")[0].trim();
function change(x){if(!s.enabled||!x||typeof x.filename!=="string"||mime(x.content_type??x.contentType)!=="image/jpeg"||!/\.(?:jpeg|jpe|jfif)$/i.test(x.filename))return false;
 x.filename=x.filename.replace(/\.(?:jpeg|jpe|jfif)$/i,".jpg");return true;}
for(const [path,key] of [["/attachments","files"],["/messages","attachments"]])phoenix.discord.onRequest({method:"POST",pathPrefix:"/channels/",pathSuffix:path},r=>{const b=r.json();if(!b||!Array.isArray(b[key]))return;let updated=false;for(const x of b[key])updated=change(x)||updated;if(updated)return{body:b};});
})();
