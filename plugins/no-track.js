// @description Optionally suppress exact analytics POST endpoints
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions discord
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/plugins/_core
(function(){
"use strict";
const s=phoenix.settings.define({science:{type:"switch",title:"Block analytics /science",default:true},metrics:{type:"switch",title:"Block metrics /metrics",default:true}});
let count=0;for(const path of ["/science","/metrics"])phoenix.discord.onRequest({method:"POST",pathPrefix:path},r=>{if(r.path.split("?")[0]===path&&s[path.slice(1)]){count++;return false;}});
phoenix.commands.register({name:"notrack",description:"Show blocked analytics request count",execute(_,c){c.reply("Blocked analytics requests this session: "+count);}});
})();
