// @description Create a formatted text quote from a selected message
// @version 0.1.0
// @author Benjii; SunbirdPlugins Android recreation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/VVispy/Benji-Valenced-Plugins-fork/tree/main/plugins/quoter
(function(){
"use strict";
let alive=true;
phoenix.ui.addMessageAction({label:"Quote Message",visible:c=>Boolean(c.message?.content?.trim()),async onPress(c){if(!alive)return;const m=c.message;if(!m?.content)return;
 const name=String(m.author?.global_name??m.author?.username??"Unknown").replace(/[\r\n]/g," ").slice(0,80),content=m.content.slice(0,1700).split("\n").map(x=>"> "+x).join("\n");
 const quote="**"+name+"**\n"+content;
 const i=await phoenix.ui.showSheet({title:"Quote preview",text:quote,options:["Copy quote","Close"]});if(alive&&i===0)phoenix.ui.copy(quote);
}});
phoenix.onUnload(()=>{alive=false;});
})();
