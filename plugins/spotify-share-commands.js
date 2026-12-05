// @description Share your currently displayed Spotify activity
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// @permissions gateway
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/plugins/spotifyShareCommands
(function(){
"use strict";
let spotify=null;
function read(s){const sessions=Array.isArray(s)?s:[];const acts=sessions.find(x=>x.session_id==="all")?.activities??sessions.flatMap(x=>x.activities??[]);spotify=acts.find(a=>a?.type===2&&a.name==="Spotify")??null;}
if(phoenix.gateway.ready)phoenix.on(phoenix.gateway.ready,r=>read(r?.sessions));
if(phoenix.gateway.sessionsReplace)phoenix.on(phoenix.gateway.sessionsReplace,read);
for(const [name,get] of [["track",a=>a.sync_id],["album",a=>a.metadata?.album_id],["artist",a=>a.metadata?.artist_ids?.[0]]])phoenix.commands.register({name,description:"Share your current Spotify "+name,execute(_,c){const id=spotify&&get(spotify);if(typeof id!=="string"||!/^[a-zA-Z0-9]{22}$/.test(id))return void c.reply("Your Spotify "+name+" is unavailable in the current activity.");return "https://open.spotify.com/"+name+"/"+id;}});
})();
