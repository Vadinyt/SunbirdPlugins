// @description Show recent guild join date in a message accessory
// @version 0.1.0
// @author bleelblep; SunbirdPlugins Android adaptation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original: https://github.com/bleelblep/bleel-bazinga-repo/tree/main/plugins/new-members
(function(){
"use strict";
const s=phoenix.settings.define({days:{type:"number",title:"New member period (days)",default:7}});
function text(m){if(m?.webhook_id||m?.author?.bot||!m?.member?.joined_at)return null;const at=Date.parse(m.member.joined_at),age=Date.now()-at,max=Math.max(1,Math.min(30,Number(s.days)||7));if(!Number.isFinite(age)||age<0||age>=max*86400000)return null;const d=Math.floor(age/86400000);return "🌱 "+(d===0?"Joined today":"Joined "+d+" day"+(d===1?"":"s")+" ago");}
const render=c=>{const t=text(c.message);return t?{text:t,color:0xff23a55a}:null;};
if(typeof phoenix.ui.addMessageAccessory==="function")phoenix.ui.addMessageAccessory({placement:"header",render});
phoenix.ui.addMessageAction({label:"New Member",visible:c=>Boolean(text(c.message)),onPress:c=>phoenix.ui.toast(text(c.message))});
})();
