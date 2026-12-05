// @description Choose a search engine and copy a query link from a message
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/plugins/replaceGoogleSearch
(function(){
"use strict";
let alive=true;
const engines={Google:"https://www.google.com/search?q=",DuckDuckGo:"https://duckduckgo.com/?q=",Brave:"https://search.brave.com/search?q=",Bing:"https://www.bing.com/search?q=",Wikipedia:"https://en.wikipedia.org/w/index.php?search=",GitHub:"https://github.com/search?q=",Startpage:"https://www.startpage.com/sp/search?query="};
phoenix.ui.addMessageAction({label:"Search With…",visible:c=>Boolean(c.message?.content?.trim()),async onPress(c){const text=c.message?.content?.trim().slice(0,500);if(!text)return;
 const keys=Object.keys(engines),i=await phoenix.ui.choose({title:"Copy search link",options:keys});if(!alive||!keys[i])return;
 phoenix.ui.copy(engines[keys[i]]+encodeURIComponent(text));phoenix.ui.toast("Search link copied. Open it in your browser when ready.");}});
phoenix.onUnload(()=>{alive=false;});
})();
