// @description Explain common tone indicators in a selected message
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/toneIndicators
(function(){
"use strict";
let alive=true;
const meanings={j:"Joking",hj:"Half joking",s:"Sarcastic",sarc:"Sarcastic",gen:"Genuine",g:"Genuine",genq:"Genuine question",gq:"Genuine question",srs:"Serious",nsrs:"Non-serious",pos:"Positive connotation",pc:"Positive connotation",neu:"Neutral connotation",neg:"Negative connotation",nc:"Negative connotation",p:"Platonic",r:"Romantic",lh:"Light-hearted",nm:"Not mad",nay:"Not directed at you",ay:"Directed at you",rh:"Rhetorical question",rt:"Rhetorical question",t:"Teasing",ij:"Inside joke",li:"Literally",hyp:"Hyperbole",q:"Quote",nf:"Not forced",nbr:"Not being rude",ot:"Off-topic",nj:"Not joking"};
const s=phoenix.settings.define({customIndicators:{type:"text",title:"Custom indicators",description:"jk=Joking; another=Meaning",default:""}});
function explain(t){if(typeof t!=="string"||t.length>100000)return [];const map={...meanings};for(const item of String(s.customIndicators??"").split(";").slice(0,100)){const [k,v]=item.split("=");if(/^[a-z]{1,10}$/i.test(k?.trim()??"")&&v?.trim())map[k.trim().toLowerCase()]=v.trim().slice(0,100);}
 const out=new Set();for(const m of t.matchAll(/(?:^|\s)\/([a-z]{1,10})(?=$|[\s.,!?])/gi)){const k=m[1].toLowerCase();if(Object.hasOwn(map,k))out.add("/"+k+" — "+map[k]);}return [...out];}
phoenix.ui.addMessageAction({label:"Explain Tone Indicators",visible:c=>explain(c.message?.content).length>0,async onPress(c){const text=explain(c.message?.content).join("\n");if(!alive||!text)return;await phoenix.ui.showSheet({title:"Tone indicators",text,options:["Close"]});}});
phoenix.onUnload(()=>{alive=false;});
})();
