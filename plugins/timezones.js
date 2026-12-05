// @description Manually set and view timezone offsets without third-party lookups
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/timezones
(function(){
"use strict";
const s=phoenix.settings.define({clock24:{type:"switch",title:"24-hour clock",default:true}});
const zones=Object.create(null),saved=phoenix.storage.get("zones");
if(saved&&typeof saved==="object")for(const [id,z] of Object.entries(saved)){if(/^\d{15,20}$/.test(id)&&Number.isInteger(z?.offset)&&Math.abs(z.offset)<=840)zones[id]=z.offset;if(Object.keys(zones).length>=200)break;}
const who=(x,c)=>x==="me"?c.currentUserId:x.match(/^<@!?(\d{15,20})>$/)?.[1]??(/^\d{15,20}$/.test(x)?x:null);
const parse=t=>{const m=t.match(/^(?:UTC|GMT)?\s*([+-])(\d{1,2})(?::?(\d{2}))?$/i);if(!m)return null;const h=Number(m[2]),min=Number(m[3]??0);if(min>=60||h*60+min>840)return null;return (m[1]==="-"?-1:1)*(h*60+min);};
function time(n){const d=new Date(Date.now()+n*60000),h=d.getUTCHours(),m=String(d.getUTCMinutes()).padStart(2,"0");return s.clock24?String(h).padStart(2,"0")+":"+m:(h%12||12)+":"+m+(h<12?" AM":" PM");}
const save=()=>phoenix.storage.set("zones",Object.fromEntries(Object.entries(zones).map(([id,offset])=>[id,{offset}])));
phoenix.commands.register({name:"timezone-set",description:"Set a known offset: /timezone-set me UTC+2",execute(args,c){const [u,...rest]=args.trim().split(/\s+/),id=who(u??"",c),n=parse(rest.join(" "));if(!id||n===null||(!(id in zones)&&Object.keys(zones).length>=200))return void c.reply("Use a known offset UTC+H:MM and a user mention or me (maximum 200 entries).");zones[id]=n;save();c.reply("Saved offset. Local time: "+time(n));}});
phoenix.commands.register({name:"timezone-del",description:"Forget a saved offset",execute(args,c){const id=who(args.trim(),c);if(id&&id in zones){delete zones[id];save();c.reply("Offset removed.");}else c.reply("No saved offset.");}});
phoenix.ui.addMessageAction({label:"Their Local Time",visible:c=>Object.hasOwn(zones,c.message?.author?.id??""),onPress(c){const n=zones[c.message?.author?.id];if(n!==undefined)phoenix.ui.toast("Local time: "+time(n)+" (manual UTC offset)");}});
})();
