// @description Normalize decorative channel names locally
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions gateway
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/cleanChannelName
(function(){
"use strict";
const chars="ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡʏᴢ",ascii="abcdefghijklmnopqrstuvwyz";
const map=Object.fromEntries(Array.from(chars,(x,i)=>[x,ascii[i]]));
function clean(c){if(typeof c?.name!=="string")return;const sep=[2,4,13].includes(c.type)?" ":"-";const out=c.name.normalize("NFKC").replace(/[ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡʏᴢ]/g,x=>map[x]??x).replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,"").replace(/\s*\|\s*/g,sep).replace(/[- ]{2,}/g,sep).replace(/^[- ]+|[- ]+$/g,"");if(out)c.name=out;}
const guild=g=>{for(const c of g?.channels??[])clean(c);for(const c of g?.threads??[])clean(c);};
for(const [sig,fn] of [[phoenix.gateway.ready,r=>{for(const g of r?.guilds??[])guild(g);}],[phoenix.gateway.guildCreate,guild],[phoenix.gateway.channelCreate,clean],[phoenix.gateway.channelUpdate,clean],[phoenix.gateway.threadCreate,clean],[phoenix.gateway.threadUpdate,clean]])if(sig)phoenix.hook(sig,{before:fn});
})();
