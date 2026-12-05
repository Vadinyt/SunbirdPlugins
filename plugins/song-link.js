// @description Look up alternative music-service links after explicit confirmation
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// @permissions http
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/songLink
(function(){
"use strict";
let alive=true,busy=false;const re=/https:\/\/(?:open\.spotify\.com\/(?:intl-\w+\/)?(?:track|album)\/|music\.apple\.com\/|music\.youtube\.com\/|(?:www\.)?deezer\.com\/|(?:listen\.)?tidal\.com\/|soundcloud\.com\/)[^\s<>)]+/i;
const find=c=>c?.message?.content?.match(re)?.[0]?.slice(0,1000);
phoenix.ui.addMessageAction({label:"Find Music Links",visible:c=>Boolean(find(c)),async onPress(c){const link=find(c);if(!link||busy||!alive)return;busy=true;
 try{const yes=await phoenix.ui.choose({title:"Search other music services?",message:"Send only this music URL to song.link:\n"+link,options:["Search","Cancel"]});if(!alive||yes!==0)return;
 const r=await phoenix.fetch("https://api.song.link/v1-alpha.1/links?url="+encodeURIComponent(link));if(!alive)return;if(!r.ok)throw Error("Unavailable");
 const options=Object.entries(r.json()?.linksByPlatform??{}).filter(([k,x])=>typeof x?.url==="string"&&/^https:\/\/[a-z0-9.-]+\/[^\s<>]*$/i.test(x.url)).slice(0,30);
 if(!options.length)return phoenix.ui.toast("No alternative links found.");const i=await phoenix.ui.choose({title:"Copy service link",options:options.map(([k])=>k)});if(alive&&options[i])phoenix.ui.copy(options[i][1].url);
 }catch(_){if(alive)phoenix.ui.toast("Music link lookup failed.");}finally{busy=false;}}});
phoenix.onUnload(()=>{alive=false;});
})();
